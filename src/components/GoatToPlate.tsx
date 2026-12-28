import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Printer,
  ShieldCheck,
  Thermometer,
  Cpu,
  CheckCircle2,
  ClipboardList,
  ArrowUpRight,
  Utensils,
  Truck,
  Sprout,
  Info,
} from 'lucide-react';
import { MUTTON_CUTS, type MuttonCutId } from '../data/muttonCuts';

interface GoatToPlateProps {
  activeCutId: MuttonCutId;
  onInspectCutIn3D: (cutId: MuttonCutId) => void;
  onJumpToTwin: () => void;
}

type ChainZone = 'upstream' | 'slaughterbot' | 'downstream' | 'kitchen';

interface GoatToPlateStage {
  id: number;
  zone: ChainZone;
  shortTitle: string;
  title: string;
  handledBy: string;
  targetTemp: string;
  summary: string;
  procedureSteps: string[];
  safetyControl: string;
  recordOutput: string;
  twinNote?: string;
}

const ZONE_META: Record<
  ChainZone,
  {
    label: string;
    short: string;
    badgeClass: string;
    borderClass: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  upstream: {
    label: 'Upstream · Farm & Licensed Abattoir',
    short: 'Upstream',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40',
    borderClass: 'border-amber-400/70',
    icon: Sprout,
  },
  slaughterbot: {
    label: 'SLAUGHTER BOT Automated Core',
    short: 'SLAUGHTER BOT',
    badgeClass:
      'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40',
    borderClass: 'border-cyan-500/80',
    icon: Cpu,
  },
  downstream: {
    label: 'Downstream · Cold-Chain & Retail',
    short: 'Cold-Chain & Retail',
    badgeClass:
      'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/40',
    borderClass: 'border-indigo-400/70',
    icon: Truck,
  },
  kitchen: {
    label: 'Consumer · Kitchen to Plate',
    short: 'Kitchen & Plate',
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/40',
    borderClass: 'border-emerald-400/70',
    icon: Utensils,
  },
};

const STAGES: GoatToPlateStage[] = [
  {
    id: 1,
    zone: 'upstream',
    shortTitle: 'Farm & Health',
    title: 'Responsible Farm Rearing & Herd Health',
    handledBy: 'Licensed farmer & visiting veterinarian',
    targetTemp: 'Ambient sheltered housing',
    summary:
      'Traceability begins at the farm with clean water, balanced fodder, vaccination logs, and clear livestock health records.',
    procedureSteps: [
      'Assign each animal or flock a farm batch identifier and age/weight log.',
      'Maintain clean dry bedding, fresh fodder, and veterinary deworming/vaccination schedules.',
      'Observe withdrawal periods after any approved medication before market release.',
    ],
    safetyControl: 'Healthy, stress-minimized animals reduce contamination risk downstream.',
    recordOutput: 'Farm origin ID, vaccination sheet & veterinary clearance tag',
  },
  {
    id: 2,
    zone: 'upstream',
    shortTitle: 'Transport & Lairage',
    title: 'Humane Transport & Rest Period (Lairage)',
    handledBy: 'Certified livestock handler',
    targetTemp: 'Shaded, ventilated 15–28 °C',
    summary:
      'Animals are transported gently without overcrowding and given quiet rest with drinking water so stress levels stabilize.',
    procedureSteps: [
      'Use non-slip ramps and ventilated carriers with space to stand comfortably.',
      'Move calmly without excessive noise or physical force during loading and unloading.',
      'Provide a clean resting pen (lairage) with fresh potable water before inspection.',
    ],
    safetyControl: 'Minimizing pre-processing stress supports meat quality and humane welfare standards.',
    recordOutput: 'Transport duration log, pen number & lairage arrival timestamp',
  },
  {
    id: 3,
    zone: 'upstream',
    shortTitle: 'Ante-Mortem Check',
    title: 'Ante-Mortem Inspection & Ethical Handling',
    handledBy: 'Qualified veterinarian & licensed abattoir staff',
    targetTemp: 'Clean holding bay',
    summary:
      'A trained veterinarian visually checks every animal for fitness and hygiene before any licensed abattoir step proceeds.',
    procedureSteps: [
      'Inspect posture, alertness, breathing, and coat condition to confirm fitness for food chain.',
      'Separate any animal showing signs of illness or injury for veterinary isolation.',
      'Follow approved humane handling and local food-safety authority regulations inside the licensed facility.',
    ],
    safetyControl: 'Unfit stock is never allowed into the food-processing line (mandatory FSSAI / Codex principle).',
    recordOutput: 'Signed ante-mortem fitness certificate linked to lot ID',
  },
  {
    id: 4,
    zone: 'upstream',
    shortTitle: 'Dressing & Chilling',
    title: 'Hygienic Dressing, Post-Mortem Check & Cold Staging',
    handledBy: 'Licensed abattoir & cold-room operator',
    targetTemp: '0–4 °C chill room',
    summary:
      'Licensed staff perform hygienic dressing, complete post-mortem inspection, and rapidly chill carcass primals before secondary portioning.',
    procedureSteps: [
      'Separate clean and dirty zones to prevent cross-contamination on food-contact surfaces.',
      'Conduct veterinary post-mortem inspection and trim only approved food-grade primals.',
      'Transfer primals into chilled staging (0–4 °C) to firm tissues for consistent machine scanning and cutting.',
    ],
    safetyControl: 'Cold staging limits microbial growth and prepares standardized primals for SLAUGHTER BOT.',
    recordOutput: 'Post-mortem clearance tag & chilled primal batch ID',
  },
  {
    id: 5,
    zone: 'slaughterbot',
    shortTitle: 'Scan & Segment',
    title: 'SLAUGHTER BOT — Loading, RGB + Ultrasound & AI Mapping',
    handledBy: 'SLAUGHTER BOT (Automated Twin Stages 1–5)',
    targetTemp: 'Chilled zone 0–4 °C',
    summary:
      'Each chilled primal enters on Conveyor 1, where RGB vision and ultrasound depth cues map muscle, fat marbling, bone core, and cartilage before cutting.',
    procedureSteps: [
      'Stage 1–2: Conveyor 1 indexes the cut gently beneath the overhead sensor gantry.',
      'Stage 3–4: RGB optical camera captures surface marbling while ultrasound/acoustic sensors probe bone depth.',
      'Stage 5: Edge controller fuses signals to generate the segmented tissue map and cut plan (uncertain zones flagged).',
    ],
    safetyControl: 'Non-destructive multimodal sensing prevents blind cuts straight into dense bone or cartilage.',
    recordOutput: 'Segmented 3D tissue percentages & confidence score logged per batch',
    twinNote: 'View live RGB cone, ultrasound echo rings, and Segmented mode in the 3D Twin tab.',
  },
  {
    id: 6,
    zone: 'slaughterbot',
    shortTitle: 'Portion & Separate',
    title: 'SLAUGHTER BOT — Enclosed Portioning & Bone Separation',
    handledBy: 'SLAUGHTER BOT (Automated Twin Stage 6)',
    targetTemp: 'Chilled zone 0–4 °C',
    summary:
      'Using the mapped bone contour, the enclosed cutting mechanism separates the bone shank from three distinct meat portions inside interlocked transparent guards.',
    procedureSteps: [
      'Verify transparent safety enclosure and light-curtain interlocks are closed before actuating.',
      'Execute bone-aware path to separate Bone + Cut 1 + Cut 2 + Cut 3 cleanly (e.g., rib rack, leg, shoulder, neck, or belly).',
      'Advance separated portions onto Conveyor 2 while keeping operator hands completely outside the cutting bay.',
    ],
    safetyControl: 'Zero open-blade exposure; E-Stop cuts motor drive instantly on any abnormal resistance.',
    recordOutput: 'Cut type ID, piece count (1 bone + 3 meat cuts) & cycle timestamp',
    twinNote: 'Try all 5 cuts or Auto-Cycle in the 3D Twin to watch each cut separate cleanly at Stage 6.',
  },
  {
    id: 7,
    zone: 'slaughterbot',
    shortTitle: 'Blade QA & Trace',
    title: 'SLAUGHTER BOT — Blade Health Check, Quarantine & Logging',
    handledBy: 'SLAUGHTER BOT + Human Supervisor (Stages 7–10)',
    targetTemp: '0–4 °C exit tray',
    summary:
      'Before clearing a batch, the angled inspection camera and corrosion cue sensor check the blade edge. Any chip, rust, or glare uncertainty halts the line for human review.',
    procedureSteps: [
      'Stage 7–8: Convey portions to the collection zone while the blade camera inspects edge geometry and surface corrosion cues.',
      'Stage 9: Update Digital Twin status lights (Green nominal, Amber inspect, Red halt & quarantine batch).',
      'Stage 10: Save batch record (cut type, tissue %, blade status, AI confidence) to the traceable exhibition report.',
    ],
    safetyControl: 'Human-in-the-loop override ensures no automated restart after blade chipping, rust, or camera loss.',
    recordOutput: 'Batch ID certificate (e.g., SB-101), blade health status & supervisor sign-off',
    twinNote: 'Trigger simulated blade faults in Blade Health or Dashboard to watch safety quarantines.',
  },
  {
    id: 8,
    zone: 'downstream',
    shortTitle: 'Pack & Cold-Chain',
    title: 'Food-Grade Packaging & Cold-Chain Transport',
    handledBy: 'Packaging line & refrigerated courier',
    targetTemp: '0–4 °C chilled / -18 °C frozen',
    summary:
      'Cleared meat cuts and separated bones are packed separately in food-grade sealed trays with batch labels and transported in temperature-monitored cold vans.',
    procedureSteps: [
      'Seal boneless cuts, bone-in pieces, and soup bones in leak-proof food-grade trays or vacuum pouches.',
      'Print batch ID, cut name, packing date, storage temperature, and use-by guidance on every label.',
      'Transport continuously in insulated refrigerated vehicles without breaking the cold chain.',
    ],
    safetyControl: 'Separating meat from bone edges reduces puncture leaks and keeps packaging hygienic.',
    recordOutput: 'Labelled pack barcode, dispatch time & vehicle temperature log',
  },
  {
    id: 9,
    zone: 'downstream',
    shortTitle: 'Retail & Storage',
    title: 'Retail Display & Safe Home Refrigeration',
    handledBy: 'Retail butcher & consumer',
    targetTemp: '0–4 °C lower fridge shelf',
    summary:
      'At retail shops and home kitchens, mutton stays continuously chilled, separated from ready-to-eat foods, and tracked using First-In, First-Out rotation.',
    procedureSteps: [
      'Keep raw mutton in chilled display cabinets (0–4 °C) and place in an insulated bag for transit home.',
      'Store on the lowest refrigerator shelf inside a sealed container so juices cannot drip onto salads or cooked food.',
      'Freeze portions promptly (-18 °C) if not cooking within 2–3 days, and thaw only inside the fridge.',
    ],
    safetyControl: 'Preventing temperature abuse and drip contact is the single strongest home food-safety step.',
    recordOutput: 'Shop cold-display check & home pack use-by date check',
  },
  {
    id: 10,
    zone: 'kitchen',
    shortTitle: 'Prep & Plate',
    title: 'Hygienic Kitchen Preparation & Safe Cooking to Plate',
    handledBy: 'Home cook or chef',
    targetTemp: 'Cook thoroughly to safe internal temp',
    summary:
      'Match each cut from SLAUGHTER BOT to the right cooking method, keep raw and cooked utensils strictly separate, and rest cooked mutton before serving.',
    procedureSteps: [
      'Use a dedicated cutting board and clean utensils for raw meat; wash hands with soap for 20 seconds afterward.',
      'Pair the cut with its best method (e.g., grill rib chops, slow-roast Raan leg, simmer neck/shoulder bones for stock).',
      'Cook thoroughly (avoid undercooked ground/rolled cuts), rest briefly to retain juices, and refrigerate leftovers within 2 hours.',
    ],
    safetyControl: 'Proper heat and zero cross-contamination between raw boards and served plates complete the chain safely.',
    recordOutput: 'Safe, nutritious, traceable meal on the plate',
  },
];

export const GoatToPlate: React.FC<GoatToPlateProps> = ({
  activeCutId,
  onInspectCutIn3D,
  onJumpToTwin,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<number>(5);
  const [zoneFilter, setZoneFilter] = useState<'all' | ChainZone>('all');

  const currentStage = STAGES.find((s) => s.id === selectedStageId) ?? STAGES[4];
  const zoneInfo = ZONE_META[currentStage.zone];
  const ZoneIcon = zoneInfo.icon;

  const visibleStages =
    zoneFilter === 'all' ? STAGES : STAGES.filter((s) => s.zone === zoneFilter);

  return (
    <section className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
              End-to-End Traceable Procedure · Educational Guide
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Goat to Plate — Integrated with SLAUGHTER BOT
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              A complete, humane, non-graphic 10-stage journey aligned with standard FSSAI / HACCP food-safety principles — showing exactly where licensed farms, abattoirs, cold-chain logistics, and home kitchens operate alongside the automated post-dressing stages handled by SLAUGHTER BOT.
            </p>
          </div>
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onJumpToTwin}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
            >
              <Cpu className="h-3.5 w-3.5" />
              Open 3D Twin
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Scope Honesty Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/5 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200">
          <Info className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
          <span>
            <strong>System Boundary:</strong> SLAUGHTER BOT automates <strong>Stages 5–7 only</strong> (post-dressing scanning, enclosed bone-aware portioning, blade health monitoring &amp; batch logging — currently demonstrated as a software Digital Twin). Live animal care, veterinary inspection, and ethical abattoir handling remain strictly human/licensed responsibilities.
          </span>
        </div>

        {/* Zone Filter Buttons */}
        <div className="no-print mt-4 flex flex-wrap gap-2 text-xs">
          {(
            [
              ['all', 'All 10 Stages'],
              ['upstream', 'Upstream (1–4)'],
              ['slaughterbot', 'SLAUGHTER BOT (5–7)'],
              ['downstream', 'Cold-Chain & Retail (8–9)'],
              ['kitchen', 'Kitchen to Plate (10)'],
            ] as ['all' | ChainZone, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setZoneFilter(id);
                if (id !== 'all') {
                  const first = STAGES.find((s) => s.zone === id);
                  if (first) setSelectedStageId(first.id);
                }
              }}
              className={`rounded-lg border px-3 py-1.5 font-medium transition-colors whitespace-nowrap ${
                zoneFilter === id
                  ? 'border-cyan-500 bg-cyan-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 10-Stage Chain Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
        {visibleStages.map((st) => {
          const zm = ZONE_META[st.zone];
          const active = st.id === currentStage.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedStageId(st.id)}
              className={`flex flex-col rounded-xl border p-2.5 text-left transition-all ${
                active
                  ? `${zm.borderClass} bg-white ring-2 ring-cyan-500/40 dark:bg-[#0f2342]`
                  : 'border-slate-200 bg-white/80 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0b1830] dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {String(st.id).padStart(2, '0')}
                </span>
                {st.zone === 'slaughterbot' && (
                  <span className="rounded bg-cyan-500/15 px-1 py-0.5 font-mono text-[9px] font-semibold text-cyan-700 dark:text-cyan-300">
                    BOT
                  </span>
                )}
              </div>
              <div className="mt-1 text-xs font-semibold leading-snug text-slate-900 dark:text-white">
                {st.shortTitle}
              </div>
              <div className="mt-auto pt-1.5 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {zm.short}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Stage Detail Card */}
      <div
        className={`rounded-xl border-2 ${zoneInfo.borderClass} bg-white p-5 dark:bg-[#0b1830]`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${zoneInfo.badgeClass}`}
              >
                <ZoneIcon className="h-3.5 w-3.5" />
                {zoneInfo.label}
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Step {currentStage.id} of {STAGES.length}
              </span>
            </div>
            <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
              {currentStage.title}
            </h3>
            <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
              {currentStage.summary}
            </p>
          </div>
          <div className="no-print flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedStageId((id) => (id > 1 ? id - 1 : STAGES.length))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => setSelectedStageId((id) => (id < STAGES.length ? id + 1 : 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Step-by-Step Procedure
            </div>
            <ol className="space-y-2">
              {currentStage.procedureSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-600/15 font-mono text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {currentStage.twinNote && (
              <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100">
                <span>{currentStage.twinNote}</span>
                <button
                  type="button"
                  onClick={onJumpToTwin}
                  className="inline-flex items-center gap-1 rounded-md bg-cyan-600 px-2.5 py-1 font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
                >
                  Launch 3D Twin
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                Responsible Operator
              </div>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{currentStage.handledBy}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <Thermometer className="h-4 w-4 text-rose-500" />
                Temperature / Environment
              </div>
              <p className="mt-1 font-mono text-slate-800 dark:text-slate-200">{currentStage.targetTemp}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Key Safety &amp; Hygiene Control
              </div>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{currentStage.safetyControl}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <ClipboardList className="h-4 w-4 text-indigo-500" />
                Traceability Record
              </div>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{currentStage.recordOutput}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Cut Culinary Guide (Synced to 3D Twin) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              5 Goat / Mutton Cut Profiles — From Automated Separation to Plate
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Every cycle in the 3D Twin can auto-cycle through these 5 cuts — click any card button to inspect that cut separating in 3D
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Active cut in twin: <strong className="text-rose-600 dark:text-rose-400">{MUTTON_CUTS.find((c) => c.id === activeCutId)?.shortName}</strong>
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {MUTTON_CUTS.map((cut) => {
            const isActive = cut.id === activeCutId;
            return (
              <div
                key={cut.id}
                className={`flex flex-col rounded-xl border p-3.5 transition-colors ${
                  isActive
                    ? 'border-rose-500/80 bg-rose-50/40 dark:bg-rose-500/10'
                    : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{cut.shortName}</h4>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{cut.name}</div>
                  </div>
                  {isActive && (
                    <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                      ACTIVE
                    </span>
                  )}
                </div>

                {/* Compact Tissue Ratio Bar */}
                <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className="bg-red-600" style={{ width: `${cut.musclePct}%` }} title={`Muscle ${cut.musclePct}%`} />
                  <div className="bg-yellow-400" style={{ width: `${cut.fatPct}%` }} title={`Fat ${cut.fatPct}%`} />
                  <div className="bg-slate-100 border-r border-slate-300" style={{ width: `${cut.bonePct}%` }} title={`Bone ${cut.bonePct}%`} />
                  <div className="bg-blue-600" style={{ width: `${cut.cartilagePct}%` }} title={`Cartilage ${cut.cartilagePct}%`} />
                </div>
                <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[10px] text-slate-600 dark:text-slate-400">
                  <span>M {cut.musclePct}%</span>
                  <span>F {cut.fatPct}%</span>
                  <span>B {cut.bonePct}%</span>
                  <span>C {cut.cartilagePct}%</span>
                </div>

                <div className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                  <div>
                    <strong className="text-slate-900 dark:text-white">On Plate:</strong> {cut.plateUse}
                  </div>
                  <div>
                    <strong className="text-slate-900 dark:text-white">Method:</strong> {cut.cookingMethod}
                  </div>
                  <div>
                    <strong className="text-slate-900 dark:text-white">Bone Use:</strong> {cut.boneUse}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">{cut.tempNote}</div>
                </div>

                <button
                  type="button"
                  onClick={() => onInspectCutIn3D(cut.id)}
                  className="no-print mt-auto pt-3 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-600 dark:bg-cyan-600 dark:hover:bg-cyan-500 transition-colors"
                >
                  View Cut in 3D Twin
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
