import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ShieldAlert, CheckCircle2, ZoomIn, RotateCcw, AlertTriangle, Wrench } from 'lucide-react';
import type { BladeScenario, MaintenanceLogEntry, SimulationState } from '../types/simulation';

interface BladeHealthLabProps {
  sim: SimulationState;
  maintenanceLog: MaintenanceLogEntry[];
  onTriggerScenario: (scenario: BladeScenario) => void;
  onClearManualInspection: () => void;
}

const SCENARIO_META: Record<
  BladeScenario,
  {
    label: string;
    severity: 'normal' | 'warning' | 'critical';
    chipping: string;
    corrosion: string;
    cracks: string;
    deformation: string;
    wear: string;
    contamination: string;
    imageQuality: string;
    uncertainty: string;
    healthScore: number;
    description: string;
  }
> = {
  healthy: {
    label: 'Healthy Blade',
    severity: 'normal',
    chipping: 'None visible (Sim)',
    corrosion: '0% oxide cue (Sim)',
    cracks: 'None visible (Sim)',
    deformation: 'Edge uniform (Sim)',
    wear: 'Nominal baseline',
    contamination: 'Low (Sim)',
    imageQuality: '94 / 100 · Diffused LED',
    uncertainty: '6% (Low)',
    healthScore: 98,
    description: 'Current virtual frame matches original undamaged baseline within normal optical noise.',
  },
  minor_chip: {
    label: 'Minor Chipping',
    severity: 'warning',
    chipping: '1 small edge notch',
    corrosion: 'Low (Sim)',
    cracks: 'None visible (Sim)',
    deformation: 'Localized nick (Sim)',
    wear: 'Elevated edge delta',
    contamination: 'Moderate — Inspect batch',
    imageQuality: '91 / 100 · Clear',
    uncertainty: '18% (Moderate)',
    healthScore: 68,
    description: 'Simulated micro-notch detected along lower edge. Virtual machine halted pending human inspection.',
  },
  major_chip: {
    label: 'Major Chipping',
    severity: 'critical',
    chipping: 'Large edge fracture',
    corrosion: 'Low (Sim)',
    cracks: 'Propagation line flagged',
    deformation: 'Severe notch (Sim)',
    wear: 'Critical damage',
    contamination: 'High metal fragment risk',
    imageQuality: '90 / 100 · Clear',
    uncertainty: '11% (Low)',
    healthScore: 24,
    description: 'Major simulated missing segment detected! Output batch isolated immediately to mitigate foreign-material risk.',
  },
  rust: {
    label: 'Rust Detected',
    severity: 'critical',
    chipping: 'None visible (Sim)',
    corrosion: 'Oxide color shift flagged',
    cracks: 'Surface pitting cue',
    deformation: 'Edge uniform (Sim)',
    wear: 'Surface degradation',
    contamination: 'High corrosion risk',
    imageQuality: '89 / 100 · Clear',
    uncertainty: '15% (Moderate)',
    healthScore: 42,
    description: 'Combined optical hue shift and simulated corrosion module triggered surface oxidation alert.',
  },
  camera_failure: {
    label: 'Camera Failure',
    severity: 'critical',
    chipping: 'Unverified',
    corrosion: 'Unverified',
    cracks: 'Unverified',
    deformation: 'Unverified',
    wear: 'Unknown',
    contamination: 'Unknown — Halt required',
    imageQuality: '0 / 100 · No feed',
    uncertainty: '100% (Blind)',
    healthScore: 0,
    description: 'Simulated blade inspection camera signal lost. Fails safe by stopping batch until camera is checked.',
  },
  sensor_failure: {
    label: 'Sensor Failure',
    severity: 'warning',
    chipping: 'RGB only (partial)',
    corrosion: 'Module offline',
    cracks: 'RGB only',
    deformation: 'Edge checked optically',
    wear: 'Incomplete telemetry',
    contamination: 'Elevated uncertainty',
    imageQuality: '88 / 100 · Partial',
    uncertainty: '64% (High)',
    healthScore: 55,
    description: 'Secondary rust/acoustic verification offline. System cannot corroborate safety state automatically.',
  },
  uncertain: {
    label: 'Uncertain Inspection',
    severity: 'warning',
    chipping: 'Occluded by glare',
    corrosion: 'Low visibility',
    cracks: 'Low visibility',
    deformation: 'Blurred edge',
    wear: 'Indeterminate',
    contamination: 'Review required',
    imageQuality: '41 / 100 · Glare/Condensation',
    uncertainty: '78% (High)',
    healthScore: 50,
    description: 'Severe specular glare or lens mist reduced confidence below threshold. Manual visual sign-off required.',
  },
  emergency_stop: {
    label: 'Emergency Stop',
    severity: 'critical',
    chipping: 'Stopped mid-cycle',
    corrosion: 'Review pending',
    cracks: 'Review pending',
    deformation: 'Review pending',
    wear: 'Halted safely',
    contamination: 'Batch held',
    imageQuality: '86 / 100 · Frozen',
    uncertainty: '25% (Hold)',
    healthScore: 60,
    description: 'Manual Emergency Stop switch engaged. All virtual drives stopped until reset and inspection confirmation.',
  },
};

const BladeSvg: React.FC<{
  variant: 'reference' | 'previous' | 'current';
  scenario: BladeScenario;
  zoom?: boolean;
}> = ({ variant, scenario, zoom }) => {
  const showMajor = variant === 'current' && scenario === 'major_chip';
  const showMinor = variant === 'current' && scenario === 'minor_chip';
  const showRust = variant === 'current' && scenario === 'rust';
  const showPrevMinor = variant === 'previous' && (scenario === 'major_chip' || scenario === 'rust');
  const isCamFail = variant === 'current' && scenario === 'camera_failure';
  const isUncertain = variant === 'current' && scenario === 'uncertain';

  return (
    <svg
      viewBox={zoom ? '105 70 150 90' : '0 0 360 180'}
      className="h-full w-full rounded-lg bg-[#091529]"
      role="img"
      aria-label={`${variant} simulated blade inspection frame`}
    >
      <defs>
        <linearGradient id={`steel-${variant}-${zoom ? 'z' : 'f'}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="48%" stopColor="#e2e8f0" />
          <stop offset="78%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <pattern id={`grid-${variant}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="360" height="180" fill={`url(#grid-${variant})`} />

      {isCamFail ? (
        <g>
          <rect x="20" y="20" width="320" height="140" fill="#1e1b26" stroke="#ef4444" strokeDasharray="6 4" />
          <text x="180" y="88" textAnchor="middle" fill="#fca5a5" fontSize="14" fontFamily="monospace" fontWeight="bold">
            NO CAMERA SIGNAL (SIMULATED)
          </text>
          <text x="180" y="108" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            CHECK RIBBON CABLE / LIGHTING
          </text>
        </g>
      ) : (
        <g>
          {/* Mounting block */}
          <rect x="30" y="34" width="300" height="28" rx="4" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
          {/* Safe conceptual blade profile (rectangular stainless bar) */}
          <path
            d={
              showMajor
                ? 'M 36 62 L 324 62 L 324 128 L 222 128 L 210 100 L 185 104 L 176 128 L 36 128 Z'
                : showMinor || showPrevMinor
                  ? 'M 36 62 L 324 62 L 324 128 L 198 128 L 190 116 L 181 128 L 36 128 Z'
                  : 'M 36 62 L 324 62 L 324 128 L 36 128 Z'
            }
            fill={`url(#steel-${variant}-${zoom ? 'z' : 'f'})`}
            stroke="#e2e8f0"
            strokeWidth="1"
          />

          {/* Fastener circles */}
          {[70, 140, 220, 290].map((cx) => (
            <circle key={cx} cx={cx} cy="48" r="5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
          ))}

          {/* Surface rust/oxidation patch */}
          {showRust && (
            <g>
              <ellipse cx="165" cy="96" rx="34" ry="18" fill="rgba(180,83,9,0.72)" />
              <ellipse cx="182" cy="108" rx="18" ry="10" fill="rgba(146,64,14,0.82)" />
              <rect
                x="122"
                y="72"
                width="86"
                height="52"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />
              <text x="122" y="68" fill="#fbbf24" fontSize="9" fontFamily="monospace" fontWeight="bold">
                OXIDE CUE (SIM)
              </text>
            </g>
          )}

          {/* Highlighted defect bounding outlines */}
          {showMinor && (
            <g>
              <rect x="171" y="106" width="38" height="30" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
              <text x="171" y="150" fill="#fbbf24" fontSize="9" fontFamily="monospace" fontWeight="bold">
                MINOR NICK (SIM)
              </text>
            </g>
          )}
          {showMajor && (
            <g>
              <rect x="166" y="88" width="66" height="48" fill="rgba(239,68,68,0.14)" stroke="#ef4444" strokeWidth="2.5" />
              <path d="M 192 98 L 198 84 L 204 74" fill="none" stroke="#ef4444" strokeWidth="2" />
              <text x="166" y="152" fill="#f87171" fontSize="9" fontFamily="monospace" fontWeight="bold">
                CHIP + CRACK (SIM)
              </text>
            </g>
          )}
          {showPrevMinor && (
            <rect x="173" y="108" width="34" height="24" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
          )}

          {/* Specular glare overlay for uncertain inspection */}
          {isUncertain && (
            <g>
              <polygon points="90,55 245,55 280,145 125,145" fill="rgba(255,255,255,0.58)" />
              <rect x="108" y="66" width="150" height="72" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="4 4" />
              <text x="183" y="158" textAnchor="middle" fill="#fde047" fontSize="9" fontFamily="monospace" fontWeight="bold">
                GLARE / UNCERTAIN FRAME
              </text>
            </g>
          )}

          {/* Clean baseline reticle on reference frame */}
          {variant === 'reference' && (
            <line x1="36" y1="128" x2="324" y2="128" stroke="#10b981" strokeWidth="2" strokeDasharray="8 4" />
          )}
        </g>
      )}
    </svg>
  );
};

export const BladeHealthLab: React.FC<BladeHealthLabProps> = ({
  sim,
  maintenanceLog,
  onTriggerScenario,
  onClearManualInspection,
}) => {
  const [zoomEnabled, setZoomEnabled] = useState(true);
  const meta = SCENARIO_META[sim.bladeScenario];

  const historyData = [
    { cycle: 'C-01', health: 99 },
    { cycle: 'C-02', health: 98 },
    { cycle: 'C-03', health: 97 },
    { cycle: 'C-04', health: 96 },
    { cycle: 'C-05', health: 95 },
    { cycle: 'C-06', health: sim.bladeScenario === 'major_chip' ? 70 : sim.bladeScenario === 'rust' ? 74 : 96 },
    { cycle: 'Now', health: meta.healthScore },
  ];

  const scenarios: BladeScenario[] = [
    'healthy',
    'minor_chip',
    'major_chip',
    'rust',
    'camera_failure',
    'sensor_failure',
    'uncertain',
    'emergency_stop',
  ];

  return (
    <section className="space-y-5">
      {/* Header Banner & Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
              Primary Project Innovation · Simulated Visual Inspection
            </div>
            <h2 className="mt-0.5 text-2xl font-bold text-slate-900 dark:text-white">
              Intelligent Blade Health Monitoring
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              After every simulated cut, a virtual camera compares the current frame against the original undamaged reference and prior log. Trigger any scenario below to observe machine halt, batch quarantine, and manual review interlocks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomEnabled((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              {zoomEnabled ? 'Hide Magnifier' : 'Show Magnifier'}
            </button>
            {sim.manualInspectionRequired && (
              <button
                type="button"
                onClick={onClearManualInspection}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve &amp; Restart
              </button>
            )}
          </div>
        </div>

        {/* 8 Interactive Demonstration Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          {scenarios.map((key) => {
            const item = SCENARIO_META[key];
            const active = sim.bladeScenario === key;
            const style = active
              ? item.severity === 'critical'
                ? 'bg-red-600 text-white border-red-600'
                : item.severity === 'warning'
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-emerald-600 text-white border-emerald-600'
              : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800';
            return (
              <button
                key={key}
                type="button"
                onClick={() => onTriggerScenario(key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${style}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Status Alert Bar when defect or unreliable inspection occurs */}
      {meta.severity !== 'normal' && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
            meta.severity === 'critical'
              ? 'border-red-500/70 bg-red-50 text-red-900 dark:bg-red-950/60 dark:text-red-100'
              : 'border-amber-500/70 bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-100'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="font-semibold">
                {meta.label} — Virtual Machine Halted · Batch {sim.batchId} Marked for Inspection
              </div>
              <div className="mt-0.5 text-xs opacity-90">{meta.description} Event logged in maintenance timeline.</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClearManualInspection}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Complete Manual Check
          </button>
        </div>
      )}

      {/* Side-by-Side 3-Image Comparison */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { key: 'reference' as const, title: '1. Original Reference Blade', sub: 'Undamaged baseline · Cycle 00' },
          { key: 'previous' as const, title: '2. Previous Inspection Image', sub: 'Prior cut log · Cycle C-06' },
          { key: 'current' as const, title: '3. Current Inspection Image', sub: `Simulated · ${meta.label}` },
        ].map((card) => (
          <div
            key={card.key}
            className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0b1830]"
          >
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{card.title}</h3>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{card.sub}</div>
              </div>
            </div>
            <div className="aspect-[2/1] w-full overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
              <BladeSvg variant={card.key} scenario={sim.bladeScenario} />
            </div>
          </div>
        ))}
      </div>

      {/* Magnified Inspection View + 8 Diagnostic Parameters */}
      <div className="grid gap-4 lg:grid-cols-5">
        {zoomEnabled && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-2">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Magnified Edge Inspection View (2.4x)
              </h3>
              <span className="font-mono text-[11px] text-cyan-700 dark:text-cyan-400">SIMULATED</span>
            </div>
            <div className="aspect-[5/3] w-full overflow-hidden rounded-lg border border-cyan-500/40">
              <BladeSvg variant="current" scenario={sim.bladeScenario} zoom />
            </div>
            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              Colored bounding outlines highlight regions flagged by differential image comparison against the saved baseline frame.
            </p>
          </div>
        )}

        <div
          className={`rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830] ${
            zoomEnabled ? 'lg:col-span-3' : 'lg:col-span-5'
          }`}
        >
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            Simulated Surface &amp; Risk Checklist (Simulated Data)
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              ['Blade chipping', meta.chipping],
              ['Surface corrosion', meta.corrosion],
              ['Visible cracks', meta.cracks],
              ['Edge deformation', meta.deformation],
              ['Abnormal wear', meta.wear],
              ['Foreign material risk', meta.contamination],
              ['Image quality', meta.imageQuality],
              ['Inspection uncertainty', meta.uncertainty],
            ].map(([label, val]) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-900/70"
              >
                <span className="text-slate-600 dark:text-slate-400">{label}</span>
                <span className="font-mono font-medium text-slate-900 dark:text-slate-100">{val}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              <strong>Scientific Safety Limitation:</strong> Visual inspection cannot guarantee detection of every defect (such as internal metal fatigue or microscopic cracks). Real food-processing machinery requires independent hardware safety protections, physical interlocks, and certified metal detection systems.
            </p>
          </div>
        </div>
      </div>

      {/* Blade Health History Graph + Maintenance Log Timeline */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Simulated Blade Health History Index
            </h3>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">SIMULATED DATA</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData}>
                <defs>
                  <linearGradient id="bladeHealthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis dataKey="cycle" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: 8,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="health"
                  name="Health Index (sim)"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  fill="url(#bladeHealthGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="mb-3 flex items-center gap-2">
            <Wrench className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Inspection Timeline &amp; Maintenance Log
            </h3>
          </div>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {maintenanceLog.length === 0 ? (
              <p className="text-xs text-slate-500">No events logged yet.</p>
            ) : (
              maintenanceLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {entry.timestamp} · {entry.batchId} · {entry.source}
                    </div>
                    <div className="mt-0.5 text-slate-800 dark:text-slate-200">{entry.message}</div>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-[10px] font-semibold uppercase ${
                      entry.severity === 'critical'
                        ? 'text-red-600 dark:text-red-400'
                        : entry.severity === 'warning'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {entry.severity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
