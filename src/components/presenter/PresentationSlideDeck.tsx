import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  MessageSquareText,
  ArrowUpRight,
  ShieldCheck,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Camera,
  Wrench,
  Volume2,
  Database,
  Bot,
  Box,
  Layers,
  Factory,
  TrendingUp,
} from 'lucide-react';
import type { AppTab } from '../../types/simulation';
import type { AISubTab } from '../AILaboratory';
import type { MsmeSubTab } from '../MSMESetupHub';

export interface JumpTarget {
  tab: AppTab;
  aiSub?: AISubTab;
  aiVisionSubject?: 'meat' | 'blade';
  msmeSub?: MsmeSubTab;
  startHardwareTour?: boolean;
}

interface SlideDef {
  id: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: 'cyan' | 'emerald' | 'amber' | 'rose' | 'indigo';
  speakerNote: string;
  cta?: { label: string; target: JumpTarget };
  body: React.ReactNode;
}

const ACCENT_MAP = {
  cyan: 'from-cyan-500/20 via-sky-500/5 to-transparent border-cyan-500/40 text-cyan-300',
  emerald: 'from-emerald-500/20 via-teal-500/5 to-transparent border-emerald-500/40 text-emerald-300',
  amber: 'from-amber-500/20 via-orange-500/5 to-transparent border-amber-500/40 text-amber-300',
  rose: 'from-rose-500/20 via-red-500/5 to-transparent border-rose-500/40 text-rose-300',
  indigo: 'from-indigo-500/20 via-blue-500/5 to-transparent border-indigo-500/40 text-indigo-300',
};

const SLIDES: SlideDef[] = [
  {
    id: 1,
    eyebrow: 'EXHIBITION KEYNOTE · 18+ PROTOTYPE',
    title: 'SLAUGHTER BOT',
    subtitle: 'Offline-Ready Multimodal Quality Control, Blade Inspection & 3D Digital Twin for MSME Processing Units',
    accent: 'cyan',
    speakerNote: 'Open calmly: introduce the project in one sentence — affordable, offline-first inspection and blade safety monitoring built with 100% from-scratch synthetic AI.',
    cta: { label: 'Open 3D Twin', target: { tab: 'digital-twin', startHardwareTour: true } },
    body: (
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { k: '100%', l: 'From-Scratch AI', s: 'Zero pretrained weights · Synthetic-only' },
          { k: 'Offline', l: 'Browser + Tablet', s: 'PWA cached · Works with Wi-Fi off' },
          { k: '1,200', l: 'Paired Cut Dataset', s: 'Mass-closure error < 4.44e-16' },
        ].map((m) => (
          <div key={m.l} className="rounded-xl border border-slate-700/70 bg-slate-900/70 p-4">
            <div className="font-mono text-2xl sm:text-3xl font-bold text-cyan-300">{m.k}</div>
            <div className="mt-1 text-sm font-semibold text-white">{m.l}</div>
            <div className="mt-0.5 text-xs text-slate-400">{m.s}</div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 2,
    eyebrow: '01 · THE REAL-WORLD PROBLEM',
    title: 'Why Small Butcher Shops & MSMEs Need Better Inspection',
    subtitle: 'Enterprise X-ray lines cost crores; small shops rely on tired eyes, manual blade checks, and paper logs.',
    accent: 'rose',
    speakerNote: 'Compare industrial DEXA/SensorX systems (₹1 Cr+ with X-ray shielding) against small MSME realities where ₹50k–₹3L pilot systems are realistic.',
    cta: { label: 'See Existing Tech', target: { tab: 'existing-tech' } },
    body: (
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2.5 rounded-xl border border-rose-500/30 bg-rose-950/20 p-4 text-xs text-slate-200">
          <div className="font-mono text-[11px] font-semibold text-rose-300">MSME SHOP PAIN POINTS</div>
          <div className="flex items-start gap-2"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" /><span>Hidden bone fragments, cartilage & uneven fat trim missed by eye.</span></div>
          <div className="flex items-start gap-2"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" /><span>Blade nicks, dulling & rust go unnoticed until batch contamination.</span></div>
          <div className="flex items-start gap-2"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" /><span>No cold-chain scheduling or digital batch traceability logs.</span></div>
        </div>
        <div className="space-y-2.5 rounded-xl border border-slate-700 bg-slate-900/70 p-4 text-xs">
          <div className="font-mono text-[11px] font-semibold text-cyan-300">RELATIVE CAPEX GAP (EST.)</div>
          {[
            { label: 'Industrial X-Ray / DEXA', pct: 100, val: '₹1 Cr – ₹5 Cr+', cls: 'bg-rose-500' },
            { label: 'Automated Vision Sorter', pct: 45, val: '₹20 L – ₹80 L', cls: 'bg-amber-500' },
            { label: 'Slaughter Bot Industrial Tier', pct: 18, val: '₹2.5 L – ₹12 L', cls: 'bg-cyan-500' },
            { label: 'Slaughter Bot Budget Pilot', pct: 6, val: '₹35k – ₹95k', cls: 'bg-emerald-400' },
          ].map((b) => (
            <div key={b.label}>
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>{b.label}</span>
                <span className="font-mono text-white">{b.val}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-800">
                <div className={`h-full rounded-full ${b.cls}`} style={{ width: `${b.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 3,
    eyebrow: '02 · OUR INTEGRATED SOLUTION',
    title: 'One Platform: 3D Twin + Offline AI + Blade Safety + RL',
    subtitle: 'Designed to run on a tablet in a shop — with zero cloud dependency and hardwired human safety priority.',
    accent: 'emerald',
    speakerNote: 'Point out that every piece connects: Vision inspects meat AND the blade, Sound checks firmness, RL optimizes queue/cooling, and the 3D Twin teaches operators.',
    body: (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        {[
          { icon: <Camera className="h-4 w-4 text-cyan-300" />, title: 'Meat & Blade Vision', desc: 'Offline 6/8-class tissue CV + edge/rust/glare blade checks + ONNX slots.' },
          { icon: <Volume2 className="h-4 w-4 text-emerald-300" />, title: 'Acoustic v5 Ensemble', desc: '12 FFT features → calibrated MLP (T=2.5) + Decision Stumps.' },
          { icon: <Box className="h-4 w-4 text-indigo-300" />, title: '3D Digital Twin', desc: '23 clickable assemblies, 10 automated stages, 5 beveled cuts.' },
          { icon: <ShieldCheck className="h-4 w-4 text-amber-300" />, title: 'Safety & MSME Ops', desc: 'Hardwired E-Stop priority, WebSerial USB & 3-tier BOM costs.' },
        ].map((c) => (
          <div key={c.title} className="rounded-xl border border-slate-700/80 bg-slate-900/75 p-4">
            <div className="mb-2 inline-flex rounded-lg bg-slate-800 p-2">{c.icon}</div>
            <div className="font-semibold text-white">{c.title}</div>
            <p className="mt-1 text-slate-400 leading-relaxed">{c.desc}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 4,
    eyebrow: '03 · COMPLETE HARDWARE ARCHITECTURE',
    title: '23 Modular Sub-Assemblies on a Stainless Frame',
    subtitle: 'Dual 12V DC conveyors, polycarbonate guard, overhead sensor gantry, enclosed cutting bay & Raspberry Pi cabinet.',
    accent: 'indigo',
    speakerNote: 'Use the 1-tap button to jump into the 3D Twin Hardware Tour and explode Slide 9 (control cabinet).',
    cta: { label: 'Launch 3D Hardware Tour', target: { tab: 'digital-twin', startHardwareTour: true } },
    body: (
      <div className="grid gap-3 sm:grid-cols-5 text-xs">
        {[
          { step: '01', name: 'Input & Belt 1', desc: 'Stainless side rails center samples beneath sensors.' },
          { step: '02', name: 'Sensor Gantry', desc: 'RGB camera, ultrasound module, acoustic & oxide cues.' },
          { step: '03', name: 'Cutting Bay', desc: 'Enclosed Stage 6 station inside clear safety guard.' },
          { step: '04', name: 'Blade Camera', desc: 'Post-cut optical check for chips, rust & glare.' },
          { step: '05', name: 'Control & Exit', desc: 'Pi 4B + H-bridge cabinet, E-Stop & Belt 2 sorting.' },
        ].map((s) => (
          <div key={s.step} className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3.5">
            <div className="font-mono text-[11px] font-bold text-indigo-300">ZONE {s.step}</div>
            <div className="mt-1 font-semibold text-white">{s.name}</div>
            <p className="mt-1 text-[11px] text-slate-300">{s.desc}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 5,
    eyebrow: '04 · SOFTWARE & VIDEO → RGB PIPELINE',
    title: '6-Layer Offline Stack & Live Video Frame Conversion',
    subtitle: 'Every live camera or video frame is sampled, resized, converted YUV/BGR → RGB, white-balanced & normalized [0–1].',
    accent: 'cyan',
    speakerNote: 'Explain clearly how video is just a sequence of frames: sampling 1–5 FPS keeps a Raspberry Pi or tablet fast without overheating.',
    cta: { label: 'Open How It Works', target: { tab: 'how-it-works' } },
    body: (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-slate-900/75 p-4 text-xs">
          {[
            'Live Video / Cam',
            'Sample 1–5 FPS',
            'YUV/BGR → RGB',
            'Gray-World WB',
            'Tensor [0–1] + Flags',
            'Offline CV / ONNX',
          ].map((node, i, arr) => (
            <React.Fragment key={node}>
              <div className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 font-mono text-[11px] text-white">
                {node}
              </div>
              {i < arr.length - 1 && <span className="text-cyan-400 font-bold">→</span>}
            </React.Fragment>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs text-slate-300">
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
            <strong className="text-white">R / G / B Planes:</strong> Red highlights lean/heme, Green separates fat/cartilage contrast, Blue reduces warm-bulb shadows.
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
            <strong className="text-white">Availability Flags:</strong> Binary <span className="font-mono text-cyan-300">[Acoustic, US]</span> tags prevent silent crashes if a cable drops.
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
            <strong className="text-white">Zero Cloud Needed:</strong> Runs directly via HTML5 Canvas + WebAudio + WASM/IndexedDB in the tablet browser.
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 6,
    eyebrow: '05 · LIVE AI DEMO 1 · MEAT VISION',
    title: '6/8-Class Tissue Segmentation & Split Wipe Inspection',
    subtitle: 'Offline Smart Vision separates lean, marbling, rim fat, seam fat, cartilage, fascia & bone — plus optional ScratchUNetSE_v5 ONNX.',
    accent: 'cyan',
    speakerNote: 'Click "Demo Meat Vision" to snap a photo or scrub a video frame, then drag the Split Wipe slider and toggle tissue layers.',
    cta: { label: 'Demo Meat Vision', target: { tab: 'ai-lab', aiSub: 'live-vision', aiVisionSubject: 'meat' } },
    body: (
      <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
        {[
          { name: 'Lean Muscle', col: 'bg-rose-500', desc: 'Myoglobin-rich fibers' },
          { name: 'Marbling Fat', col: 'bg-amber-200', desc: 'Intramuscular tender streaks' },
          { name: 'Rim / Seam Fat', col: 'bg-amber-400', desc: 'Outer trim & connective seams' },
          { name: 'Bone & Cartilage', col: 'bg-slate-200', desc: 'Hard bright reflective tissue' },
        ].map((t) => (
          <div key={t.name} className="rounded-xl border border-slate-700 bg-slate-900/70 p-3.5">
            <div className={`h-2.5 w-10 rounded-full ${t.col}`} />
            <div className="mt-2.5 font-semibold text-white">{t.name}</div>
            <div className="mt-0.5 text-[11px] text-slate-400">{t.desc}</div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 7,
    eyebrow: '06 · LIVE AI DEMO 2 · BLADE EDGE INSPECTION',
    title: 'Post-Cut Blade Checking Inside Vision Models',
    subtitle: 'Differential edge-profile tracking, HSV rust/oxide hue clustering & glare uncertainty scoring trigger HALT_INSPECT safely.',
    accent: 'amber',
    speakerNote: 'This is a standout differentiator! Show Healthy → Major Chip → Rust → Glare, emphasizing why Glare triggers MANUAL REVIEW instead of a blind PASS.',
    cta: { label: 'Demo Blade Inspection', target: { tab: 'ai-lab', aiSub: 'live-vision', aiVisionSubject: 'blade' } },
    body: (
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        {[
          { tag: 'PASS', color: 'border-emerald-500/40 text-emerald-300 bg-emerald-950/25', title: 'Healthy Edge', desc: 'Health Index 85–100 · Smooth cutting bevel · No oxide clusters.' },
          { tag: 'REVIEW', color: 'border-amber-500/40 text-amber-300 bg-amber-950/25', title: 'Glare / Mist / Minor Nick', desc: 'Flags visual uncertainty honestly for human check instead of guessing.' },
          { tag: 'HALT_INSPECT', color: 'border-rose-500/40 text-rose-300 bg-rose-950/25', title: 'Major Chip / Rust Oxide', desc: 'Auto-pauses line, quarantines batch & logs mandatory sign-off.' },
        ].map((b) => (
          <div key={b.tag} className={`rounded-xl border p-4 ${b.color}`}>
            <div className="font-mono text-[11px] font-bold">{b.tag}</div>
            <div className="mt-1.5 text-sm font-semibold text-white">{b.title}</div>
            <p className="mt-1 text-slate-300">{b.desc}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 8,
    eyebrow: '07 · FROM-SCRATCH SYNTHETIC DATA',
    title: '1,200 Paired Cuts · 8 Modes (A–H) · Exact Math Closure',
    subtitle: 'Created programmatically with zero scraped photos and zero licensing/privacy risks — stress-tested under warm storage & missing sensors.',
    accent: 'indigo',
    speakerNote: 'Highlight Mode H: warm storage + 30% missing sensors proves we test failure conditions, not just clean happy-path rows.',
    cta: { label: 'Demo Dataset Generator', target: { tab: 'ai-lab', aiSub: 'live-dataset' } },
    body: (
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-xl border border-slate-700 bg-slate-900/75 p-4">
          <Database className="h-4 w-4 text-indigo-300" />
          <div className="mt-2 font-mono text-2xl font-bold text-white">4.44e-16</div>
          <div className="text-slate-400">Max mass-closure error (fat + protein + ash + moisture + residual = 100%)</div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-900/75 p-4">
          <Layers className="h-4 w-4 text-cyan-300" />
          <div className="mt-2 font-mono text-2xl font-bold text-white">Modes A–H</div>
          <div className="text-slate-400">Baseline, Breed Split, Warm Storage, High Noise, Zero-Corr, Stress Test</div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-900/75 p-4">
          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          <div className="mt-2 font-mono text-2xl font-bold text-white">0 Pretrained</div>
          <div className="text-slate-400">Reproducible seed · Direct CSV & JSON export available offline</div>
        </div>
      </div>
    ),
  },
  {
    id: 9,
    eyebrow: '08 · LIVE AI DEMO 3 · ACOUSTIC v5 ENSEMBLE',
    title: 'Real Calibrated Inference Running Live in Browser',
    subtitle: '16 kHz tap resonance → 12 FFT features → Temperature-calibrated MLP (T=2.5) blended 78/22 with Decision Stumps.',
    accent: 'emerald',
    speakerNote: 'Explain honestly why v5 beats v4: v4 reported ~79% on an easier uncalibrated 240-row split. v5 runs on a harder 1,200-cut 0.13-noise split with a clear ablation gain.',
    cta: { label: 'Demo Sound & Fusion', target: { tab: 'ai-lab', aiSub: 'live-acoustic' } },
    body: (
      <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-900/75 p-5">
        <div className="font-mono text-[11px] text-emerald-300">HELD-OUT TEST ACCURACY · 1,200 NOISY CUTS (0.13 NOISE)</div>
        {[
          { name: 'Decision Stumps Baseline', acc: 67.22, color: 'bg-slate-400' },
          { name: 'Calibrated MLP (T=2.5, 12→32→3)', acc: 70.56, color: 'bg-cyan-500' },
          { name: 'v5 Ensemble (78% MLP + 22% Stumps)', acc: 73.89, color: 'bg-emerald-400' },
        ].map((row) => (
          <div key={row.name} className="space-y-1">
            <div className="flex justify-between text-xs text-slate-200">
              <span>{row.name}</span>
              <span className="font-mono font-bold text-white">{row.acc.toFixed(2)}%</span>
            </div>
            <div className="h-3 rounded-full bg-slate-800">
              <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.acc}%` }} />
            </div>
          </div>
        ))}
        <div className="pt-1 text-[11px] text-slate-400">
          Macro-F1: <strong className="text-white">0.7082</strong> · Calibration ECE: <strong className="text-white">0.1601</strong> · Train time: <strong className="text-white">710 ms</strong>
        </div>
      </div>
    ),
  },
  {
    id: 10,
    eyebrow: '09 · LIVE AI DEMO 4 · MULTI-AGENT RL',
    title: 'IPPO vs MAPPO Shift Scheduling & Cold-Chain Control',
    subtitle: 'Planner & Budget agents adapt speed and cooling across Normal, Heat Stress, Demand Surge & Tight Budget scenarios.',
    accent: 'cyan',
    speakerNote: 'Run a Heat Stress episode live to show how trained policies reduce spoilage while humans retain final override authority.',
    cta: { label: 'Demo RL Agents', target: { tab: 'ai-lab', aiSub: 'live-rl' } },
    body: (
      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-700 bg-slate-900/75 p-4">
          <Bot className="h-4 w-4 text-cyan-300" />
          <div className="mt-2 font-semibold text-white">Planner Agent (Queue & Speed)</div>
          <p className="mt-1 text-slate-400">Sequences cuts by perishability & queue backlog to prevent stalling under demand surges.</p>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-900/75 p-4">
          <TrendingUp className="h-4 w-4 text-emerald-300" />
          <div className="mt-2 font-semibold text-white">Budget Agent (Cooling & Staff)</div>
          <p className="mt-1 text-slate-400">Balances electricity & labor cost against thermal spoilage penalties during Indian summer heat stress.</p>
        </div>
      </div>
    ),
  },
  {
    id: 11,
    eyebrow: '10 · WHERE IT STANDS OUT VS WHERE IT FAILS',
    title: 'Honest Engineering Scorecard & Failure Modes',
    subtitle: 'Judges trust teams that clearly define operating boundaries and real-world limitations.',
    accent: 'amber',
    speakerNote: 'Always name at least two real limitations out loud (internal cracks invisible to RGB, domain shift from synthetic to real cuts).',
    body: (
      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
          <div className="font-mono text-[11px] font-bold text-emerald-300">WHERE IT STANDS OUT</div>
          <div className="flex items-start gap-2 text-slate-200"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" /><span>100% offline PWA + IndexedDB models run on affordable tablets.</span></div>
          <div className="flex items-start gap-2 text-slate-200"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" /><span>Unifies Meat CV, Blade CV, Acoustic FFT, 3D Twin & RL in one hub.</span></div>
          <div className="flex items-start gap-2 text-slate-200"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" /><span>Flags glare/uncertainty honestly instead of risky blind PASS votes.</span></div>
        </div>
        <div className="space-y-2 rounded-xl border border-rose-500/30 bg-rose-950/20 p-4">
          <div className="font-mono text-[11px] font-bold text-rose-300">WHERE IT FAILS HONESTLY</div>
          <div className="flex items-start gap-2 text-slate-200"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" /><span>RGB cannot detect subsurface metal fatigue cracks or deep bone shards.</span></div>
          <div className="flex items-start gap-2 text-slate-200"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" /><span>Steam, heavy blood smear & warm bulbs degrade accuracy without polarized LEDs.</span></div>
          <div className="flex items-start gap-2 text-slate-200"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" /><span>Synthetic models require 500–2,000 real FSSAI-compliant photos before production.</span></div>
        </div>
      </div>
    ),
  },
  {
    id: 12,
    eyebrow: '11 · COMMERCIAL MSME ROLLOUT & 3-TIER COSTS',
    title: 'Actionable Blueprint for Small Processors',
    subtitle: 'Budget / Standard / Industrial tiers across 12 functions, live ROI payback, daily 8-item SOP & USB WebSerial hardware bridge.',
    accent: 'indigo',
    speakerNote: 'Open MSME Setup to flip between Budget, Standard, and Industrial cost tiers and export the live CSV Bill of Materials.',
    cta: { label: 'Open MSME Setup', target: { tab: 'msme-hub', msmeSub: 'hardware' } },
    body: (
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        {[
          { tier: 'Budget Bench / Pilot', price: '₹35k – ₹95k', fit: 'Teaching labs, tablet camera, ESP32/Arduino USB + 12V prototype.' },
          { tier: 'MSME Standard', price: '₹1.2 L – ₹3.5 L', fit: 'Small shop shadow-testing: Pi 5, polarized LED ring, steel housing.' },
          { tier: 'Industrial Washdown', price: '₹4.5 L – ₹12 L+', fit: 'IP69K cameras, Jetson Orin Nano, certified ultrasound & metal detector.' },
        ].map((t) => (
          <div key={t.tier} className="rounded-xl border border-slate-700 bg-slate-900/75 p-4">
            <Factory className="h-4 w-4 text-indigo-300" />
            <div className="mt-2 font-semibold text-white">{t.tier}</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-cyan-300">{t.price}</div>
            <p className="mt-1 text-slate-400">{t.fit}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 13,
    eyebrow: '12 · FUTURE ADVANCEMENTS',
    title: 'Roadmap from Exhibition Prototype to Certified Pilot',
    subtitle: 'A realistic 3-phase engineering path balancing cost, accuracy, and FSSAI/ISO food safety compliance.',
    accent: 'emerald',
    speakerNote: 'Show judges this is a practical multi-phase plan, not sci-fi hand-waving.',
    body: (
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        {[
          { p: 'PHASE 1 (NOW)', t: 'Colab T4 v5 Training', d: 'Run Slaughterbot_v5_Scratch_Colab.ipynb (~10 min) to export vision_unet_v5, vision_cls_v5 & blade_diff_v5 ONNX into IndexedDB.' },
          { p: 'PHASE 2 (PILOT)', t: 'Real Data & Hardware', d: 'Collect 500–2,000 ethical shop photos, add polarized LED hood, calibrated ultrasound probe & shadow-test beside butchers.' },
          { p: 'PHASE 3 (SCALE)', t: 'Edge AI & Compliance', d: 'Move to IP69K washdown enclosure, Jetson Orin Nano, dual-channel safety relay & certified inline metal detector.' },
        ].map((ph) => (
          <div key={ph.p} className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-4">
            <div className="font-mono text-[10px] font-bold text-emerald-300">{ph.p}</div>
            <div className="mt-1 text-sm font-semibold text-white">{ph.t}</div>
            <p className="mt-1 text-slate-300 leading-relaxed">{ph.d}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 14,
    eyebrow: '13 · CLOSING PRINCIPLE',
    title: 'AI Advises. Humans Supervise. Hardwired Relays Protect.',
    subtitle: 'Thank you! Invite judges to test Meat Vision, Blade Edge Inspection, Acoustic v5, 3D Twin & Offline Mode live on the tablet.',
    accent: 'cyan',
    speakerNote: 'Pause after the title sentence, smile, and hand the tablet over or open the Student Report for judges to inspect.',
    cta: { label: 'Open Student Report', target: { tab: 'student-report' } },
    body: (
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 font-semibold text-emerald-200">
          <WifiOff className="h-3.5 w-3.5" /> Verified Offline PWA Ready
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 font-semibold text-cyan-200">
          <Cpu className="h-3.5 w-3.5" /> 100% From-Scratch Synthetic AI
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-2 font-semibold text-amber-200">
          <Wrench className="h-3.5 w-3.5" /> Human-in-the-Loop Safety Priority
        </span>
      </div>
    ),
  },
];

export const PresentationSlideDeck: React.FC<{ onJump: (t: JumpTarget) => void }> = ({ onJump }) => {
  const [idx, setIdx] = useState(0);
  const [showNotes, setShowNotes] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const slide = SLIDES[idx] ?? SLIDES[0];

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setIdx((i) => Math.min(SLIDES.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIdx((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'f') {
        toggleFs();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleFs = () => {
    if (!document.fullscreenElement) {
      stageRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div ref={stageRef} className={`space-y-4 ${isFullscreen ? 'flex flex-col justify-center bg-[#040a17] p-6 sm:p-10' : ''}`}>
      {/* Slide Canvas (16:9 Stage Look) */}
      <div
        className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br bg-[#071226] p-6 sm:p-10 shadow-xl ${ACCENT_MAP[slide.accent]}`}
      >
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-widest uppercase">
            {slide.eyebrow}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {String(slide.id).padStart(2, '0')} / {SLIDES.length}
            </span>
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              Notes
            </button>
            <button
              type="button"
              onClick={toggleFs}
              title="Fullscreen projector mode (F)"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              {isFullscreen ? 'Exit' : 'Present'}
            </button>
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="mt-5 max-w-4xl">
          <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
            {slide.title}
          </h3>
          <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
            {slide.subtitle}
          </p>
        </div>

        {/* Visual Slide Body */}
        <div className="mt-6">{slide.body}</div>

        {/* Progress Bar + Bottom Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <button
              type="button"
              disabled={idx === SLIDES.length - 1}
              onClick={() => setIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-cyan-600 px-4 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="hidden sm:inline font-mono text-[10px] text-slate-500 ml-2">
              Use ← / → or Space · F for Fullscreen
            </span>
          </div>

          {slide.cta && (
            <button
              type="button"
              onClick={() => {
                if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
                onJump(slide.cta!.target);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              {slide.cta.label}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-cyan-400 transition-all duration-300"
            style={{ width: `${((idx + 1) / SLIDES.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Collapsible Speaker Notes */}
      {showNotes && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-50/70 p-3.5 text-xs text-slate-800 dark:bg-cyan-950/25 dark:text-cyan-100">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 mr-2">
            Speaker Cue:
          </span>
          {slide.speakerNote}
        </div>
      )}

      {/* Slide Thumbnail Jump Rail */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setIdx(i)}
            className={`min-w-[140px] shrink-0 rounded-lg border px-3 py-2 text-left transition-colors ${
              i === idx
                ? 'border-cyan-500 bg-cyan-600/15 text-slate-900 dark:bg-cyan-950/50 dark:text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 dark:border-slate-800 dark:bg-[#0b1830] dark:text-slate-400'
            }`}
          >
            <div className="font-mono text-[10px] text-cyan-700 dark:text-cyan-400">
              {String(s.id).padStart(2, '0')}
            </div>
            <div className="mt-0.5 truncate text-[11px] font-semibold">{s.title}</div>
          </button>
        ))}
      </div>
    </div>
  );
};
