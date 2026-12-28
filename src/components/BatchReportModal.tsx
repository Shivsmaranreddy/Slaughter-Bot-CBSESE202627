import React from 'react';
import { Printer, X } from 'lucide-react';
import type { BatchRecord, MaintenanceLogEntry, SimulationState } from '../types/simulation';

interface BatchReportModalProps {
  open: boolean;
  onClose: () => void;
  schoolName: string;
  sim: SimulationState;
  batches: BatchRecord[];
  maintenanceLog: MaintenanceLogEntry[];
}

export const BatchReportModal: React.FC<BatchReportModalProps> = ({
  open,
  onClose,
  schoolName,
  sim,
  batches,
  maintenanceLog,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="print-surface max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-300 bg-white p-6 text-slate-900 shadow-2xl">
        <div className="no-print mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="text-sm font-semibold text-slate-700">Light-Mode Printable Batch Summary Report</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-600"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Report
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="border-b border-slate-300 pb-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-cyan-800">{schoolName}</div>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">SLAUGHTER BOT — Batch Summary</h1>
            <p className="mt-1 text-xs text-slate-600">
              An AI-Powered Multimodal Meat Processing System with Digital Twin Technology, Intelligent Blade Health Monitoring and Automated Quality Control.
            </p>
            <div className="mt-2 font-mono text-[11px] font-semibold text-amber-800">
              ILLUSTRATIVE SIMULATION RESULTS · PHYSICAL EXPERIMENTAL VALIDATION PENDING
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded border border-slate-200 p-2.5">
              <div className="text-slate-500">Batch ID</div>
              <div className="mt-0.5 font-mono font-bold">{sim.batchId}</div>
            </div>
            <div className="rounded border border-slate-200 p-2.5">
              <div className="text-slate-500">Samples Processed</div>
              <div className="mt-0.5 font-mono font-bold tabular-nums">{sim.samplesProcessed}</div>
            </div>
            <div className="rounded border border-slate-200 p-2.5">
              <div className="text-slate-500">Simulated Cuts</div>
              <div className="mt-0.5 font-mono font-bold tabular-nums">{sim.simulatedCuts}</div>
            </div>
            <div className="rounded border border-slate-200 p-2.5">
              <div className="text-slate-500">Rejected / Held</div>
              <div className="mt-0.5 font-mono font-bold tabular-nums">{sim.rejectedSamples}</div>
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-bold text-slate-900">Batch Inspection Records (SIMULATED DATA)</h2>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100">
                  <th className="p-2 font-semibold">Batch ID</th>
                  <th className="p-2 font-semibold">Time</th>
                  <th className="p-2 font-semibold">M/F/B (%)</th>
                  <th className="p-2 font-semibold">Blade Status</th>
                  <th className="p-2 font-semibold">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td className="p-2 font-mono">{b.id}</td>
                    <td className="p-2 font-mono">{b.timestamp}</td>
                    <td className="p-2 font-mono tabular-nums">{b.musclePct}/{b.fatPct}/{b.bonePct}</td>
                    <td className="p-2">{b.bladeStatus}</td>
                    <td className="p-2 font-semibold">{b.decision}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-bold text-slate-900">Recent Maintenance &amp; Alert Log</h2>
            <ul className="space-y-1.5 text-xs">
              {maintenanceLog.slice(0, 6).map((l) => (
                <li key={l.id} className="rounded border border-slate-200 px-3 py-1.5">
                  <span className="font-mono text-slate-500">[{l.timestamp}]</span>{' '}
                  <strong>{l.severity.toUpperCase()}</strong> ({l.source}): {l.message}
                </li>
              ))}
            </ul>
          </div>

          <p className="border-t border-slate-200 pt-3 text-[11px] text-slate-500">
            Disclaimer: Visual inspection cannot guarantee detection of every defect. Real-world machinery requires independent hardware safety interlocks, certified guards, and physical experimental validation. All metrics in this printout are simulated educational data.
          </p>
        </div>
      </div>
    </div>
  );
};
