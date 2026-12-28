// Pure-TypeScript PKZIP 2.0 (STORE, MS-DOS) archive builder.
// Guarantees compatibility with WinRAR, 7-Zip, Windows Explorer, and macOS Archive Utility
// with zero external dependencies or POSIX/ZIP64 quirks.

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function dosDateTime(d: Date): { time: number; date: number } {
  const year = Math.max(1980, d.getFullYear());
  const time =
    ((d.getHours() & 0x1f) << 11) |
    ((d.getMinutes() & 0x3f) << 5) |
    ((Math.floor(d.getSeconds() / 2)) & 0x1f);
  const date =
    (((year - 1980) & 0x7f) << 9) |
    (((d.getMonth() + 1) & 0x0f) << 5) |
    (d.getDate() & 0x1f);
  return { time, date };
}

export interface ZipEntryInput {
  path: string;
  data: Uint8Array | string;
}

export function buildCompatibleZipBlob(entries: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const now = dosDateTime(new Date());

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const cleanPath = entry.path.replace(/^\/+/, '').replace(/\\/g, '/');
    const nameBytes = encoder.encode(cleanPath);
    const body = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
    const crc = crc32(body);

    // Local File Header (30 bytes + filename)
    const lfh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lfh.buffer);
    lv.setUint32(0, 0x04034b50, true); // PK\x03\x04
    lv.setUint16(4, 20, true);         // Version needed: 2.0
    lv.setUint16(6, 0x0800, true);     // UTF-8 filename flag
    lv.setUint16(8, 0, true);          // Method: 0 (STORE — universally supported)
    lv.setUint16(10, now.time, true);
    lv.setUint16(12, now.date, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, body.length, true); // Compressed size
    lv.setUint32(22, body.length, true); // Uncompressed size
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);           // Extra field length
    lfh.set(nameBytes, 30);

    localParts.push(lfh, body);

    // Central Directory Header (46 bytes + filename)
    const cdh = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cdh.buffer);
    cv.setUint32(0, 0x02014b50, true); // PK\x01\x02
    cv.setUint16(4, 20, true);         // Version made by: MS-DOS (0), spec 2.0
    cv.setUint16(6, 20, true);         // Version needed: 2.0
    cv.setUint16(8, 0x0800, true);     // UTF-8 filename flag
    cv.setUint16(10, 0, true);         // Method: 0 (STORE)
    cv.setUint16(12, now.time, true);
    cv.setUint16(14, now.date, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, body.length, true);
    cv.setUint32(24, body.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);         // Extra length
    cv.setUint16(32, 0, true);         // Comment length
    cv.setUint16(34, 0, true);         // Disk number
    cv.setUint16(36, 0, true);         // Internal attrs
    cv.setUint32(38, 0x20, true);      // DOS archive external attr
    cv.setUint32(42, offset, true);    // Relative offset of LFH
    cdh.set(nameBytes, 46);

    centralParts.push(cdh);
    offset += lfh.length + body.length;
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  // End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // PK\x05\x06
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...(localParts as BlobPart[]), ...(centralParts as BlobPart[]), eocd as BlobPart], {
    type: 'application/zip',
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Downloads a file from /api/download/ with fallback to /downloads/.
 * For .zip files, verifies PK\x03\x04 magic bytes so corrupted proxy responses are caught immediately.
 */
export async function verifiedDownload(
  filename: string,
  expectedKind: 'zip' | 'json' | 'csv' | 'ipynb'
): Promise<{ ok: true; bytes: number; sourceUrl: string } | { ok: false; error: string }> {
  const urls = [`/api/download/${encodeURIComponent(filename)}`, `/downloads/${encodeURIComponent(filename)}`];
  let lastError = 'Download failed.';

  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) {
        lastError = `Server returned HTTP ${res.status} for ${url}.`;
        continue;
      }
      const buf = await res.arrayBuffer();
      const bytes = new Uint8Array(buf);
      if (bytes.length === 0) {
        lastError = `Received empty file from ${url}.`;
        continue;
      }
      if (expectedKind === 'zip') {
        const isPk =
          bytes.length >= 22 &&
          bytes[0] === 0x50 &&
          bytes[1] === 0x4b &&
          bytes[2] === 0x03 &&
          bytes[3] === 0x04;
        if (!isPk) {
          lastError = `Endpoint ${url} returned non-ZIP data (possibly an HTML proxy page). Use "Build Clean ZIP in Browser" below.`;
          continue;
        }
      }
      const mimeMap: Record<typeof expectedKind, string> = {
        zip: 'application/zip',
        json: 'application/json',
        csv: 'text/csv;charset=utf-8',
        ipynb: 'application/x-ipynb+json',
      };
      triggerBlobDownload(new Blob([bytes], { type: mimeMap[expectedKind] }), filename);
      return { ok: true, bytes: bytes.length, sourceUrl: url };
    } catch (e) {
      lastError = e instanceof Error ? e.message : 'Network error during download.';
    }
  }

  return { ok: false, error: lastError };
}

/**
 * Generates a fresh WinRAR/Windows-Explorer-safe Pre-Run Outputs ZIP right in the browser
 * from the server-hosted individual files (JSON, CSV, notebook, README, reports).
 */
export async function buildFreshOutputsZipInBrowser(
  readmeText: string,
  briefText: string,
  metricsBundle: Record<string, unknown>
): Promise<{ ok: true; fileCount: number; bytes: number } | { ok: false; error: string }> {
  try {
    const entries: ZipEntryInput[] = [
      { path: 'Slaughterbot_v4_Outputs/README.md', data: readmeText },
      { path: 'Slaughterbot_v4_Outputs/reports/msme_and_exhibition_brief.md', data: briefText },
      {
        path: 'Slaughterbot_v4_Outputs/experiments/results/bundle_summary.json',
        data: JSON.stringify(metricsBundle, null, 2),
      },
    ];

    const optionalFiles: [string, string][] = [
      ['Slaughterbot_v4_Colab.ipynb', 'Slaughterbot_v4_Outputs/Slaughterbot_v4_Colab.ipynb'],
      ['exhibition_run.json', 'Slaughterbot_v4_Outputs/exports/web/exhibition_run.json'],
      ['rl_policies.json', 'Slaughterbot_v4_Outputs/exports/web/rl_policies.json'],
      ['acoustic_model.json', 'Slaughterbot_v4_Outputs/exports/web/acoustic_model.json'],
      ['synthetic_meat_multimodal.csv', 'Slaughterbot_v4_Outputs/data/synthetic/synthetic_meat_multimodal.csv'],
    ];

    for (const [srcName, zipPath] of optionalFiles) {
      try {
        let r = await fetch(`/downloads/${encodeURIComponent(srcName)}`, { cache: 'no-store' });
        if (!r.ok) {
          r = await fetch(`/api/download/${encodeURIComponent(srcName)}`, { cache: 'no-store' });
        }
        if (r.ok) {
          const ct = r.headers.get('content-type') ?? '';
          if (!ct.includes('text/html')) {
            const arr = new Uint8Array(await r.arrayBuffer());
            if (arr.length > 0) entries.push({ path: zipPath, data: arr });
          }
        }
      } catch {
        // skip unreachable optional file
      }
    }

    const blob = buildCompatibleZipBlob(entries);
    triggerBlobDownload(blob, 'Slaughterbot_v4_PreRun_Outputs.zip');
    return { ok: true, fileCount: entries.length, bytes: blob.size };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Browser ZIP creation failed.' };
  }
}
