import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { FlaskConical, RotateCcw, AlertCircle } from 'lucide-react';
import { DEFAULT_EXPERIMENTS, type ExperimentRow } from '../data/projectData';

const STORAGE_KEY = 'slaughterbot_experiments_v1';

export const ExperimentsLab: React.FC = () => {
  const [activeId, setActiveId] = useState<number>(1);
  const [dataMap, setDataMap] = useState<Record<number, ExperimentRow[]>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    const init: Record<number, ExperimentRow[]> = {};
    DEFAULT_EXPERIMENTS.forEach((exp) => {
      init[exp.id] = exp.defaultRows.map((r) => ({ ...r }));
    });
    return init;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataMap));
    } catch {
      // ignore storage errors
    }
  }, [dataMap]);

  const exp = DEFAULT_EXPERIMENTS.find((e) => e.id === activeId) ?? DEFAULT_EXPERIMENTS[0];
  const rows = dataMap[exp.id] ?? exp.defaultRows;

  const updateCell = (idx: number, field: keyof ExperimentRow, value: string) => {
    setDataMap((prev) => {
      const nextRows = [...(prev[exp.id] ?? exp.defaultRows)];
      const current = { ...nextRows[idx] };
      if (field === 'metricA' || field === 'metricB') {
        const parsed = Number(value);
        current[field] = Number.isFinite(parsed) ? parsed : 0;
      } else {
        current[field] = value;
      }
      nextRows[idx] = current;
      return { ...prev, [exp.id]: nextRows };
    });
  };

  const resetCurrent = () => {
    setDataMap((prev) => ({
      ...prev,
      [exp.id]: exp.defaultRows.map((r) => ({ ...r })),
    }));
  };

  return (
    <section className="space-y-5">
      {/* Permanent Honesty Label per PDF */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/60 bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>ILLUSTRATIVE SIMULATION RESULTS · PHYSICAL EXPERIMENTAL VALIDATION PENDING</span>
        </div>
        <span className="font-mono text-[11px] opacity-80">
          Edit any table cell to enter actual physical observations
        </span>
      </div>

      {/* Experiment Selector */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {DEFAULT_EXPERIMENTS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveId(item.id)}
            className={`rounded-xl border p-3 text-left transition-colors ${
              activeId === item.id
                ? 'border-cyan-500 bg-cyan-500/12 text-slate-900 dark:text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0b1830] dark:text-slate-300 dark:hover:bg-slate-800/60'
            }`}
          >
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-700 dark:text-cyan-400">
              <FlaskConical className="h-3 w-3" />
              Experiment {item.id}
            </div>
            <div className="mt-1 text-xs font-semibold">{item.title}</div>
          </button>
        ))}
      </div>

      {/* Experiment Report Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
              Experiment {exp.id} of 7 · Proposed Research Protocol
            </div>
            <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">{exp.title}</h2>
          </div>
          <button
            type="button"
            onClick={resetCurrent}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Sample Data
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3 text-xs">
          <div><strong className="text-slate-500 dark:text-slate-400">Aim:</strong><p className="mt-1 text-slate-800 dark:text-slate-200">{exp.aim}</p></div>
          <div><strong className="text-slate-500 dark:text-slate-400">Hypothesis:</strong><p className="mt-1 text-slate-800 dark:text-slate-200">{exp.hypothesis}</p></div>
          <div><strong className="text-slate-500 dark:text-slate-400">Materials:</strong><p className="mt-1 text-slate-800 dark:text-slate-200">{exp.materials}</p></div>
          <div><strong className="text-slate-500 dark:text-slate-400">Independent Variable:</strong><p className="mt-1 text-slate-800 dark:text-slate-200">{exp.independentVar}</p></div>
          <div><strong className="text-slate-500 dark:text-slate-400">Dependent Variable:</strong><p className="mt-1 text-slate-800 dark:text-slate-200">{exp.dependentVar}</p></div>
          <div><strong className="text-slate-500 dark:text-slate-400">Controlled Variables:</strong><p className="mt-1 text-slate-800 dark:text-slate-200">{exp.controlledVars}</p></div>
        </div>

        <div className="mt-4 rounded-lg bg-slate-50 p-3.5 text-xs dark:bg-slate-900/60">
          <strong className="text-slate-700 dark:text-slate-200">Procedure:</strong>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-slate-600 dark:text-slate-300">
            {exp.procedure.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Editable Observation Table + Graph */}
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="overflow-x-auto">
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
              Editable Observation Table ({exp.unit})
            </h3>
            <table className="w-full min-w-[440px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-2 font-medium">Condition</th>
                  <th className="py-2 pr-2 font-medium">{exp.metricALabel}</th>
                  <th className="py-2 pr-2 font-medium">{exp.metricBLabel}</th>
                  <th className="py-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="py-1.5 pr-2">
                      <input
                        type="text"
                        value={r.label}
                        onChange={(e) => updateCell(i, 'label', e.target.value)}
                        className="w-full rounded border border-slate-200 bg-transparent px-2 py-1 text-slate-800 dark:border-slate-700 dark:text-slate-200"
                      />
                    </td>
                    <td className="py-1.5 pr-2 w-20">
                      <input
                        type="number"
                        value={r.metricA}
                        onChange={(e) => updateCell(i, 'metricA', e.target.value)}
                        className="w-full rounded border border-slate-200 bg-transparent px-2 py-1 font-mono tabular-nums text-slate-800 dark:border-slate-700 dark:text-slate-200"
                      />
                    </td>
                    <td className="py-1.5 pr-2 w-20">
                      <input
                        type="number"
                        value={r.metricB}
                        onChange={(e) => updateCell(i, 'metricB', e.target.value)}
                        className="w-full rounded border border-slate-200 bg-transparent px-2 py-1 font-mono tabular-nums text-slate-800 dark:border-slate-700 dark:text-slate-200"
                      />
                    </td>
                    <td className="py-1.5">
                      <input
                        type="text"
                        value={r.notes}
                        onChange={(e) => updateCell(i, 'notes', e.target.value)}
                        className="w-full rounded border border-slate-200 bg-transparent px-2 py-1 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
              Illustrative Graph (Updates Live as You Edit)
            </h3>
            <div className="h-64 w-full rounded-lg border border-slate-200 p-2 dark:border-slate-800">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="metricA" name={exp.metricALabel} fill="#64748b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="metricB" name={exp.metricBLabel} fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3 text-xs border-t border-slate-200 pt-4 dark:border-slate-800">
          <div><strong className="text-slate-500 dark:text-slate-400">Interpretation:</strong><p className="mt-1 text-slate-700 dark:text-slate-300">{exp.interpretation}</p></div>
          <div><strong className="text-slate-500 dark:text-slate-400">Limitations:</strong><p className="mt-1 text-slate-700 dark:text-slate-300">{exp.limitations}</p></div>
          <div><strong className="text-slate-500 dark:text-slate-400">Conclusion:</strong><p className="mt-1 text-slate-700 dark:text-slate-300">{exp.conclusion}</p></div>
        </div>
      </div>
    </section>
  );
};
