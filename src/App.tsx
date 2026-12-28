import { useEffect, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Menu,
  X,
  OctagonX,
  Printer,
  Play,
  ChevronLeft,
  ChevronRight,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { DigitalTwin3D } from './components/DigitalTwin3D';
import { BladeHealthLab } from './components/BladeHealthLab';
import { AILaboratory, type AISubTab } from './components/AILaboratory';
import { IndustrialDashboard } from './components/IndustrialDashboard';
import { ExperimentsLab } from './components/ExperimentsLab';
import { ResearchAndPrinciples } from './components/ResearchAndPrinciples';
import { WorkingPrincipleStepper } from './components/WorkingPrincipleStepper';
import { StudentReport } from './components/StudentReport';
import { ExistingTechReport } from './components/ExistingTechReport';
import { GoatToPlate } from './components/GoatToPlate';
import { MSMESetupHub, type MsmeSubTab } from './components/MSMESetupHub';
import { PresenterStudio } from './components/PresenterStudio';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { BatchReportModal } from './components/BatchReportModal';
import { MUTTON_CUTS, MUTTON_CUT_MAP, type MuttonCutId } from './data/muttonCuts';
import {
  SIMULATION_STAGES,
  type AppTab,
  type BatchRecord,
  type BladeScenario,
  type CompositionViewMode,
  type MaintenanceLogEntry,
  type SimulationState,
  type TelemetryPoint,
  type TwinFaultScenario,
} from './types/simulation';

function nowTime() {
  return new Date().toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

const NAV_TABS: { id: AppTab; label: string }[] = [
  { id: 'presenter', label: 'Present & Demo' },
  { id: 'digital-twin', label: '3D Twin' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'goat-to-plate', label: 'Goat to Plate' },
  { id: 'blade-health', label: 'Blade Health' },
  { id: 'ai-lab', label: 'AI Lab' },
  { id: 'msme-hub', label: 'MSME Setup' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'experiments', label: 'Experiments' },
  { id: 'research', label: 'Research' },
  { id: 'existing-tech', label: 'Existing Tech' },
  { id: 'student-report', label: 'Student Report' },
];

const SHOP_DEMO_STEPS: {
  title: string;
  cue: string;
  tab: AppTab;
  aiSub?: AISubTab;
  msmeSub?: MsmeSubTab;
}[] = [
  {
    title: '1. Opening Shift & Safety SOP',
    cue: 'Walk through the hardwired E-Stop test, belt hygiene, and camera glass check before starting any line.',
    tab: 'msme-hub',
    msmeSub: 'sop',
  },
  {
    title: '2. Scan Meat (Camera / Video → RGB)',
    cue: 'Capture a rear-cam photo or video frame; show the live R/G/B channel split & Offline Smart Vision mask.',
    tab: 'ai-lab',
    aiSub: 'live-vision',
  },
  {
    title: '3. Sound FFT & Missing-Sensor Fusion',
    cue: 'Demonstrate the trained Acoustic MLP (12 FFT features → 3 quality tiers) and explain missing-modality dropout.',
    tab: 'ai-lab',
    aiSub: 'live-acoustic',
  },
  {
    title: '4. From-Scratch Dataset & Closure Proof',
    cue: 'Show how 1,200+ procedural cuts enforce strict mass closure (<1e-15 error) with zero external/pretrained data.',
    tab: 'ai-lab',
    aiSub: 'live-dataset',
  },
  {
    title: '5. 3D Digital Twin & Blade Health Faults',
    cue: 'Rotate the 3D assembly, inject a blade chip or corrosion alert, and prove E-Stop halts drives immediately.',
    tab: 'digital-twin',
  },
  {
    title: '6. Multi-Agent RL Scheduling',
    cue: 'Compare trained IPPO & MAPPO shift policies handling heat stress, demand surges, and tight budgets.',
    tab: 'ai-lab',
    aiSub: 'live-rl',
  },
  {
    title: '7. Live Hardware I/O (WebSerial & Bridge)',
    cue: 'Show real rear/front camera test, live mic FFT meter, direct USB WebSerial, and edge_bridge_msme.py.',
    tab: 'msme-hub',
    msmeSub: 'connect',
  },
  {
    title: '8. 3-Tier Costs, Models & ROI Payback',
    cue: 'Switch Budget / MSME Standard / Industrial tiers, show the live payback estimate, and export the BOM CSV.',
    tab: 'msme-hub',
    msmeSub: 'hardware',
  },
];

const JUDGE_QA_CARDS = [
  {
    q: 'Why build models from scratch on synthetic data instead of downloading pretrained weights?',
    a: 'Full IP ownership, zero hidden dataset bias or privacy issues, reproducible physics-grounded closure checks (<1e-15), and transparent ablations (Stumps 67.2% → MLP 70.6% → Ensemble 73.9%).',
  },
  {
    q: 'Is it safe for a real slaughterhouse today?',
    a: 'The software & hardware interfaces are pilot-ready, but real food-safety deployment requires field-labeled cut photos, calibrated ultrasound probes, FSSAI/ISO audits, and hardwired Cat.3/SIL-3 safety relays.',
  },
  {
    q: 'What if Wi-Fi drops or lighting shifts in a butcher shop?',
    a: 'All core models (Acoustic MLP, RL policies, Smart Offline Vision with Gray-World white-balance, and saved IndexedDB ONNX files) run 100% offline inside the browser.',
  },
  {
    q: 'Can software accidentally bypass the E-Stop?',
    a: 'No. In the hardware architecture, E-Stop and guard limit switches physically break the motor supply via a dual-channel safety relay; the AI only reads status through opto-isolation.',
  },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('digital-twin');
  const [aiSubTabTarget, setAiSubTabTarget] = useState<AISubTab | undefined>(undefined);
  const [aiVisionSubjectTarget, setAiVisionSubjectTarget] = useState<'meat' | 'blade' | undefined>(undefined);
  const [msmeSubTabTarget, setMsmeSubTabTarget] = useState<MsmeSubTab | undefined>(undefined);
  const [demoModeOpen, setDemoModeOpen] = useState(false);
  const [qaOpen, setQaOpen] = useState(false);
  const [demoStepIdx, setDemoStepIdx] = useState(0);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [hardwareTourSignal, setHardwareTourSignal] = useState(0);
  const [schoolName, setSchoolName] = useState(() => {
    try {
      return localStorage.getItem('slaughterbot_school_name') || 'National Science & Technology Exhibition School Prototype';
    } catch {
      return 'National Science & Technology Exhibition School Prototype';
    }
  });

  const [sim, setSim] = useState<SimulationState>({
    isRunning: true,
    isSlowMotion: false,
    isAutoMode: true,
    emergencyStop: false,
    manualInspectionRequired: false,
    currentStage: 1,
    stageProgress: 0,
    compositionView: 'original',
    cutTypeId: 'rib_rack',
    autoCycleCut: true,
    bladeScenario: 'healthy',
    twinFault: 'normal',
    batchId: 'SB-101',
    samplesProcessed: 12,
    simulatedCuts: 12,
    rejectedSamples: 1,
    activeDefectAlert: null,
  });

  const [maintenanceLog, setMaintenanceLog] = useState<MaintenanceLogEntry[]>([
    {
      id: 'init-1',
      timestamp: nowTime(),
      batchId: 'SB-101',
      severity: 'info',
      source: 'System Boot',
      message: 'Digital Twin initialized in dark navy industrial exhibition mode (SIMULATED DATA).',
      resolved: true,
    },
    {
      id: 'init-2',
      timestamp: nowTime(),
      batchId: 'SB-100',
      severity: 'warning',
      source: 'Blade Inspection',
      message: 'Prior simulated check logged minor glare; diffused LED verified clear.',
      resolved: true,
    },
  ]);

  const [batches, setBatches] = useState<BatchRecord[]>([
    { id: 'SB-100', timestamp: '10:12:04', sampleType: 'Synthetic Block A', musclePct: 54, fatPct: 18, bonePct: 14, cartilagePct: 9, uncertainPct: 5, bladeStatus: 'Minor Glare', aiConfidence: 76, decision: 'Inspection Required' },
    { id: 'SB-099', timestamp: '10:08:41', sampleType: 'Synthetic Block B', musclePct: 56, fatPct: 16, bonePct: 15, cartilagePct: 9, uncertainPct: 4, bladeStatus: 'Healthy Ref', aiConfidence: 91, decision: 'Cleared' },
    { id: 'SB-098', timestamp: '10:04:19', sampleType: 'Synthetic Block C', musclePct: 52, fatPct: 20, bonePct: 14, cartilagePct: 10, uncertainPct: 4, bladeStatus: 'Healthy Ref', aiConfidence: 89, decision: 'Cleared' },
  ]);

  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>(() =>
    Array.from({ length: 18 }, (_, i) => ({
      time: `-${(18 - i) * 2}s`,
      ultrasound: 48 + Math.round(Math.sin(i * 0.7) * 14),
      acoustic: 36 + Math.round(Math.cos(i * 0.9) * 10),
      aiConfidence: 89 + (i % 4),
      motorLoad: 42 + (i % 5),
      bladeHealth: 96,
    }))
  );

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Save school name
  useEffect(() => {
    try {
      localStorage.setItem('slaughterbot_school_name', schoolName);
    } catch {
      // ignore
    }
  }, [schoolName]);

  // Brief attractive loading screen on boot
  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  // Track fullscreen & online/offline changes for exhibition reliability
  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    document.addEventListener('fullscreenchange', handler);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      document.removeEventListener('fullscreenchange', handler);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const jumpToDemoStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(SHOP_DEMO_STEPS.length - 1, idx));
    const st = SHOP_DEMO_STEPS[clamped];
    setDemoStepIdx(clamped);
    setActiveTab(st.tab);
    if (st.aiSub) setAiSubTabTarget(st.aiSub);
    if (st.msmeSub) setMsmeSubTabTarget(st.msmeSub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const addLog = (severity: 'info' | 'warning' | 'critical', source: string, message: string) => {
    setMaintenanceLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTime(),
        batchId: sim.batchId,
        severity,
        source,
        message,
        resolved: severity === 'info',
      },
      ...prev.slice(0, 29),
    ]);
  };

  const upsertBatch = (record: BatchRecord) => {
    setBatches((bPrev) => [record, ...bPrev.filter((b) => b.id !== record.id)].slice(0, 15));
  };

  // Stage progression timer for automated demo
  const simRef = useRef(sim);
  simRef.current = sim;

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = simRef.current;
      const isFault =
        s.emergencyStop ||
        s.bladeScenario !== 'healthy' ||
        (s.twinFault !== 'normal' && s.twinFault !== 'maintenance_required');

      // Always append simulated telemetry ticks for dashboard waveforms
      const t = Date.now() / 1000;
      setTelemetry((prev) => [
        ...prev.slice(-17),
        {
          time: nowTime(),
          ultrasound: isFault ? 12 : Math.round(52 + Math.sin(t * 1.4) * 18 + Math.cos(t * 0.5) * 6),
          acoustic: s.twinFault === 'motor_failure' ? 84 + Math.round(Math.sin(t * 4) * 8) : isFault ? 8 : Math.round(38 + Math.cos(t * 1.8) * 12),
          aiConfidence: s.twinFault === 'camera_failure' || s.bladeScenario === 'camera_failure' ? 18 : s.twinFault === 'sensor_malfunction' ? 52 : Math.round(88 + Math.sin(t * 0.7) * 4),
          motorLoad: s.twinFault === 'motor_failure' ? 92 : s.isRunning && !isFault ? Math.round(44 + Math.sin(t * 0.9) * 6) : 6,
          bladeHealth: s.bladeScenario === 'major_chip' || s.twinFault === 'blade_damage' ? 24 : s.bladeScenario === 'rust' || s.twinFault === 'corrosion_detection' ? 42 : s.bladeScenario === 'minor_chip' ? 68 : 97,
        },
      ]);

      if (!s.isRunning || isFault || !s.isAutoMode) return;

      const stageDef = SIMULATION_STAGES[s.currentStage - 1] ?? SIMULATION_STAGES[0];
      const step = (0.25 / stageDef.durationSec) * (s.isSlowMotion ? 0.45 : 1.0);
      const nextProg = s.stageProgress + step;

      if (nextProg < 1) {
        setSim((prev) =>
          !prev.isRunning || !prev.isAutoMode ? prev : { ...prev, stageProgress: prev.stageProgress + step }
        );
        return;
      }

      const nextStage = s.currentStage >= 10 ? 1 : s.currentStage + 1;
      const nextCuts = s.currentStage === 6 ? s.simulatedCuts + 1 : s.simulatedCuts;
      const nextSamples = s.currentStage === 10 ? s.samplesProcessed + 1 : s.samplesProcessed;
      const nextBatchNum = 101 + (nextSamples - 12);
      const nextBatchId = `SB-${nextBatchNum}`;
      const nextComp: CompositionViewMode =
        nextStage === 5 && s.compositionView === 'original' ? 'segmented' : s.compositionView;

      let nextCutId: MuttonCutId = s.cutTypeId;
      if (s.currentStage === 10) {
        const activeCut = MUTTON_CUT_MAP[s.cutTypeId] ?? MUTTON_CUTS[0];
        upsertBatch({
          id: s.batchId,
          timestamp: nowTime(),
          sampleType: activeCut.name,
          musclePct: activeCut.musclePct,
          fatPct: activeCut.fatPct,
          bonePct: activeCut.bonePct,
          cartilagePct: activeCut.cartilagePct,
          uncertainPct: activeCut.uncertainPct,
          bladeStatus: 'Healthy Ref',
          aiConfidence: 90,
          decision: 'Cleared',
        });
        if (s.autoCycleCut) {
          const curIdx = MUTTON_CUTS.findIndex((c) => c.id === s.cutTypeId);
          nextCutId = MUTTON_CUTS[(curIdx + 1) % MUTTON_CUTS.length].id;
        }
      }

      setSim((prev) => {
        if (!prev.isRunning || !prev.isAutoMode) return prev;
        return {
          ...prev,
          currentStage: nextStage,
          stageProgress: 0,
          simulatedCuts: nextCuts,
          samplesProcessed: nextSamples,
          batchId: nextBatchId,
          compositionView: nextComp,
          cutTypeId: s.currentStage === 10 && prev.autoCycleCut ? nextCutId : prev.cutTypeId,
        };
      });
    }, 250);

    return () => clearInterval(id);
  }, []);

  const handleEmergencyStop = () => {
    setSim((prev) => ({
      ...prev,
      isRunning: false,
      emergencyStop: true,
      manualInspectionRequired: true,
      bladeScenario: 'emergency_stop',
      twinFault: 'emergency_shutdown',
      activeDefectAlert: 'Emergency Stop Engaged — All virtual drives halted pending manual inspection.',
    }));
    addLog('critical', 'E-Stop Switch', 'Emergency Stop activated manually. Machine halted immediately.');
  };

  const handleBladeScenario = (scenario: BladeScenario) => {
    if (scenario === 'healthy') {
      setSim((prev) => ({
        ...prev,
        bladeScenario: 'healthy',
        twinFault: 'normal',
        emergencyStop: false,
        manualInspectionRequired: false,
        activeDefectAlert: null,
        isRunning: true,
      }));
      addLog('info', 'Blade Inspection', 'Healthy reference baseline restored. Virtual line resumed.');
      return;
    }

    const isCritical = scenario === 'major_chip' || scenario === 'rust' || scenario === 'camera_failure' || scenario === 'emergency_stop';
    const labels: Record<BladeScenario, string> = {
      healthy: 'Healthy Blade',
      minor_chip: 'Minor simulated blade chipping detected',
      major_chip: 'Major blade chipping detected — batch isolated',
      rust: 'Surface rust / corrosion cue detected',
      camera_failure: 'Blade inspection camera signal lost',
      sensor_failure: 'Secondary corrosion/acoustic sensor offline',
      uncertain: 'Uncertain inspection (glare / occlusion)',
      emergency_stop: 'Manual Emergency Stop triggered',
    };

    setSim((prev) => ({
      ...prev,
      bladeScenario: scenario,
      emergencyStop: scenario === 'emergency_stop',
      isRunning: false,
      manualInspectionRequired: true,
      rejectedSamples: prev.rejectedSamples + 1,
      activeDefectAlert: `${labels[scenario]} — manual check required before restart.`,
    }));
    addLog(isCritical ? 'critical' : 'warning', 'Blade Inspection', `${labels[scenario]}. Batch ${sim.batchId} marked for inspection.`);
    const activeCut = MUTTON_CUT_MAP[sim.cutTypeId] ?? MUTTON_CUTS[0];
    upsertBatch({
      id: sim.batchId,
      timestamp: nowTime(),
      sampleType: activeCut.name,
      musclePct: activeCut.musclePct,
      fatPct: activeCut.fatPct,
      bonePct: activeCut.bonePct,
      cartilagePct: activeCut.cartilagePct,
      uncertainPct: activeCut.uncertainPct,
      bladeStatus: labels[scenario].slice(0, 22),
      aiConfidence: isCritical ? 28 : 54,
      decision: isCritical ? 'Quarantined' : 'Inspection Required',
    });
  };

  const handleTwinFault = (fault: TwinFaultScenario) => {
    if (fault === 'normal') {
      setSim((prev) => ({
        ...prev,
        twinFault: 'normal',
        bladeScenario: 'healthy',
        emergencyStop: false,
        manualInspectionRequired: false,
        activeDefectAlert: null,
        isRunning: true,
      }));
      addLog('info', 'Digital Twin', 'Normal operation restored across all simulated subsystems.');
      return;
    }

    const mappedBlade: BladeScenario =
      fault === 'blade_damage'
        ? 'major_chip'
        : fault === 'corrosion_detection'
          ? 'rust'
          : fault === 'camera_failure'
            ? 'camera_failure'
            : fault === 'sensor_malfunction'
              ? 'sensor_failure'
              : fault === 'emergency_shutdown'
                ? 'emergency_stop'
                : 'healthy';

    const label = fault.replace(/_/g, ' ');
    setSim((prev) => ({
      ...prev,
      twinFault: fault,
      bladeScenario: mappedBlade,
      emergencyStop: fault === 'emergency_shutdown',
      isRunning: fault === 'maintenance_required',
      manualInspectionRequired: fault !== 'maintenance_required',
      activeDefectAlert: `Digital Twin fault simulated: ${label}. Review dashboard & inspect before restart.`,
    }));
    addLog(fault === 'maintenance_required' ? 'warning' : 'critical', 'Digital Twin Simulator', `Simulated scenario activated: ${label}.`);
  };

  const handleClearManualInspection = () => {
    setSim((prev) => ({
      ...prev,
      emergencyStop: false,
      manualInspectionRequired: false,
      bladeScenario: 'healthy',
      twinFault: 'normal',
      activeDefectAlert: null,
      isRunning: true,
    }));
    addLog('info', 'Human Supervisor', 'Manual inspection confirmed and cleared. Simulation restarted safely.');
  };

  const handleResetSim = () => {
    setSim((prev) => ({
      ...prev,
      isRunning: true,
      isSlowMotion: false,
      emergencyStop: false,
      manualInspectionRequired: false,
      currentStage: 1,
      stageProgress: 0,
      compositionView: 'original',
      bladeScenario: 'healthy',
      twinFault: 'normal',
      activeDefectAlert: null,
    }));
    addLog('info', 'Simulation Control', 'Workflow reset to Stage 1 — Sample Loading.');
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 transition-colors dark:bg-[#060e1f] dark:text-slate-100">
      {/* Attractive Brief Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060e1f] text-white">
          <div className="font-mono text-xs tracking-widest text-cyan-400">
            INITIALIZING DIGITAL TWIN LAB
          </div>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">SLAUGHTER BOT</h1>
          <div className="mt-6 h-1 w-56 overflow-hidden rounded-full bg-slate-800">
            <div className="animate-loading-bar h-full w-1/2 rounded-full bg-cyan-400" />
          </div>
          <div className="mt-3 text-xs text-slate-400">Simulated Educational Research Environment</div>
        </div>
      )}

      {/* Clean 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 dark:border-slate-800/90 dark:bg-[#071226]/95">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('digital-twin')}
            className="font-display text-base xl:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            SLAUGHTER BOT
          </button>

          {/* Zone 2: Single-line Desktop Navigation (xl+ only to keep 1024px tablets spacious) */}
          <nav className="hidden xl:flex items-center gap-3 text-xs font-medium">
            {NAV_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                  activeTab === t.id
                    ? 'border-cyan-500 text-cyan-700 dark:text-cyan-400'
                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Tablet Shop Demo + E-Stop + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!demoModeOpen) {
                  setDemoModeOpen(true);
                  jumpToDemoStep(demoStepIdx);
                } else {
                  setDemoModeOpen(false);
                }
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                demoModeOpen
                  ? 'bg-cyan-600 text-white'
                  : 'border border-cyan-500/50 bg-cyan-500/10 text-cyan-800 hover:bg-cyan-500/20 dark:text-cyan-300'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{demoModeOpen ? 'Demo On' : 'Shop Demo'}</span>
            </button>
            <button
              type="button"
              onClick={handleEmergencyStop}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 whitespace-nowrap shrink-0"
            >
              <OctagonX className="h-3.5 w-3.5" />
              E-Stop
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-slate-300 p-1.5 text-slate-700 xl:hidden dark:border-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Tablet Touch-Scrollable Single-Line Tab Bar (visible below xl, replaces cramped wrapping) */}
        <div className="hidden md:flex xl:hidden items-center gap-1.5 overflow-x-auto border-t border-slate-200 px-4 py-2 dark:border-slate-800/90">
          {NAV_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`min-h-[36px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Collapsible Butcher-Shop Walkthrough Bar (Tablet Presenter Mode) */}
        {demoModeOpen && (
          <div className="border-t border-cyan-500/30 bg-cyan-50/95 px-4 py-2.5 sm:px-6 dark:bg-[#091c34]/95">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-cyan-900 dark:text-cyan-300">
                  <span>{SHOP_DEMO_STEPS[demoStepIdx].title}</span>
                  <span className="font-mono text-[10px] font-normal text-slate-600 dark:text-slate-400">
                    ({demoStepIdx + 1}/{SHOP_DEMO_STEPS.length})
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-300">
                  {SHOP_DEMO_STEPS[demoStepIdx].cue}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={demoStepIdx === 0}
                  onClick={() => jumpToDemoStep(demoStepIdx - 1)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={demoStepIdx === SHOP_DEMO_STEPS.length - 1}
                  onClick={() => jumpToDemoStep(demoStepIdx + 1)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setQaOpen((v) => !v)}
                  className={`inline-flex min-h-[38px] items-center rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    qaOpen
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-300'
                      : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  Q&amp;A Cards
                </button>
                <button
                  type="button"
                  onClick={() => setDemoModeOpen(false)}
                  aria-label="Close Shop Demo walkthrough"
                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            {qaOpen && (
              <div className="mx-auto mt-2.5 grid max-w-[1440px] gap-2 border-t border-cyan-500/20 pt-2.5 sm:grid-cols-2 lg:grid-cols-4 text-[11px]">
                {JUDGE_QA_CARDS.map((card) => (
                  <div
                    key={card.q}
                    className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#0b1830]"
                  >
                    <div className="font-semibold text-slate-900 dark:text-white">{card.q}</div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300 leading-snug">{card.a}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="flex flex-wrap gap-2 border-t border-slate-200 px-4 py-3 xl:hidden dark:border-slate-800">
            {NAV_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  setMobileMenuOpen(false);
                }}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  activeTab === t.id
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
        {/* Exhibition Identity & Secondary Utility Strip (Below Top Bar) */}
        <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800/80">
          <div className="min-w-0 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                aria-label="Editable School Name"
                className="w-full max-w-md rounded border border-transparent bg-transparent font-medium text-cyan-700 hover:border-slate-300 focus:border-cyan-500 focus:px-1.5 focus:outline-none dark:text-cyan-400 dark:hover:border-slate-700"
              />
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white" style={{ textWrap: 'balance' }}>
              SLAUGHTER BOT
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              An AI-Powered Multimodal Meat Processing System with Digital Twin Technology, Intelligent Blade Health Monitoring and Automated Quality Control.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-mono text-slate-500 dark:text-slate-400">
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 text-amber-500" />
              )}
              {isOnline ? 'Online' : 'Offline Mode'} · Batch {sim.batchId}
            </span>
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0b1830] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Report
            </button>
            <button
              type="button"
              onClick={() => setIsDark((v) => !v)}
              title="Toggle Light / Dark theme"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0b1830] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              title="Full-screen exhibition mode"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0b1830] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              Exhibition
            </button>
          </div>
        </div>

        {/* Active Section Workspace */}
        {activeTab === 'presenter' && (
          <PresenterStudio
            isOnline={isOnline}
            onJump={({ tab, aiSub, aiVisionSubject, msmeSub, startHardwareTour }) => {
              setActiveTab(tab);
              if (aiSub) setAiSubTabTarget(aiSub);
              if (aiVisionSubject) setAiVisionSubjectTarget(aiVisionSubject);
              if (msmeSub) setMsmeSubTabTarget(msmeSub);
              if (startHardwareTour) setHardwareTourSignal((n) => n + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'digital-twin' && (
          <DigitalTwin3D
            sim={sim}
            isDark={isDark}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            onTogglePlay={() =>
              setSim((prev) => ({
                ...prev,
                isRunning: prev.manualInspectionRequired ? false : !prev.isRunning,
              }))
            }
            onResetSim={handleResetSim}
            onEmergencyStop={handleEmergencyStop}
            onToggleSlowMo={() => setSim((prev) => ({ ...prev, isSlowMotion: !prev.isSlowMotion }))}
            onToggleAutoMode={() => setSim((prev) => ({ ...prev, isAutoMode: !prev.isAutoMode }))}
            onStepStage={(stageId) =>
              setSim((prev) => ({ ...prev, currentStage: stageId, stageProgress: 0.5 }))
            }
            onChangeComposition={(compositionView) => setSim((prev) => ({ ...prev, compositionView }))}
            onClearManualInspection={handleClearManualInspection}
            onSelectCut={(cutTypeId) => setSim((prev) => ({ ...prev, cutTypeId }))}
            onToggleAutoCycleCut={() => setSim((prev) => ({ ...prev, autoCycleCut: !prev.autoCycleCut }))}
            onOpenSoftwarePresentation={() => {
              setActiveTab('how-it-works');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            autoStartHardwareTour={hardwareTourSignal}
          />
        )}

        {activeTab === 'how-it-works' && (
          <WorkingPrincipleStepper
            onOpenHardwareTour={() => {
              setActiveTab('digital-twin');
              setHardwareTourSignal((n) => n + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'goat-to-plate' && (
          <GoatToPlate
            activeCutId={sim.cutTypeId}
            onInspectCutIn3D={(cutTypeId) => {
              setSim((prev) => ({ ...prev, cutTypeId, compositionView: 'original' }));
              setActiveTab('digital-twin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onJumpToTwin={() => {
              setActiveTab('digital-twin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'blade-health' && (
          <BladeHealthLab
            sim={sim}
            maintenanceLog={maintenanceLog}
            onTriggerScenario={handleBladeScenario}
            onClearManualInspection={handleClearManualInspection}
          />
        )}

        {activeTab === 'ai-lab' && (
          <AILaboratory
            initialSubTab={aiSubTabTarget}
            initialVisionSubject={aiVisionSubjectTarget}
          />
        )}

        {activeTab === 'msme-hub' && (
          <MSMESetupHub
            initialSubTab={msmeSubTabTarget}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'dashboard' && (
          <IndustrialDashboard
            sim={sim}
            telemetry={telemetry}
            batches={batches}
            onTriggerTwinFault={handleTwinFault}
            onDownloadReport={() => setReportOpen(true)}
          />
        )}

        {activeTab === 'experiments' && <ExperimentsLab />}

        {activeTab === 'research' && <ResearchAndPrinciples />}

        {activeTab === 'existing-tech' && <ExistingTechReport />}

        {activeTab === 'student-report' && <StudentReport schoolName={schoolName} />}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="no-print mt-10 border-t border-slate-200 px-4 py-5 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        SLAUGHTER BOT · {schoolName} · All metrics and AI outputs shown are simulated educational data pending physical validation.
      </footer>

      <BatchReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        schoolName={schoolName}
        sim={sim}
        batches={batches}
        maintenanceLog={maintenanceLog}
      />
      <OfflineIndicator isOnline={isOnline} />
    </div>
  );
}
