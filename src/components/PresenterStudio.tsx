import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  ArrowUpRight,
  Clock,
  Presentation,
  MessageSquareText,
  Scale,
  ClipboardCheck,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ShieldAlert,
  Camera,
  Wrench,
  Volume2,
  Database,
  Bot,
  Box,
  BookOpen,
  Factory,
  FileText,
  Cpu,
  Download,
  WifiOff,
  HelpCircle,
} from 'lucide-react';
import type { AppTab } from '../types/simulation';
import type { AISubTab } from './AILaboratory';
import type { MsmeSubTab } from './MSMESetupHub';
import { PresentationSlideDeck, type JumpTarget } from './presenter/PresentationSlideDeck';
import { OfflineDemoRunner } from './presenter/OfflineDemoRunner';
import { OfflineDownloadsHub } from './presenter/OfflineDownloadsHub';
import { PWAInstallButton } from './PWAInstallButton';

interface PresenterStudioProps {
  onJump: (target: JumpTarget) => void;
  isOnline: boolean;
}

type StudioView = 'slides' | 'demo-run' | 'downloads' | 'models' | 'qa';

interface DemoStep {
  id: number;
  phase: 'Story' | 'Hardware' | 'Software' | 'Live AI' | 'Analysis' | 'MSME';
  durationLabel: string;
  durationSec: number;
  title: string;
  script: string;
  actionChecklist: string[];
  takeaway: string;
  ctaLabel: string;
  icon: React.ReactNode;
  target: JumpTarget;
}

const EXHIBITION_STEPS: DemoStep[] = [
  {
    id: 1,
    phase: 'Story',
    durationLabel: '0:45',
    durationSec: 45,
    title: 'Problem Statement & MSME Reality',
    script:
      'Small butcher shops and MSMEs rely on tired human eyes for surface checks, occasional manual blade checks, and paper logs. Western industrial lines like SensorX or DEXA cost crores and require X-ray shielding — completely out of reach for small units.',
    actionChecklist: [
      'State the 3 real pain points: hidden bone/cartilage, unnoticed blade chips/rust, and cold-chain spoilage.',
      'Highlight the cost gap between enterprise X-ray lines and Indian MSME budgets.',
    ],
    takeaway: 'Affordability, hygiene, and early fault warning — not replacing workers blindly.',
    ctaLabel: 'Open Existing Tech',
    icon: <Factory className="h-4 w-4" />,
    target: { tab: 'existing-tech' },
  },
  {
    id: 2,
    phase: 'Story',
    durationLabel: '0:30',
    durationSec: 30,
    title: 'The Slaughter Bot Solution',
    script:
      'Slaughter Bot combines multimodal AI concepts, post-cut blade inspection, an interactive 3D Digital Twin, and resource-planning agents into one offline-ready dashboard designed around low-cost Raspberry Pi + 12V DC hardware.',
    actionChecklist: [
      'Emphasize: 100% from-scratch models (zero pretrained weights), synthetic-only, offline PWA ready.',
      'Clarify right away: this is an 18+ engineering research prototype & pilot platform, not certified food-production machinery yet.',
    ],
    takeaway: 'Judges reward scientific honesty far more than exaggerated claims.',
    ctaLabel: 'Open Research Brief',
    icon: <Sparkles className="h-4 w-4" />,
    target: { tab: 'research' },
  },
  {
    id: 3,
    phase: 'Hardware',
    durationLabel: '1:30',
    durationSec: 90,
    title: '3D Digital Twin & 11-Slide Hardware Tour',
    script:
      'This interactive 3D Digital Twin organizes 23 sub-assemblies: stainless frame, polycarbonate guard, dual conveyors (Belt 1 scan / Belt 2 exit), four 12V DC motors, overhead RGB + ultrasound + acoustic + corrosion sensors, enclosed Stage 6 cutting bay, and a dedicated blade inspection camera.',
    actionChecklist: [
      'Rotate the 3D twin slowly with 1-finger drag and pinch to zoom.',
      'Step through the 11 Hardware Presentation Slides; pause on Slide 9 (exploded cabinet: Raspberry Pi 4B + H-bridge drivers).',
      'Tap the red E-Stop briefly to prove immediate halt priority, then reset.',
    ],
    takeaway: 'Separate low-voltage electronics, mechanical motion, sensing, and hardwired safety.',
    ctaLabel: 'Launch 3D Hardware Tour',
    icon: <Box className="h-4 w-4" />,
    target: { tab: 'digital-twin', startHardwareTour: true },
  },
  {
    id: 4,
    phase: 'Software',
    durationLabel: '1:00',
    durationSec: 60,
    title: 'Software Working Principle & Video → RGB Pipeline',
    script:
      'Our software follows a clean 6-layer stack: synthetic multimodal generation (1,200 cuts, mass-closure error 4.44e-16), RGB/B-mode tensor prep with availability flags, vision & blade models, calibrated audio ensemble, 3D Digital Twin state machine, and RL planning under hard safety interlocks.',
    actionChecklist: [
      'Walk through Software Presentation Slides 1–10 briefly.',
      'Mention how live video frames are sampled (1–5 FPS), resized, converted YUV/BGR → RGB, and scaled [0–1].',
    ],
    takeaway: 'Binary sensor flags [Acoustic, Ultrasound] prevent silent failure when a stream drops.',
    ctaLabel: 'Open How It Works',
    icon: <BookOpen className="h-4 w-4" />,
    target: { tab: 'how-it-works' },
  },
  {
    id: 5,
    phase: 'Live AI',
    durationLabel: '1:15',
    durationSec: 75,
    title: 'Live AI Demo 1 — Meat Tissue Vision (6/8-Class)',
    script:
      'Here is our live Vision Lab. I can snap a photo with the tablet camera, scrub a video frame into RGB planes, or load a synthetic cut. Offline Smart Vision runs Gray-World white balance, Sobel texture energy, and spatial clustering to separate lean, marbling fat, rim fat, seam fat, cartilage, fascia, and bone with zero internet.',
    actionChecklist: [
      'Switch specimen or capture a photo / video frame → RGB.',
      'Drag the Split Wipe slider and toggle Marbling Fat / Cartilage / Bone layers off and on.',
      'Scroll briefly to show the live R / G / B split channels.',
    ],
    takeaway: 'Works 100% offline; optional vision_unet_v5.onnx plugs straight into IndexedDB.',
    ctaLabel: 'Demo Meat Vision',
    icon: <Camera className="h-4 w-4" />,
    target: { tab: 'ai-lab', aiSub: 'live-vision', aiVisionSubject: 'meat' },
  },
  {
    id: 6,
    phase: 'Live AI',
    durationLabel: '1:00',
    durationSec: 60,
    title: 'Live AI Demo 2 — Blade Edge Inspection (In Vision Lab)',
    script:
      'Our key innovation is checking the blade after every cycle. Inside the same Vision Models engine, switching to Blade Edge Inspection runs differential edge-profile tracking, HSV oxide/rust detection, and glare uncertainty scoring — flagging HALT & INSPECT automatically before a damaged blade contaminates a batch.',
    actionChecklist: [
      'Click Healthy → Minor Nick → Major Chip → Rust / Oxide → Glare / Mist.',
      'Point out the Health Index (0–100), bounding boxes, and why Glare triggers MANUAL REVIEW instead of a blind PASS.',
      'Optional: photograph a real steel ruler or butter knife to show live offline analysis.',
    ],
    takeaway: 'Visual check flags uncertainty safely — never replaces hardwired metal detection.',
    ctaLabel: 'Demo Blade Inspection',
    icon: <Wrench className="h-4 w-4" />,
    target: { tab: 'ai-lab', aiSub: 'live-vision', aiVisionSubject: 'blade' },
  },
  {
    id: 7,
    phase: 'Live AI',
    durationLabel: '0:45',
    durationSec: 45,
    title: 'Live AI Demo 3 — Synthetic Dataset Generator (Modes A–H)',
    script:
      'Because real abattoir data needs veterinary licensing, we built an 8-mode physics-grounded generator producing 1,200 paired cuts. Mass closure (fat + protein + ash + residual + moisture = 100%) holds to 4.44e-16 error, and Mode H stress-tests warm storage + 30% missing sensors.',
    actionChecklist: [
      'Toggle Mode A → Mode H and highlight the live Closure Error PASS badge.',
      'Click Send Row to Sound Lab to show end-to-end multimodal flow.',
    ],
    takeaway: 'Transparent, reproducible, privacy-free data with built-in math checks.',
    ctaLabel: 'Demo Dataset Generator',
    icon: <Database className="h-4 w-4" />,
    target: { tab: 'ai-lab', aiSub: 'live-dataset' },
  },
  {
    id: 8,
    phase: 'Live AI',
    durationLabel: '1:00',
    durationSec: 60,
    title: 'Live AI Demo 4 — Acoustic v5 Ensemble & Sensor Dropout',
    script:
      'From a 16 kHz tap resonance waveform we extract 12 FFT features and pass them through our live from-scratch v5 ensemble: a temperature-calibrated MLP (T=2.5, 70.6%) blended 78/22 with Decision Stumps (67.2%) to reach 73.9% held-out accuracy. Now watch what happens when I click Withhold Ultrasound — the gate falls back cleanly instead of crashing.',
    actionChecklist: [
      'Tap Play Resonance (16 kHz) so judges hear stiffness shifting pitch.',
      'Point out the live (MLP / St) probability split inside each tier bar.',
      'Click Withhold Ultrasound to show availability flag flipping to [1, 0].',
    ],
    takeaway: 'Real calibrated ensemble inference running live in browser JS.',
    ctaLabel: 'Demo Sound & Fusion',
    icon: <Volume2 className="h-4 w-4" />,
    target: { tab: 'ai-lab', aiSub: 'live-acoustic' },
  },
  {
    id: 9,
    phase: 'Live AI',
    durationLabel: '0:45',
    durationSec: 45,
    title: 'Live AI Demo 5 — Multi-Agent RL & Blade Interlock Log',
    script:
      'Separate from perception, two RL agents (Planner & Budget) coordinate shift queue speed and cooling budget across Normal, Heat Stress, Demand Surge, and Budget Tight environments — comparing Random, Rule-Based, IPPO, and MAPPO policies.',
    actionChecklist: [
      'Run a Heat Stress episode and compare total waste & reward across policies.',
      'Optionally open Blade Health Lab to trigger Camera Failure and clear the quarantine log.',
    ],
    takeaway: 'AI optimizes operations while humans retain strict restart authority.',
    ctaLabel: 'Demo RL Agents',
    icon: <Bot className="h-4 w-4" />,
    target: { tab: 'ai-lab', aiSub: 'live-rl' },
  },
  {
    id: 10,
    phase: 'Analysis',
    durationLabel: '0:45',
    durationSec: 45,
    title: 'Where It Stands Out, Limitations & Where It Fails',
    script:
      'Slaughter Bot stands out for offline browser execution, unified meat + blade + acoustic + RL integration, and MSME affordability. Where it fails honestly: RGB cannot detect internal micro-fatigue cracks or deep bone; steam, blood smear, or yellow glare degrade accuracy without polarized LEDs; and synthetic models need field retraining before real production.',
    actionChecklist: [
      'Name 2 strengths (frugal offline-first, honest uncertainty alerts).',
      'Name 2 concrete failure modes (glare/steam occlusion, domain shift from synthetic to real cuts).',
    ],
    takeaway: 'Knowing where your system fails is the mark of real engineering maturity.',
    ctaLabel: 'Review Existing Tech & Gaps',
    icon: <ShieldAlert className="h-4 w-4" />,
    target: { tab: 'existing-tech' },
  },
  {
    id: 11,
    phase: 'MSME',
    durationLabel: '0:45',
    durationSec: 45,
    title: 'Commercial MSME Rollout, 3-Tier Costs & Hardware I/O',
    script:
      'An MSME owner can pick Budget, Standard, or Industrial tiers across 12 functions, estimate payback period dynamically, connect real USB sensors via WebSerial or edge_bridge_msme.py, and run an 8-item daily shift SOP.',
    actionChecklist: [
      'Switch between Budget / MSME Standard / Industrial tiers and show the ROI estimator updating.',
      'Show the WebSerial USB Gateway and 7-week pilot rollout plan.',
    ],
    takeaway: 'Built like an actionable MSME deployment blueprint, not just a slide deck.',
    ctaLabel: 'Open MSME Setup',
    icon: <Cpu className="h-4 w-4" />,
    target: { tab: 'msme-hub', msmeSub: 'hardware' },
  },
  {
    id: 12,
    phase: 'MSME',
    durationLabel: '0:30',
    durationSec: 30,
    title: 'Future Advancements, Student Report & Safety Close',
    script:
      'Next steps: gather 500–2,000 FSSAI-compliant shop photos to retrain our v5 Colab T4 models, upgrade to IP69K washdown cameras + polarized LEDs + calibrated ultrasound + NVIDIA Jetson Orin Nano + physical metal detector. Core rule: AI advises, humans supervise, and hardwired relays cut power.',
    actionChecklist: [
      'Show the printable Student Report (updated to 1,200 cuts & v5 models).',
      'Close calmly and invite judges to test any live module on the tablet.',
    ],
    takeaway: 'End with the memorable line: "AI advises, humans supervise, hardwired relays protect."',
    ctaLabel: 'Open Student Report',
    icon: <FileText className="h-4 w-4" />,
    target: { tab: 'student-report' },
  },
];

export const MODEL_COMPARISON_ROWS = [
  {
    dimension: 'Training Rule',
    oldV4: 'Mixed conceptual / v4 baseline',
    newV5: '100% From Scratch · Zero Pretrained Weights',
    winner: 'v5' as const,
  },
  {
    dimension: 'Synthetic Dataset',
    oldV4: '~240 baseline rows (lower noise)',
    newV5: '1,200 cuts · Modes A–H · Closure err 4.44e-16',
    winner: 'v5' as const,
  },
  {
    dimension: 'Vision Segmentation',
    oldV4: 'TinyUNetV4 (basic skip blocks)',
    newV5: 'ScratchUNetSE_v5 (SE attention + Dice/CE) + Smart Offline WB/Texture CV',
    winner: 'v5' as const,
  },
  {
    dimension: 'Image Classifier',
    oldV4: 'MobileNetV3-Small baseline',
    newV5: 'ConvNeXtMini (depthwise modern convs)',
    winner: 'v5' as const,
  },
  {
    dimension: 'Blade Inspection in Vision Lab',
    oldV4: 'Separate SVG simulator only',
    newV5: 'Live offline Edge/Nick/Rust/Glare CV + SiameseBladeDiff ONNX slot',
    winner: 'v5' as const,
  },
  {
    dimension: 'Acoustic Model (Live in App)',
    oldV4: 'Single MLP (SB4), uncalibrated, no saved metrics',
    newV5: 'Calibrated MLP (T=2.5, 70.6%) + Stump Ensemble (73.9% vs 67.2% stumps)',
    winner: 'v5' as const,
  },
  {
    dimension: 'Headline Accuracy Honesty',
    oldV4: '~79.0% (easier low-noise split)',
    newV5: '73.9% (harder 0.13-noise test split + full Macro-F1 & ECE)',
    winner: 'v5' as const,
  },
  {
    dimension: 'Offline PWA & Browser Storage',
    oldV4: 'Online-only; lost uploads on refresh',
    newV5: 'Full PWA Service Worker cache + IndexedDB (meat & blade ONNX) + WebSerial',
    winner: 'v5' as const,
  },
  {
    dimension: 'RL Policies (IPPO / MAPPO)',
    oldV4: 'Trained IPPO & MAPPO JSON',
    newV5: 'Same verified trained RL policies reused directly',
    winner: 'tie' as const,
  },
];

const QA_CATEGORIES = ['All', 'AI & Models', 'Safety & Hardware', 'MSME & Cost', 'Honesty & Limits'] as const;

const EXPANDED_QA: { cat: (typeof QA_CATEGORIES)[number]; q: string; a: string }[] = [
  {
    cat: 'AI & Models',
    q: 'Are the new v5 models actually better than v4 if the headline number is 73.9% vs ~79%?',
    a: 'Yes. The old ~79% came from an easier, lower-noise 240-row split without calibration or saved metrics. v5 runs on a harder 1,200-row noisy split (0.13 noise) with zero leakage, temperature calibration (T=2.5), genuine ablation (67.2% stumps → 70.6% MLP → 73.9% ensemble), and full Macro-F1/ECE reporting.',
  },
  {
    cat: 'AI & Models',
    q: 'Will the demo run work completely offline with no Wi-Fi?',
    a: 'Yes! After opening the app once online (or installing it as a PWA), the Service Worker caches all pages, scripts, acoustic_model_v5.json, rl_policies.json, sample CSV, Colab notebooks, and ZIP packs. Meat CV, Blade CV, Audio Ensemble, Dataset Generator, and RL run 100% locally in the browser.',
  },
  {
    cat: 'AI & Models',
    q: 'Which models run live RIGHT NOW vs needing Google Colab?',
    a: 'Live right now offline in browser: Smart Offline Meat CV, Offline Blade Edge/Rust/Glare CV, v5 Acoustic MLP + Stump Ensemble (73.9%), Dataset Generator, and IPPO/MAPPO RL actors. The 3 vision PyTorch ONNX files (vision_unet_v5.onnx, vision_cls_v5.onnx, blade_diff_v5.onnx) need one ~8–12 min run on free Colab T4 GPU.',
  },
  {
    cat: 'Safety & Hardware',
    q: 'Can software bugs bypass the Emergency Stop or hurt a worker?',
    a: 'Never in the real wiring design. The E-Stop mushroom switch and magnetic guard interlocks physically interrupt motor power through a dual-channel safety relay. Software only reads status through opto-isolation.',
  },
  {
    cat: 'Safety & Hardware',
    q: 'Can an RGB camera guarantee zero metal fragments in meat?',
    a: 'No. RGB cannot detect subsurface micro-cracks, internal metal fatigue, or fragments already embedded inside muscle. Real plants always pair optical blade monitoring with an inline certified food-grade metal detector.',
  },
  {
    cat: 'MSME & Cost',
    q: 'How do you connect real sensors without installing heavy software?',
    a: 'Chrome/Edge tablets can read ESP32/Arduino/PLC serial telemetry directly over USB using our built-in WebSerial Gateway inside MSME Setup, or run the included edge_bridge_msme.py script on a Raspberry Pi 4/5.',
  },
  {
    cat: 'Honesty & Limits',
    q: 'Why is Android installation offered as a PWA + configurable .APK URL?',
    a: 'The PWA installs immediately on Android tablets with full offline support and zero sideload warnings. Because compiling a signed .apk requires Gradle/Android SDK outside a browser sandbox, the Downloads hub lets you paste your GitHub Releases .apk URL or build one in 2 minutes with Bubblewrap.',
  },
  {
    cat: 'Honesty & Limits',
    q: 'Is Slaughter Bot ready for commercial food-safety production today?',
    a: 'It is exhibition-ready and pilot-ready for shadow testing alongside an experienced butcher. Before commercial certification it requires 500–2,000 real labeled shop photos, IP69K washdown housings, calibrated ultrasound probes, and FSSAI/ISO audits.',
  },
];

const PREFLIGHT_ITEMS = [
  { id: 'pf_charge', label: 'Tablet/laptop charged > 80% + power bank plugged in' },
  { id: 'pf_offline', label: 'Opened once on Wi-Fi + ran "1-Click Offline Demo Run" (6/6 ready)' },
  { id: 'pf_install', label: 'Installed app to Home Screen (PWA) for full-screen kiosk display' },
  { id: 'pf_photos', label: 'Saved 1 crisp meat cut photo + 1 steel blade/ruler photo in gallery' },
  { id: 'pf_audio', label: 'Speaker volume tested at 70% for 16 kHz Acoustic Resonance demo' },
  { id: 'pf_print', label: 'Printed 2–3 copies of Student Report for judges to hold' },
];

const PREFLIGHT_KEY = 'slaughterbot_presenter_preflight_v5';
const DONE_STEPS_KEY = 'slaughterbot_presenter_done_steps_v5';

export const PresenterStudio: React.FC<PresenterStudioProps> = ({ onJump, isOnline }) => {
  const [view, setView] = useState<StudioView>('slides');
  const [selectedStepId, setSelectedStepId] = useState<number>(1);
  const [doneSteps, setDoneSteps] = useState<Record<number, boolean>>(() => {
    try {
      const s = localStorage.getItem(DONE_STEPS_KEY);
      return s ? JSON.parse(s) : {};
    } catch {
      return {};
    }
  });
  const [preflight, setPreflight] = useState<Record<string, boolean>>(() => {
    try {
      const s = localStorage.getItem(PREFLIGHT_KEY);
      return s ? JSON.parse(s) : {};
    } catch {
      return {};
    }
  });
  const [qaCat, setQaCat] = useState<(typeof QA_CATEGORIES)[number]>('All');
  const [qaSearch, setQaSearch] = useState('');

  // Presentation countdown timer
  const [timerPresetSec, setTimerPresetSec] = useState(600);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    try { localStorage.setItem(DONE_STEPS_KEY, JSON.stringify(doneSteps)); } catch { /* ignore */ }
  }, [doneSteps]);

  useEffect(() => {
    try { localStorage.setItem(PREFLIGHT_KEY, JSON.stringify(preflight)); } catch { /* ignore */ }
  }, [preflight]);

  const activeStep = EXHIBITION_STEPS.find((s) => s.id === selectedStepId) ?? EXHIBITION_STEPS[0];
  const completedCount = EXHIBITION_STEPS.filter((s) => doneSteps[s.id]).length;
  const preflightDoneCount = PREFLIGHT_ITEMS.filter((p) => preflight[p.id]).length;

  const filteredQa = useMemo(() => {
    const q = qaSearch.trim().toLowerCase();
    return EXPANDED_QA.filter((item) => {
      if (qaCat !== 'All' && item.cat !== qaCat) return false;
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    });
  }, [qaCat, qaSearch]);

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <section className="space-y-5">
      {/* Compact Command Header + Timer + Studio Mode Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-cyan-700 dark:text-cyan-400">
              <span>PRESENT &amp; DEMO STUDIO</span>
              <span>·</span>
              <span>14 SLIDES + OFFLINE RUNNER + DOWNLOADS</span>
              <span>·</span>
              <span className={`inline-flex items-center gap-1 ${isOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {!isOnline && <WifiOff className="h-3 w-3" />}
                {isOnline ? 'Online + PWA Offline Cached' : 'Offline Mode Active'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Exhibition Keynote, Live Offline Demo &amp; Downloads Hub
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Present widescreen slides, prove every model runs offline with 1 click, grab sample CSV / Colab / .ZIP / PWA / GitHub links, and jump into any tab instantaneously.
            </p>
          </div>

          {/* Right Controls: Timer + Install */}
          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton compact alwaysShowGuide />
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-900/70">
              <div className="flex items-center gap-2 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                <Clock className="h-3 w-3 text-cyan-600 dark:text-cyan-400" />
                <span>TIMER</span>
                <div className="flex gap-1">
                  {[
                    [180, '3m'],
                    [300, '5m'],
                    [600, '10m'],
                  ].map(([sec, lbl]) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerPresetSec(Number(sec));
                        setSecondsLeft(Number(sec));
                      }}
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        timerPresetSec === sec
                          ? 'bg-cyan-600 text-white'
                          : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-1 flex items-center gap-2.5">
                <span
                  className={`font-mono text-2xl font-bold tabular-nums ${
                    secondsLeft <= 60 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {fmtTime(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((v) => !v)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-cyan-600 px-2.5 text-xs font-semibold text-white hover:bg-cyan-500"
                >
                  {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {timerRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(timerPresetSec);
                  }}
                  title="Reset timer"
                  className="inline-flex min-h-[32px] items-center justify-center rounded-lg border border-slate-300 px-2 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5-View Studio Navigation Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3.5 dark:border-slate-800">
          {[
            { id: 'slides' as StudioView, label: 'Slides (14)', icon: <Presentation className="h-3.5 w-3.5" /> },
            { id: 'demo-run' as StudioView, label: 'Demo Run (Offline)', icon: <Play className="h-3.5 w-3.5" /> },
            { id: 'downloads' as StudioView, label: 'Downloads, .APK & Links', icon: <Download className="h-3.5 w-3.5" /> },
            { id: 'models' as StudioView, label: 'v5 vs v4 Models', icon: <Scale className="h-3.5 w-3.5" /> },
            { id: 'qa' as StudioView, label: `Q&A & Pre-Flight (${preflightDoneCount}/${PREFLIGHT_ITEMS.length})`, icon: <HelpCircle className="h-3.5 w-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                view === tab.id
                  ? 'border-cyan-500 bg-cyan-600 text-white'
                  : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: 14-Slide Widescreen Keynote Deck */}
      {view === 'slides' && <PresentationSlideDeck onJump={onJump} />}

      {/* VIEW 2: Where Demo Works + 1-Click Offline Self-Demo + 12-Step Script */}
      {view === 'demo-run' && (
        <div className="space-y-5">
          <OfflineDemoRunner />

          {/* 12-Step Timed Run Sheet + Teleprompter */}
          <div className="grid gap-5 lg:grid-cols-12 items-start">
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-5">
              <div className="mb-2 flex items-center justify-between px-1 text-xs">
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Presentation className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                  12-Step Exhibition Run Sheet ({completedCount}/12)
                </span>
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setDoneSteps({})}
                    className="text-[11px] text-slate-500 hover:underline dark:text-slate-400"
                  >
                    Reset
                  </button>
                )}
              </div>
              {EXHIBITION_STEPS.map((step) => {
                const active = step.id === activeStep.id;
                const done = Boolean(doneSteps[step.id]);
                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 transition-colors ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/12 dark:bg-cyan-950/40'
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    <button
                      type="button"
                      aria-label={`Mark step ${step.id} done`}
                      onClick={() => setDoneSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }))}
                      className="shrink-0 text-slate-400 hover:text-emerald-500"
                    >
                      {done ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Circle className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedStepId(step.id)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-700 dark:text-cyan-400">
                          <span>STEP {String(step.id).padStart(2, '0')}</span>
                          <span>·</span>
                          <span>{step.phase.toUpperCase()}</span>
                        </div>
                        <div className={`truncate text-xs font-semibold ${done ? 'text-slate-500 line-through dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                          {step.title}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {step.durationLabel}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400">
                    {activeStep.icon}
                    <span className="font-mono text-xs font-semibold">
                      STEP {String(activeStep.id).padStart(2, '0')} / {EXHIBITION_STEPS.length} · {activeStep.phase.toUpperCase()} · {activeStep.durationLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={activeStep.id <= 1}
                      onClick={() => setSelectedStepId((id) => Math.max(1, id - 1))}
                      className="inline-flex min-h-[34px] items-center rounded-lg border border-slate-300 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={activeStep.id >= EXHIBITION_STEPS.length}
                      onClick={() => setSelectedStepId((id) => Math.min(EXHIBITION_STEPS.length, id + 1))}
                      className="inline-flex min-h-[34px] items-center rounded-lg border border-slate-300 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                  {activeStep.title}
                </h3>

                <div className="mt-4 rounded-xl border border-cyan-500/35 bg-cyan-50/60 p-4 dark:bg-cyan-950/25">
                  <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-cyan-800 dark:text-cyan-300">
                    <MessageSquareText className="h-3.5 w-3.5" />
                    Say This to Judges / Buyers
                  </div>
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                    “{activeStep.script}”
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    What to Tap &amp; Show Live
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {activeStep.actionChecklist.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div className="max-w-md text-xs text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Key Takeaway:</strong> {activeStep.takeaway}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDoneSteps((prev) => ({ ...prev, [activeStep.id]: true }))}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Done
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDoneSteps((prev) => ({ ...prev, [activeStep.id]: true }));
                        onJump(activeStep.target);
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
                    >
                      {activeStep.ctaLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
                <div className="mb-2.5 text-xs font-semibold text-slate-900 dark:text-white">
                  Direct Live Demo Shortcuts
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {[
                    { label: 'Meat Vision Lab', icon: <Camera className="h-3.5 w-3.5" />, target: { tab: 'ai-lab' as AppTab, aiSub: 'live-vision' as AISubTab, aiVisionSubject: 'meat' as const } },
                    { label: 'Blade Inspection CV', icon: <Wrench className="h-3.5 w-3.5" />, target: { tab: 'ai-lab' as AppTab, aiSub: 'live-vision' as AISubTab, aiVisionSubject: 'blade' as const } },
                    { label: 'Sound v5 Ensemble', icon: <Volume2 className="h-3.5 w-3.5" />, target: { tab: 'ai-lab' as AppTab, aiSub: 'live-acoustic' as AISubTab } },
                    { label: 'Dataset Modes A–H', icon: <Database className="h-3.5 w-3.5" />, target: { tab: 'ai-lab' as AppTab, aiSub: 'live-dataset' as AISubTab } },
                    { label: 'RL Agents (IPPO/MAPPO)', icon: <Bot className="h-3.5 w-3.5" />, target: { tab: 'ai-lab' as AppTab, aiSub: 'live-rl' as AISubTab } },
                    { label: '3D Twin Hardware Tour', icon: <Box className="h-3.5 w-3.5" />, target: { tab: 'digital-twin' as AppTab, startHardwareTour: true } },
                  ].map((sc) => (
                    <button
                      key={sc.label}
                      type="button"
                      onClick={() => onJump(sc.target)}
                      className="flex min-h-[42px] items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-800 hover:border-cyan-500/60 hover:bg-cyan-500/10 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span className="text-cyan-600 dark:text-cyan-400">{sc.icon}</span>
                        <span className="truncate">{sc.label}</span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: Downloads, .APK / PWA, GitHub & All-Tab Links */}
      {view === 'downloads' && <OfflineDownloadsHub onJump={onJump} />}

      {/* VIEW 4: Honest v5 vs v4 Showdown */}
      {view === 'models' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Scale className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                <h3 className="text-base font-semibold">
                  Honest Model Comparison: Are the New v5 Models Better Than v4?
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Short answer: <strong>Yes — v5 is significantly better engineered, calibrated, offline-cached, and more honest.</strong> Raw accuracy looks lower only because v5 tests on a harder, noisier 1,200-cut split with genuine ablation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView('demo-run')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-cyan-600 px-3 text-xs font-semibold text-white hover:bg-cyan-500"
            >
              <Play className="h-3.5 w-3.5" />
              Verify Live Offline
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-mono uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-4">Dimension</th>
                  <th className="py-2 pr-4">Earlier v4 Bundle</th>
                  <th className="py-2 pr-4">New v5 (From Scratch)</th>
                  <th className="py-2">Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {MODEL_COMPARISON_ROWS.map((row) => (
                  <tr key={row.dimension}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-slate-100">{row.dimension}</td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">{row.oldV4}</td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">{row.newV5}</td>
                    <td className="py-2.5 font-mono text-[11px] font-semibold">
                      {row.winner === 'v5' ? (
                        <span className="text-emerald-700 dark:text-emerald-400">v5 Better</span>
                      ) : (
                        <span className="text-slate-500">Shared</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 5: Searchable Judge Q&A Defense Bank + Pre-Flight Checklist */}
      {view === 'qa' && (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Judge &amp; MSME Buyer Q&amp;A Defense Bank
              </h3>
              <input
                type="text"
                value={qaSearch}
                onChange={(e) => setQaSearch(e.target.value)}
                placeholder="Search questions…"
                className="w-48 rounded-lg border border-slate-300 bg-transparent px-3 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:text-slate-100"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {QA_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQaCat(cat)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    qaCat === cat
                      ? 'border-cyan-500 bg-cyan-600 text-white'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {filteredQa.map((item) => (
                <div
                  key={item.q}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="font-mono text-[10px] text-cyan-700 dark:text-cyan-400">{item.cat}</div>
                  <div className="mt-1 font-semibold text-slate-900 dark:text-white">{item.q}</div>
                  <p className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-base font-semibold text-slate-900 dark:text-white">
                <ClipboardCheck className="h-4 w-4 text-emerald-500" />
                Pre-Flight Checklist
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {preflightDoneCount}/{PREFLIGHT_ITEMS.length}
              </span>
            </div>
            <div className="space-y-2">
              {PREFLIGHT_ITEMS.map((item) => {
                const checked = Boolean(preflight[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
                      checked
                        ? 'border-emerald-500/40 bg-emerald-50/60 text-emerald-950 dark:bg-emerald-950/25 dark:text-emerald-100'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => setPreflight((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                      className="mt-0.5 h-4 w-4 accent-emerald-600"
                    />
                    <span>{item.label}</span>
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
