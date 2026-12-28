// Pure-TypeScript scientific engine aligned 1:1 with Slaughterbot_v4_Colab.ipynb

export type TissueClassKey =
  | 'lean_muscle'
  | 'marbling_fat'
  | 'subcutaneous_fat'
  | 'intermuscular_fat'
  | 'cartilage'
  | 'fascia_connective'
  | 'bone'
  | 'uncertain_glare';

export const NOTEBOOK_TISSUE_ORDER: TissueClassKey[] = [
  'lean_muscle',
  'marbling_fat',
  'subcutaneous_fat',
  'cartilage',
  'fascia_connective',
  'bone',
];

export const TISSUE_META: Record<
  TissueClassKey,
  { label: string; short: string; color: string; rgb: [number, number, number]; description: string }
> = {
  lean_muscle: {
    label: 'Lean Muscle',
    short: 'Lean',
    color: '#dc2626',
    rgb: [186, 46, 56],
    description: 'Primary red-burgundy muscle fiber tissue.',
  },
  marbling_fat: {
    label: 'Marbling Fat (Intramuscular)',
    short: 'Marbling',
    color: '#eab308',
    rgb: [250, 212, 102],
    description: 'Fine cream fat flecks/veins dispersed within muscle bundles.',
  },
  subcutaneous_fat: {
    label: 'Subcutaneous / Rim Fat',
    short: 'Subcut. Fat',
    color: '#fde68a',
    rgb: [244, 232, 188],
    description: 'Thicker outer border fat layer covering the cut.',
  },
  intermuscular_fat: {
    label: 'Intermuscular / Seam Fat',
    short: 'Seam Fat',
    color: '#f59e0b',
    rgb: [245, 158, 11],
    description: 'Fat pockets located between adjacent muscle groups.',
  },
  cartilage: {
    label: 'Cartilage',
    short: 'Cartilage',
    color: '#38bdf8',
    rgb: [72, 168, 238],
    description: 'Smooth translucent bluish-white elastic joint tissue.',
  },
  fascia_connective: {
    label: 'Fascia / Connective',
    short: 'Fascia',
    color: '#c084fc',
    rgb: [214, 198, 224],
    description: 'Thin pearlescent silver-white connective sheath/ribbons.',
  },
  bone: {
    label: 'Bone',
    short: 'Bone',
    color: '#f1f5f9',
    rgb: [248, 250, 252],
    description: 'Rigid bright ivory cross-section (casts ultrasound shadow).',
  },
  uncertain_glare: {
    label: 'Uncertain / Glare',
    short: 'Glare/Unc.',
    color: '#64748b',
    rgb: [100, 116, 139],
    description: 'Specular moisture reflection, shadow, or ambiguous background.',
  },
};

export const TIERS = ['Tier_A_Tender', 'Tier_B_Standard', 'Tier_C_Tough_HighDrip'] as const;
export type TierLabel = (typeof TIERS)[number];

export function formatTier(tier: string): string {
  if (tier === 'Tier_A_Tender') return 'Tier A · Tender';
  if (tier === 'Tier_B_Standard') return 'Tier B · Standard';
  if (tier === 'Tier_C_Tough_HighDrip') return 'Tier C · Tough / High Drip';
  return tier.replace(/_/g, ' ');
}

export interface MlpWeights {
  w1: number[][];
  b1: number[];
  w2: number[][];
  b2: number[];
}

export interface AcousticModelJson {
  format: string;
  source: string;
  architecture: string;
  mean: number[];
  std: number[];
  labels: string[];
  w1: number[][];
  b1: number[];
  w2: number[][];
  b2: number[];
}

export interface RlTeamWeights {
  architecture: string;
  planner: MlpWeights;
  budget: MlpWeights;
}

export interface RlPoliciesJson {
  format: string;
  origin?: string;
  source: string;
  seed: number;
  updates: number;
  policies: {
    IPPO: RlTeamWeights;
    MAPPO: RlTeamWeights;
  };
  training_returns: {
    IPPO: number[];
    MAPPO: number[];
  };
}

export interface RlMeanRow {
  scenario: RlScenario;
  policy: 'Random' | 'RuleBased' | 'IPPO' | 'MAPPO';
  reward: number;
  cost: number;
  waste: number;
  served: number;
}

export interface FeaturedSpecimenRow {
  id: number;
  species: 'goat' | 'sheep';
  fat_pct: number;
  marbling_fat_pct: number;
  subcut_fat_pct: number;
  cartilage_pct: number;
  fascia_pct: number;
  bone_pct: number;
  pH: number;
  moisture_pct: number;
  WBSF: number;
  drip_loss: number;
  tier: string;
  perishability: number;
  rgb: string;
  refMask: string;
  predMask: string;
  ultrasound: string;
  predicted_tissue_pct: Record<string, number>;
  wave: number[];
  acousticFeatures: number[];
  predictions: {
    vision: { tier: string; probs: number[] };
    acoustic: { tier: string; probs: number[] };
    ultrasound: { tier: string; probs: number[] };
    fusion: { tier: string; probs: number[] };
    fusionAudioOnly: { tier: string; probs: number[] };
  };
  volume: number[];
}

export interface ExhibitionRunBundle {
  format: string;
  origin?: string;
  source: string;
  seed: number;
  count: number;
  testCount: number;
  evalSeeds: number;
  tissueClasses: string[];
  tissueColors: number[][];
  losses: number[];
  scores: {
    vision: {
      source: string;
      note?: string;
      accuracy: number | null;
      macro_precision: number | null;
      macro_recall: number | null;
      macro_f1: number | null;
      labels: string[];
      confusion_matrix: number[][];
    };
    segmentation: {
      source: string;
      classes: string[];
      mean_iou: number | null;
      mean_dice: number | null;
      note?: string;
      per_class_iou: Record<string, number | null>;
      per_class_dice: Record<string, number | null>;
    };
    multimodal: {
      source: string;
      full_accuracy: number | null;
      audio_accuracy: number | null;
      ultrasound_accuracy: number | null;
      missing_ultrasound_accuracy: number | null;
      note?: string;
    };
  };
  rl: {
    source: string;
    training_returns: { IPPO: number[]; MAPPO: number[] };
    means: RlMeanRow[];
  };
  rlPolicies: RlPoliciesJson;
  acousticModel: AcousticModelJson;
  rows: FeaturedSpecimenRow[];
}

export interface SyntheticDatasetRow {
  id: number;
  species: 'goat' | 'sheep';
  fat_pct: number;
  marbling_fat_pct: number;
  subcut_fat_pct: number;
  cartilage_pct: number;
  fascia_pct: number;
  bone_pct: number;
  protein_pct: number;
  ash_pct: number;
  residual_pct: number;
  moisture_pct: number;
  pH: number;
  age_latent: number | null;
  temp_C: number;
  days: number;
  WHC: number | null;
  WBSF: number;
  drip_loss: number;
  conductivity: number | null;
  L: number;
  a: number;
  b: number;
  hardness: number;
  cohesiveness: number;
  springiness: number;
  chewiness: number;
  perishability: number;
  target: number;
  tier: TierLabel;
}

export type GenMode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
export type RlScenario = 'normal' | 'heat_stress' | 'demand_surge' | 'budget_tight';

export const MODE_DESCRIPTIONS: Record<GenMode, string> = {
  A: 'Baseline mixed sheep & goat (0–6 °C, 0–5 days)',
  B: 'Warm storage (8–16 °C) elevating drip loss & perishability',
  C: 'Sheep only with higher baseline marbling range',
  D: 'Goat only with leaner fat and slightly higher cartilage/bone',
  E: 'Extended storage (6–12 days) increasing exposure effects',
  F: 'High sensor noise (3× effective noise multiplier)',
  G: 'Independent latent factors (correlation forced to 0.00)',
  H: 'Combined stress (warm + extended + ≥30% missingness)',
};

// ─── PRNG & Math Helpers ─────────────────────────────────────────────────────
export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function randNormal(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function normCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const p =
    Math.exp((-x * x) / 2) *
    0.39894228 *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x < 0 ? p : 1 - p;
}

const clip = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

export function softmax(logits: number[]): number[] {
  const m = Math.max(...logits);
  const ex = logits.map((v) => Math.exp(v - m));
  const s = ex.reduce((a, b) => a + b, 0);
  return ex.map((v) => v / s);
}

// ─── Dataset Generator (Modes A–H, exact match with Colab v4) ────────────────
export function generateSyntheticDataset(opts: {
  count: number;
  seed: number;
  mode: GenMode;
  species: 'mixed' | 'sheep' | 'goat';
  noise: number;
  missingness: number;
  correlation: number;
}): { rows: SyntheticDatasetRow[]; closureError: number; tpaError: number } {
  const { count, seed, mode, species, noise, missingness, correlation } = opts;
  const rng = createRng(seed);
  const corr = mode === 'G' ? 0 : correlation;
  const base = [
    [1, 0.1, -0.2, 0.45, 0.4],
    [0.1, 1, 0, 0.2, -0.5],
    [-0.2, 0, 1, -0.65, -0.2],
    [0.45, 0.2, -0.65, 1, 0.3],
    [0.4, -0.5, -0.2, 0.3, 1],
  ];
  const L = base.map(() => Array(5).fill(0));
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j <= i; j++) {
      let v = i === j ? 1 : base[i][j] * corr;
      for (let k = 0; k < j; k++) v -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(v, 1e-8)) : v / L[j][j];
    }
  }
  const missP = Math.max(missingness, mode === 'H' ? 0.3 : 0);
  const rows: SyntheticDatasetRow[] = [];
  let closureError = 0;
  let tpaError = 0;

  for (let id = 0; id < count; id++) {
    const pick = rng();
    const goat = mode === 'C' ? 0 : mode === 'D' ? 1 : species === 'mixed' ? (pick < 0.5 ? 0 : 1) : species === 'goat' ? 1 : 0;
    const z0 = [0, 1, 2, 3, 4].map(() => randNormal(rng));
    const [f, h, age, t, color] = L.map((row) => row.reduce((s, w, i) => s + w * z0[i], 0));
    const err = () => randNormal(rng) * noise * (mode === 'F' ? 3 : 1);

    const fat_pct = clip(2 + (18 - 7 * goat) * normCdf(f) + 0.45 * err(), 0.8, 26);
    const mShare = clip(0.32 + 0.14 * normCdf(color) + 0.03 * err(), 0.15, 0.6);
    const marbling_fat_pct = fat_pct * mShare;
    const subcut_fat_pct = fat_pct - marbling_fat_pct;
    const cartilage_pct = clip(3.2 + 0.9 * goat + 1.4 * normCdf(age) + 0.25 * err(), 1.2, 8.5);
    const fascia_pct = clip(2.6 + 0.6 * normCdf(-t) + 0.2 * err(), 1.0, 6.0);
    const bone_pct = clip(8.5 + 1.8 * goat + 1.2 * normCdf(age) + 0.3 * err(), 2.0, 16.0);

    const pH = clip(5.7 + 0.05 * goat + 0.19 * h + 0.04 * err(), 4.9, 6.6);
    const protein_pct = clip(21 + goat - 0.12 * fat_pct + 0.6 * err(), 16, 26);
    const ash_pct = clip(1 + 0.05 * err(), 0.6, 1.5);
    const residual_pct = 0.2 + 0.8 * rng();
    const moisture_pct = 100 - fat_pct - protein_pct - ash_pct - residual_pct;

    const temp_C = mode === 'B' || mode === 'H' ? 8 + 8 * rng() : 6 * rng();
    const days = mode === 'E' || mode === 'H' ? 6 + 6 * rng() : 5 * rng();
    const exposure = days * (1 + temp_C / 8);

    const whc = clip(62 + 23 * Math.abs(pH - 5.2) + err(), 40, 96);
    const drip_loss = clip((84 - whc) * 0.18 + 0.24 * exposure + 0.35 * err(), 0.1, 18);
    const WBSF = clip(
      40 + 4 * goat - 8 * t + 3 * age - 0.55 * fat_pct + 0.7 * cartilage_pct - 0.9 * days + 0.4 * exposure + 1.5 * err(),
      8,
      95
    );
    const hardness = WBSF * 1.4;
    const cohesiveness = clip(0.55 + 0.04 * err(), 0.2, 0.9);
    const springiness = clip(0.77 + 0.05 * err(), 0.3, 1);
    const chewiness = hardness * cohesiveness * springiness;
    const target = WBSF > 44 || drip_loss > 4.8 ? 2 : WBSF < 33 ? 0 : 1;

    closureError = Math.max(closureError, Math.abs(fat_pct + protein_pct + ash_pct + residual_pct + moisture_pct - 100));
    tpaError = Math.max(tpaError, Math.abs(chewiness - hardness * cohesiveness * springiness));

    rows.push({
      id,
      species: goat ? 'goat' : 'sheep',
      fat_pct,
      marbling_fat_pct,
      subcut_fat_pct,
      cartilage_pct,
      fascia_pct,
      bone_pct,
      protein_pct,
      ash_pct,
      residual_pct,
      moisture_pct,
      pH,
      age_latent: rng() < missP ? null : age,
      temp_C,
      days,
      WHC: rng() < missP ? null : whc,
      WBSF,
      drip_loss,
      conductivity: rng() < missP ? null : 3 + 0.17 * exposure + 0.06 * temp_C,
      L: 38 + color * 3 + fat_pct * 0.52 - 4 * (pH - 5.7),
      a: 21 - 1.7 * color - 0.2 * exposure,
      b: 10 + 0.23 * fat_pct + 0.5 * err(),
      hardness,
      cohesiveness,
      springiness,
      chewiness,
      perishability: clip(drip_loss / 10 + temp_C / 35, 0.05, 1),
      target,
      tier: TIERS[target],
    });
  }

  return { rows, closureError, tpaError };
}

export function pearsonCorr(rows: SyntheticDatasetRow[], a: keyof SyntheticDatasetRow, b: keyof SyntheticDatasetRow): number | null {
  let n = 0, x = 0, y = 0, xx = 0, yy = 0, xy = 0;
  for (const r of rows) {
    const u = r[a];
    const v = r[b];
    if (typeof u !== 'number' || typeof v !== 'number' || !Number.isFinite(u) || !Number.isFinite(v)) continue;
    n++; x += u; y += v; xx += u * u; yy += v * v; xy += u * v;
  }
  const dx = n * xx - x * x;
  const dy = n * yy - y * y;
  if (n < 2 || dx < 1e-10 || dy < 1e-10) return null;
  return clip((n * xy - x * y) / Math.sqrt(dx * dy), -1, 1);
}

// ─── Physics-Inspired Audio & 12-Feature FFT Extractor ───────────────────────
export function synthesizeResonanceWave(row: {
  id: number;
  WBSF: number;
  cartilage_pct: number;
  fat_pct: number;
  bone_pct: number;
  moisture_pct: number;
}, seed = 73): Float32Array {
  const rng = createRng(seed + row.id);
  const N = 4800;
  const out = new Float32Array(N);
  const f0 = 220 + 9 * row.WBSF + 14 * row.cartilage_pct;
  const decay = Math.max(4, 11 + row.fat_pct * 0.85 - row.bone_pct * 0.25);
  for (let i = 0; i < N; i++) {
    const t = i / 16000;
    const w =
      Math.exp(-t * decay) *
      (0.62 * Math.sin(2 * Math.PI * f0 * t) +
        0.24 * Math.sin(2 * Math.PI * f0 * 2.25 * t) +
        0.14 * (row.bone_pct / 16) * Math.sin(2 * Math.PI * f0 * 3.8 * t));
    const n = (rng() + rng() + rng() - 1.5) * row.moisture_pct * 0.0005;
    out[i] = clip(w + n, -1, 1);
  }
  return out;
}

export const ACOUSTIC_FEATURE_NAMES = [
  'RMS',
  'Centroid (Hz)',
  'Rolloff 85% (Hz)',
  'ZCR',
  'Band 0',
  'Band 1',
  'Band 2',
  'Band 3',
  'Band 4',
  'Band 5',
  'Band 6',
  'Band 7',
];

function fft1024Power(samples: Float32Array, offset: number): Float64Array {
  const N = 1024;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));
    re[i] = (samples[offset + i] ?? 0) * hann;
  }
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlRe = Math.cos(ang), wlIm = Math.sin(ang);
    for (let i = 0; i < N; i += len) {
      let wRe = 1, wIm = 0;
      for (let j = 0; j < len / 2; j++) {
        const uRe = re[i + j], uIm = im[i + j];
        const vRe = re[i + j + len / 2] * wRe - im[i + j + len / 2] * wIm;
        const vIm = re[i + j + len / 2] * wIm + im[i + j + len / 2] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + len / 2] = uRe - vRe;
        im[i + j + len / 2] = uIm - vIm;
        const nextRe = wRe * wlRe - wIm * wlIm;
        wIm = wRe * wlIm + wIm * wlRe;
        wRe = nextRe;
      }
    }
  }
  const half = N / 2 + 1;
  const p = new Float64Array(half);
  for (let k = 0; k < half; k++) p[k] = re[k] * re[k] + im[k] * im[k];
  return p;
}

export function extractAcousticFeatures(signal: Float32Array, sampleRate = 16000): number[] {
  const N = 1024;
  let sumSq = 0;
  let zcr = 0;
  for (let i = 0; i < signal.length; i++) {
    sumSq += signal[i] * signal[i];
    if (i > 0 && (signal[i] >= 0) !== (signal[i - 1] >= 0)) zcr++;
  }
  zcr /= Math.max(1, signal.length - 1);
  const rms = Math.sqrt(sumSq / Math.max(1, signal.length));
  const power = fft1024Power(signal, 0);
  const half = power.length;
  let totalP = 0, wFreq = 0;
  for (let k = 0; k < half; k++) {
    totalP += power[k];
    wFreq += power[k] * ((k * sampleRate) / N);
  }
  const centroid = wFreq / (totalP + 1e-10);
  let cum = 0, rolloff = sampleRate / 2;
  for (let k = 0; k < half; k++) {
    cum += power[k];
    if (cum >= 0.85 * totalP) {
      rolloff = (k * sampleRate) / N;
      break;
    }
  }
  const bands: number[] = [];
  const bs = Math.floor(half / 8);
  for (let b = 0; b < 8; b++) {
    const start = b * bs;
    const end = b === 7 ? half : start + bs;
    let sum = 0;
    for (let k = start; k < end; k++) sum += power[k];
    bands.push(Math.log(sum / Math.max(1, end - start) + 1e-10));
  }
  return [rms, centroid, rolloff, zcr, ...bands];
}

export function computeSpectrogram(signal: Float32Array, frames = 28, bins = 36): number[][] {
  const out: number[][] = [];
  const maxStart = Math.max(0, signal.length - 1024);
  for (let f = 0; f < frames; f++) {
    const off = frames > 1 ? Math.floor((f * maxStart) / (frames - 1)) : 0;
    const p = fft1024Power(signal, off);
    const col: number[] = [];
    const usable = Math.min(p.length, 256); // focus 0..4 kHz where tissue resonance peaks
    const step = usable / bins;
    for (let b = 0; b < bins; b++) {
      const s = Math.floor(b * step);
      const e = Math.max(s + 1, Math.floor((b + 1) * step));
      let acc = 0;
      for (let k = s; k < e && k < p.length; k++) acc += p[k];
      col.push(Math.log10(acc / (e - s) + 1e-8));
    }
    out.push(col);
  }
  return out;
}

export function resampleTo16k(input: Float32Array, srcRate: number, targetLen = 4800): Float32Array {
  const out = new Float32Array(targetLen);
  const ratio = srcRate / 16000;
  for (let i = 0; i < targetLen; i++) {
    const srcIdx = i * ratio;
    const i0 = Math.floor(srcIdx);
    if (i0 >= input.length) break;
    const i1 = Math.min(input.length - 1, i0 + 1);
    const frac = srcIdx - i0;
    out[i] = input[i0] * (1 - frac) + input[i1] * frac;
  }
  return out;
}

// ─── Real Neural Forward Passes (Acoustic MLP & RL Actors) ───────────────────
export function runAcousticMlp(model: AcousticModelJson, rawFeatures: number[]): { tier: string; probs: number[] } {
  const x = rawFeatures.map((v, j) => (v - (model.mean[j] ?? 0)) / Math.max(model.std[j] ?? 1, 1e-6));
  const h = model.w1.map((row, i) => {
    const z = row.reduce((s, w, j) => s + w * (x[j] ?? 0), model.b1[i] ?? 0);
    return z > 0 ? z : 0;
  });
  const logits = model.w2.map((row, k) => row.reduce((s, w, i) => s + w * h[i], model.b2[k] ?? 0));
  const probs = softmax(logits);
  const bestIdx = probs.indexOf(Math.max(...probs));
  return { tier: model.labels[bestIdx] ?? TIERS[bestIdx], probs };
}

export function runRlActor(weights: MlpWeights, obs: number[]): { action: number; probs: number[] } {
  const h = weights.w1.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * (obs[j] ?? 0), weights.b1[i] ?? 0)));
  const logits = weights.w2.map((row, k) => row.reduce((s, w, i) => s + w * h[i], weights.b2[k] ?? 0));
  const probs = softmax(logits);
  const action = probs.indexOf(Math.max(...probs));
  return { action, probs };
}

// ─── Interactive SlaughterbotMSMEEnv (14 steps, 4 scenarios) ──────────────────
export const RL_STEPS = 14;

export interface RlStepSnapshot {
  step: number;
  queue: number;
  cash: number;
  temp: number;
  demand: number;
  risk: number;
  pAction: number;
  bAction: number;
  served: number;
  waste: number;
  cost: number;
  reward: number;
  plannerProbs?: number[];
  budgetProbs?: number[];
}

export class SlaughterbotEnvSim {
  scenario: RlScenario;
  profiles: number[];
  rng: () => number;
  stepIdx = 0;
  p = 0;
  b = 0;
  cash = 1100;
  queue = 12;
  risk = 0.4;
  temp = 27;
  demand = 8;
  done = false;

  constructor(scenario: RlScenario = 'normal', profiles: number[] = [0.32, 0.45, 0.58]) {
    this.scenario = scenario;
    this.profiles = profiles;
    this.rng = createRng(100001);
  }

  private draw() {
    this.risk = this.profiles[Math.floor(this.rng() * this.profiles.length)] ?? 0.4;
    this.temp = 24 + this.rng() * 8 + (this.scenario === 'heat_stress' ? 10 : 0);
    this.demand = 5 + Math.floor(this.rng() * 6) + (this.scenario === 'demand_surge' ? 5 : 0);
  }

  reset(seed: number) {
    this.rng = createRng(seed);
    this.stepIdx = 0;
    this.p = 0;
    this.b = 0;
    this.cash = this.scenario === 'budget_tight' ? 620 : 1100;
    this.queue = 12;
    this.done = false;
    this.draw();
    return this.observe();
  }

  observe(): { planner: number[]; budget: number[] } {
    const q = this.queue / 60;
    const d = this.demand / 16;
    const t = this.temp / 45;
    const h = this.stepIdx / RL_STEPS;
    return {
      planner: [q, this.risk, d, this.b / 3, t, h].map((v) => clip(v, 0, 1)),
      budget: [this.cash / 1100, q, d, this.p / 3, t, h].map((v) => clip(v, 0, 1)),
    };
  }

  step(pAct: number, bAct: number): RlStepSnapshot {
    this.p = pAct;
    this.b = bAct;
    let cost = 24 + 16 * bAct + 6 * pAct;
    const served = this.cash >= cost ? Math.min(this.queue, this.demand, 3 + 3 * pAct, 4 + 3 * bAct) : 0;
    if (!served) cost = 0;
    this.cash -= cost;
    const waste = ((this.queue - served) * this.risk * (this.temp / 65)) / (1 + (served ? bAct : 0));
    this.queue = Math.max(0, this.queue - served - waste + (5 + Math.floor(this.rng() * 7)));
    const reward = (served - 1.6 * waste - cost / 22 - 0.4 * (this.demand - served)) / 10;
    const snap: RlStepSnapshot = {
      step: this.stepIdx + 1,
      queue: this.queue,
      cash: this.cash,
      temp: this.temp,
      demand: this.demand,
      risk: this.risk,
      pAction: pAct,
      bAction: bAct,
      served,
      waste,
      cost,
      reward,
    };
    this.stepIdx++;
    this.draw();
    this.done = this.stepIdx >= RL_STEPS;
    return snap;
  }
}

export function rolloutPolicy(
  policyName: 'Random' | 'RuleBased' | 'IPPO' | 'MAPPO',
  scenario: RlScenario,
  seed: number,
  rlPolicies: RlPoliciesJson | null,
  profiles?: number[]
): { snaps: RlStepSnapshot[]; totalReward: number; totalCost: number; totalWaste: number; totalServed: number } {
  const env = new SlaughterbotEnvSim(scenario, profiles);
  const pRng = createRng(seed + 91);
  let obs = env.reset(seed);
  const snaps: RlStepSnapshot[] = [];
  let totalReward = 0, totalCost = 0, totalWaste = 0, totalServed = 0;

  while (!env.done) {
    let aP = 1, aB = 1;
    let pProbs: number[] | undefined;
    let bProbs: number[] | undefined;
    if (policyName === 'Random') {
      aP = Math.floor(pRng() * 4);
      aB = Math.floor(pRng() * 4);
    } else if (policyName === 'RuleBased') {
      aP = env.demand > 9 ? 3 : 2;
      aB = env.cash > 180 ? 2 : 1;
    } else if (rlPolicies) {
      const team = rlPolicies.policies[policyName];
      const rp = runRlActor(team.planner, obs.planner);
      const rb = runRlActor(team.budget, obs.budget);
      aP = rp.action; aB = rb.action;
      pProbs = rp.probs; bProbs = rb.probs;
    }
    const snap = env.step(aP, aB);
    snap.plannerProbs = pProbs;
    snap.budgetProbs = bProbs;
    snaps.push(snap);
    totalReward += snap.reward;
    totalCost += snap.cost;
    totalWaste += snap.waste;
    totalServed += snap.served;
    obs = env.observe();
  }
  return { snaps, totalReward, totalCost, totalWaste, totalServed };
}

// ─── Offline Image Quality + Spectral Multi-Tissue Pixel Analyzer ────────────
function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rf = r / 255, gf = g / 255, bf = b / 255;
  const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf);
  const d = max - min;
  let h = 0;
  if (d > 1e-5) {
    if (max === rf) h = ((gf - bf) / d) % 6;
    else if (max === gf) h = (bf - rf) / d + 2;
    else h = (rf - gf) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

export interface SpectralAnalysisResult {
  width: number;
  height: number;
  brightness: number;
  sharpness: number;
  maskClasses: Uint8Array; // index into ALL_SPECTRAL_CLASSES
  pcts: Record<TissueClassKey, number>;
  overlayCanvas: HTMLCanvasElement;
}

export const SPECTRAL_CLASS_ORDER: TissueClassKey[] = [
  'lean_muscle',
  'marbling_fat',
  'subcutaneous_fat',
  'intermuscular_fat',
  'cartilage',
  'fascia_connective',
  'bone',
  'uncertain_glare',
];

export function analyzeImageSpectral(img: HTMLImageElement, targetSize = 192): SpectralAnalysisResult {
  const canvas = document.createElement('canvas');
  const ratio = img.naturalHeight / Math.max(1, img.naturalWidth);
  const w = targetSize;
  const h = Math.max(96, Math.min(256, Math.round(targetSize * ratio)));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  const gray = new Float32Array(w * h);
  let brightSum = 0;
  for (let i = 0; i < w * h; i++) {
    const g = (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3;
    gray[i] = g;
    brightSum += g;
  }
  const brightness = brightSum / (w * h);

  // Laplacian variance (exact match to notebook quality())
  let lapSum = 0, lapSq = 0, lapN = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = -4 * gray[i] + gray[i - 1] + gray[i + 1] + gray[i - w] + gray[i + w];
      lapSum += l;
      lapSq += l * l;
      lapN++;
    }
  }
  const lapMean = lapSum / Math.max(1, lapN);
  const sharpness = lapSq / Math.max(1, lapN) - lapMean * lapMean;

  const maskClasses = new Uint8Array(w * h);
  const counts = new Int32Array(SPECTRAL_CLASS_ORDER.length);
  const out = ctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
      const [hue, sat, val] = rgbToHsv(r, g, b);
      const edgeDist = Math.min(x / w, (w - 1 - x) / w, y / h, (h - 1 - y) / h);
      let cls = 0; // lean_muscle

      // Heuristic optical taxonomy for raw cut illustration / offline fallback
      if (val < 0.14 || (val > 0.96 && sat < 0.06)) {
        cls = 7; // uncertain_glare / clipped shadow
      } else if (val > 0.86 && sat < 0.11 && b >= r - 10) {
        cls = 6; // bone (bright ivory)
      } else if (val > 0.62 && sat < 0.22 && b > r + 4) {
        cls = 4; // cartilage (cool bluish translucent)
      } else if (val > 0.66 && sat < 0.18 && Math.abs(r - b) < 22) {
        cls = 5; // fascia_connective (silver-pink pearlescent)
      } else if ((hue >= 18 && hue <= 62 && val > 0.56 && sat >= 0.10) || (val > 0.72 && sat < 0.34 && r > b + 16)) {
        if (edgeDist < 0.16) cls = 2; // subcutaneous_fat rim
        else if (val > 0.78 && sat < 0.24) cls = 1; // marbling_fat flecks
        else cls = 3; // intermuscular_fat seam
      } else if ((hue <= 28 || hue >= 325) && sat >= 0.18) {
        cls = 0; // lean_muscle
      } else if (sat < 0.22 && val > 0.45 && val <= 0.66) {
        cls = 5; // fascia / pale connective
      } else {
        cls = 7; // uncertain
      }

      maskClasses[i] = cls;
      counts[cls]++;
      const meta = TISSUE_META[SPECTRAL_CLASS_ORDER[cls]];
      out.data[i * 4] = meta.rgb[0];
      out.data[i * 4 + 1] = meta.rgb[1];
      out.data[i * 4 + 2] = meta.rgb[2];
      out.data[i * 4 + 3] = 255;
    }
  }

  const overlayCanvas = document.createElement('canvas');
  overlayCanvas.width = w;
  overlayCanvas.height = h;
  overlayCanvas.getContext('2d')!.putImageData(out, 0, 0);

  const pcts = {} as Record<TissueClassKey, number>;
  SPECTRAL_CLASS_ORDER.forEach((k, idx) => {
    pcts[k] = Number(((counts[idx] / (w * h)) * 100).toFixed(2));
  });

  return { width: w, height: h, brightness, sharpness, maskClasses, pcts, overlayCanvas };
}

// ─── Optional Browser ONNX Runtime Runner (for Colab-exported vision_unet_v4.onnx) ───
export async function runOnnxUnetV4(
  modelBuffer: ArrayBuffer,
  img: HTMLImageElement,
  size = 96
): Promise<{ overlayCanvas: HTMLCanvasElement; pcts: Record<TissueClassKey, number>; inputSize: number }> {
  const ort = await import('onnxruntime-web');
  const session = await ort.InferenceSession.create(modelBuffer, { executionProviders: ['wasm'] });
  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];
  const metaList = Array.isArray(session.inputMetadata) ? session.inputMetadata : [];
  const entry = metaList.find((m) => m.name === inputName) ?? metaList[0];
  const dimsObj = entry && 'shape' in entry && Array.isArray(entry.shape) ? entry.shape : undefined;
  const resolvedSize = dimsObj && typeof dimsObj[2] === 'number' && dimsObj[2] >= 32 ? dimsObj[2] : size;

  const c = document.createElement('canvas');
  c.width = resolvedSize;
  c.height = resolvedSize;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, resolvedSize, resolvedSize);
  const rgba = ctx.getImageData(0, 0, resolvedSize, resolvedSize).data;

  const chw = new Float32Array(3 * resolvedSize * resolvedSize);
  const plane = resolvedSize * resolvedSize;
  for (let i = 0; i < plane; i++) {
    chw[i] = rgba[i * 4] / 255;
    chw[plane + i] = rgba[i * 4 + 1] / 255;
    chw[2 * plane + i] = rgba[i * 4 + 2] / 255;
  }

  const tensor = new ort.Tensor('float32', chw, [1, 3, resolvedSize, resolvedSize]);
  const results = await session.run({ [inputName]: tensor });
  const out = results[outputName];
  const dims = out.dims; // [1, C, H, W]
  const numClasses = Number(dims[1] ?? 6);
  const oh = Number(dims[2] ?? resolvedSize);
  const ow = Number(dims[3] ?? resolvedSize);
  const logits = out.data as Float32Array;
  const op = oh * ow;

  const overlayCanvas = document.createElement('canvas');
  overlayCanvas.width = ow;
  overlayCanvas.height = oh;
  const octx = overlayCanvas.getContext('2d')!;
  const imgData = octx.createImageData(ow, oh);
  const counts = new Int32Array(6);

  for (let i = 0; i < op; i++) {
    let bestC = 0;
    let bestV = logits[i];
    for (let ch = 1; ch < numClasses; ch++) {
      const v = logits[ch * op + i];
      if (v > bestV) {
        bestV = v;
        bestC = ch;
      }
    }
    const mapped = Math.min(5, bestC);
    counts[mapped]++;
    const meta = TISSUE_META[NOTEBOOK_TISSUE_ORDER[mapped]];
    imgData.data[i * 4] = meta.rgb[0];
    imgData.data[i * 4 + 1] = meta.rgb[1];
    imgData.data[i * 4 + 2] = meta.rgb[2];
    imgData.data[i * 4 + 3] = 255;
  }
  octx.putImageData(imgData, 0, 0);

  const pcts: Record<TissueClassKey, number> = {
    lean_muscle: 0,
    marbling_fat: 0,
    subcutaneous_fat: 0,
    intermuscular_fat: 0,
    cartilage: 0,
    fascia_connective: 0,
    bone: 0,
    uncertain_glare: 0,
  };
  NOTEBOOK_TISSUE_ORDER.forEach((k, idx) => {
    pcts[k] = Number(((counts[idx] / op) * 100).toFixed(2));
  });

  return { overlayCanvas, pcts, inputSize: resolvedSize };
}
