import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Play, Pause, RotateCcw, StepForward, Trophy } from 'lucide-react';
import {
  RL_STEPS,
  SlaughterbotEnvSim,
  rolloutPolicy,
  runRlActor,
  type RlMeanRow,
  type RlPoliciesJson,
  type RlScenario,
  type RlStepSnapshot,
} from '../../lib/slaughterbotEngine';

interface LiveRLLabProps {
  rlPolicies: RlPoliciesJson | null;
  rlMeans: RlMeanRow[];
  evalSeeds: number;
}

const SCENARIO_META: Record<RlScenario, { label: string; desc: string }> = {
  normal: { label: 'Normal', desc: 'Training conditions (24–32 °C, budget 1100)' },
  heat_stress: { label: 'Heat Stress', desc: '+10 °C ambient heat accelerating spoilage' },
  demand_surge: { label: 'Demand Surge', desc: '+5 extra orders per step' },
  budget_tight: { label: 'Budget Tight', desc: 'Starting cash cut from 1100 to 620' },
};

const POLICY_COLORS: Record<string, string> = {
  Random: '#94a3b8',
  RuleBased: '#f59e0b',
  IPPO: '#38bdf8',
  MAPPO: '#10b981',
};

export const LiveRLLab: React.FC<LiveRLLabProps> = ({ rlPolicies, rlMeans, evalSeeds }) => {
  const [scenario, setScenario] = useState<RlScenario>('heat_stress');
  const [seed, setSeed] = useState(100003);
  const [aiPartner, setAiPartner] = useState<'MAPPO' | 'IPPO'>('MAPPO');

  // Interactive step-by-step env state
  const envRef = useRef(new SlaughterbotEnvSim(scenario));
  const [history, setHistory] = useState<RlStepSnapshot[]>([]);
  const [currObs, setCurrObs] = useState<{ planner: number[]; budget: number[] }>(() => envRef.current.reset(seed));
  const [envSnap, setEnvSnap] = useState({ queue: 12, cash: 1100, temp: 35, demand: 8, step: 0, done: false });
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const resetEpisode = (nextScenario = scenario, nextSeed = seed) => {
    setIsAutoPlaying(false);
    const env = new SlaughterbotEnvSim(nextScenario);
    const obs = env.reset(nextSeed);
    envRef.current = env;
    setCurrObs(obs);
    setHistory([]);
    setEnvSnap({
      queue: env.queue,
      cash: env.cash,
      temp: env.temp,
      demand: env.demand,
      step: 0,
      done: false,
    });
  };

  useEffect(() => {
    resetEpisode(scenario, seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario, seed]);

  const livePartnerPred = useMemo(() => {
    if (!rlPolicies) return null;
    const team = rlPolicies.policies[aiPartner];
    return {
      planner: runRlActor(team.planner, currObs.planner),
      budget: runRlActor(team.budget, currObs.budget),
    };
  }, [rlPolicies, aiPartner, currObs]);

  const doStep = (manualPlannerAction?: number) => {
    const env = envRef.current;
    if (env.done) return;
    const team = rlPolicies?.policies[aiPartner];
    const pPred = team ? runRlActor(team.planner, currObs.planner) : { action: 2, probs: [0.1, 0.2, 0.5, 0.2] };
    const bPred = team ? runRlActor(team.budget, currObs.budget) : { action: 2, probs: [0.1, 0.2, 0.5, 0.2] };
    const pAct = manualPlannerAction !== undefined ? manualPlannerAction : pPred.action;
    const snap = env.step(pAct, bPred.action);
    snap.plannerProbs = pPred.probs;
    snap.budgetProbs = bPred.probs;
    setHistory((prev) => [...prev, snap]);
    setCurrObs(env.observe());
    setEnvSnap({
      queue: env.queue,
      cash: env.cash,
      temp: env.temp,
      demand: env.demand,
      step: env.stepIdx,
      done: env.done,
    });
    if (env.done) setIsAutoPlaying(false);
  };

  useEffect(() => {
    if (!isAutoPlaying || envSnap.done) return;
    const t = window.setInterval(() => doStep(), 420);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoPlaying, envSnap.done, currObs, aiPartner]);

  // Instant 4-policy live race on exact same seed & scenario!
  const raceResults = useMemo(() => {
    const names: ('Random' | 'RuleBased' | 'IPPO' | 'MAPPO')[] = ['Random', 'RuleBased', 'IPPO', 'MAPPO'];
    return names.map((name) => ({ name, ...rolloutPolicy(name, scenario, seed, rlPolicies) }));
  }, [scenario, seed, rlPolicies]);

  const trainingChartData = useMemo(() => {
    if (!rlPolicies) return [];
    const ip = rlPolicies.training_returns.IPPO ?? [];
    const mp = rlPolicies.training_returns.MAPPO ?? [];
    return ip.map((v, i) => ({ update: i + 1, IPPO: v, MAPPO: mp[i] ?? 0 }));
  }, [rlPolicies]);

  const scenarioMeans = useMemo(() => rlMeans.filter((m) => m.scenario === scenario), [rlMeans, scenario]);
  const totals = history.reduce(
    (acc, s) => ({
      reward: acc.reward + s.reward,
      served: acc.served + s.served,
      waste: acc.waste + s.waste,
      cost: acc.cost + s.cost,
    }),
    { reward: 0, served: 0, waste: 0, cost: 0 }
  );

  return (
    <div className="space-y-5">
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(Object.keys(SCENARIO_META) as RlScenario[]).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScenario(sc)}
                className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap ${
                  scenario === sc
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {SCENARIO_META[sc].label}
              </button>
            ))}
          </div>

          <select
            value={aiPartner}
            onChange={(e) => setAiPartner(e.target.value as 'MAPPO' | 'IPPO')}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="MAPPO">AI Team: MAPPO (Central Critic)</option>
            <option value="IPPO">AI Team: IPPO (Local Critics)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAutoPlaying((v) => !v)}
            disabled={envSnap.done}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50 whitespace-nowrap"
          >
            {isAutoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isAutoPlaying ? 'Pause' : 'Auto-Run AI'}
          </button>
          <button
            type="button"
            onClick={() => doStep()}
            disabled={envSnap.done}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step AI
          </button>
          <button
            type="button"
            onClick={() => {
              const next = seed + 1;
              setSeed(next);
              resetEpisode(scenario, next);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Seed ({seed})
          </button>
        </div>
      </div>

      {/* Live Interactive Episode + Neural Action Probabilities */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Interactive 14-Step MSME Queue Simulator · {SCENARIO_META[scenario].label}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{SCENARIO_META[scenario].desc}</p>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-cyan-700 dark:text-cyan-400">
                Step {envSnap.step} / {RL_STEPS}
              </span>
            </div>

            {/* Live Environment State Strip */}
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono tabular-nums">
              {[
                { label: 'Queue Units', value: envSnap.queue.toFixed(1) },
                { label: 'Cash Budget', value: `₹${envSnap.cash.toFixed(0)}` },
                { label: 'Ambient Temp', value: `${envSnap.temp.toFixed(1)}°C` },
                { label: 'Demand', value: `${envSnap.demand}` },
              ].map((m) => (
                <div key={m.label} className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-900/70">
                  <div className="font-sans text-[10px] text-slate-500 dark:text-slate-400">{m.label}</div>
                  <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">{m.value}</div>
                </div>
              ))}
            </div>

            {/* Manual Play-As-Planner Controls */}
            <div className="mt-4">
              <div className="mb-1.5 text-xs text-slate-600 dark:text-slate-300">
                <strong>Play as Planner (Judge Demo):</strong> Pick batch level 0–3 while the trained {aiPartner} Budget Agent responds automatically.
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((lvl) => {
                  const aiChoice = livePartnerPred?.planner.action === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      disabled={envSnap.done}
                      onClick={() => doStep(lvl)}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors disabled:opacity-45 ${
                        aiChoice
                          ? 'border-emerald-500/70 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                          : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      Level {lvl}
                      <div className="font-mono text-[10px] opacity-80">
                        {aiChoice ? `${aiPartner} pick` : `Cap ${3 + 3 * lvl}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Cumulative Totals */}
            <div className="mt-4 grid grid-cols-4 gap-2 border-t border-slate-200 pt-3 text-center font-mono text-xs tabular-nums dark:border-slate-800">
              <div><div className="font-sans text-[10px] text-slate-500">Reward</div><div className="font-semibold text-cyan-600 dark:text-cyan-400">{totals.reward.toFixed(2)}</div></div>
              <div><div className="font-sans text-[10px] text-slate-500">Served</div><div className="font-semibold text-emerald-600 dark:text-emerald-400">{totals.served.toFixed(0)}</div></div>
              <div><div className="font-sans text-[10px] text-slate-500">Waste</div><div className="font-semibold text-amber-600 dark:text-amber-400">{totals.waste.toFixed(1)}</div></div>
              <div><div className="font-sans text-[10px] text-slate-500">Cost</div><div className="font-semibold text-slate-900 dark:text-white">{totals.cost.toFixed(0)}</div></div>
            </div>

            {/* Neural Action Probabilities */}
            {livePartnerPred && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                {[
                  { title: `${aiPartner} Planner Actor`, probs: livePartnerPred.planner.probs },
                  { title: `${aiPartner} Budget Actor`, probs: livePartnerPred.budget.probs },
                ].map((ag) => (
                  <div key={ag.title} className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">{ag.title}</div>
                    <div className="grid grid-cols-4 gap-1.5 items-end h-14">
                      {ag.probs.map((p, i) => (
                        <div key={i} className="flex flex-col items-center gap-0.5 h-full justify-end">
                          <div
                            className="w-full rounded-t bg-cyan-500/80 transition-all"
                            style={{ height: `${Math.max(8, Math.round(p * 100))}%` }}
                          />
                          <span className="font-mono text-[9px] text-slate-500">L{i}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Matched Same-Seed 4-Policy Race */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Trophy className="h-4 w-4 text-amber-500" />
              Instant 4-Policy Race (Seed {seed})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-2 font-sans">Policy</th>
                    <th className="py-2 pr-2">Reward</th>
                    <th className="py-2 pr-2">Waste</th>
                    <th className="py-2 pr-2">Cost</th>
                    <th className="py-2">Served</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {raceResults.map((r) => (
                    <tr key={r.name}>
                      <td className="py-2 pr-2 font-sans font-semibold text-slate-900 dark:text-white">
                        {r.name}
                      </td>
                      <td className="py-2 pr-2 font-semibold text-cyan-700 dark:text-cyan-400">{r.totalReward.toFixed(2)}</td>
                      <td className="py-2 pr-2">{r.totalWaste.toFixed(1)}</td>
                      <td className="py-2 pr-2">{r.totalCost.toFixed(0)}</td>
                      <td className="py-2">{r.totalServed.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
              All 4 policies execute live inside your browser using the exact trained neural weights from <code className="font-mono">rl_policies.json</code> on identical random draws.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <h4 className="mb-2 text-xs font-semibold text-slate-900 dark:text-white">
              Matched Benchmark Means ({evalSeeds} seeds · {SCENARIO_META[scenario].label})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px] tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-1.5 font-sans">Policy</th>
                    <th className="py-1.5">Reward</th>
                    <th className="py-1.5">Waste</th>
                    <th className="py-1.5">Cost</th>
                    <th className="py-1.5">Served</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {scenarioMeans.map((m) => (
                    <tr key={m.policy}>
                      <td className="py-1.5 font-sans font-medium text-slate-900 dark:text-slate-100">{m.policy}</td>
                      <td className="py-1.5">{m.reward.toFixed(2)}</td>
                      <td className="py-1.5">{m.waste.toFixed(2)}</td>
                      <td className="py-1.5">{m.cost.toFixed(0)}</td>
                      <td className="py-1.5">{m.served.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Training Curves + Cost vs Waste Pareto Scatter */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
          <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            PPO Training Return Curve (IPPO vs MAPPO)
          </h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trainingChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="update" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="IPPO" stroke="#38bdf8" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="MAPPO" stroke="#10b981" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
          <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            Cost vs. Waste Pareto Comparison (All 4 Scenarios)
          </h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis type="number" dataKey="cost" name="Cost" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis type="number" dataKey="waste" name="Waste" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#f8fafc', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {(['Random', 'RuleBased', 'IPPO', 'MAPPO'] as const).map((pol) => (
                  <Scatter
                    key={pol}
                    name={pol}
                    data={rlMeans.filter((m) => m.policy === pol)}
                    fill={POLICY_COLORS[pol]}
                  />
                ))}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
