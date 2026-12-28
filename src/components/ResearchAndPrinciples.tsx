import React, { useState } from 'react';
import {
  PROBLEM_SOLUTION_PAIRS,
  OBJECTIVES,
  RESEARCH_QUESTIONS,
  ADVANTAGES,
  INNOVATIONS,
  SCIENTIFIC_TOPICS,
  SDG_GOALS,
  LIMITATIONS,
} from '../data/projectData';

type ResearchSection = 'problem-solution' | 'science' | 'objectives' | 'advantages' | 'impact-limits';

export const ResearchAndPrinciples: React.FC = () => {
  const [section, setSection] = useState<ResearchSection>('problem-solution');
  const [search, setSearch] = useState('');

  // Interactive Equation Calculator Sliders (Hypothetical Values)
  const [voltage, setVoltage] = useState(12);
  const [current, setCurrent] = useState(1.8);
  const [force, setForce] = useState(8);
  const [distance, setDistance] = useState(0.05);
  const [rpm, setRpm] = useState(120);
  const [echoTimeMs, setEchoTimeMs] = useState(0.18);
  const [soundSpeed, setSoundSpeed] = useState(1540);
  const [energyIn, setEnergyIn] = useState(100);
  const [energyOut, setEnergyOut] = useState(74);

  const elecPower = voltage * current; // P = VI
  const torque = force * distance; // τ = Fd
  const omega = (2 * Math.PI * rpm) / 60; // ω = 2πN/60
  const mechPower = torque * omega; // P = τω
  const usDistanceMm = ((soundSpeed * (echoTimeMs / 1000)) / 2) * 1000; // d = vt/2 in mm
  const efficiency = energyIn > 0 ? (energyOut / energyIn) * 100 : 0;

  const filteredPairs = PROBLEM_SOLUTION_PAIRS.filter(
    (p) =>
      p.problem.toLowerCase().includes(search.toLowerCase()) ||
      p.solution.toLowerCase().includes(search.toLowerCase()) ||
      p.pillar.toLowerCase().includes(search.toLowerCase())
  );

  const navItems: { id: ResearchSection; label: string }[] = [
    { id: 'problem-solution', label: 'Problem vs Solution (14)' },
    { id: 'science', label: 'Scientific Principles & Calculators' },
    { id: 'objectives', label: 'Objectives & Hypothesis' },
    { id: 'advantages', label: 'Advantages & Innovation' },
    { id: 'impact-limits', label: 'Impact, SDGs & Limitations' },
  ];

  return (
    <section className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-[#0b1830]">
        {navItems.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setSection(n.id)}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              section === n.id
                ? 'bg-cyan-600 text-white'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {n.label}
          </button>
        ))}
      </div>

      {/* Problem Statement vs Proposed Solution */}
      {section === 'problem-solution' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Problem Statement &amp; Proposed Solution Comparison
                </h2>
                <p className="mt-1 max-w-3xl text-xs text-slate-600 dark:text-slate-300">
                  Relevant to small and medium-scale meat processing units in India that often rely on manual handling, visual spot-checks, and paper records due to the high cost of imported industrial automation. No invented survey findings, accident statistics, or financial claims are used.
                </p>
              </div>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter problems or solutions..."
                className="w-full max-w-xs rounded-lg border border-slate-300 bg-transparent px-3 py-1.5 text-xs dark:border-slate-700"
              />
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-3 w-10 font-medium">#</th>
                    <th className="py-2 pr-3 font-medium">Problem Addressed</th>
                    <th className="py-2 pr-3 font-medium">Proposed Solution Pillar</th>
                    <th className="py-2 pr-3 font-medium">How It Addresses the Challenge</th>
                    <th className="py-2 font-medium">Expected Potential Benefit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredPairs.map((pair) => (
                    <tr key={pair.id}>
                      <td className="py-2.5 pr-3 font-mono text-cyan-700 dark:text-cyan-400 tabular-nums">
                        {String(pair.id).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">{pair.problem}</td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-cyan-700 dark:text-cyan-400">{pair.pillar}</td>
                      <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">{pair.solution}</td>
                      <td className="py-2.5 text-slate-500 dark:text-slate-400">{pair.benefit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Scientific Principles & Interactive Calculators */}
      {section === 'science' && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { title: 'Physics Concepts', items: SCIENTIFIC_TOPICS.physics },
              { title: 'Mathematics Concepts', items: SCIENTIFIC_TOPICS.mathematics },
              { title: 'Computer Science Concepts', items: SCIENTIFIC_TOPICS.computerScience },
            ].map((col) => (
              <div key={col.title} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
                <h3 className="text-sm font-semibold text-cyan-700 dark:text-cyan-400">{col.title}</h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {col.items.map((it) => (
                    <li key={it}>• {it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Interactive Scientific Calculators (Hypothetical Values)
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Electrical Power P = VI */}
              <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70">
                <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">P = V × I</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {elecPower.toFixed(1)} W
                </div>
                <label className="mt-3 block text-[11px] text-slate-600 dark:text-slate-400">
                  Voltage (V): {voltage} V
                  <input type="range" min={3} max={24} step={0.5} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="mt-1 w-full accent-cyan-500" />
                </label>
                <label className="mt-2 block text-[11px] text-slate-600 dark:text-slate-400">
                  Current (I): {current} A
                  <input type="range" min={0.2} max={5} step={0.1} value={current} onChange={(e) => setCurrent(Number(e.target.value))} className="mt-1 w-full accent-cyan-500" />
                </label>
              </div>

              {/* Torque & Mechanical Power */}
              <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70">
                <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">τ = F·d | ω = 2πN/60 | P = τω</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {torque.toFixed(2)} N·m · {mechPower.toFixed(2)} W
                </div>
                <div className="font-mono text-[11px] text-slate-500 tabular-nums">ω = {omega.toFixed(2)} rad/s</div>
                <label className="mt-2 block text-[11px] text-slate-600 dark:text-slate-400">
                  Force (F): {force} N
                  <input type="range" min={1} max={30} value={force} onChange={(e) => setForce(Number(e.target.value))} className="mt-1 w-full accent-cyan-500" />
                </label>
                <label className="mt-1.5 block text-[11px] text-slate-600 dark:text-slate-400">
                  Distance (d): {distance.toFixed(2)} m · Speed: {rpm} RPM
                  <div className="flex gap-2">
                    <input type="range" min={0.01} max={0.2} step={0.01} value={distance} onChange={(e) => setDistance(Number(e.target.value))} className="mt-1 w-1/2 accent-cyan-500" />
                    <input type="range" min={30} max={300} step={10} value={rpm} onChange={(e) => setRpm(Number(e.target.value))} className="mt-1 w-1/2 accent-cyan-500" />
                  </div>
                </label>
              </div>

              {/* Ultrasonic Distance d = vt/2 */}
              <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70">
                <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">d = (v × t) / 2</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {usDistanceMm.toFixed(1)} mm
                </div>
                <label className="mt-3 block text-[11px] text-slate-600 dark:text-slate-400">
                  Velocity (v): {soundSpeed} m/s
                  <input type="range" min={340} max={3500} step={20} value={soundSpeed} onChange={(e) => setSoundSpeed(Number(e.target.value))} className="mt-1 w-full accent-cyan-500" />
                </label>
                <label className="mt-2 block text-[11px] text-slate-600 dark:text-slate-400">
                  Echo Time (t): {echoTimeMs.toFixed(2)} ms
                  <input type="range" min={0.02} max={0.8} step={0.02} value={echoTimeMs} onChange={(e) => setEchoTimeMs(Number(e.target.value))} className="mt-1 w-full accent-cyan-500" />
                </label>
              </div>

              {/* Efficiency */}
              <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70 md:col-span-2 lg:col-span-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
                      Efficiency = (Useful Output Energy / Input Energy) × 100
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                      {efficiency.toFixed(1)}%
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 text-[11px] text-slate-600 dark:text-slate-400">
                    <label>
                      Input Energy: {energyIn} J
                      <input type="range" min={20} max={200} value={energyIn} onChange={(e) => setEnergyIn(Number(e.target.value))} className="mt-1 block w-44 accent-cyan-500" />
                    </label>
                    <label>
                      Useful Output Energy: {energyOut} J
                      <input type="range" min={0} max={200} value={energyOut} onChange={(e) => setEnergyOut(Number(e.target.value))} className="mt-1 block w-44 accent-cyan-500" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Objectives, Hypothesis & Research Questions */}
      {section === 'objectives' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Project Objectives (11)</h2>
            <ol className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {OBJECTIVES.map((obj, i) => (
                <li key={obj} className="flex gap-2.5">
                  <span className="font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400 tabular-nums mt-0.5">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-4">
            <div className="rounded-xl border border-cyan-500/40 bg-white p-5 dark:bg-[#0b1830]">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Hypothesis</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Combining computer vision, multimodal sensing and automated equipment inspection may improve the consistency of sample classification and enable earlier identification of visible machinery defects compared with periodic visual inspection.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Research Questions (5)</h2>
              <ol className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {RESEARCH_QUESTIONS.map((q, i) => (
                  <li key={q} className="flex gap-2.5">
                    <span className="font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400">Q{i + 1}</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Advantages & Innovation */}
      {section === 'advantages' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Potential / Expected Advantages (Pending Physical Verification)
              </h2>
              <span className="font-mono text-[10px] text-slate-500">15 BENEFITS</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ADVANTAGES.map((a) => (
                <div key={a.title} className="rounded-lg bg-slate-50 p-3.5 dark:bg-slate-900/60">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{a.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Innovation &amp; Uniqueness (Compared to Conventional Conveyors)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Note: This educational prototype integrates existing engineering concepts and does not claim to be the world’s first invention or patented.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {INNOVATIONS.map((inn, i) => (
                <div key={inn.title} className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="font-mono text-[10px] text-cyan-700 dark:text-cyan-400">
                    Feature {String(i + 1).padStart(2, '0')}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{inn.title}</div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{inn.contrast}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Environmental & Social Impact, SDGs & Honest Limitations */}
      {section === 'impact-limits' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Environmental &amp; Social Impact · UN Sustainable Development Goals
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Explores potential food-wastage reduction, resource efficiency, worker safety, technical skill development, responsible automation, and preserving human supervision over autonomous software.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SDG_GOALS.map((g) => (
                <div key={g.code} className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70">
                  <div className="font-mono text-xs font-bold text-cyan-700 dark:text-cyan-400">{g.code}</div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{g.title}</div>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Scientifically Honest Limitations &amp; Engineering Challenges
            </h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {LIMITATIONS.map((lim) => (
                <div key={lim.title} className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{lim.title}</div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{lim.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
