import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  Smartphone,
  Github,
  FileArchive,
  Database,
  Code2,
  ArrowUpRight,
  Check,
  Copy,
  WifiOff,
  Box,
  BookOpen,
  Utensils,
  Wrench,
  FlaskConical,
  Factory,
  BarChart3,
  Beaker,
  GraduationCap,
  FileText,
  Cpu,
  AlertCircle,
} from 'lucide-react';
import { PWAInstallButton } from '../PWAInstallButton';
import { verifiedDownload, buildCompatibleZipBlob, triggerBlobDownload, type ZipEntryInput } from '../../lib/zipBuilder';
import type { JumpTarget } from './PresentationSlideDeck';
import type { AppTab } from '../../types/simulation';

const APK_URL_KEY = 'slaughterbot_custom_apk_url';
const GITHUB_URL_KEY = 'slaughterbot_custom_github_url';

const ALL_APP_TABS: {
  tab: AppTab;
  title: string;
  desc: string;
  offline: string;
  icon: React.ReactNode;
  target: JumpTarget;
}[] = [
  { tab: 'digital-twin', title: '3D Twin', desc: '23 parts, 10 stages, 11-slide hardware tour & 5 mutton cuts.', offline: '100% Offline', icon: <Box className="h-4 w-4" />, target: { tab: 'digital-twin', startHardwareTour: true } },
  { tab: 'how-it-works', title: 'How It Works', desc: '10-slide software architecture, video→RGB & interactive stack.', offline: '100% Offline', icon: <BookOpen className="h-4 w-4" />, target: { tab: 'how-it-works' } },
  { tab: 'goat-to-plate', title: 'Goat to Plate', desc: 'End-to-end hygienic cold-chain & traceability journey.', offline: '100% Offline', icon: <Utensils className="h-4 w-4" />, target: { tab: 'goat-to-plate' } },
  { tab: 'blade-health', title: 'Blade Health', desc: 'Quarantine log, camera failure & chip/rust interlock demo.', offline: '100% Offline', icon: <Wrench className="h-4 w-4" />, target: { tab: 'blade-health' } },
  { tab: 'ai-lab', title: 'AI Lab', desc: 'Live Meat Vision, Blade CV, Sound v5 Ensemble, Dataset & RL.', offline: 'Offline + ONNX Slot', icon: <FlaskConical className="h-4 w-4" />, target: { tab: 'ai-lab', aiSub: 'live-vision', aiVisionSubject: 'meat' } },
  { tab: 'msme-hub', title: 'MSME Setup', desc: '3-tier hardware costs, ROI calculator, WebSerial USB & SOP.', offline: '100% Offline', icon: <Factory className="h-4 w-4" />, target: { tab: 'msme-hub', msmeSub: 'hardware' } },
  { tab: 'dashboard', title: 'Dashboard', desc: 'Live telemetry waveforms, batch queue & inspection KPIs.', offline: '100% Offline', icon: <BarChart3 className="h-4 w-4" />, target: { tab: 'dashboard' } },
  { tab: 'experiments', title: 'Experiments', desc: 'Structured ablation & fault-injection exhibition trials.', offline: '100% Offline', icon: <Beaker className="h-4 w-4" />, target: { tab: 'experiments' } },
  { tab: 'research', title: 'Research', desc: 'Problem statement, objectives, safety rules & methodology.', offline: '100% Offline', icon: <GraduationCap className="h-4 w-4" />, target: { tab: 'research' } },
  { tab: 'existing-tech', title: 'Existing Tech', desc: 'Enterprise X-ray comparison, limitations & gap matrix.', offline: '100% Offline', icon: <Cpu className="h-4 w-4" />, target: { tab: 'existing-tech' } },
  { tab: 'student-report', title: 'Student Report', desc: 'Printable exhibition report updated with v5 metrics & references.', offline: '100% Offline', icon: <FileText className="h-4 w-4" />, target: { tab: 'student-report' } },
];

const DOWNLOAD_GROUPS: {
  title: string;
  icon: React.ReactNode;
  items: { file: string; label: string; size: string; desc: string; primary?: boolean }[];
}[] = [
  {
    title: 'Colab Notebooks (Free T4 GPU)',
    icon: <Code2 className="h-4 w-4 text-amber-500" />,
    items: [
      {
        file: 'Slaughterbot_v5_Scratch_Colab.ipynb',
        label: 'v5 From-Scratch Colab Notebook',
        size: '32 KB',
        desc: 'Primary notebook (~8–12 min on free T4). Trains ScratchUNetSE_v5, ConvNeXtMini & SiameseBladeDiff with zero pretrained weights.',
        primary: true,
      },
      {
        file: 'Slaughterbot_v4_Colab.ipynb',
        label: 'v4 Legacy Colab Notebook',
        size: '61 KB',
        desc: 'Earlier baseline notebook kept for reproducible comparison.',
      },
    ],
  },
  {
    title: 'Pre-Built .ZIP Model Packs (WinRAR-Safe)',
    icon: <FileArchive className="h-4 w-4 text-cyan-500" />,
    items: [
      {
        file: 'Slaughterbot_v5_Scratch_ModelPack.zip',
        label: 'v5 From-Scratch Model Pack (.zip)',
        size: '530 KB',
        desc: 'Verified PKZIP 2.0 archive: acoustic_model_v5.json, metrics, RL policies, exhibition bundle & Colab v5 notebook.',
        primary: true,
      },
      {
        file: 'Slaughterbot_v4_PreRun_Outputs.zip',
        label: 'v4 Legacy Pre-Run Outputs (.zip)',
        size: '1.5 MB',
        desc: 'Rebuilt WinRAR-safe archive containing earlier v4 baseline outputs.',
      },
    ],
  },
  {
    title: 'Sample Data & Live Model Weights',
    icon: <Database className="h-4 w-4 text-emerald-500" />,
    items: [
      {
        file: 'synthetic_meat_multimodal.csv',
        label: 'Synthetic Meat Multimodal CSV',
        size: '55 KB',
        desc: 'Open directly in Excel, Google Sheets, or Python pandas for inspection & plotting.',
        primary: true,
      },
      {
        file: 'acoustic_model_v5.json',
        label: 'v5 Acoustic Ensemble Weights',
        size: '6.8 KB',
        desc: 'Calibrated MLP (T=2.5) + Decision Stumps trained on 1,200 noisy cuts.',
      },
      {
        file: 'rl_policies.json',
        label: 'IPPO / MAPPO RL Policies',
        size: '51 KB',
        desc: 'Trained Planner & Budget agent weights running live in browser JS.',
      },
      {
        file: 'exhibition_run.json',
        label: 'Full Exhibition Run Bundle',
        size: '870 KB',
        desc: 'Featured cuts, B-mode ultrasound pairs & ablation snapshots.',
      },
      {
        file: 'v5_metrics_summary.json',
        label: 'v5 Metrics Summary JSON',
        size: '794 B',
        desc: 'Compact held-out Accuracy (73.9%), Macro-F1 (0.7082) & ECE (0.1601).',
      },
    ],
  },
];

function normalizeSafeUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  return null;
}

export const OfflineDownloadsHub: React.FC<{ onJump: (t: JumpTarget) => void }> = ({ onJump }) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [zipBusy, setZipBusy] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const [apkUrlInput, setApkUrlInput] = useState(() => {
    try { return localStorage.getItem(APK_URL_KEY) || ''; } catch { return ''; }
  });
  const [githubUrlInput, setGithubUrlInput] = useState(() => {
    try { return localStorage.getItem(GITHUB_URL_KEY) || ''; } catch { return ''; }
  });

  const savedApkUrl = normalizeSafeUrl(apkUrlInput);
  const savedGithubUrl = normalizeSafeUrl(githubUrlInput);

  const saveApkUrl = (val: string) => {
    setApkUrlInput(val);
    try { localStorage.setItem(APK_URL_KEY, val.trim()); } catch { /* ignore */ }
  };
  const saveGithubUrl = (val: string) => {
    setGithubUrlInput(val);
    try { localStorage.setItem(GITHUB_URL_KEY, val.trim()); } catch { /* ignore */ }
  };

  const handleDownload = async (file: string) => {
    setStatusMsg(`Preparing ${file}…`);
    const ext = file.split('.').pop()?.toLowerCase();
    const kind: 'zip' | 'json' | 'csv' | 'ipynb' =
      ext === 'zip' ? 'zip' : ext === 'csv' ? 'csv' : ext === 'ipynb' ? 'ipynb' : 'json';
    const res = await verifiedDownload(file, kind);
    if (res.ok) {
      setStatusMsg(`Downloaded ${file} (${Math.max(1, Math.round(res.bytes / 1024))} KB)`);
    } else {
      setStatusMsg(`Download issue: ${res.error}`);
    }
  };

  const handleFreshZip = async () => {
    setZipBusy(true);
    setStatusMsg('Building fresh WinRAR-safe v5 bundle in browser…');
    try {
      const files = [
        'acoustic_model_v5.json',
        'v5_metrics_summary.json',
        'rl_policies.json',
        'synthetic_meat_multimodal.csv',
        'Slaughterbot_v5_Scratch_Colab.ipynb',
      ];
      const entries: ZipEntryInput[] = [
        {
          path: 'Slaughterbot_v5_Bundle/README.md',
          data: 'SLAUGHTER BOT v5 — OFFLINE EXHIBITION BUNDLE\n100% From-Scratch Synthetic AI\n\nIncludes acoustic_model_v5.json, v5_metrics_summary.json, rl_policies.json, synthetic_meat_multimodal.csv, and Slaughterbot_v5_Scratch_Colab.ipynb.',
        },
      ];
      for (const f of files) {
        try {
          const r = await fetch(`/downloads/${encodeURIComponent(f)}`);
          if (r.ok) {
            const arr = new Uint8Array(await r.arrayBuffer());
            if (arr.length > 0) entries.push({ path: `Slaughterbot_v5_Bundle/${f}`, data: arr });
          }
        } catch { /* skip missing */ }
      }
      const blob = buildCompatibleZipBlob(entries);
      triggerBlobDownload(blob, 'Slaughterbot_v5_BrowserPack.zip');
      setStatusMsg(`Built & downloaded Slaughterbot_v5_BrowserPack.zip (${entries.length} files, ${Math.round(blob.size / 1024)} KB).`);
    } catch {
      setStatusMsg('Could not build fresh zip offline — make sure the app loaded once while online.');
    } finally {
      setZipBusy(false);
    }
  };

  const bubblewrapCmd = `npm i -g @bubblewrap/cli && bubblewrap init --manifest=https://YOUR-PUBLISHED-URL/manifest.webmanifest && bubblewrap build`;

  const copyCmd = async () => {
    try {
      await navigator.clipboard.writeText(bubblewrapCmd);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch { /* ignore */ }
  };

  return (
    <div className="space-y-5">
      {statusMsg && (
        <div className="rounded-xl border border-cyan-500/40 bg-cyan-50/80 px-4 py-2.5 text-xs font-medium text-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-200">
          {statusMsg}
        </div>
      )}

      {/* Top Row: Android App (.APK) / Offline PWA + GitHub Repository Hub */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Android App / .APK & Offline Install */}
        <div className="rounded-xl border border-emerald-500/35 bg-white p-5 dark:border-emerald-500/30 dark:bg-[#0b1830]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <Smartphone className="h-4 w-4" />
                <span className="font-mono text-[11px] font-bold uppercase">Android App / .APK &amp; Offline Tablet</span>
              </div>
              <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                Install as Full-Screen Offline App
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                <strong>Ready right now:</strong> Install directly as an offline PWA (behaves just like an Android app with home-screen icon, standalone screen, and cached AI models — zero sideload warnings).
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PWAInstallButton alwaysShowGuide />
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-2 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <WifiOff className="h-3.5 w-3.5 text-emerald-500" />
              Service Worker caches models &amp; ZIPs
            </span>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
              <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
              Direct .APK Release Link (Configure Once)
            </div>
            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
              A signed Android <code className="font-mono">.apk</code> cannot be compiled inside a browser sandbox without Gradle/Android SDK. Paste your GitHub Releases <code className="font-mono">.apk</code> URL below to turn it into a 1-tap download link, or wrap the published PWA in 2 minutes using Bubblewrap:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                type="url"
                value={apkUrlInput}
                onChange={(e) => saveApkUrl(e.target.value)}
                placeholder="https://github.com/you/slaughter-bot/releases/latest/download/app.apk"
                className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {savedApkUrl && (
                <a
                  href={savedApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-emerald-600 px-3 text-[11px] font-semibold text-white hover:bg-emerald-500"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .APK
                </a>
              )}
            </div>
            <div className="mt-2 flex items-center gap-2 rounded bg-slate-900 px-2.5 py-1.5 font-mono text-[10px] text-cyan-200">
              <span className="truncate flex-1">{bubblewrapCmd}</span>
              <button type="button" onClick={copyCmd} className="shrink-0 text-slate-300 hover:text-white" title="Copy command">
                {copiedCmd ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* GitHub Repository Link Hub */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
          <div>
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Github className="h-4 w-4" />
              <span className="font-mono text-[11px] font-bold uppercase">GitHub Repository &amp; Source Export</span>
            </div>
            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              Connect Your Live GitHub Repo Link
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Sync this project to your own GitHub account using the workspace <strong>GitHub</strong> panel so you can host releases, build an automated <code className="font-mono">.apk</code> via GitHub Actions, and share source code with judges.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="url"
                value={githubUrlInput}
                onChange={(e) => saveGithubUrl(e.target.value)}
                placeholder="https://github.com/your-username/slaughter-bot"
                className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {savedGithubUrl ? (
                <a
                  href={savedGithubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-cyan-600 dark:hover:bg-cyan-500"
                >
                  Open Repo
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 px-3 text-[11px] text-slate-500 dark:border-slate-700">
                  Paste URL to activate button
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-500/30 bg-cyan-50/60 px-3.5 py-2.5 text-xs dark:bg-cyan-950/25">
            <span className="text-slate-700 dark:text-slate-200">
              Need an offline copy right now without GitHub?
            </span>
            <button
              type="button"
              disabled={zipBusy}
              onClick={handleFreshZip}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-cyan-600 px-3 text-[11px] font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
            >
              <FileArchive className="h-3.5 w-3.5" />
              {zipBusy ? 'Packing…' : 'Build Fresh v5 .ZIP'}
            </button>
          </div>
        </div>
      </div>

      {/* Downloads Groups: Colab, .ZIP, Sample Data */}
      <div className="grid gap-4 lg:grid-cols-3">
        {DOWNLOAD_GROUPS.map((group) => (
          <div
            key={group.title}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]"
          >
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              {group.icon}
              {group.title}
            </div>
            <div className="space-y-2.5">
              {group.items.map((item) => (
                <div
                  key={item.file}
                  className={`rounded-lg border p-3 text-xs ${
                    item.primary
                      ? 'border-cyan-500/40 bg-cyan-50/50 dark:bg-cyan-950/20'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-slate-900 dark:text-white">{item.label}</div>
                    <span className="shrink-0 font-mono text-[10px] text-slate-500">{item.size}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">{item.desc}</p>
                  <button
                    type="button"
                    onClick={() => handleDownload(item.file)}
                    className={`mt-2.5 inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold transition-colors ${
                      item.primary
                        ? 'bg-cyan-600 text-white hover:bg-cyan-500'
                        : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download {item.file}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Complete All-Tab Launchpad */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Links to Every Other Tab for Presenting &amp; Demonstrating
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              All 11 modules are wired to the latest v5 dataset, models &amp; offline PWA cache.
            </p>
          </div>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ALL_APP_TABS.map((item) => (
            <button
              key={item.tab}
              type="button"
              onClick={() => onJump(item.target)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left transition-colors hover:border-cyan-500/60 hover:bg-cyan-50/50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-cyan-950/30"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <span className="text-cyan-600 dark:text-cyan-400">{item.icon}</span>
                    {item.title}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-cyan-500" />
                </div>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">{item.desc}</p>
              </div>
              <div className="mt-2 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                {item.offline}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
