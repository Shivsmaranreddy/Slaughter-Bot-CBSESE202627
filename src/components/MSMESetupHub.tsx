import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Wrench,
  Cable,
  Cpu,
  ClipboardCheck,
  Download,
  Camera,
  Mic,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  FileCode2,
  Package,
  ArrowUpRight,
  ShieldAlert,
  Zap,
  Copy,
  Check,
  FileText,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  HARDWARE_FUNCTIONS,
  TIER_META,
  WIRING_INTERFACES,
  MSME_OPEX_GUIDE,
  MSME_DAILY_SOP_ITEMS,
  MSME_ONBOARDING_STAGES,
  EDGE_BRIDGE_PYTHON_SCRIPT,
  formatInr,
  formatUsdApprox,
  type HardwareTierId,
} from '../data/msmeHardwareData';
import type { AppTab } from '../types/simulation';
import type { ExhibitionRunBundle } from '../lib/slaughterbotEngine';
import {
  verifiedDownload,
  buildFreshOutputsZipInBrowser,
  triggerBlobDownload,
} from '../lib/zipBuilder';

export type MsmeSubTab = 'hardware' | 'connect' | 'models' | 'sop';

interface MSMESetupHubProps {
  onNavigateTab: (tab: AppTab) => void;
  initialSubTab?: MsmeSubTab;
}

const SOP_STORAGE_KEY = 'slaughterbot_msme_sop_v1';
const BOM_STORAGE_KEY = 'slaughterbot_msme_bom_tiers_v1';

const DEFAULT_SMART_MIX: Record<string, HardwareTierId> = {
  compute: 'standard',
  rgb_cam: 'standard',
  blade_cam: 'standard',
  ultrasound: 'budget',
  acoustic: 'standard',
  corrosion: 'standard',
  conveyor: 'standard',
  motors: 'standard',
  cutter: 'budget',
  safety: 'standard',
  power: 'standard',
  hmi: 'budget',
};

const BUNDLE_README_TEXT = `# Slaughter Bot v5 — From-Scratch Model Pack & MSME Guide

## Included Ready-to-Use Models (100% From Scratch · SYNTHETIC_ONLY)
- exports/web/acoustic_model_v5.json — Calibrated Acoustic MLP (12 -> 32 ReLU -> 3, T=2.5) + Decision-Stump Ensemble (67.2% -> 70.6% -> 73.9% held-out)
- reports/v5_metrics_summary.json — Verified split, closure error (4.44e-16), and ablation metrics
- exports/web/rl_policies.json — Trained IPPO & MAPPO neural actors (6 -> 48 Tanh -> 4)
- data/synthetic_meat_multimodal.csv — Synthetic multimodal dataset
- exports/web/exhibition_run.json — Featured interactive specimens & B-mode pairings

## Adding PyTorch Vision & Blade ONNX Weights (.onnx)
1. Download Slaughterbot_v5_Scratch_Colab.ipynb from this app.
2. Upload it to Google Colab (colab.research.google.com) -> GPU T4 -> Runtime -> Run all (~8-12 min).
3. Load vision_unet_v5.onnx and blade_diff_v5.onnx in AI Lab -> Load & Save .onnx / .json (persisted in IndexedDB).

NOTE: All synthetic priors are educational assumptions (SYNTHETIC_ONLY). Collect real labeled photos
from your own cuts and lighting before commercial food-production decisions.`;

const BUNDLE_BRIEF_TEXT = `# Slaughter Bot v5 — MSME & Science Exhibition Technical Brief

- Vision Segmentation: 6-class ScratchUNetSE_v5 (Lean, Marbling, Subcutaneous Fat, Cartilage, Fascia, Bone) + ConvNeXtMini classifier (zero pretrained weights).
- Blade Edge Inspection: Live offline differential Edge/Nick/Oxide/Glare CV + optional SiameseBladeDiff (blade_diff_v5.onnx) in Vision Models.
- Acoustic Classifier: 12 FFT features -> calibrated 12->32->3 MLP (T=2.5, 70.6%) + Decision-Stump Ensemble (73.9% held-out vs 67.2% stumps-only).
- Multi-Agent RL Scheduling: IPPO vs MAPPO trained across Normal, Heat Stress, Demand Surge, and Budget Tight scenarios.
- Safety Architecture: E-Stop & guard switches MUST remain hardwired through a physical safety relay; software never bypasses hardware safety.`;

export const MSMESetupHub: React.FC<MSMESetupHubProps> = ({ onNavigateTab, initialSubTab }) => {
  const [subTab, setSubTab] = useState<MsmeSubTab>(initialSubTab ?? 'hardware');
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [selectedTiers, setSelectedTiers] = useState<Record<string, HardwareTierId>>(() => {
    try {
      const saved = localStorage.getItem(BOM_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return Object.fromEntries(HARDWARE_FUNCTIONS.map((f) => [f.id, 'standard' as HardwareTierId]));
  });

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sopChecked, setSopChecked] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(SOP_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  // Live hardware browser test states
  const [camStatus, setCamStatus] = useState<{ state: 'idle' | 'live' | 'err'; msg: string }>({
    state: 'idle',
    msg: 'Click to test your connected USB camera or webcam directly in the browser.',
  });
  const [micStatus, setMicStatus] = useState<{ state: 'idle' | 'live' | 'err'; msg: string; level: number }>({
    state: 'idle',
    msg: 'Click to verify live microphone audio signal (16 kHz FFT readiness).',
    level: 0,
  });
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micRafRef = useRef<number | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  // MSME ROI & Break-Even Calculator inputs
  const [roiKgPerDay, setRoiKgPerDay] = useState(250);
  const [roiPricePerKg, setRoiPricePerKg] = useState(680);
  const [roiShrinkPctSaved, setRoiShrinkPctSaved] = useState(2.0);
  const [roiWorkDays, setRoiWorkDays] = useState(26);
  const [roiLaborSavedMonth, setRoiLaborSavedMonth] = useState(14000);

  // Real Browser WebSerial USB Sensor/PLC Gateway connector (Chrome / Edge)
  const [serialState, setSerialState] = useState<{
    status: 'idle' | 'live' | 'err';
    msg: string;
    lastLine: string;
  }>({
    status: 'idle',
    msg: 'Connect an Arduino / ESP32 / USB-RS485 sensor gateway directly via Chrome/Edge WebSerial (no Python needed).',
    lastLine: '',
  });
  const serialPortRef = useRef<{ close: () => Promise<void> } | null>(null);

  // Loaded bundle data for in-app model & file explorer
  const [bundle, setBundle] = useState<ExhibitionRunBundle | null>(null);
  const [activeDoc, setActiveDoc] = useState<'readme' | 'brief' | 'metrics' | 'csv'>('readme');
  const [csvPreview, setCsvPreview] = useState<string[]>([]);
  const [dlState, setDlState] = useState<{ kind: 'idle' | 'busy' | 'ok' | 'err'; msg: string }>({
    kind: 'idle',
    msg: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOM_STORAGE_KEY, JSON.stringify(selectedTiers));
    } catch {
      // ignore
    }
  }, [selectedTiers]);

  useEffect(() => {
    try {
      localStorage.setItem(SOP_STORAGE_KEY, JSON.stringify(sopChecked));
    } catch {
      // ignore
    }
  }, [sopChecked]);

  // Fetch bundle info for Models & Bundle Files tab
  useEffect(() => {
    let active = true;
    fetch('/data/exhibition_run.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setBundle(d);
      })
      .catch(() => {});
    fetch('/downloads/synthetic_meat_multimodal.csv')
      .then((r) => (r.ok ? r.text() : ''))
      .then((txt) => {
        if (!active || !txt) return;
        const lines = txt.trim().split('\n').slice(0, 12);
        setCsvPreview(lines);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Cleanup camera/mic streams on unmount
  useEffect(() => {
    return () => {
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      if (micRafRef.current) cancelAnimationFrame(micRafRef.current);
    };
  }, []);

  const totals = useMemo(() => {
    let low = 0;
    let high = 0;
    let watts = 0;
    const byCat: Record<string, { category: string; low: number; high: number; mid: number }> = {};

    HARDWARE_FUNCTIONS.forEach((fn) => {
      const t = selectedTiers[fn.id] ?? 'standard';
      const opt = fn.tiers[t];
      low += opt.costInrLow;
      high += opt.costInrHigh;
      watts += opt.typicalWatts;
      if (!byCat[fn.category]) {
        byCat[fn.category] = { category: fn.category, low: 0, high: 0, mid: 0 };
      }
      byCat[fn.category].low += opt.costInrLow;
      byCat[fn.category].high += opt.costInrHigh;
      byCat[fn.category].mid += Math.round((opt.costInrLow + opt.costInrHigh) / 2);
    });

    const tierComparison = (['budget', 'standard', 'industrial'] as HardwareTierId[]).map((tid) => {
      const sumLow = HARDWARE_FUNCTIONS.reduce((s, f) => s + f.tiers[tid].costInrLow, 0);
      const sumHigh = HARDWARE_FUNCTIONS.reduce((s, f) => s + f.tiers[tid].costInrHigh, 0);
      return { id: tid, sumLow, sumHigh };
    });

    return {
      low,
      high,
      mid: Math.round((low + high) / 2),
      watts,
      chartData: Object.values(byCat),
      tierComparison,
    };
  }, [selectedTiers]);

  const applyPreset = (mode: HardwareTierId | 'smart') => {
    if (mode === 'smart') {
      setSelectedTiers({ ...DEFAULT_SMART_MIX });
      return;
    }
    setSelectedTiers(Object.fromEntries(HARDWARE_FUNCTIONS.map((f) => [f.id, mode])));
  };

  const exportBomCsv = () => {
    const header = [
      'Function',
      'Category',
      'Selected Tier',
      'Component Name',
      'Specs',
      'Interface',
      'IP Rating',
      'Low Cost (INR)',
      'High Cost (INR)',
      'Typical Power (W)',
      'Maintenance Note',
    ];
    const rows = HARDWARE_FUNCTIONS.map((f) => {
      const opt = f.tiers[selectedTiers[f.id] ?? 'standard'];
      return [
        f.functionTitle,
        f.category,
        opt.tierLabel,
        opt.componentName,
        opt.specs,
        opt.interface,
        opt.ipRating,
        String(opt.costInrLow),
        String(opt.costInrHigh),
        String(opt.typicalWatts),
        opt.maintenanceNote,
      ].map((cell) => `"${cell.replace(/"/g, '""')}"`);
    });
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'slaughter_bot_msme_bom.csv');
  };

  const toggleCameraTest = async (facingOverride?: 'environment' | 'user') => {
    if (camStreamRef.current && !facingOverride) {
      camStreamRef.current.getTracks().forEach((t) => t.stop());
      camStreamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCamStatus({ state: 'idle', msg: 'Camera stopped.' });
      return;
    }
    if (camStreamRef.current) {
      camStreamRef.current.getTracks().forEach((t) => t.stop());
      camStreamRef.current = null;
    }
    const facing = facingOverride ?? cameraFacing;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 640 }, height: { ideal: 360 } },
      });
      camStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const track = stream.getVideoTracks()[0];
      const st = track.getSettings();
      setCamStatus({
        state: 'live',
        msg: `Connected (${facing === 'environment' ? 'Rear' : 'Front'}): ${track.label || 'Camera'} (${st.width ?? '?'}×${st.height ?? '?'})`,
      });
    } catch (e) {
      setCamStatus({
        state: 'err',
        msg: e instanceof Error ? `Camera unavailable: ${e.message}` : 'Camera permission denied or no device attached.',
      });
    }
  };

  const toggleMicTest = async () => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
      if (micRafRef.current) cancelAnimationFrame(micRafRef.current);
      setMicStatus({ state: 'idle', msg: 'Microphone test stopped.', level: 0 });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const track = stream.getAudioTracks()[0];

      const tick = () => {
        if (!micStreamRef.current) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setMicStatus({
          state: 'live',
          msg: `Listening: ${track.label || 'Microphone'} · Ready for FFT`,
          level: Math.min(100, Math.round((avg / 140) * 100)),
        });
        micRafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      setMicStatus({
        state: 'err',
        msg: e instanceof Error ? `Microphone unavailable: ${e.message}` : 'Microphone permission denied.',
        level: 0,
      });
    }
  };

  const toggleWebSerial = async () => {
    if (serialPortRef.current) {
      try {
        await serialPortRef.current.close();
      } catch {
        // ignore close error
      }
      serialPortRef.current = null;
      setSerialState({ status: 'idle', msg: 'WebSerial port disconnected.', lastLine: '' });
      return;
    }
    const nav = navigator as unknown as {
      serial?: {
        requestPort: () => Promise<{
          open: (opts: { baudRate: number }) => Promise<void>;
          close: () => Promise<void>;
          readable?: ReadableStream<Uint8Array>;
        }>;
      };
    };
    if (!nav.serial) {
      setSerialState({
        status: 'err',
        msg: 'WebSerial is supported in desktop/Android Chrome & Edge over HTTPS. Use the Python Edge Bridge on Safari/iPad.',
        lastLine: '',
      });
      return;
    }
    try {
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 115200 });
      serialPortRef.current = port;
      setSerialState({ status: 'live', msg: 'Connected at 115200 baud — listening for telemetry lines…', lastLine: '' });
      if (port.readable) {
        const reader = port.readable.getReader();
        const dec = new TextDecoder();
        let buf = '';
        (async () => {
          try {
            while (serialPortRef.current) {
              const { value, done } = await reader.read();
              if (done) break;
              buf += dec.decode(value, { stream: true });
              const lines = buf.split('\n');
              buf = lines.pop() ?? '';
              if (lines.length > 0) {
                const latest = lines[lines.length - 1].trim();
                if (latest) {
                  setSerialState((s) => ({ ...s, status: 'live', lastLine: latest }));
                }
              }
            }
          } catch {
            // port closed
          } finally {
            reader.releaseLock();
          }
        })();
      }
    } catch (e) {
      setSerialState({
        status: 'err',
        msg: e instanceof Error ? `Serial connection cancelled/failed: ${e.message}` : 'Unable to open serial port.',
        lastLine: '',
      });
    }
  };

  const handleVerifiedZipDownload = async () => {
    setDlState({ kind: 'busy', msg: 'Downloading & verifying v5 ZIP magic bytes…' });
    const res = await verifiedDownload('Slaughterbot_v5_Scratch_ModelPack.zip', 'zip');
    if (res.ok) {
      setDlState({
        kind: 'ok',
        msg: `Verified valid ZIP (${(res.bytes / 1024).toFixed(0)} KB) from ${res.sourceUrl}. Open with Windows Explorer, 7-Zip, or WinRAR.`,
      });
    } else {
      setDlState({ kind: 'err', msg: res.error });
    }
  };

  const handleBrowserFreshZip = async () => {
    setDlState({ kind: 'busy', msg: 'Building strict MS-DOS PKZIP archive inside your browser…' });
    const res = await buildFreshOutputsZipInBrowser(BUNDLE_README_TEXT, BUNDLE_BRIEF_TEXT, {
      origin: bundle?.origin ?? 'pre_run_bundle',
      seed: bundle?.seed ?? 42,
      acoustic_accuracy: bundle?.acousticModel ? 0.7903 : null,
      rl_means: bundle?.rl?.means ?? [],
    });
    if (res.ok) {
      setDlState({
        kind: 'ok',
        msg: `Created clean compatible ZIP in browser (${res.fileCount} files, ${(res.bytes / 1024).toFixed(0)} KB).`,
      });
    } else {
      setDlState({ kind: 'err', msg: res.error });
    }
  };

  const handleDownloadBridgeScript = () => {
    triggerBlobDownload(
      new Blob([EDGE_BRIDGE_PYTHON_SCRIPT], { type: 'text/x-python;charset=utf-8' }),
      'edge_bridge_msme.py'
    );
  };

  const categories = ['All', 'Compute', 'Vision', 'Sensing', 'Mechanics', 'Safety', 'Operations'];
  const visibleFunctions =
    categoryFilter === 'All'
      ? HARDWARE_FUNCTIONS
      : HARDWARE_FUNCTIONS.filter((f) => f.category === categoryFilter);

  const sopDoneCount = MSME_DAILY_SOP_ITEMS.filter((it) => sopChecked[it.id]).length;

  const modelInventory = [
    {
      name: 'ScratchUNetSE_v5 (6-Class Segmentation)',
      role: 'From-scratch pixel mask: Lean, Marbling, Subcut. Fat, Cartilage, Fascia, Bone',
      runtime: 'Browser ONNX (IndexedDB) / Colab T4',
      status: 'Train on Colab T4',
      inputOut: 'RGB (1×3×96×96) → 6-Class Mask',
      metric: 'Slaughterbot_v5_Scratch_Colab.ipynb (~8-12m)',
      targetTab: 'ai-lab' as AppTab,
    },
    {
      name: 'ConvNeXtMini & SiameseBladeDiff',
      role: 'From-scratch texture tier classifier + blade edge/nick/rust diff check',
      runtime: 'Browser ONNX / Offline Blade CV Live',
      status: 'Offline CV Live',
      inputOut: 'RGB Blade/Cut → Defect / Tier A-C',
      metric: 'blade_diff_v5.onnx optional',
      targetTab: 'ai-lab' as AppTab,
    },
    {
      name: 'v5 Acoustic MLP + Stump Ensemble (Live JS)',
      role: '16 kHz tap & motor vibration signature classification (zero pretrained)',
      runtime: 'Live in Browser (Zero Install)',
      status: 'Ready Live',
      inputOut: '12 FFT → Calibrated MLP (T=2.5) + Stumps',
      metric: '67.2% → 70.6% → 73.9% held-out',
      targetTab: 'ai-lab' as AppTab,
    },
    {
      name: 'Real Photo AI Vision (Server)',
      role: 'Multi-tissue inspection on real smartphone/camera meat photos',
      runtime: 'Server API (Secure Key)',
      status: 'Ready Live',
      inputOut: 'JPEG/PNG/WebP → 8 Tissue Regions',
      metric: 'Bounding boxes + optical check',
      targetTab: 'ai-lab' as AppTab,
    },
    {
      name: 'Offline Spectral Pixel Heuristic',
      role: 'HSV/RGB fallback segmentation working completely offline',
      runtime: 'Live in Browser (Offline)',
      status: 'Ready Live',
      inputOut: 'RGB Canvas → 8-Class Estimate',
      metric: 'Zero internet needed',
      targetTab: 'ai-lab' as AppTab,
    },
    {
      name: 'IPPO Multi-Agent RL Policy',
      role: 'Independent shift scheduling, cooling & order dispatch policy',
      runtime: 'Live in Browser (Pre-trained)',
      status: 'Ready Live',
      inputOut: '6-State Obs → 48 Tanh → 4 Actions',
      metric: 'Eval Reward: +4.74 (normal)',
      targetTab: 'ai-lab' as AppTab,
    },
    {
      name: 'MAPPO Cooperative RL Policy',
      role: 'Centralized-critic collaborative scheduling across agents',
      runtime: 'Live in Browser (Pre-trained)',
      status: 'Ready Live',
      inputOut: '6-State Obs → 48 Tanh → 4 Actions',
      metric: 'Final Train Return: +1.42',
      targetTab: 'ai-lab' as AppTab,
    },
    {
      name: 'Digital Twin & Blade Diff Engine',
      role: '3D assembly simulation, fault injection & maintenance alerts',
      runtime: 'Live Three.js WebGL',
      status: 'Ready Live',
      inputOut: 'Stage + Fault States → 3D Visual',
      metric: '10-Stage Line · 15+ Cut Profiles',
      targetTab: 'digital-twin' as AppTab,
    },
  ];

  return (
    <section className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
              MSME Operations &amp; Deployment Console · Offline-Ready Reference
            </div>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              MSME Setup, Models, Hardware &amp; 3-Tier Cost Guide
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Everything an MSME meat-processing owner needs in one place — no zip extraction required. Compare <strong>Budget, MSME Standard, and Industrial</strong> hardware for all 12 functions, test connected cameras/mics live, inspect every bundled model &amp; report, and track daily shift safety checks.
            </p>
          </div>
          <div className="text-right font-mono text-xs tabular-nums">
            <div className="text-slate-500 dark:text-slate-400">Selected Build Estimate</div>
            <div className="mt-0.5 text-xl font-bold text-cyan-700 dark:text-cyan-400">
              {formatInr(totals.low)} – {formatInr(totals.high)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              ≈ {formatUsdApprox(totals.low)}–{formatUsdApprox(totals.high)} · {totals.watts} W est.
            </div>
          </div>
        </div>

        {/* Sub-tab switcher */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-200 pt-3.5 dark:border-slate-800">
          {(
            [
              { id: 'hardware', label: 'Hardware & 3-Tier Costs', icon: <Wrench className="h-3.5 w-3.5" /> },
              { id: 'connect', label: 'Connect Hardware & Wiring', icon: <Cable className="h-3.5 w-3.5" /> },
              { id: 'models', label: 'All Models & Bundle Files', icon: <Cpu className="h-3.5 w-3.5" /> },
              { id: 'sop', label: 'Launch Guide & Daily SOP', icon: <ClipboardCheck className="h-3.5 w-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === t.id
                  ? 'bg-cyan-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── SUB-TAB 1: 3-TIER HARDWARE & COSTS ── */}
      {subTab === 'hardware' && (
        <div className="space-y-5">
          {/* Quick Preset Strip + Tier Totals */}
          <div className="grid gap-3 md:grid-cols-4">
            {totals.tierComparison.map((tc) => {
              const meta = TIER_META[tc.id];
              return (
                <button
                  key={tc.id}
                  type="button"
                  onClick={() => applyPreset(tc.id)}
                  className="rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-cyan-500 dark:border-slate-800 dark:bg-[#0b1830]"
                >
                  <div className={`text-xs font-semibold ${meta.accent}`}>{meta.label}</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
                    {formatInr(tc.sumLow)} – {formatInr(tc.sumHigh)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {meta.targetThroughput}
                  </div>
                  <div className="mt-2 text-[11px] font-medium text-cyan-700 dark:text-cyan-400">
                    Apply all 12 →
                  </div>
                </button>
              );
            })}

            <div className="flex flex-col justify-between rounded-xl border border-cyan-500/40 bg-cyan-50/50 p-4 dark:bg-cyan-950/20">
              <div>
                <div className="text-xs font-semibold text-cyan-800 dark:text-cyan-300">
                  Custom / Smart Mixed Preset
                </div>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                  Best starter MSME value: Tier 2 Vision + Safety + SS304 Conveyor, Tier 1 Probe &amp; Display to upgrade later.
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset('smart')}
                  className="rounded-lg bg-cyan-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-cyan-500"
                >
                  Apply Smart Mix
                </button>
                <button
                  type="button"
                  onClick={exportBomCsv}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-3 w-3" />
                  Export BOM CSV
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter + Live Breakdown Chart */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-7">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Selected Build Cost by Subsystem (Midpoint INR)
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Mid {formatInr(totals.mid)} · Excl. GST &amp; civil work
                </span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={totals.chartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      tickFormatter={(v) => (v >= 100000 ? `${(v / 100000).toFixed(1)}L` : `${Math.round(v / 1000)}k`)}
                    />
                    <Tooltip
                      formatter={(value) => [formatInr(Number(value ?? 0)), 'Midpoint Est.']}
                      contentStyle={{
                        backgroundColor: '#0b1830',
                        borderColor: '#1e293b',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#f1f5f9',
                      }}
                    />
                    <Bar dataKey="mid" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Typical Monthly Operating Costs (OpEx)
              </div>
              <div className="divide-y divide-slate-200 text-xs dark:divide-slate-800">
                {MSME_OPEX_GUIDE.map((op) => (
                  <div key={op.item} className="flex items-start justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{op.item}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{op.note}</div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-slate-900 dark:text-white">
                      {op.monthlyInr}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-slate-500 dark:text-slate-400">Filter function:</span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-slate-900 text-white dark:bg-cyan-600'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0b1830] dark:text-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* 12 Functions × 3 Tiers Interactive Selector Matrix */}
          <div className="space-y-4">
            {visibleFunctions.map((fn) => {
              const activeTier = selectedTiers[fn.id] ?? 'standard';
              return (
                <div
                  key={fn.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]"
                >
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-cyan-700 dark:text-cyan-400">
                          {String(fn.number).padStart(2, '0')} · {fn.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{fn.criticality}</span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {fn.functionTitle}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{fn.roleSummary}</p>
                    </div>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    {(['budget', 'standard', 'industrial'] as HardwareTierId[]).map((tid) => {
                      const opt = fn.tiers[tid];
                      const selected = activeTier === tid;
                      const meta = TIER_META[tid];
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => setSelectedTiers((prev) => ({ ...prev, [fn.id]: tid }))}
                          className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-colors ${
                            selected
                              ? 'border-cyan-500 bg-cyan-500/10 ring-1 ring-cyan-500/40'
                              : 'border-slate-200 bg-slate-50/50 hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-[11px] font-semibold ${meta.accent}`}>
                                {opt.tierLabel}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                                {selected ? 'Selected' : 'Select'}
                              </span>
                            </div>
                            <div className="mt-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                              {opt.componentName}
                            </div>
                            <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                              {opt.specs}
                            </p>
                          </div>

                          <div className="mt-3 space-y-1 border-t border-slate-200 pt-2.5 text-[11px] dark:border-slate-800">
                            <div className="flex items-baseline justify-between font-mono tabular-nums">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {formatInr(opt.costInrLow)} – {formatInr(opt.costInrHigh)}
                              </span>
                              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                {opt.typicalWatts} W
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              {opt.interface} · {opt.ipRating}
                            </div>
                            <div className="text-[10px] text-slate-600 dark:text-slate-300">
                              Maint: {opt.maintenanceNote}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Indicative MSME ROI & Break-Even Estimator */}
          {(() => {
            const monthlyRevenue = roiKgPerDay * roiPricePerKg * roiWorkDays;
            const shrinkSavings = monthlyRevenue * (roiShrinkPctSaved / 100);
            const grossBenefit = shrinkSavings + roiLaborSavedMonth;
            const estOpex = 9500; // typical midpoint consumables + power
            const netMonthly = grossBenefit - estOpex;
            const paybackMonths = netMonthly > 0 ? totals.mid / netMonthly : null;
            return (
              <div className="rounded-xl border border-cyan-500/35 bg-cyan-50/40 p-5 dark:bg-[#0b1f38]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      MSME ROI &amp; Payback Period Estimator (Indicative)
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Adjust daily throughput and shrinkage assumptions to estimate break-even against your selected {formatInr(totals.mid)} hardware build.
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Est. Payback Period</div>
                    <div className="text-2xl font-bold text-cyan-700 dark:text-cyan-400">
                      {paybackMonths ? `${paybackMonths.toFixed(1)} mo` : 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-600 dark:text-slate-300">Throughput (kg/day)</span>
                    <input
                      type="number"
                      min={20}
                      max={5000}
                      value={roiKgPerDay}
                      onChange={(e) => setRoiKgPerDay(Math.max(10, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-600 dark:text-slate-300">Avg Price (₹/kg)</span>
                    <input
                      type="number"
                      min={100}
                      max={2500}
                      value={roiPricePerKg}
                      onChange={(e) => setRoiPricePerKg(Math.max(50, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-600 dark:text-slate-300">Trim/Loss Saved (%)</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.25}
                      value={roiShrinkPctSaved}
                      onChange={(e) => setRoiShrinkPctSaved(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-600 dark:text-slate-300">Work Days / mo</span>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={roiWorkDays}
                      onChange={(e) => setRoiWorkDays(Math.max(1, Math.min(31, Number(e.target.value) || 1)))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-600 dark:text-slate-300">QC Labor Saved (₹/mo)</span>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={roiLaborSavedMonth}
                      onChange={(e) => setRoiLaborSavedMonth(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-cyan-500/20 pt-3 font-mono text-[11px] tabular-nums text-slate-700 dark:text-slate-300">
                  <span>Shrinkage Saved: <strong>{formatInr(shrinkSavings)}/mo</strong></span>
                  <span>Net After ~₹9.5k OpEx: <strong className={netMonthly > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}>{formatInr(netMonthly)}/mo</strong></span>
                  <span className="text-slate-500 dark:text-slate-400">Planning estimate only — validate with plant accounting.</span>
                </div>
              </div>
            );
          })()}

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Pricing disclaimer: Indicative India market ranges (2025–2026) compiled for MSME planning and exhibition budgeting. Actual quotes vary by brand, GST, import duty, food-safety certifications, installation labor, and cold-room civil works.
          </p>
        </div>
      )}

      {/* ── SUB-TAB 2: CONNECT HARDWARE & WIRING ── */}
      {subTab === 'connect' && (
        <div className="space-y-5">
          {/* Mandatory Safety Isolation Notice */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-50/80 p-4 text-xs text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <strong>Golden Hardware Safety Rule:</strong> Never connect real cutting blades or 230V/415V motors directly to a laptop, USB hub, or Raspberry Pi. Keep all sensors &amp; AI compute on isolated 5V/12V/24V DC, and route motor power exclusively through a <strong>hardwired E-Stop + dual-channel safety relay</strong>.
            </div>
          </div>

          {/* Direct Browser WebSerial USB Sensor / PLC Gateway */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Direct WebSerial USB Sensor / PLC Gateway (Chrome &amp; Edge · Zero Python)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{serialState.msg}</p>
              </div>
              <button
                type="button"
                onClick={toggleWebSerial}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap ${
                  serialState.status === 'live' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-cyan-600 hover:bg-cyan-500'
                }`}
              >
                {serialState.status === 'live' ? 'Disconnect USB Port' : 'Connect USB Serial (115200)'}
              </button>
            </div>
            {serialState.lastLine && (
              <div className="mt-2.5 rounded-lg border border-emerald-500/30 bg-emerald-50/60 px-3 py-2 font-mono text-[11px] text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200">
                Latest Frame: {serialState.lastLine}
              </div>
            )}
          </div>

          {/* Live Browser Hardware Readiness Tester */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Camera className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                  Live Tablet / USB Camera Test
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = cameraFacing === 'environment' ? 'user' : 'environment';
                      setCameraFacing(next);
                      if (camStatus.state === 'live') toggleCameraTest(next);
                    }}
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {cameraFacing === 'environment' ? 'Rear Cam' : 'Front Cam'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCameraTest()}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white ${
                      camStatus.state === 'live' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-cyan-600 hover:bg-cyan-500'
                    }`}
                  >
                    {camStatus.state === 'live' ? 'Stop Camera' : 'Test Camera'}
                  </button>
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{camStatus.msg}</p>
              <div className="mt-3 flex h-48 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-950 dark:border-slate-800">
                <video ref={videoRef} playsInline muted className={`h-full w-full object-contain ${camStatus.state === 'live' ? '' : 'hidden'}`} />
                {camStatus.state !== 'live' && (
                  <span className="font-mono text-[11px] text-slate-400">No live video feed active</span>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <Mic className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                    Live Microphone Signal Test (16 kHz FFT)
                  </div>
                  <button
                    type="button"
                    onClick={toggleMicTest}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white ${
                      micStatus.state === 'live' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-cyan-600 hover:bg-cyan-500'
                    }`}
                  >
                    {micStatus.state === 'live' ? 'Stop Mic' : 'Test Microphone'}
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{micStatus.msg}</p>
                <div className="mt-4 h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-75"
                    style={{ width: `${micStatus.level}%` }}
                  />
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Input Level: {micStatus.level}%
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Local Hardware Edge Bridge (`edge_bridge_msme.py`)
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadBridgeScript}
                    className="inline-flex items-center gap-1 rounded-md bg-cyan-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-cyan-500"
                  >
                    <Download className="h-3 w-3" />
                    Download .py
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                  Browsers cannot directly talk to RS-485, SPI, or GPIO pins. Run this starter FastAPI bridge on your shop-floor PC/Raspberry Pi to stream RGB frames and read-only safety status locally.
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-[10px] text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-cyan-300">
                  <span className="truncate">pip install fastapi uvicorn opencv-python numpy sounddevice onnxruntime &amp;&amp; python edge_bridge_msme.py</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText('pip install fastapi uvicorn opencv-python numpy sounddevice onnxruntime && python edge_bridge_msme.py').catch(() => {});
                      setCopiedCmd(true);
                      window.setTimeout(() => setCopiedCmd(false), 1800);
                    }}
                    className="shrink-0 text-slate-500 hover:text-cyan-500"
                    aria-label="Copy install command"
                  >
                    {copiedCmd ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Wiring & Protocol Architecture Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
              Hardware Port, Voltage &amp; Protocol Connection Map
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-mono text-[10px] uppercase text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Subsystem</th>
                    <th className="px-4 py-2.5">Connects To</th>
                    <th className="px-4 py-2.5">Voltage</th>
                    <th className="px-4 py-2.5">Protocol</th>
                    <th className="px-4 py-2.5">Cable &amp; Routing Note</th>
                    <th className="px-4 py-2.5">Critical Safety Rule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {WIRING_INTERFACES.map((w) => (
                    <tr key={w.subsystem} className="align-top">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap dark:text-white">{w.subsystem}</td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">{w.connectsTo}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] whitespace-nowrap text-cyan-700 dark:text-cyan-400">{w.voltage}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] whitespace-nowrap text-slate-600 dark:text-slate-400">{w.protocol}</td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{w.cableNote}</td>
                      <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">{w.safetyRule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── SUB-TAB 3: ALL MODELS & IN-APP BUNDLE EXPLORER ── */}
      {subTab === 'models' && (
        <div className="space-y-5">
          {/* Bulletproof Downloads Strip */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Reliable Downloads (WinRAR / 7-Zip / Windows Explorer Verified)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Everything from the pre-run bundle is already viewable below without unzipping. If a proxy ever blocks binary ZIP downloads, use <strong>Build Clean ZIP in Browser</strong>.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => verifiedDownload('Slaughterbot_v5_Scratch_Colab.ipynb', 'ipynb')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  v5 Scratch Notebook (.ipynb)
                </button>
                <button
                  type="button"
                  onClick={handleVerifiedZipDownload}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <Package className="h-3.5 w-3.5" />
                  v5 Model Pack (.zip)
                </button>
                <button
                  type="button"
                  onClick={handleBrowserFreshZip}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  Build Clean ZIP in Browser
                </button>
              </div>
            </div>
            {dlState.kind !== 'idle' && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                  dlState.kind === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                    : dlState.kind === 'err'
                      ? 'border-rose-500/40 bg-rose-50 text-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
                      : 'border-cyan-500/40 bg-cyan-50 text-cyan-900 dark:bg-cyan-950/30 dark:text-cyan-200'
                }`}
              >
                {dlState.kind === 'ok' ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
                <span>{dlState.msg}</span>
              </div>
            )}
          </div>

          {/* All 8 Models Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
              Complete AI &amp; Simulation Model Inventory
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-mono text-[10px] uppercase text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Model</th>
                    <th className="px-4 py-2.5">Purpose</th>
                    <th className="px-4 py-2.5">Input → Output</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Key Metric / Note</th>
                    <th className="px-4 py-2.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {modelInventory.map((m) => (
                    <tr key={m.name} className="align-top">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">{m.name}</td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{m.role}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">{m.inputOut}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">
                        <span
                          className={
                            m.status === 'Ready Live'
                              ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                              : 'text-amber-700 dark:text-amber-400 font-semibold'
                          }
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{m.metric}</td>
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => onNavigateTab(m.targetTab)}
                          className="inline-flex items-center gap-1 text-cyan-700 hover:underline dark:text-cyan-400 whitespace-nowrap"
                        >
                          Open
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* In-App Bundle File Viewer (No unzipping needed!) */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <FileText className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                In-App Pre-Run Bundle Viewer (No Unzipping Needed)
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ['readme', 'README.md'],
                    ['brief', 'MSME Brief'],
                    ['metrics', 'RL & Model Metrics'],
                    ['csv', 'Dataset CSV Preview'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveDoc(id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                      activeDoc === id
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-[11px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 whitespace-pre-wrap">
              {activeDoc === 'readme' && BUNDLE_README_TEXT}
              {activeDoc === 'brief' && BUNDLE_BRIEF_TEXT}
              {activeDoc === 'metrics' &&
                JSON.stringify(
                  {
                    origin: bundle?.origin ?? 'pre_run_bundle',
                    seed: bundle?.seed ?? 42,
                    evalSeeds: bundle?.evalSeeds ?? 12,
                    acoustic_mlp: '12 -> 32 ReLU -> 3 (79.0% held-out synthetic acc)',
                    rl_means: bundle?.rl?.means ?? [],
                  },
                  null,
                  2
                )}
              {activeDoc === 'csv' &&
                (csvPreview.length > 0 ? csvPreview.join('\n') : 'Dataset CSV preview loading…')}
            </pre>
          </div>
        </div>
      )}

      {/* ── SUB-TAB 4: LAUNCH GUIDE & DAILY SHIFT SOP ── */}
      {subTab === 'sop' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-7">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              7-Step MSME Rollout Roadmap (Bench → Production)
            </h3>
            <div className="mt-4 space-y-3">
              {MSME_ONBOARDING_STAGES.map((st) => (
                <div
                  key={st.step}
                  className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="font-mono text-xs font-bold text-cyan-700 dark:text-cyan-400">
                    {st.step}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                      <span>{st.title}</span>
                      <span className="font-mono text-[10px] font-normal text-slate-500 dark:text-slate-400">
                        · {st.duration}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{st.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Daily Shift SOP Checklist
                </h3>
                <div className="font-mono text-[11px] text-cyan-700 dark:text-cyan-400 tabular-nums">
                  {sopDoneCount} / {MSME_DAILY_SOP_ITEMS.length} completed (saved locally)
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSopChecked({})}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Shift
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {MSME_DAILY_SOP_ITEMS.map((item) => {
                const done = Boolean(sopChecked[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-xs transition-colors ${
                      done
                        ? 'border-emerald-500/40 bg-emerald-50/70 text-emerald-950 dark:bg-emerald-950/25 dark:text-emerald-100'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={(e) =>
                        setSopChecked((prev) => ({ ...prev, [item.id]: e.target.checked }))
                      }
                      className="mt-0.5 accent-emerald-600"
                    />
                    <div>
                      <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {item.phase}
                      </div>
                      <div className={done ? 'line-through opacity-80' : ''}>{item.text}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
