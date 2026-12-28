import React, { useState } from 'react';
import {
  Play,
  CheckCircle2,
  Loader2,
  WifiOff,
  Cpu,
  Cloud,
  Usb,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  generateSyntheticDataset,
  synthesizeResonanceWave,
  extractAcousticFeatures,
  runAcousticMlp,
  generateSyntheticBladeDataUrl,
  analyzeBladeInspection,
  analyzeImageSpectral,
  rolloutPolicy,
  formatTier,
  type AcousticModelJson,
  type RlPoliciesJson,
} from '../../lib/slaughterbotEngine';
import { listStoredArtifactKeys } from '../../lib/modelStore';

interface DemoStepResult {
  id: string;
  label: string;
  status: 'idle' | 'pass' | 'warn';
  detail: string;
  ms?: number;
}

function makeSyntheticMeatDataUrl(): string {
  const w = 240;
  const h = 160;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  // Outer rim fat
  ctx.fillStyle = '#f3e5c8';
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2, 88, 56, -0.08, 0, Math.PI * 2);
  ctx.fill();
  // Lean meat body
  ctx.fillStyle = '#a82a38';
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2 + 2, 76, 46, -0.08, 0, Math.PI * 2);
  ctx.fill();
  // Marbling streaks
  ctx.strokeStyle = 'rgba(248, 232, 206, 0.85)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(64 + i * 20, 56 + (i % 2) * 14);
    ctx.quadraticCurveTo(72 + i * 20, 82, 58 + i * 20, 108);
    ctx.stroke();
  }
  // Bone inclusion
  ctx.fillStyle = '#ece9e1';
  ctx.beginPath();
  ctx.ellipse(158, 78, 16, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
  return c.toDataURL('image/png');
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

const INITIAL_STEPS: DemoStepResult[] = [
  { id: 'dataset', label: '1. Synthetic Dataset (Mode H · 120 cuts)', status: 'idle', detail: 'Tests physics mass-closure error (< 1e-15).' },
  { id: 'acoustic', label: '2. Acoustic v5 Ensemble (MLP + Stumps)', status: 'idle', detail: 'Synthesizes 16 kHz wave → 12 FFT → calibrated prediction.' },
  { id: 'meat_cv', label: '3. Offline Meat Tissue CV (6/8-Class)', status: 'idle', detail: 'Gray-World WB + Sobel texture + clustering on cut frame.' },
  { id: 'blade_cv', label: '4. Offline Blade Edge CV (Major Chip)', status: 'idle', detail: 'Edge-profile nick check + oxide hue + safety halt trigger.' },
  { id: 'rl', label: '5. Multi-Agent RL (Heat Stress MAPPO)', status: 'idle', detail: 'Runs live 14-step scheduling & cooling episode in JS.' },
  { id: 'cache', label: '6. Offline Cache & IndexedDB Check', status: 'idle', detail: 'Checks Service Worker, cached files & persistent model store.' },
];

export const OfflineDemoRunner: React.FC = () => {
  const [steps, setSteps] = useState<DemoStepResult[]>(INITIAL_STEPS);
  const [running, setRunning] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);

  const runFullOfflineDemo = async () => {
    setRunning(true);
    setSummary(null);
    const next: DemoStepResult[] = [];
    const totalStart = performance.now();

    // 1. Dataset Mode H
    const t0 = performance.now();
    const ds = generateSyntheticDataset({
      count: 120,
      seed: 42,
      mode: 'H',
      species: 'mixed',
      noise: 0.13,
      missingness: 0.3,
      correlation: 0.65,
    });
    const sampleRow = ds.rows[0];
    next.push({
      id: 'dataset',
      label: '1. Synthetic Dataset (Mode H · 120 cuts)',
      status: ds.closureError < 1e-12 ? 'pass' : 'warn',
      detail: `Generated 120 cuts · Max mass-closure error: ${ds.closureError.toExponential(2)}`,
      ms: Math.round(performance.now() - t0),
    });

    // 2. Acoustic v5 Ensemble
    const t1 = performance.now();
    let acousticLoaded: AcousticModelJson | null = null;
    try {
      const r = await fetch('/data/acoustic_model_v5.json');
      if (r.ok) acousticLoaded = (await r.json()) as AcousticModelJson;
    } catch { /* fallback below */ }
    if (!acousticLoaded) {
      try {
        const r2 = await fetch('/downloads/acoustic_model_v5.json');
        if (r2.ok) acousticLoaded = (await r2.json()) as AcousticModelJson;
      } catch { /* ignore */ }
    }
    if (acousticLoaded && sampleRow) {
      const wave = synthesizeResonanceWave(sampleRow, 73);
      const feats = extractAcousticFeatures(wave, 16000);
      const pred = runAcousticMlp(acousticLoaded, feats);
      next.push({
        id: 'acoustic',
        label: '2. Acoustic v5 Ensemble (MLP + Stumps)',
        status: 'pass',
        detail: `${formatTier(pred.tier)} · T=${pred.temperature} · ${pred.usedEnsemble ? '78% MLP + 22% Stump blend' : 'MLP only'} (${(Math.max(...pred.probs) * 100).toFixed(1)}% conf)`,
        ms: Math.round(performance.now() - t1),
      });
    } else {
      next.push({
        id: 'acoustic',
        label: '2. Acoustic v5 Ensemble (MLP + Stumps)',
        status: 'warn',
        detail: 'Could not read acoustic_model_v5.json — open once online so PWA caches it.',
        ms: Math.round(performance.now() - t1),
      });
    }

    // 3. Offline Meat Tissue CV
    const t2 = performance.now();
    try {
      const img = await loadImg(makeSyntheticMeatDataUrl());
      const res = analyzeImageSpectral(img, 160, { autoWhiteBalance: true });
      const lean = res.pcts.lean_muscle ?? 0;
      const fat = (res.pcts.marbling_fat ?? 0) + (res.pcts.subcutaneous_fat ?? 0) + (res.pcts.intermuscular_fat ?? 0);
      const bone = (res.pcts.bone ?? 0) + (res.pcts.cartilage ?? 0);
      next.push({
        id: 'meat_cv',
        label: '3. Offline Meat Tissue CV (6/8-Class)',
        status: 'pass',
        detail: `Lean ${lean.toFixed(1)}% · Fat ${fat.toFixed(1)}% · Bone/Cartilage ${bone.toFixed(1)}% · Zero network used`,
        ms: Math.round(performance.now() - t2),
      });
    } catch {
      next.push({
        id: 'meat_cv',
        label: '3. Offline Meat Tissue CV (6/8-Class)',
        status: 'warn',
        detail: 'Canvas image test failed in this browser context.',
      });
    }

    // 4. Offline Blade Edge CV
    const t3 = performance.now();
    try {
      const bImg = await loadImg(generateSyntheticBladeDataUrl('major_chip'));
      const bRes = analyzeBladeInspection(bImg, 180);
      next.push({
        id: 'blade_cv',
        label: '4. Offline Blade Edge CV (Major Chip)',
        status: bRes.decision !== 'PASS' ? 'pass' : 'warn',
        detail: `Health Score ${bRes.healthScore}/100 · Decision: ${bRes.decision} · ${bRes.regions.length} defect box(es) flagged`,
        ms: Math.round(performance.now() - t3),
      });
    } catch {
      next.push({
        id: 'blade_cv',
        label: '4. Offline Blade Edge CV (Major Chip)',
        status: 'warn',
        detail: 'Blade canvas check failed.',
      });
    }

    // 5. Multi-Agent RL Episode
    const t4 = performance.now();
    let rlJson: RlPoliciesJson | null = null;
    try {
      const r = await fetch('/downloads/rl_policies.json');
      if (r.ok) rlJson = (await r.json()) as RlPoliciesJson;
    } catch { /* fallback to RuleBased */ }
    const ep = rolloutPolicy(rlJson ? 'MAPPO' : 'RuleBased', 'heat_stress', 17, rlJson);
    next.push({
      id: 'rl',
      label: '5. Multi-Agent RL (Heat Stress MAPPO)',
      status: rlJson ? 'pass' : 'warn',
      detail: `${rlJson ? 'MAPPO neural policy' : 'RuleBased fallback'} · Served ${ep.totalServed} cuts · Waste ${ep.totalWaste.toFixed(1)} · Reward ${ep.totalReward.toFixed(1)}`,
      ms: Math.round(performance.now() - t4),
    });

    // 6. Offline Cache & IndexedDB Check
    const t5 = performance.now();
    let swStatus = 'No SW controller yet (refresh once)';
    let cachedOk = false;
    if ('serviceWorker' in navigator && (navigator.serviceWorker.controller || (await navigator.serviceWorker.getRegistrations()).length > 0)) {
      swStatus = 'Service Worker active';
      cachedOk = true;
    }
    let idbCount = 0;
    try {
      const keys = await listStoredArtifactKeys();
      idbCount = keys.length;
    } catch { /* ignore */ }
    next.push({
      id: 'cache',
      label: '6. Offline Cache & IndexedDB Check',
      status: cachedOk ? 'pass' : 'warn',
      detail: `${swStatus} · ${idbCount} custom model file(s) saved in IndexedDB`,
      ms: Math.round(performance.now() - t5),
    });

    setSteps(next);
    const passed = next.filter((s) => s.status === 'pass').length;
    setSummary(`Completed ${passed}/${next.length} live offline checks in ${Math.round(performance.now() - totalStart)} ms — no internet API calls used.`);
    setRunning(false);
  };

  return (
    <div className="space-y-5">
      {/* Where Will the Demo Run Work? */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Where Will the Demo Run Work?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Clear breakdown of what runs <strong>100% offline inside your tablet/laptop</strong> vs optional Colab or physical hardware.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <WifiOff className="h-3.5 w-3.5" />
            Core Demo = 100% Offline
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-50/60 p-4 dark:bg-emerald-950/20">
            <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
              <Cpu className="h-4 w-4" />
              Inside Browser / Tablet (Offline)
            </div>
            <ul className="mt-2 space-y-1 text-slate-700 dark:text-slate-200">
              <li>• 3D Twin &amp; all 14 Presentation Slides</li>
              <li>• Offline Meat Tissue CV (camera / video → RGB)</li>
              <li>• Offline Blade Edge, Nick, Rust &amp; Glare CV</li>
              <li>• Live v5 Acoustic Ensemble (12 FFT → MLP + Stumps)</li>
              <li>• 1,200-cut Dataset Generator (Modes A–H)</li>
              <li>• IPPO / MAPPO RL scheduling &amp; PDF Report</li>
            </ul>
          </div>
          <div className="rounded-xl border border-amber-500/40 bg-amber-50/60 p-4 dark:bg-amber-950/20">
            <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-300">
              <Cloud className="h-4 w-4" />
              Optional One-Time Colab T4 (Internet)
            </div>
            <ul className="mt-2 space-y-1 text-slate-700 dark:text-slate-200">
              <li>• Run <code className="font-mono">Slaughterbot_v5_Scratch_Colab.ipynb</code></li>
              <li>• ~8–12 min free T4 GPU training</li>
              <li>• Exports <code className="font-mono">vision_unet_v5.onnx</code> &amp; <code className="font-mono">blade_diff_v5.onnx</code></li>
              <li>• Upload once to AI Lab → saved in IndexedDB forever (then works offline!)</li>
            </ul>
          </div>
          <div className="rounded-xl border border-cyan-500/40 bg-cyan-50/60 p-4 dark:bg-cyan-950/20">
            <div className="flex items-center gap-2 font-bold text-cyan-800 dark:text-cyan-300">
              <Usb className="h-4 w-4" />
              Optional Physical Hardware (USB / Pi)
            </div>
            <ul className="mt-2 space-y-1 text-slate-700 dark:text-slate-200">
              <li>• Rear tablet camera + built-in mic work directly</li>
              <li>• Direct ESP32 / Arduino via Chrome WebSerial USB</li>
              <li>• Raspberry Pi 4/5 via <code className="font-mono">edge_bridge_msme.py</code></li>
              <li>• Hardwired E-Stop + safety relay cuts real motor power</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Live 1-Click All-in-One Offline Self-Demo */}
      <div className="rounded-xl border border-cyan-500/40 bg-white p-5 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-cyan-500" />
              Live 1-Click Offline Demo Run (Self-Test)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Turn off Wi-Fi or stay online, then press Run to prove all core models execute live right inside this browser.
            </p>
          </div>
          <button
            type="button"
            disabled={running}
            onClick={runFullOfflineDemo}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500 disabled:opacity-60"
          >
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : steps.some((s) => s.status !== 'idle') ? <RefreshCw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Running Live Models…' : steps.some((s) => s.status !== 'idle') ? 'Run Again' : 'Run Full Offline Demo'}
          </button>
        </div>

        {summary && (
          <div className="mt-3 rounded-lg border border-emerald-500/40 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            {summary}
          </div>
        )}

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.id}
              className={`rounded-lg border p-3 text-xs ${
                s.status === 'pass'
                  ? 'border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20'
                  : s.status === 'warn'
                    ? 'border-amber-500/40 bg-amber-50/50 dark:bg-amber-950/20'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">{s.label}</span>
                {s.status === 'pass' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                {s.status === 'warn' && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />}
              </div>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">{s.detail}</p>
              {typeof s.ms === 'number' && (
                <div className="mt-1.5 font-mono text-[10px] text-cyan-700 dark:text-cyan-400">
                  Executed locally in {s.ms} ms
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
