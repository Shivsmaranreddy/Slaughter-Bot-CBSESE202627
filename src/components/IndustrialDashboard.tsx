import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Download, ArrowRight, Activity, Info } from 'lucide-react';
import type {
  BatchRecord,
  SimulationState,
  TelemetryPoint,
  TwinFaultScenario,
} from '../types/simulation';

interface IndustrialDashboardProps {
  sim: SimulationState;
  telemetry: TelemetryPoint[];
  batches: BatchRecord[];
  onTriggerTwinFault: (fault: TwinFaultScenario) => void;
  onDownloadReport: () => void;
}

const CircularGauge: React.FC<{
  label: string;
  value: number;
  unit: string;
  color: string;
}> = ({ label, value, unit, color }) => {
  const clamped = Math.max(0, Math.min(100, value));
  const r = 38;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
      <div className="relative h-24 w-24">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="9" />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            {Math.round(clamped)}
            <span className="text-xs font-normal text-slate-500">{unit}</span>
          </span>
        </div>
      </div>
      <div className="mt-2 text-center text-xs font-medium text-slate-600 dark:text-slate-300">{label}</div>
      <div className="font-mono text-[10px] text-slate-400">SIMULATED</div>
    </div>
  );
};

const TWIN_FAULTS: { id: TwinFaultScenario; label: string }[] = [
  { id: 'normal', label: 'Normal Operation' },
  { id: 'motor_failure', label: 'Motor Failure' },
  { id: 'conveyor_malfunction', label: 'Conveyor Malfunction' },
  { id: 'camera_failure', label: 'Camera Failure' },
  { id: 'sensor_malfunction', label: 'Sensor Malfunction' },
  { id: 'blade_damage', label: 'Blade Damage' },
  { id: 'corrosion_detection', label: 'Corrosion Detection' },
  { id: 'emergency_shutdown', label: 'Emergency Shutdown' },
  { id: 'maintenance_required', label: 'Maintenance Requirement' },
];

export const IndustrialDashboard: React.FC<IndustrialDashboardProps> = ({
  sim,
  telemetry,
  batches,
  onTriggerTwinFault,
  onDownloadReport,
}) => {
  const latest = telemetry[telemetry.length - 1] ?? {
    ultrasound: 52,
    acoustic: 38,
    aiConfidence: 90,
    motorLoad: 44,
    bladeHealth: 96,
  };

  const isCritical =
    sim.emergencyStop ||
    sim.twinFault === 'emergency_shutdown' ||
    sim.twinFault === 'blade_damage' ||
    sim.twinFault === 'corrosion_detection' ||
    sim.bladeScenario === 'major_chip' ||
    sim.bladeScenario === 'rust';

  const statusRows = [
    { name: 'Machine operating status', state: sim.emergencyStop ? 'Emergency Stopped' : isCritical ? 'Fault Halt' : sim.isRunning ? 'Running (Sim)' : 'Paused', tone: isCritical ? 'bad' : sim.isRunning ? 'ok' : 'warn' },
    { name: 'Conveyor belt 1 status', state: sim.twinFault === 'conveyor_malfunction' || sim.twinFault === 'motor_failure' ? 'Halted / Fault' : sim.isRunning && !isCritical ? 'Moving' : 'Stopped', tone: sim.twinFault === 'conveyor_malfunction' || sim.twinFault === 'motor_failure' ? 'bad' : sim.isRunning && !isCritical ? 'ok' : 'warn' },
    { name: 'Conveyor belt 2 status', state: sim.twinFault === 'conveyor_malfunction' ? 'Halted / Fault' : sim.isRunning && !isCritical ? 'Moving' : 'Stopped', tone: sim.twinFault === 'conveyor_malfunction' ? 'bad' : sim.isRunning && !isCritical ? 'ok' : 'warn' },
    { name: 'Motor 1 status (Belt 1)', state: sim.twinFault === 'motor_failure' ? 'Stall Alert (Sim)' : sim.isRunning && !isCritical ? '12.0V Nominal' : 'Standby', tone: sim.twinFault === 'motor_failure' ? 'bad' : sim.isRunning && !isCritical ? 'ok' : 'warn' },
    { name: 'Motor 2 status (Belt 1)', state: sim.twinFault === 'motor_failure' ? 'High Load (Sim)' : sim.isRunning && !isCritical ? '12.0V Synced' : 'Standby', tone: sim.twinFault === 'motor_failure' ? 'warn' : sim.isRunning && !isCritical ? 'ok' : 'warn' },
    { name: 'Motor 3 status (Belt 2)', state: sim.isRunning && !isCritical ? '12.0V Synced' : 'Standby', tone: sim.isRunning && !isCritical ? 'ok' : 'warn' },
    { name: 'Motor 4 status (Belt 2)', state: sim.isRunning && !isCritical ? '12.0V Nominal' : 'Standby', tone: sim.isRunning && !isCritical ? 'ok' : 'warn' },
    { name: 'Raspberry Pi 4B status', state: 'Edge Ready (Sim)', tone: 'ok' },
    { name: 'RGB camera status', state: sim.twinFault === 'camera_failure' || sim.bladeScenario === 'camera_failure' ? 'Signal Lost' : 'Streaming (Sim)', tone: sim.twinFault === 'camera_failure' || sim.bladeScenario === 'camera_failure' ? 'bad' : 'ok' },
    { name: 'Rust sensor status', state: sim.twinFault === 'corrosion_detection' || sim.bladeScenario === 'rust' ? 'Oxide Alert' : sim.twinFault === 'sensor_malfunction' ? 'Offline' : 'Clean (Sim)', tone: sim.twinFault === 'corrosion_detection' || sim.bladeScenario === 'rust' ? 'bad' : sim.twinFault === 'sensor_malfunction' ? 'warn' : 'ok' },
    { name: 'Blade inspection status', state: sim.bladeScenario === 'healthy' && sim.twinFault !== 'blade_damage' ? 'Baseline Match' : 'Inspection Flag', tone: sim.bladeScenario === 'healthy' && sim.twinFault !== 'blade_damage' ? 'ok' : 'bad' },
    { name: 'Emergency stop status', state: sim.emergencyStop ? 'Engaged' : 'Armed / Clear', tone: sim.emergencyStop ? 'bad' : 'ok' },
  ];

  const compositionPie = [
    { name: 'Muscle', value: 54, color: '#dc2626' },
    { name: 'Fat', value: 18, color: '#facc15' },
    { name: 'Bone', value: 14, color: '#e2e8f0' },
    { name: 'Cartilage', value: 9, color: '#2563eb' },
    { name: 'Uncertain', value: 5, color: '#64748b' },
  ];

  const subsystemBars = [
    { name: 'Motor 1', load: sim.twinFault === 'motor_failure' ? 94 : Math.round(latest.motorLoad) },
    { name: 'Motor 2', load: sim.twinFault === 'motor_failure' ? 78 : Math.round(latest.motorLoad - 3) },
    { name: 'Motor 3', load: Math.round(Math.max(12, latest.motorLoad - 6)) },
    { name: 'Motor 4', load: Math.round(Math.max(10, latest.motorLoad - 4)) },
  ];

  const handleExportCsv = () => {
    const header = ['Batch ID', 'Timestamp', 'Sample Type', 'Muscle %', 'Fat %', 'Bone %', 'Cartilage %', 'Uncertain %', 'Blade Status', 'AI Confidence (Sim)', 'Decision'];
    const rows = batches.map((b) => [
      b.id,
      b.timestamp,
      b.sampleType,
      b.musclePct,
      b.fatPct,
      b.bonePct,
      b.cartilagePct,
      b.uncertainPct,
      b.bladeStatus,
      b.aiConfidence,
      b.decision,
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slaughter-bot-simulated-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-5">
      {/* Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div>
          <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
            ALL READINGS CLEARLY LABELLED: SIMULATED DATA · Batch {sim.batchId}
          </div>
          <h2 className="mt-0.5 text-2xl font-bold text-slate-900 dark:text-white">
            Live Industrial Dashboard &amp; Digital Twin Simulator
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV Report
          </button>
          <button
            type="button"
            onClick={onDownloadReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Print Batch Summary
          </button>
        </div>
      </div>

      {/* KPI Strip & Circular Gauges */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <CircularGauge label="AI Confidence (Sim)" value={sim.twinFault === 'sensor_malfunction' ? 48 : latest.aiConfidence} unit="%" color="#06b6d4" />
        <CircularGauge label="Blade Health (Sim)" value={sim.bladeScenario === 'major_chip' || sim.twinFault === 'blade_damage' ? 24 : sim.bladeScenario === 'rust' || sim.twinFault === 'corrosion_detection' ? 42 : latest.bladeHealth} unit="%" color={isCritical ? '#ef4444' : '#10b981'} />
        <CircularGauge label="Motor Load Index" value={sim.twinFault === 'motor_failure' ? 92 : latest.motorLoad} unit="%" color={sim.twinFault === 'motor_failure' ? '#ef4444' : '#3b82f6'} />
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Simulated Counters</span>
            <Activity className="h-4 w-4 text-cyan-500" />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{sim.samplesProcessed}</div>
              <div className="text-[11px] text-slate-500">Samples</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">{sim.simulatedCuts}</div>
              <div className="text-[11px] text-slate-500">Sim Cuts</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">{sim.rejectedSamples}</div>
              <div className="text-[11px] text-slate-500">Rejected</div>
            </div>
          </div>
          <div className="mt-2 font-mono text-[10px] text-slate-400">BATCH ID: {sim.batchId} · SIMULATED DATA</div>
        </div>
      </div>

      {/* Digital Twin Fault Scenario Simulator */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Digital Twin Fault Simulation Console
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              A digital twin is a virtual mirror of a real machine. Trigger any scenario to watch changes reflect immediately across this dashboard and the 3D prototype.
            </p>
          </div>
          <span className="font-mono text-[10px] text-cyan-700 dark:text-cyan-400">LIVE MIRROR</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {TWIN_FAULTS.map((f) => {
            const active = sim.twinFault === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onTriggerTwinFault(f.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? f.id === 'normal'
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : f.id === 'maintenance_required'
                        ? 'border-amber-500 bg-amber-500 text-slate-950'
                        : 'border-red-600 bg-red-600 text-white'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* 5-Stage Architecture Visual Comparison */}
        <div className="mt-4 grid gap-2 md:grid-cols-5">
          {[
            ['1. Physical Prototype', 'Frame, 2 belts, 4 motors, enclosure'],
            ['2. Virtual Digital Twin', 'Interactive 3D Three.js model'],
            ['3. Sensor Information', 'RGB, ultrasound, acoustic, rust'],
            ['4. AI Decision-Making', 'ConvNeXtMini, U-Net SE v5, Blade CV, Audio v5 & RL'],
            ['5. Monitoring Dashboard', 'Gauges, alerts, logs & CSV'],
          ].map(([title, desc], idx) => (
            <div key={title} className="relative rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-900/70">
              <div className="font-semibold text-cyan-700 dark:text-cyan-400">{title}</div>
              <div className="mt-1 text-slate-600 dark:text-slate-300">{desc}</div>
              {idx < 4 && (
                <ArrowRight className="absolute top-1/2 -right-2.5 hidden h-4 w-4 -translate-y-1/2 text-cyan-500 md:block" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
          <p>
            Real-time physical synchronization is a <strong>future integration</strong> unless actual hardware sensors and microcontroller telemetry streams are physically connected.
          </p>
        </div>
      </div>

      {/* Live Waveforms + Bar Chart + Pie Chart */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Simulated Ultrasound &amp; Acoustic Waveforms
            </h3>
            <span className="font-mono text-[10px] text-slate-400">SIMULATED DATA</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetry}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="ultrasound" name="Ultrasound Echo" stroke="#06b6d4" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="acoustic" name="Acoustic Signal" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Motor Load (Sim %)</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subsystemBars}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                  <Bar dataKey="load" name="Load %" fill={sim.twinFault === 'motor_failure' ? '#ef4444' : '#06b6d4'} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Composition Mix (Sim)</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={compositionPie} dataKey="value" nameKey="name" innerRadius={38} outerRadius={68} paddingAngle={2}>
                    {compositionPie.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="#0f172a" strokeWidth={1} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* All Subsystems Status Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
        <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
          Subsystem Status Matrix (SIMULATED DATA)
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {statusRows.map((row) => (
            <div key={row.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-900/70">
              <span className="text-slate-600 dark:text-slate-300">{row.name}</span>
              <span
                className={`font-mono font-semibold ${
                  row.tone === 'bad'
                    ? 'text-red-600 dark:text-red-400'
                    : row.tone === 'warn'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {row.state}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Historical Batch Data Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Historical Simulated Batch Records
          </h3>
          <span className="font-mono text-[10px] text-slate-400">SIMULATED DATA</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-3 font-medium">Batch ID</th>
                <th className="py-2 pr-3 font-medium">Time</th>
                <th className="py-2 pr-3 font-medium">Muscle / Fat / Bone</th>
                <th className="py-2 pr-3 font-medium">Blade Check</th>
                <th className="py-2 pr-3 font-medium">Confidence</th>
                <th className="py-2 font-medium">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {batches.map((b) => (
                <tr key={b.id}>
                  <td className="py-2 pr-3 font-mono font-semibold text-cyan-700 dark:text-cyan-400">{b.id}</td>
                  <td className="py-2 pr-3 font-mono text-slate-500 tabular-nums">{b.timestamp}</td>
                  <td className="py-2 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {b.musclePct}% / {b.fatPct}% / {b.bonePct}%
                  </td>
                  <td className="py-2 pr-3 text-slate-700 dark:text-slate-300">{b.bladeStatus}</td>
                  <td className="py-2 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">{b.aiConfidence}%</td>
                  <td
                    className={`py-2 font-semibold ${
                      b.decision === 'Cleared'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : b.decision === 'Quarantined'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {b.decision}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
