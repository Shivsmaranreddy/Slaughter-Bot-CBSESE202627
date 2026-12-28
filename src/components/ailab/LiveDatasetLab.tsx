import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Download, RefreshCw, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import {
  MODE_DESCRIPTIONS,
  generateSyntheticDataset,
  pearsonCorr,
  formatTier,
  type GenMode,
  type SyntheticDatasetRow,
} from '../../lib/slaughterbotEngine';

interface LiveDatasetLabProps {
  onSendRowToLabs: (row: SyntheticDatasetRow, seed: number) => void;
}

const CORR_COLS: { key: keyof SyntheticDatasetRow; label: string }[] = [
  { key: 'fat_pct', label: 'Fat' },
  { key: 'cartilage_pct', label: 'Cartilage' },
  { key: 'pH', label: 'pH' },
  { key: 'WHC', label: 'WHC' },
  { key: 'WBSF', label: 'WBSF' },
  { key: 'drip_loss', label: 'Drip' },
];

const HIST_VARS: { key: keyof SyntheticDatasetRow; label: string }[] = [
  { key: 'fat_pct', label: 'Total Fat (%)' },
  { key: 'marbling_fat_pct', label: 'Marbling Fat (%)' },
  { key: 'cartilage_pct', label: 'Cartilage (%)' },
  { key: 'bone_pct', label: 'Bone (%)' },
  { key: 'pH', label: 'pH' },
  { key: 'moisture_pct', label: 'Moisture (%)' },
  { key: 'WBSF', label: 'WBSF Proxy' },
  { key: 'drip_loss', label: 'Drip Loss (%)' },
  { key: 'perishability', label: 'Perishability' },
];

export const LiveDatasetLab: React.FC<LiveDatasetLabProps> = ({ onSendRowToLabs }) => {
  const [mode, setMode] = useState<GenMode>('A');
  const [species, setSpecies] = useState<'mixed' | 'sheep' | 'goat'>('mixed');
  const [count, setCount] = useState(1200);
  const [seed, setSeed] = useState(73);
  const [noise, setNoise] = useState(1.0);
  const [missingness, setMissingness] = useState(0.0);
  const [correlation, setCorrelation] = useState(0.8);

  const [view, setView] = useState<'charts' | 'table'>('charts');
  const [histVar, setHistVar] = useState<keyof SyntheticDatasetRow>('fat_pct');
  const [filterSpecies, setFilterSpecies] = useState<'all' | 'sheep' | 'goat'>('all');
  const [page, setPage] = useState(0);

  const dataset = useMemo(
    () =>
      generateSyntheticDataset({
        count: Math.max(10, Math.min(2000, count)),
        seed: Math.max(0, seed),
        mode,
        species: mode === 'C' ? 'sheep' : mode === 'D' ? 'goat' : species,
        noise,
        missingness,
        correlation,
      }),
    [count, seed, mode, species, noise, missingness, correlation]
  );

  const { rows, closureError, tpaError } = dataset;

  const histogramData = useMemo(() => {
    const vals = rows
      .map((r) => r[histVar])
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (!vals.length) return [];
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const span = hi - lo || 1;
    const bins = Array.from({ length: 10 }, (_, i) => ({
      range: (lo + (i * span) / 10).toFixed(1),
      count: 0,
    }));
    vals.forEach((v) => {
      const idx = Math.min(9, Math.floor(((v - lo) / span) * 10));
      bins[idx].count++;
    });
    return bins;
  }, [rows, histVar]);

  const tierCounts = useMemo(() => {
    const c = [0, 0, 0];
    rows.forEach((r) => c[r.target]++);
    return c;
  }, [rows]);

  const filteredRows = useMemo(
    () => rows.filter((r) => filterSpecies === 'all' || r.species === filterSpecies),
    [rows, filterSpecies]
  );
  const pageSize = 12;
  const pageRows = filteredRows.slice(page * pageSize, (page + 1) * pageSize);

  const downloadFile = (ext: 'csv' | 'json') => {
    let content = '';
    if (ext === 'json') {
      content = JSON.stringify(
        {
          source: 'SYNTHETIC_ONLY',
          generator: 'Slaughter Bot v5 Browser',
          settings: { mode, species, count, seed, noise, missingness, correlation },
          checks: { closureError, tpaError },
          rows,
        },
        null,
        2
      );
    } else {
      const keys = Object.keys(rows[0] ?? {}) as (keyof SyntheticDatasetRow)[];
      content = [keys.join(','), ...rows.map((r) => keys.map((k) => r[k] ?? '').join(','))].join('\r\n');
    }
    const blob = new Blob([content], { type: ext === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Slaughterbot_v5_Mode${mode}_Seed${seed}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const closurePass = closureError < 0.01;
  const tpaPass = tpaError < 0.01;

  return (
    <div className="space-y-5">
      {/* Parameter Console */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Live Gaussian Copula Dataset Generator (Modes A–H)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {MODE_DESCRIPTIONS[mode]} · Exact match to <code className="font-mono">meat_generator.py</code>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSeed((s) => (s + 17) % 10000)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              New Seed
            </button>
            <button
              type="button"
              onClick={() => downloadFile('csv')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={() => downloadFile('json')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              JSON
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-300">Mode</span>
            <select
              value={mode}
              onChange={(e) => {
                setMode(e.target.value as GenMode);
                setPage(0);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {(Object.keys(MODE_DESCRIPTIONS) as GenMode[]).map((m) => (
                <option key={m} value={m}>
                  Mode {m} — {MODE_DESCRIPTIONS[m].split('(')[0].trim()}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-300">Species</span>
            <select
              disabled={mode === 'C' || mode === 'D'}
              value={mode === 'C' ? 'sheep' : mode === 'D' ? 'goat' : species}
              onChange={(e) => {
                setSpecies(e.target.value as 'mixed' | 'sheep' | 'goat');
                setPage(0);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="mixed">Mixed (Sheep + Goat)</option>
              <option value="sheep">Sheep only</option>
              <option value="goat">Goat only</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-300">Samples (10–2000)</span>
            <input
              type="number"
              min={10}
              max={2000}
              value={count}
              onChange={(e) => setCount(Number(e.target.value) || 240)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-300">Seed</span>
            <input
              type="number"
              min={0}
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value) || 0)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Noise</span>
              <span className="font-mono tabular-nums">{(noise * (mode === 'F' ? 3 : 1)).toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0}
              max={3}
              step={0.1}
              value={noise}
              onChange={(e) => setNoise(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Missingness</span>
              <span className="font-mono tabular-nums">{Math.round(Math.max(missingness, mode === 'H' ? 0.3 : 0) * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.8}
              step={0.05}
              value={missingness}
              onChange={(e) => setMissingness(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Latent Correlation</span>
              <span className="font-mono tabular-nums">{(mode === 'G' ? 0 : correlation).toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              disabled={mode === 'G'}
              value={mode === 'G' ? 0 : correlation}
              onChange={(e) => setCorrelation(Number(e.target.value))}
              className="w-full accent-cyan-500 disabled:opacity-40"
            />
          </label>

          <div className="flex items-end gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setView('charts')}
              className={`flex-1 rounded-md py-1.5 text-xs font-medium ${
                view === 'charts' ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-600 dark:text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Charts &amp; Checks
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={`flex-1 rounded-md py-1.5 text-xs font-medium ${
                view === 'table' ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-600 dark:text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Data Table
            </button>
          </div>
        </div>
      </div>

      {/* Live Verification KPI Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="text-slate-500 dark:text-slate-400">Composition Closure (= 100%)</div>
          <div className="mt-1 flex items-center justify-between font-mono">
            <span className={`inline-flex items-center gap-1 font-semibold ${closurePass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
              {closurePass ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
              {closurePass ? 'PASS' : 'FAIL'}
            </span>
            <span className="tabular-nums text-slate-700 dark:text-slate-200">err {closureError.toExponential(1)}</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="text-slate-500 dark:text-slate-400">TPA Chewiness Identity</div>
          <div className="mt-1 flex items-center justify-between font-mono">
            <span className={`inline-flex items-center gap-1 font-semibold ${tpaPass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
              {tpaPass ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
              {tpaPass ? 'PASS' : 'FAIL'}
            </span>
            <span className="tabular-nums text-slate-700 dark:text-slate-200">err {tpaError.toExponential(1)}</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="text-slate-500 dark:text-slate-400">Tier Distribution (A / B / C)</div>
          <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
            {tierCounts[0]} · {tierCounts[1]} · {tierCounts[2]}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Sample #0 Quick Link</div>
            <div className="mt-0.5 font-mono text-xs text-slate-900 dark:text-white">
              {rows[0]?.species} · {rows[0]?.fat_pct.toFixed(1)}% fat
            </div>
          </div>
          {rows[0] && (
            <button
              type="button"
              onClick={() => onSendRowToLabs(rows[0], seed)}
              className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
            >
              <Send className="h-3 w-3" />
              To Sound
            </button>
          )}
        </div>
      </div>

      {/* Charts or Table */}
      {view === 'charts' ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              Pearson Correlation Matrix (6×6)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-1 text-center font-mono text-[11px] tabular-nums">
                <thead>
                  <tr>
                    <th className="p-1" />
                    {CORR_COLS.map((c) => (
                      <th key={String(c.key)} className="p-1 font-medium text-slate-500 dark:text-slate-400">
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CORR_COLS.map((rowC) => (
                    <tr key={String(rowC.key)}>
                      <th className="p-1 text-right font-medium text-slate-500 dark:text-slate-400">{rowC.label}</th>
                      {CORR_COLS.map((colC) => {
                        const r = pearsonCorr(rows, rowC.key, colC.key);
                        const bg =
                          r === null
                            ? 'transparent'
                            : r >= 0
                              ? `rgba(6, 182, 212, ${Math.min(0.85, Math.abs(r) * 0.78 + 0.08)})`
                              : `rgba(244, 63, 94, ${Math.min(0.85, Math.abs(r) * 0.78 + 0.08)})`;
                        return (
                          <td
                            key={String(colC.key)}
                            style={{ backgroundColor: bg }}
                            className={`rounded p-2 font-medium ${r !== null && Math.abs(r) > 0.45 ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}
                          >
                            {r === null ? '—' : r.toFixed(2)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Cyan = positive correlation · Rose = negative correlation. Switch to Mode G to see latent correlation drop toward zero.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Variable Distribution</h4>
              <select
                value={String(histVar)}
                onChange={(e) => setHistVar(e.target.value as keyof SyntheticDatasetRow)}
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {HIST_VARS.map((v) => (
                  <option key={String(v.key)} value={String(v.key)}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histogramData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: 8,
                      color: '#f8fafc',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <select
              value={filterSpecies}
              onChange={(e) => {
                setFilterSpecies(e.target.value as 'all' | 'sheep' | 'goat');
                setPage(0);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">All species ({rows.length})</option>
              <option value="sheep">Sheep only</option>
              <option value="goat">Goat only</option>
            </select>
            <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40 dark:border-slate-700"
              >
                Prev
              </button>
              <span>
                {page * pageSize + 1}–{Math.min((page + 1) * pageSize, filteredRows.length)} / {filteredRows.length}
              </span>
              <button
                type="button"
                disabled={(page + 1) * pageSize >= filteredRows.length}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40 dark:border-slate-700"
              >
                Next
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left font-mono text-[11px] tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-2">Action</th>
                  <th className="py-2 pr-2">ID</th>
                  <th className="py-2 pr-2">Species</th>
                  <th className="py-2 pr-2">Fat %</th>
                  <th className="py-2 pr-2">Marbling</th>
                  <th className="py-2 pr-2">Cartilage</th>
                  <th className="py-2 pr-2">Bone</th>
                  <th className="py-2 pr-2">pH</th>
                  <th className="py-2 pr-2">WBSF</th>
                  <th className="py-2 pr-2">Drip</th>
                  <th className="py-2">Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {pageRows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="py-1.5 pr-2">
                      <button
                        type="button"
                        onClick={() => onSendRowToLabs(r, seed)}
                        className="rounded bg-cyan-500/15 px-2 py-0.5 font-sans text-[10px] font-semibold text-cyan-700 hover:bg-cyan-500/25 dark:text-cyan-300"
                      >
                        Send
                      </button>
                    </td>
                    <td className="py-1.5 pr-2">#{r.id}</td>
                    <td className="py-1.5 pr-2 font-sans">{r.species}</td>
                    <td className="py-1.5 pr-2">{r.fat_pct.toFixed(2)}</td>
                    <td className="py-1.5 pr-2">{r.marbling_fat_pct.toFixed(2)}</td>
                    <td className="py-1.5 pr-2">{r.cartilage_pct.toFixed(2)}</td>
                    <td className="py-1.5 pr-2">{r.bone_pct.toFixed(2)}</td>
                    <td className="py-1.5 pr-2">{r.pH.toFixed(2)}</td>
                    <td className="py-1.5 pr-2">{r.WBSF.toFixed(1)}</td>
                    <td className="py-1.5 pr-2">{r.drip_loss.toFixed(2)}</td>
                    <td className="py-1.5 font-sans">{formatTier(r.tier)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
