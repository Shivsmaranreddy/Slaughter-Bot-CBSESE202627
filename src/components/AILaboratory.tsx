import React, { useEffect, useRef, useState } from 'react';
import {
  Cpu,
  Layers,
  Eye,
  Radio,
  Network,
  Info,
  CheckCircle2,
  Download,
  Upload,
  FileCode2,
  Package,
  Database,
  Volume2,
  Bot,
  Camera,
  AlertCircle,
  Wrench,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MessageSquareText,
  Scale,
} from 'lucide-react';
import { AI_AGENTS } from '../data/projectData';
import { LiveVisionLab } from './ailab/LiveVisionLab';
import { LiveDatasetLab } from './ailab/LiveDatasetLab';
import { LiveAcousticLab } from './ailab/LiveAcousticLab';
import { LiveRLLab } from './ailab/LiveRLLab';
import { MODEL_COMPARISON_ROWS } from './PresenterStudio';
import type {
  AcousticModelJson,
  ExhibitionRunBundle,
  RlPoliciesJson,
  SyntheticDatasetRow,
} from '../lib/slaughterbotEngine';
import { verifiedDownload, buildFreshOutputsZipInBrowser } from '../lib/zipBuilder';
import { saveModelArtifact, loadModelArtifact, clearModelArtifact } from '../lib/modelStore';

export type AISubTab =
  | 'live-vision'
  | 'live-dataset'
  | 'live-acoustic'
  | 'live-rl'
  | 'mobilenet'
  | 'unet'
  | 'fusion'
  | 'cv'
  | 'edge'
  | 'agents';

type DemoStopId = 'meat' | 'blade' | 'dataset' | 'acoustic' | 'rl';

const DEMO_STOPS: {
  id: DemoStopId;
  num: string;
  label: string;
  subTab: AISubTab;
  subject?: 'meat' | 'blade';
  icon: React.ReactNode;
  cue: string;
  tip: string;
}[] = [
  {
    id: 'meat',
    num: '01',
    label: 'Meat Vision',
    subTab: 'live-vision',
    subject: 'meat',
    icon: <Camera className="h-3.5 w-3.5" />,
    cue: 'Point out offline Gray-World white balance, Sobel texture energy, and spatial separation of Rim vs Marbling vs Seam fat, cartilage, fascia, and bone — plus live R/G/B channel split.',
    tip: 'Drag Split Wipe & toggle Marbling Fat off/on.',
  },
  {
    id: 'blade',
    num: '02',
    label: 'Blade Inspection',
    subTab: 'live-vision',
    subject: 'blade',
    icon: <Wrench className="h-3.5 w-3.5" />,
    cue: 'Switch Healthy → Minor Nick → Major Chip → Rust / Oxide → Glare / Mist to show automatic HALT & INSPECT and honest REVIEW alerts instead of blind PASS decisions.',
    tip: 'Optional: snap a real steel ruler or knife photo.',
  },
  {
    id: 'dataset',
    num: '03',
    label: 'Dataset Generator',
    subTab: 'live-dataset',
    icon: <Database className="h-3.5 w-3.5" />,
    cue: 'Toggle Mode A → Mode H (warm storage + 30% missing sensors) and highlight Closure Error 4.44e-16 — proving physics-grounded, zero-leak synthetic data.',
    tip: 'Click Send Row to Sound Lab to show live handoff.',
  },
  {
    id: 'acoustic',
    num: '04',
    label: 'Sound & Fusion',
    subTab: 'live-acoustic',
    icon: <Volume2 className="h-3.5 w-3.5" />,
    cue: 'Tap Play Resonance (16 kHz) and show 12 FFT features entering our live v5 calibrated MLP (T=2.5, 70.6%) + Stump Ensemble (73.9% vs 67.2% stumps). Then click Withhold Ultrasound.',
    tip: 'Point to the (MLP / St) split inside each tier bar.',
  },
  {
    id: 'rl',
    num: '05',
    label: 'RL Scheduling',
    subTab: 'live-rl',
    icon: <Bot className="h-3.5 w-3.5" />,
    cue: 'Run Heat Stress or Demand Surge to compare Random vs Rule-Based vs trained IPPO vs MAPPO agents balancing served orders, waste, and cooling budget.',
    tip: 'Remind judges: RL plans schedules; relays guard safety.',
  },
];

const CV_STEPS = [
  { title: 'Image Acquisition', desc: 'Overhead RGB & blade inspection cameras capture digital frames under diffused LED illumination.' },
  { title: 'Image Preprocessing', desc: 'Resizing, denoising, Gray-World white balance, and brightness normalization cut shadows and grain.' },
  { title: 'Image Registration', desc: 'Aligns current blade/sample frames geometrically to reference coordinates before comparison.' },
  { title: 'Feature Extraction', desc: 'Convolutional & Sobel filters extract edges, texture energy, notches, and surface color shifts.' },
  { title: 'Image Comparison', desc: 'Computes pixel and profile differences between live frames and undamaged steel baselines.' },
  { title: 'Anomaly Detection', desc: 'Flags potential chipping, oxide discoloration, or occluded glare regions above threshold.' },
  { title: 'Confidence Estimation', desc: 'Outputs calibrated uncertainty guidance indicating when human supervisory sign-off is needed.' },
];

const UNET_GRID = [
  'fat', 'fat', 'fat', 'fat', 'fat', 'fat', 'uncertain', 'uncertain',
  'fat', 'muscle', 'muscle', 'muscle', 'muscle', 'fat', 'uncertain', 'uncertain',
  'muscle', 'muscle', 'bone', 'bone', 'muscle', 'muscle', 'cartilage', 'cartilage',
  'muscle', 'muscle', 'bone', 'bone', 'muscle', 'muscle', 'cartilage', 'cartilage',
  'muscle', 'muscle', 'muscle', 'muscle', 'muscle', 'muscle', 'muscle', 'fat',
  'fat', 'muscle', 'muscle', 'muscle', 'muscle', 'muscle', 'fat', 'fat',
];

const TISSUE_COLORS: Record<string, { bg: string; label: string }> = {
  muscle: { bg: '#dc2626', label: 'Muscle (Red)' },
  fat: { bg: '#facc15', label: 'Fat (Yellow)' },
  bone: { bg: '#f8fafc', label: 'Bone (White)' },
  cartilage: { bg: '#2563eb', label: 'Cartilage (Blue)' },
  uncertain: { bg: '#64748b', label: 'Uncertain (Grey)' },
};

export const AILaboratory: React.FC<{
  initialSubTab?: AISubTab;
  initialVisionSubject?: 'meat' | 'blade';
}> = ({ initialSubTab, initialVisionSubject }) => {
  const [subTab, setSubTab] = useState<AISubTab>(initialSubTab ?? 'live-vision');
  const [visionSubject, setVisionSubject] = useState<'meat' | 'blade'>(initialVisionSubject ?? 'meat');
  const [showHub, setShowHub] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showCueBar, setShowCueBar] = useState(true);

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialVisionSubject) setVisionSubject(initialVisionSubject);
  }, [initialVisionSubject]);

  const [selectedTissue, setSelectedTissue] = useState<string | null>(null);
  const [cvActiveStep, setCvActiveStep] = useState(0);
  const [activeAgent, setActiveAgent] = useState(4);

  // Live Colab / Pre-run bundle state
  const [bundle, setBundle] = useState<ExhibitionRunBundle | null>(null);
  const [rlPolicies, setRlPolicies] = useState<RlPoliciesJson | null>(null);
  const [acousticModel, setAcousticModel] = useState<AcousticModelJson | null>(null);
  const [onnxBuffer, setOnnxBuffer] = useState<ArrayBuffer | null>(null);
  const [onnxFileName, setOnnxFileName] = useState<string | null>(null);
  const [bladeOnnxBuffer, setBladeOnnxBuffer] = useState<ArrayBuffer | null>(null);
  const [bladeOnnxFileName, setBladeOnnxFileName] = useState<string | null>(null);
  const [selectedSpecimenIdx, setSelectedSpecimenIdx] = useState(0);
  const [externalAcousticRow, setExternalAcousticRow] = useState<{ row: SyntheticDatasetRow; seed: number } | null>(null);
  const [loadMsg, setLoadMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [dlBusy, setDlBusy] = useState(false);
  const [isLoadingBundle, setIsLoadingBundle] = useState(true);
  const [savedModelCount, setSavedModelCount] = useState(0);
  const [v5Summary, setV5Summary] = useState<{
    dataset_samples?: number;
    max_closure_error?: number;
    acoustic_mlp?: { accuracy: number; macro_f1: number; ece: number; temperature: number; train_ms: number };
    ablation_reference?: { name: string; acc: number }[];
  } | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);

  const [fusionChannels, setFusionChannels] = useState({
    rgb: true,
    ultrasound: true,
    acoustic: true,
    bladeCam: true,
    corrosion: true,
  });

  // Auto-load pre-run bundle, v5 scratch acoustic model & summary, and restore persisted IndexedDB models
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/data/exhibition_run.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/data/acoustic_model_v5.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/data/v5_metrics_summary.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      loadModelArtifact('onnx_seg'),
      loadModelArtifact('onnx_blade'),
      loadModelArtifact('acoustic_json'),
      loadModelArtifact('rl_json'),
    ])
      .then(([d, audV5, v5, savedOnnx, savedBladeOnnx, savedAud, savedRl]) => {
        if (!active) return;
        let restored = 0;
        if (d) {
          setBundle(d as ExhibitionRunBundle);
          setRlPolicies(d.rlPolicies ?? null);
          setAcousticModel((audV5 ?? d.acousticModel ?? null) as AcousticModelJson | null);
        } else if (audV5) {
          setAcousticModel(audV5 as AcousticModelJson);
        }
        if (v5) setV5Summary(v5);
        if (savedOnnx && savedOnnx.data instanceof ArrayBuffer) {
          setOnnxBuffer(savedOnnx.data);
          setOnnxFileName(savedOnnx.fileName);
          restored++;
        }
        if (savedBladeOnnx && savedBladeOnnx.data instanceof ArrayBuffer) {
          setBladeOnnxBuffer(savedBladeOnnx.data);
          setBladeOnnxFileName(savedBladeOnnx.fileName);
          restored++;
        }
        if (savedAud && typeof savedAud.data === 'string') {
          try {
            setAcousticModel(JSON.parse(savedAud.data) as AcousticModelJson);
            restored++;
          } catch {
            // ignore corrupted cache
          }
        }
        if (savedRl && typeof savedRl.data === 'string') {
          try {
            setRlPolicies(JSON.parse(savedRl.data) as RlPoliciesJson);
            restored++;
          } catch {
            // ignore corrupted cache
          }
        }
        setSavedModelCount(restored);
      })
      .finally(() => {
        if (active) setIsLoadingBundle(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleColabUpload = async (file: File) => {
    setLoadMsg(null);
    setShowHub(true);
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.onnx')) {
        const buf = await file.arrayBuffer();
        const isBlade = lower.includes('blade') || lower.includes('diff');
        if (isBlade) {
          setBladeOnnxBuffer(buf);
          setBladeOnnxFileName(file.name);
          await saveModelArtifact({
            key: 'onnx_blade',
            fileName: file.name,
            kind: 'onnx',
            savedAt: new Date().toISOString(),
            byteLength: buf.byteLength,
            data: buf,
          }).catch(() => {});
          setSavedModelCount((n) => Math.max(n, 1));
          setSubTab('live-vision');
          setVisionSubject('blade');
          setLoadMsg({ kind: 'ok', text: `Loaded & saved Blade Inspection ONNX permanently in browser: ${file.name}.` });
        } else {
          setOnnxBuffer(buf);
          setOnnxFileName(file.name);
          await saveModelArtifact({
            key: 'onnx_seg',
            fileName: file.name,
            kind: 'onnx',
            savedAt: new Date().toISOString(),
            byteLength: buf.byteLength,
            data: buf,
          }).catch(() => {});
          setSavedModelCount((n) => Math.max(n, 1));
          setSubTab('live-vision');
          setVisionSubject('meat');
          setLoadMsg({ kind: 'ok', text: `Loaded & saved Tissue Segmentation ONNX permanently in browser: ${file.name}.` });
        }
        return;
      }
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      if (parsed?.format === 'SB4-exhibit') {
        setBundle(parsed as ExhibitionRunBundle);
        if (parsed.rlPolicies) setRlPolicies(parsed.rlPolicies);
        if (parsed.acousticModel) setAcousticModel(parsed.acousticModel);
        setSelectedSpecimenIdx(0);
        setLoadMsg({
          kind: 'ok',
          text: `Loaded full Colab run (${parsed.rows?.length ?? 0} featured samples, seed ${parsed.seed}).`,
        });
      } else if (parsed?.format === 'SB4-rl-policies') {
        setRlPolicies(parsed as RlPoliciesJson);
        await saveModelArtifact({
          key: 'rl_json',
          fileName: file.name,
          kind: 'json',
          savedAt: new Date().toISOString(),
          byteLength: rawText.length,
          data: rawText,
        }).catch(() => {});
        setSavedModelCount((n) => n + 1);
        setSubTab('live-rl');
        setLoadMsg({ kind: 'ok', text: `Loaded & saved IPPO/MAPPO policy weights (${parsed.updates} updates) in browser.` });
      } else if (parsed?.format === 'SB4-acoustic-mlp' || parsed?.format === 'SB5-acoustic-mlp') {
        setAcousticModel(parsed as AcousticModelJson);
        await saveModelArtifact({
          key: 'acoustic_json',
          fileName: file.name,
          kind: 'json',
          savedAt: new Date().toISOString(),
          byteLength: rawText.length,
          data: rawText,
        }).catch(() => {});
        setSavedModelCount((n) => n + 1);
        setSubTab('live-acoustic');
        setLoadMsg({ kind: 'ok', text: `Loaded & saved from-scratch Acoustic model (${parsed.architecture}) in browser.` });
      } else {
        throw new Error('Unrecognized file. Choose exhibition_run.json, rl_policies.json, acoustic_model_v5.json, vision_unet_v5.onnx, or blade_diff_v5.onnx.');
      }
    } catch (e) {
      setLoadMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Could not parse uploaded file.' });
    }
  };

  const weights = { rgb: 28, ultrasound: 24, acoustic: 14, bladeCam: 20, corrosion: 14 };
  const fusedScore = Object.entries(fusionChannels).reduce(
    (sum, [k, active]) => sum + (active ? weights[k as keyof typeof weights] : 0),
    0
  );

  const conceptTabs: { id: AISubTab; label: string; icon: React.ReactNode }[] = [
    { id: 'mobilenet', label: 'ConvNeXtMini / CNN', icon: <Cpu className="h-3.5 w-3.5" /> },
    { id: 'unet', label: 'U-Net SE v5', icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'fusion', label: 'Sensor Fusion', icon: <Radio className="h-3.5 w-3.5" /> },
    { id: 'cv', label: 'CV Pipeline', icon: <Eye className="h-3.5 w-3.5" /> },
    { id: 'edge', label: 'Edge', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    { id: 'agents', label: '5-Agent Arch', icon: <Network className="h-3.5 w-3.5" /> },
  ];

  const activeDemoStopIdx = DEMO_STOPS.findIndex((st) =>
    st.subTab === 'live-vision'
      ? subTab === 'live-vision' && st.subject === visionSubject
      : st.subTab === subTab
  );
  const activeDemoStop = activeDemoStopIdx >= 0 ? DEMO_STOPS[activeDemoStopIdx] : null;
  const nextDemoStop =
    activeDemoStopIdx >= 0
      ? DEMO_STOPS[(activeDemoStopIdx + 1) % DEMO_STOPS.length]
      : DEMO_STOPS[0];

  const activateDemoStop = (stop: (typeof DEMO_STOPS)[number]) => {
    setSubTab(stop.subTab);
    if (stop.subject) setVisionSubject(stop.subject);
  };

  return (
    <section className="space-y-4">
      {/* Compact Exhibition Stage Command Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-cyan-700 dark:text-cyan-400">
              <span>AI LABORATORY · EXHIBITION EDITION</span>
              <span>·</span>
              <span>100% From Scratch</span>
              <span>·</span>
              <span className="text-emerald-700 dark:text-emerald-400">
                {isLoadingBundle
                  ? 'Booting weights…'
                  : acousticModel?.format === 'SB5-acoustic-mlp'
                    ? 'v5 Live (73.9% Audio Ensemble)'
                    : 'Baseline Live'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Live Multimodal AI &amp; Blade Inspection Stage
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                showCompare
                  ? 'border-cyan-500 bg-cyan-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              v5 vs v4
            </button>
            <button
              type="button"
              onClick={() => setShowHub((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                showHub
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-300'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Colab v5 &amp; Models
              {showHub ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setShowCueBar((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                showCueBar
                  ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-800 dark:text-cyan-300'
                  : 'border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              Cues
            </button>
          </div>
        </div>

        {/* Live Readiness Strip */}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 font-mono text-[11px] sm:grid-cols-3 lg:grid-cols-6 dark:border-slate-800">
          {[
            { name: 'Meat Offline CV', state: 'LIVE NOW', ok: true },
            { name: 'Blade Edge CV', state: 'LIVE NOW', ok: true },
            { name: 'Audio v5 Ensemble', state: acousticModel?.format === 'SB5-acoustic-mlp' ? '73.9% LIVE' : 'LIVE', ok: true },
            { name: 'IPPO / MAPPO RL', state: rlPolicies ? 'LIVE NOW' : 'LOADING', ok: Boolean(rlPolicies) },
            { name: 'vision_unet_v5.onnx', state: onnxBuffer ? 'SAVED' : 'COLAB OPT.', ok: Boolean(onnxBuffer) },
            { name: 'blade_diff_v5.onnx', state: bladeOnnxBuffer ? 'SAVED' : 'COLAB OPT.', ok: Boolean(bladeOnnxBuffer) },
          ].map((m) => (
            <div
              key={m.name}
              className={`rounded-lg border px-2.5 py-1.5 ${
                m.ok
                  ? 'border-emerald-500/35 bg-emerald-50/50 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50'
              }`}
            >
              <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">{m.name}</div>
              <div className={`font-semibold ${m.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                {m.state}
              </div>
            </div>
          ))}
        </div>

        {/* Collapsible Honest v5 vs v4 Comparison */}
        {showCompare && (
          <div className="mt-3 overflow-x-auto border-t border-slate-200 pt-3 dark:border-slate-800">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500 dark:border-slate-800">
                  <th className="py-1.5 pr-3">Dimension</th>
                  <th className="py-1.5 pr-3">Earlier v4</th>
                  <th className="py-1.5 pr-3">New v5 (From Scratch)</th>
                  <th className="py-1.5">Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {MODEL_COMPARISON_ROWS.map((r) => (
                  <tr key={r.dimension}>
                    <td className="py-1.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">{r.dimension}</td>
                    <td className="py-1.5 pr-3 text-slate-600 dark:text-slate-400">{r.oldV4}</td>
                    <td className="py-1.5 pr-3 text-slate-900 dark:text-white">{r.newV5}</td>
                    <td className="py-1.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                      {r.winner === 'v5' ? 'v5 Better' : 'Shared'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Collapsible Colab v5 Downloads & Persistent Model Uploader */}
        {showHub && (
          <div className="mt-3 space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Train <code className="font-mono">vision_unet_v5.onnx</code>, <code className="font-mono">vision_cls_v5.onnx</code>, &amp; <code className="font-mono">blade_diff_v5.onnx</code> once on free Colab T4 (~8–12 min). Uploads persist permanently in IndexedDB ({savedModelCount} saved).
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={dlBusy}
                  onClick={async () => {
                    setDlBusy(true);
                    const r = await verifiedDownload('Slaughterbot_v5_Scratch_Colab.ipynb', 'ipynb');
                    setDlBusy(false);
                    setLoadMsg(
                      r.ok
                        ? { kind: 'ok', text: `Downloaded Slaughterbot_v5_Scratch_Colab.ipynb (${(r.bytes / 1024).toFixed(0)} KB).` }
                        : { kind: 'err', text: r.error }
                    );
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-60 whitespace-nowrap"
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  v5 Notebook (.ipynb)
                </button>
                <button
                  type="button"
                  disabled={dlBusy}
                  onClick={async () => {
                    setDlBusy(true);
                    const r = await verifiedDownload('Slaughterbot_v5_Scratch_ModelPack.zip', 'zip');
                    if (!r.ok) {
                      const fb = await buildFreshOutputsZipInBrowser(
                        '# Slaughter Bot v5 — From-Scratch Model Pack\n\nIncludes acoustic_model_v5.json, v5_metrics_summary.json, rl_policies.json, exhibition_run.json, and Slaughterbot_v5_Scratch_Colab.ipynb.',
                        '# Slaughter Bot v5 Brief\n\n100% from-scratch, zero pretrained weights, SYNTHETIC_ONLY.',
                        { origin: bundle?.origin ?? 'pre_run_bundle', seed: bundle?.seed ?? 42, rl_means: bundle?.rl?.means ?? [] }
                      );
                      setDlBusy(false);
                      setLoadMsg(
                        fb.ok
                          ? { kind: 'ok', text: `Generated WinRAR-safe ZIP in browser (${fb.fileCount} files, ${(fb.bytes / 1024).toFixed(0)} KB).` }
                          : { kind: 'err', text: `${r.error} Fallback error: ${fb.error}` }
                      );
                    } else {
                      setDlBusy(false);
                      setLoadMsg({ kind: 'ok', text: `Verified & downloaded v5 Model Pack ZIP (${(r.bytes / 1024).toFixed(0)} KB).` });
                    }
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Package className="h-3.5 w-3.5" />
                  v5 Pack (.zip)
                </button>
                <input
                  ref={uploadRef}
                  type="file"
                  accept=".json,.onnx"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleColabUpload(f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => uploadRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-cyan-500/20 dark:text-cyan-300 whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Load &amp; Save .onnx / .json
                </button>
                {savedModelCount > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await Promise.all([
                        clearModelArtifact('onnx_seg'),
                        clearModelArtifact('onnx_blade'),
                        clearModelArtifact('acoustic_json'),
                        clearModelArtifact('rl_json'),
                      ]);
                      setOnnxBuffer(null);
                      setOnnxFileName(null);
                      setBladeOnnxBuffer(null);
                      setBladeOnnxFileName(null);
                      setSavedModelCount(0);
                      setLoadMsg({ kind: 'ok', text: 'Cleared browser-saved models back to bundled v5 baseline.' });
                    }}
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Reset Saved
                  </button>
                )}
              </div>
            </div>

            {v5Summary?.acoustic_mlp && (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5 text-[11px] font-mono tabular-nums">
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="text-[10px] text-slate-500">Synthetic Cuts</div>
                  <div className="font-bold text-slate-900 dark:text-white">{v5Summary.dataset_samples ?? 1200} cuts</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="text-[10px] text-slate-500">Closure Max Err</div>
                  <div className="font-bold text-emerald-700 dark:text-emerald-400">{String(v5Summary.max_closure_error ?? '4.44e-16')}</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="text-[10px] text-slate-500">Stumps Only</div>
                  <div className="font-bold text-slate-900 dark:text-white">{v5Summary.ablation_reference?.[0]?.acc ?? 67.2}%</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="text-[10px] text-slate-500">Scratch MLP (T={v5Summary.acoustic_mlp.temperature})</div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {(v5Summary.acoustic_mlp.accuracy * 100).toFixed(1)}% · F1 {v5Summary.acoustic_mlp.macro_f1.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border border-cyan-500/40 bg-cyan-50/60 px-2.5 py-1.5 dark:bg-cyan-950/30">
                  <div className="text-[10px] text-cyan-700 dark:text-cyan-400">Ensemble (Live)</div>
                  <div className="font-bold text-cyan-800 dark:text-cyan-300">
                    {v5Summary.ablation_reference?.[2]?.acc ?? 73.9}% held-out
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">Direct files:</span>
              {(
                [
                  ['acoustic_model_v5.json', 'Acoustic v5', 'json'],
                  ['v5_metrics_summary.json', 'v5 Metrics', 'json'],
                  ['rl_policies.json', 'RL Weights', 'json'],
                  ['exhibition_run.json', 'Run Bundle', 'json'],
                  ['synthetic_meat_multimodal.csv', 'Dataset CSV', 'csv'],
                  ['Slaughterbot_v4_Colab.ipynb', 'Legacy v4', 'ipynb'],
                ] as const
              ).map(([fname, label, kind]) => (
                <button
                  key={fname}
                  type="button"
                  onClick={async () => {
                    const r = await verifiedDownload(fname, kind);
                    if (!r.ok) setLoadMsg({ kind: 'err', text: r.error });
                  }}
                  className="inline-flex items-center gap-1 text-cyan-700 hover:underline dark:text-cyan-400"
                >
                  <Download className="h-3 w-3" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {loadMsg && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
              loadMsg.kind === 'ok'
                ? 'border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-rose-500/40 bg-rose-50 text-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
            }`}
          >
            {loadMsg.kind === 'ok' ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
            <span>{loadMsg.text}</span>
          </div>
        )}
      </div>

      {/* Guided 5-Stop Exhibition Stage Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap gap-1.5">
          {DEMO_STOPS.map((stop) => {
            const active = activeDemoStop?.id === stop.id;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => activateDemoStop(stop)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? stop.id === 'blade'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-cyan-600 text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`font-mono text-[10px] ${active ? 'opacity-90' : 'text-cyan-600 dark:text-cyan-400'}`}>
                  {stop.num}
                </span>
                {stop.icon}
                {stop.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => activateDemoStop(nextDemoStop)}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-cyan-500/50 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-cyan-500/20 dark:text-cyan-300 whitespace-nowrap"
        >
          Next: {nextDemoStop.label}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Contextual Presenter Cue Bar for Active Live Stop */}
      {showCueBar && activeDemoStop && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-50/75 px-4 py-2.5 text-xs dark:bg-cyan-950/25">
          <div className="flex items-start gap-2 max-w-4xl text-slate-800 dark:text-slate-100">
            <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700 dark:text-cyan-400" />
            <div>
              <strong className="text-cyan-900 dark:text-cyan-300">
                Stop {activeDemoStop.num} ({activeDemoStop.label}) — Say to Judges:
              </strong>{' '}
              {activeDemoStop.cue}{' '}
              <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                [Tip: {activeDemoStop.tip}]
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Live Interactive Labs ── */}
      {subTab === 'live-vision' && (
        <LiveVisionLab
          specimens={bundle?.rows ?? []}
          selectedSpecimenIdx={selectedSpecimenIdx}
          onSelectSpecimen={setSelectedSpecimenIdx}
          onnxBuffer={onnxBuffer}
          onnxFileName={onnxFileName}
          bladeOnnxBuffer={bladeOnnxBuffer}
          bladeOnnxFileName={bladeOnnxFileName}
          initialSubject={visionSubject}
          onSubjectChange={setVisionSubject}
        />
      )}

      {subTab === 'live-dataset' && (
        <LiveDatasetLab
          onSendRowToLabs={(row, seed) => {
            setExternalAcousticRow({ row, seed });
            setSubTab('live-acoustic');
          }}
        />
      )}

      {subTab === 'live-acoustic' && (
        <LiveAcousticLab
          specimens={bundle?.rows ?? []}
          selectedSpecimenIdx={selectedSpecimenIdx}
          onSelectSpecimen={setSelectedSpecimenIdx}
          acousticModel={acousticModel}
          externalRow={externalAcousticRow}
          onClearExternalRow={() => setExternalAcousticRow(null)}
        />
      )}

      {subTab === 'live-rl' && (
        <LiveRLLab
          rlPolicies={rlPolicies}
          rlMeans={bundle?.rl.means ?? []}
          evalSeeds={bundle?.evalSeeds ?? 12}
        />
      )}

      {/* Secondary Architecture Explainer Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2 font-mono text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Architecture Diagrams:
          </span>
          {conceptTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                subTab === t.id
                  ? 'bg-slate-800 text-white dark:bg-slate-700'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scientific Honesty Banner on Explainer Tabs */}
      {!subTab.startsWith('live-') && (
        <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-50/70 p-3 text-xs text-slate-800 dark:bg-cyan-950/30 dark:text-cyan-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700 dark:text-cyan-400" />
          <p>
            <strong>Concept Diagram:</strong> This panel explains the architecture behind the executable models in stops 01–05 above. All synthetic priors are educational assumptions (<code className="font-mono">SYNTHETIC_ONLY</code>) pending physical validation.
          </p>
        </div>
      )}

      {/* ConvNeXtMini / MobileNetV3 Panel */}
      {subTab === 'mobilenet' && (
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-3">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              ConvNeXtMini &amp; MobileNetV3 — Lightweight CNN Pipeline
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Depthwise-separable convolutional network trained from scratch for Raspberry Pi 4B / 5 edge execution
            </p>
            <div className="mt-4 overflow-x-auto">
              <svg viewBox="0 0 680 220" className="min-w-[540px] w-full rounded-lg bg-[#081326] p-2">
                {[
                  { x: 30, label: 'Input Frame', sub: 'RGB 128×128', color: '#38bdf8', nodes: 5 },
                  { x: 165, label: 'Conv Layers', sub: 'Edges / Color', color: '#06b6d4', nodes: 6 },
                  { x: 305, label: 'Depthwise Blk', sub: 'Feature Maps', color: '#3b82f6', nodes: 5 },
                  { x: 445, label: 'Global Pool', sub: 'Compact Vec', color: '#10b981', nodes: 4 },
                  { x: 585, label: 'Class Output', sub: 'Tier A / B / C', color: '#f59e0b', nodes: 3 },
                ].map((layer, li, arr) => (
                  <g key={layer.label}>
                    {li < arr.length - 1 &&
                      Array.from({ length: Math.min(layer.nodes, 4) }).map((_, ni) => {
                        const y1 = 50 + (ni + 0.5) * (120 / Math.min(layer.nodes, 4));
                        const y2 = 50 + (((ni + 1) % 3) + 0.5) * (120 / 3);
                        return (
                          <line
                            key={`${li}-${ni}`}
                            x1={layer.x + 28}
                            y1={y1}
                            x2={arr[li + 1].x - 28}
                            y2={y2}
                            stroke="rgba(56,189,248,0.45)"
                            strokeWidth="1.5"
                            strokeDasharray="6 6"
                            className="animate-data-flow"
                          />
                        );
                      })}
                    <rect
                      x={layer.x - 28}
                      y={34}
                      width={56}
                      height={138}
                      rx={8}
                      fill="rgba(15,23,42,0.85)"
                      stroke={layer.color}
                      strokeWidth="1.5"
                    />
                    {Array.from({ length: layer.nodes }).map((_, ni) => (
                      <circle
                        key={ni}
                        cx={layer.x}
                        cy={48 + ni * (110 / Math.max(layer.nodes - 1, 1))}
                        r="7"
                        fill={layer.color}
                      />
                    ))}
                    <text x={layer.x} y={192} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">
                      {layer.label}
                    </text>
                    <text x={layer.x} y={208} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                      {layer.sub}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Key Concepts Explained</h4>
            <ul className="mt-3 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <li><strong>Convolutional Neural Networks (CNNs):</strong> Slide small mathematical filters across pixels to detect shapes, borders, and surface textures.</li>
              <li><strong>Domain Randomization (v5):</strong> From-scratch training adds brightness, contrast, blur, and sensor noise jitter with zero pretrained weights.</li>
              <li><strong>Lightweight Architecture:</strong> <code className="font-mono">ConvNeXtMini</code> cuts compute cost for Raspberry Pi 4B / 5 edge deployment.</li>
              <li><strong>3-Tier Classification:</strong> Outputs Tender (A), Standard (B), or Tough / High Drip (C) texture tiers.</li>
            </ul>
          </div>
        </div>
      )}

      {/* U-Net SE v5 Panel */}
      {subTab === 'unet' && (
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-3">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              ScratchUNetSE_v5 — Multi-Class Pixel-Level Segmentation
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Select a tissue class below to isolate its schematic pixel mask (6 classes trained from scratch in Slaughterbot_v5_Scratch_Colab.ipynb)
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedTissue(null)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                  selectedTissue === null
                    ? 'border-cyan-500 bg-cyan-600 text-white'
                    : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                Show All Layers
              </button>
              {Object.entries(TISSUE_COLORS).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedTissue(key)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                    selectedTissue === key
                      ? 'border-cyan-500 bg-cyan-500/15 text-slate-900 dark:text-white'
                      : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-sm border border-slate-400/50" style={{ backgroundColor: cfg.bg }} />
                  {cfg.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-8 gap-1 rounded-lg border border-slate-300 bg-slate-900 p-2 dark:border-slate-700">
              {UNET_GRID.map((cell, idx) => {
                const dim = selectedTissue !== null && selectedTissue !== cell;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedTissue(cell)}
                    title={`Pixel region: ${TISSUE_COLORS[cell].label}`}
                    style={{ backgroundColor: TISSUE_COLORS[cell].bg, opacity: dim ? 0.16 : 0.96 }}
                    className="aspect-square w-full rounded-sm transition-opacity hover:opacity-100"
                  />
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">How ScratchUNetSE_v5 Works</h4>
            <svg viewBox="0 0 320 150" className="mt-3 w-full rounded-lg bg-[#081326]">
              <path d="M 35 28 L 80 65 L 125 102 L 195 102 L 240 65 L 285 28" fill="none" stroke="#06b6d4" strokeWidth="3" />
              <line x1="48" y1="36" x2="272" y2="36" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="90" y1="70" x2="230" y2="70" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 4" />
              <text x="160" y="30" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">SE Attention + Skips</text>
              <text x="65" y="135" textAnchor="middle" fill="#94a3b8" fontSize="10">Encoder</text>
              <text x="160" y="135" textAnchor="middle" fill="#38bdf8" fontSize="10">Bottleneck</text>
              <text x="255" y="135" textAnchor="middle" fill="#94a3b8" fontSize="10">Decoder</text>
            </svg>
            <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <li><strong>6-Class Output:</strong> Lean, marbling fat, subcutaneous rim fat, cartilage, fascia/connective tissue, and bone.</li>
              <li><strong>Dice + Focal/CE Loss + SE Blocks:</strong> Squeeze-and-Excitation attention keeps thin marbling flecks and fascia sharp.</li>
              <li><strong>Browser ONNX Ready:</strong> Drop Colab-exported <code className="font-mono">vision_unet_v5.onnx</code> or <code className="font-mono">blade_diff_v5.onnx</code> into the hub above.</li>
            </ul>
          </div>
        </div>
      )}

      {/* Multimodal Sensor Fusion Concept */}
      {subTab === 'fusion' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Multimodal Sensor Fusion Simulator
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Toggle conceptual sensor inputs to observe how illustrative combined coverage responds
            </p>
            <div className="mt-4 space-y-2.5">
              {(
                [
                  ['rgb', 'RGB Inspection Camera', 'Surface color, marbling & geometry cues'],
                  ['ultrasound', 'Ultrasound Sensing Module', 'Subsurface depth echoes & bone shadow'],
                  ['acoustic', 'Acoustic & Vibration Module', '16 kHz tap resonance & FFT spectrum'],
                  ['bladeCam', 'Blade Inspection Camera', 'Post-cut surface comparison frame'],
                  ['corrosion', 'Corrosion Detection Sensor', 'Oxidation & reflectance shift check'],
                ] as const
              ).map(([key, title, desc]) => {
                const on = fusionChannels[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFusionChannels((prev) => ({ ...prev, [key]: !prev[key] }))}
                    className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                      on
                        ? 'border-cyan-500/60 bg-cyan-500/10'
                        : 'border-slate-200 bg-slate-50 opacity-65 dark:border-slate-800 dark:bg-slate-900/60'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">{title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{desc}</div>
                    </div>
                    <div className="font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400 tabular-nums">
                      {on ? `+${weights[key]}%` : 'OFF'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <div>
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                ILLUSTRATIVE FUSED COVERAGE
              </div>
              <div className="mt-2 font-mono text-5xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                {fusedScore}%
              </div>
              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full transition-all duration-300 ${
                    fusedScore >= 75 ? 'bg-emerald-500' : fusedScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${fusedScore}%` }}
                />
              </div>
              <div className="mt-4 rounded-lg bg-slate-50 p-3.5 text-sm text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                <strong>Supervisory Decision:</strong>{' '}
                {fusedScore >= 75
                  ? 'All primary modalities available — proceed under normal automated monitoring.'
                  : fusedScore >= 50
                    ? 'Partial sensing active — flag uncertainty and recommend human check.'
                    : 'Insufficient sensor coverage — halt virtual line and inspect offline modules.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Computer Vision 7-Step Pipeline */}
      {subTab === 'cv' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            7-Stage Computer Vision Inspection Pipeline
          </h3>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-7">
            {CV_STEPS.map((st, idx) => (
              <button
                key={st.title}
                type="button"
                onClick={() => setCvActiveStep(idx)}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  cvActiveStep === idx
                    ? 'border-cyan-500 bg-cyan-500/12 text-slate-900 dark:text-white'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="font-mono text-[10px] text-cyan-700 dark:text-cyan-400">Step {idx + 1}</div>
                <div className="mt-1 text-xs font-semibold">{st.title}</div>
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
            <span className="font-semibold text-cyan-700 dark:text-cyan-400">
              Step {cvActiveStep + 1} — {CV_STEPS[cvActiveStep].title}:
            </span>{' '}
            {CV_STEPS[cvActiveStep].desc}
          </div>
        </div>
      )}

      {/* Edge Computing */}
      {subTab === 'edge' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Local Edge Inference (Raspberry Pi 4 / 5)
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <li>• Runs exported ONNX models locally right beside the conveyor bay.</li>
              <li>• Eliminates mandatory internet connectivity for safety alerts and logging.</li>
              <li>• Keeps raw inspection images on local storage for privacy and traceability.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Distinguishing Simulated vs Validated Outputs
            </h3>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
              Pre-run RL policies and acoustic weights are trained from scratch on synthetic data (<code className="font-mono">SYNTHETIC_ONLY</code>). Real food-processing deployments require independently labeled cohorts, latency benchmarking, and independent hardware safety relays.
            </p>
          </div>
        </div>
      )}

      {/* Multi-Agent AI System */}
      {subTab === 'agents' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Proposed Multi-Agent AI System (5-Agent Conceptual Architecture)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Five cooperative software agents exchange status briefs before advising the human operator
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <svg viewBox="0 0 760 220" className="min-w-[600px] w-full rounded-lg bg-[#081326]">
              {[90, 225, 360, 495].map((x, i) => (
                <path
                  key={x}
                  d={`M ${x} 102 C ${x} 150, 625 140, 625 110`}
                  fill="none"
                  stroke={activeAgent === i || activeAgent === 4 ? '#22d3ee' : 'rgba(56,189,248,0.3)'}
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  className="animate-data-flow"
                />
              ))}
              {AI_AGENTS.slice(0, 4).map((ag, idx) => {
                const cx = 90 + idx * 135;
                const active = activeAgent === idx;
                return (
                  <g key={ag.id} onClick={() => setActiveAgent(idx)} style={{ cursor: 'pointer' }}>
                    <rect
                      x={cx - 56}
                      y={28}
                      width="112"
                      height="74"
                      rx="10"
                      fill={active ? '#0e7490' : '#0f172a'}
                      stroke={active ? '#67e8f9' : '#334155'}
                      strokeWidth="2"
                    />
                    <text x={cx} y={54} textAnchor="middle" fill="#67e8f9" fontSize="10" fontFamily="monospace">
                      {ag.role}
                    </text>
                    <text x={cx} y={73} textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="bold">
                      {ag.name.split(' Agent')[0]}
                    </text>
                  </g>
                );
              })}
              <g onClick={() => setActiveAgent(4)} style={{ cursor: 'pointer' }}>
                <rect
                  x="570"
                  y="32"
                  width="150"
                  height="82"
                  rx="12"
                  fill={activeAgent === 4 ? '#0e7490' : '#102a43'}
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                />
                <text x="645" y="58" textAnchor="middle" fill="#67e8f9" fontSize="10" fontFamily="monospace">
                  Agent 5
                </text>
                <text x="645" y="78" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
                  Supervisory Agent
                </text>
                <text x="645" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
                  → Human Operator
                </text>
              </g>
              <text x="380" y="196" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                Simulated message bus · Click any agent node to inspect role
              </text>
            </svg>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {AI_AGENTS.map((ag, idx) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => setActiveAgent(idx)}
                className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                  activeAgent === idx
                    ? 'border-cyan-500 bg-cyan-500/12'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="font-mono text-[10px] text-cyan-700 dark:text-cyan-400">{ag.role}</div>
                <div className="mt-0.5 font-semibold text-slate-900 dark:text-white">{ag.name}</div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{ag.task}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
