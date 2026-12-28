// Pure-TypeScript scientific engine aligned with Slaughterbot_v5_Scratch_Colab.ipynb (100% from-scratch, SYNTHETIC_ONLY)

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

export interface AcousticStump {
  feat: number;
  thr: number;
  sign: number;
  weight: number;
}

export interface AcousticModelJson {
  format: string;
  source: string;
  origin?: string;
  pretrained_weights?: boolean;
  architecture: string;
  samples_total?: number;
  temperature?: number;
  accuracy?: number;
  macro_f1?: number;
  ece?: number;
  stump_accuracy?: number;
  ensemble_accuracy?: number;
  mean: number[];
  std: number[];
  labels: string[];
  w1?: number[][];
  W1?: number[][];
  b1: number[];
  w2?: number[][];
  W2?: number[][];
  b2: number[];
  stumps?: AcousticStump[][];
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

// ─── Real Neural Forward Passes (Acoustic MLP + v5 Stump Ensemble & RL Actors) ───
export function runAcousticMlp(
  model: AcousticModelJson,
  rawFeatures: number[]
): {
  tier: string;
  probs: number[];
  mlpProbs?: number[];
  stumpProbs?: number[];
  usedEnsemble: boolean;
  temperature: number;
} {
  const W1 = model.W1 ?? model.w1 ?? [];
  const W2 = model.W2 ?? model.w2 ?? [];
  const temp = typeof model.temperature === 'number' && model.temperature > 0 ? model.temperature : 1;
  const x = rawFeatures.map((v, j) => (v - (model.mean[j] ?? 0)) / Math.max(model.std[j] ?? 1, 1e-6));
  const h = W1.map((row, i) => {
    const z = row.reduce((s, w, j) => s + w * (x[j] ?? 0), model.b1[i] ?? 0);
    return z > 0 ? z : 0;
  });
  const logits = W2.map((row, k) => row.reduce((s, w, i) => s + w * h[i], model.b2[k] ?? 0));
  const mlpProbs = softmax(logits.map((v) => v / temp));

  if (Array.isArray(model.stumps) && model.stumps.length === 3) {
    const stumpRaw = model.stumps.map((list) =>
      list.reduce((s, st) => s + (x[st.feat] >= st.thr ? st.sign : -st.sign) * st.weight, 0)
    );
    const stumpProbs = softmax(stumpRaw);
    const blend = mlpProbs.map((v, c) => 0.78 * v + 0.22 * (stumpProbs[c] ?? 0));
    const bestIdx = blend.indexOf(Math.max(...blend));
    return {
      tier: model.labels[bestIdx] ?? TIERS[bestIdx],
      probs: blend,
      mlpProbs,
      stumpProbs,
      usedEnsemble: true,
      temperature: temp,
    };
  }

  const bestIdx = mlpProbs.indexOf(Math.max(...mlpProbs));
  return {
    tier: model.labels[bestIdx] ?? TIERS[bestIdx],
    probs: mlpProbs,
    mlpProbs,
    usedEnsemble: false,
    temperature: temp,
  };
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

export interface OfflineRegionBox {
  label: TissueClassKey;
  title: string;
  confidence: number;
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] 0..1000
  note: string;
}

export interface SpectralAnalysisResult {
  width: number;
  height: number;
  brightness: number;
  sharpness: number;
  maskClasses: Uint8Array; // index into SPECTRAL_CLASS_ORDER
  pcts: Record<TissueClassKey, number>;
  overlayCanvas: HTMLCanvasElement;
  qualityNote: string;
  estimatedTier: string;
  offlineRegions: OfflineRegionBox[];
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

export function analyzeImageSpectral(
  img: HTMLImageElement,
  targetSize = 192,
  options?: { autoWhiteBalance?: boolean }
): SpectralAnalysisResult {
  const autoWB = options?.autoWhiteBalance ?? true;
  const canvas = document.createElement('canvas');
  const ratio = img.naturalHeight / Math.max(1, img.naturalWidth);
  const w = targetSize;
  const h = Math.max(96, Math.min(256, Math.round(targetSize * ratio)));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const raw = ctx.getImageData(0, 0, w, h).data;

  // Optional mild Gray-World white-balance compensation for shop LED / warm bulbs
  let gainR = 1, gainG = 1, gainB = 1;
  if (autoWB) {
    let sr = 0, sg = 0, sb = 0, n = 0;
    for (let i = 0; i < w * h; i++) {
      const r = raw[i * 4], g = raw[i * 4 + 1], b = raw[i * 4 + 2];
      const lum = (r + g + b) / 3;
      if (lum > 24 && lum < 238) {
        sr += r; sg += g; sb += b; n++;
      }
    }
    if (n > 50) {
      const mr = sr / n, mg = sg / n, mb = sb / n;
      const avg = (mr + mg + mb) / 3;
      // Blend 45% toward neutral so genuine red meat hue is preserved while killing bulb cast
      gainR = 0.55 + 0.45 * Math.min(1.35, Math.max(0.75, avg / Math.max(1, mr)));
      gainG = 0.55 + 0.45 * Math.min(1.35, Math.max(0.75, avg / Math.max(1, mg)));
      gainB = 0.55 + 0.45 * Math.min(1.35, Math.max(0.75, avg / Math.max(1, mb)));
    }
  }

  const adjR = new Uint8ClampedArray(w * h);
  const adjG = new Uint8ClampedArray(w * h);
  const adjB = new Uint8ClampedArray(w * h);
  const gray = new Float32Array(w * h);
  let brightSum = 0;

  for (let i = 0; i < w * h; i++) {
    const r = Math.min(255, Math.max(0, Math.round(raw[i * 4] * gainR)));
    const g = Math.min(255, Math.max(0, Math.round(raw[i * 4 + 1] * gainG)));
    const b = Math.min(255, Math.max(0, Math.round(raw[i * 4 + 2] * gainB)));
    adjR[i] = r;
    adjG[i] = g;
    adjB[i] = b;
    const gr = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = gr;
    brightSum += gr;
  }
  const brightness = brightSum / (w * h);

  // Laplacian variance (sharpness metric) + Sobel edge energy (texture cue)
  const grad = new Float32Array(w * h);
  let lapSum = 0, lapSq = 0, lapN = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = -4 * gray[i] + gray[i - 1] + gray[i + 1] + gray[i - w] + gray[i + w];
      lapSum += l;
      lapSq += l * l;
      lapN++;
      const gx = -gray[i - w - 1] + gray[i - w + 1] - 2 * gray[i - 1] + 2 * gray[i + 1] - gray[i + w - 1] + gray[i + w + 1];
      const gy = -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1] + gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1];
      grad[i] = Math.hypot(gx, gy) / 4;
    }
  }
  const lapMean = lapSum / Math.max(1, lapN);
  const sharpness = lapSq / Math.max(1, lapN) - lapMean * lapMean;

  // Pass 1: Color + texture pre-classification (marks fat candidates as 9 temporarily)
  const maskClasses = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const r = adjR[i], g = adjG[i], b = adjB[i];
      const [hue, sat, val] = rgbToHsv(r, g, b);
      const tex = grad[i];
      let cls = 0; // lean_muscle

      if (val < 0.13 || (val > 0.96 && sat < 0.06)) {
        cls = 7; // uncertain_glare / clipped shadow
      } else if (val > 0.85 && sat < 0.11 && b >= r - 12 && tex < 26) {
        cls = 6; // bone (bright matte ivory)
      } else if (val > 0.60 && sat < 0.24 && b > r + 4 && tex < 24) {
        cls = 4; // cartilage (smooth cool bluish translucent)
      } else if (val > 0.62 && sat < 0.19 && Math.abs(r - b) < 22 && tex >= 14) {
        cls = 5; // fascia_connective (high-gradient silver/pearly ribbon)
      } else if ((hue >= 16 && hue <= 64 && val > 0.54 && sat >= 0.09) || (val > 0.70 && sat < 0.36 && r > b + 14)) {
        cls = 9; // fat candidate (refined spatially in Pass 2)
      } else if ((hue <= 28 || hue >= 322) && sat >= 0.17) {
        cls = 0; // lean_muscle
      } else if (sat < 0.20 && val > 0.44 && val <= 0.65) {
        cls = 5; // pale connective / fascia
      } else {
        cls = 7; // uncertain / background
      }
      maskClasses[i] = cls;
    }
  }

  // Pass 2: Spatial neighborhood refinement for Rim vs Marbling vs Seam fat
  const refined = new Uint8Array(maskClasses);
  const counts = new Int32Array(SPECTRAL_CLASS_ORDER.length);
  const out = ctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let cls = maskClasses[i];
      if (cls === 9) {
        const edgeDist = Math.min(x / w, (w - 1 - x) / w, y / h, (h - 1 - y) / h);
        let leanNbr = 0, totalNbr = 0;
        for (let dy = -3; dy <= 3; dy += 2) {
          const ny = y + dy;
          if (ny < 0 || ny >= h) continue;
          for (let dx = -3; dx <= 3; dx += 2) {
            const nx = x + dx;
            if (nx < 0 || nx >= w) continue;
            totalNbr++;
            if (maskClasses[ny * w + nx] === 0) leanNbr++;
          }
        }
        const leanRatio = leanNbr / Math.max(1, totalNbr);
        if (edgeDist < 0.15) cls = 2; // subcutaneous_fat rim
        else if (leanRatio >= 0.38) cls = 1; // marbling_fat flecks inside lean
        else cls = 3; // intermuscular_fat seam between muscle bundles
      }
      refined[i] = cls;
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

  // Build up to 10 coarse grid-clustered bounding boxes for offline region highlighting
  const gCols = 5, gRows = 4;
  const offlineRegions: OfflineRegionBox[] = [];
  for (let gr = 0; gr < gRows; gr++) {
    for (let gc = 0; gc < gCols; gc++) {
      const y0 = Math.floor((gr * h) / gRows);
      const y1 = Math.floor(((gr + 1) * h) / gRows);
      const x0 = Math.floor((gc * w) / gCols);
      const x1 = Math.floor(((gc + 1) * w) / gCols);
      const cellCnt = new Int32Array(SPECTRAL_CLASS_ORDER.length);
      let cellTotal = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          cellCnt[refined[y * w + x]]++;
          cellTotal++;
        }
      }
      // Prefer non-uncertain dominant tissue with strong coverage
      let bestCls = 0;
      let bestShare = 0;
      for (let c = 0; c < 7; c++) {
        const share = cellCnt[c] / Math.max(1, cellTotal);
        if (share > bestShare) {
          bestShare = share;
          bestCls = c;
        }
      }
      if (bestShare >= 0.34) {
        const key = SPECTRAL_CLASS_ORDER[bestCls];
        offlineRegions.push({
          label: key,
          title: `${TISSUE_META[key].short} zone`,
          confidence: Number(Math.min(0.92, 0.45 + bestShare * 0.5).toFixed(2)),
          box_2d: [
            Math.round((y0 / h) * 1000),
            Math.round((x0 / w) * 1000),
            Math.round((y1 / h) * 1000),
            Math.round((x1 / w) * 1000),
          ],
          note: `Offline color + texture cluster (${Math.round(bestShare * 100)}% area)`,
        });
      }
    }
  }
  offlineRegions.sort((a, b) => b.confidence - a.confidence);
  const topRegions = offlineRegions.slice(0, 10);

  const fatTotal = pcts.marbling_fat + pcts.subcutaneous_fat + pcts.intermuscular_fat;
  const toughTotal = pcts.cartilage + pcts.fascia_connective;
  const estimatedTier =
    pcts.uncertain_glare > 45
      ? 'Uncertain'
      : pcts.marbling_fat >= 4 && toughTotal < 18
        ? 'Tier_A_Tender'
        : toughTotal >= 20 || fatTotal > 38
          ? 'Tier_C_Tough_HighDrip'
          : 'Tier_B_Standard';

  const qualityBits: string[] = [];
  if (brightness < 65) qualityBits.push('Low lighting — add diffused LED');
  else if (brightness > 215) qualityBits.push('Overexposed — dim top light');
  else qualityBits.push('Good brightness');
  if (sharpness < 120) qualityBits.push('Soft focus / motion blur');
  else qualityBits.push('Sharp edge detail');
  if (pcts.uncertain_glare > 22) qualityBits.push('High glare/background ratio');

  return {
    width: w,
    height: h,
    brightness,
    sharpness,
    maskClasses: refined,
    pcts,
    overlayCanvas,
    qualityNote: qualityBits.join(' · '),
    estimatedTier,
    offlineRegions: topRegions,
  };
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

// ─── Offline Blade Edge Inspection CV Analyzer + Synthetic Blade Demo Generator ───
export type BladeDefectKind = 'rust_oxide' | 'edge_nick' | 'glare_uncertain';

export interface BladeDefectBox {
  kind: BladeDefectKind;
  title: string;
  confidence: number;
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] 0..1000
  note: string;
}

export interface BladeInspectionResult {
  width: number;
  height: number;
  healthScore: number; // 0..100
  decision: 'PASS' | 'REVIEW' | 'HALT_INSPECT';
  rustPct: number;
  nickCount: number;
  glarePct: number;
  sharpness: number;
  brightness: number;
  edgeUniformityPct: number;
  summary: string;
  qualityNote: string;
  overlayCanvas: HTMLCanvasElement;
  regions: BladeDefectBox[];
}

export function generateSyntheticBladeDataUrl(
  scenario: 'healthy' | 'minor_chip' | 'major_chip' | 'rust' | 'glare'
): string {
  const w = 384;
  const h = 216;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Dark brushed inspection backing
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(56,189,248,0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Mounting clamp bar
  ctx.fillStyle = '#334155';
  ctx.fillRect(26, 36, w - 52, 32);
  ctx.fillStyle = '#0f172a';
  [72, 152, 232, 312].forEach((cx) => {
    ctx.beginPath(); ctx.arc(cx, 52, 6, 0, Math.PI * 2); ctx.fill();
  });

  // Stainless steel blade body
  const grad = ctx.createLinearGradient(0, 68, 0, 156);
  grad.addColorStop(0, '#94a3b8');
  grad.addColorStop(0.5, '#e2e8f0');
  grad.addColorStop(0.85, '#cbd5e1');
  grad.addColorStop(1, '#64748b');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(30, 68);
  ctx.lineTo(w - 30, 68);
  ctx.lineTo(w - 30, 152);
  if (scenario === 'major_chip') {
    ctx.lineTo(246, 152);
    ctx.lineTo(232, 114);
    ctx.lineTo(206, 118);
    ctx.lineTo(192, 152);
    ctx.lineTo(118, 152);
    ctx.lineTo(110, 132);
    ctx.lineTo(100, 152);
  } else if (scenario === 'minor_chip') {
    ctx.lineTo(212, 152);
    ctx.lineTo(202, 134);
    ctx.lineTo(190, 152);
  }
  ctx.lineTo(30, 152);
  ctx.closePath();
  ctx.fill();

  // Subtle horizontal brushed-steel grain
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  for (let y = 74; y < 148; y += 5) {
    ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(w - 32, y); ctx.stroke();
  }

  // Rust / oxidation patches
  if (scenario === 'rust') {
    ctx.fillStyle = 'rgba(154, 52, 18, 0.88)';
    ctx.beginPath(); ctx.ellipse(168, 112, 42, 22, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(180, 83, 9, 0.78)';
    ctx.beginPath(); ctx.ellipse(246, 128, 22, 14, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(124, 45, 18, 0.85)';
    ctx.beginPath(); ctx.ellipse(122, 130, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Specular moisture / glare band
  if (scenario === 'glare') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.moveTo(100, 62);
    ctx.lineTo(240, 62);
    ctx.lineTo(286, 162);
    ctx.lineTo(146, 162);
    ctx.closePath();
    ctx.fill();
  }

  return c.toDataURL('image/png');
}

export function analyzeBladeInspection(img: HTMLImageElement, targetSize = 240): BladeInspectionResult {
  const ratio = img.naturalHeight / Math.max(1, img.naturalWidth);
  const w = targetSize;
  const h = Math.max(110, Math.min(260, Math.round(targetSize * ratio)));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const rgba = ctx.getImageData(0, 0, w, h).data;

  const gray = new Float32Array(w * h);
  const oxideMask = new Uint8Array(w * h);
  const glareMask = new Uint8Array(w * h);
  const brightMetal = new Uint8Array(w * h);
  let brightSum = 0, metalCount = 0, oxideCount = 0, glareCount = 0;

  for (let i = 0; i < w * h; i++) {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    const gr = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = gr;
    brightSum += gr;
    const [hue, sat, val] = rgbToHsv(r, g, b);

    // Specular glare (blown-out white reflection)
    if (val > 0.93 && sat < 0.08) {
      glareMask[i] = 1;
      glareCount++;
    }
    // Reddish-brown iron oxide / rust hue range
    if (hue >= 6 && hue <= 38 && sat >= 0.34 && val >= 0.16 && val <= 0.85 && r > g + 16 && g >= b - 8) {
      oxideMask[i] = 1;
      oxideCount++;
    }
    // Probable steel / blade surface (mid-to-bright low-saturation pixel)
    if (val >= 0.42 && sat < 0.22) {
      brightMetal[i] = 1;
      metalCount++;
    }
  }

  const brightness = brightSum / (w * h);
  let lapSum = 0, lapSq = 0, lapN = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = -4 * gray[i] + gray[i - 1] + gray[i + 1] + gray[i - w] + gray[i + w];
      lapSum += l; lapSq += l * l; lapN++;
    }
  }
  const lapMean = lapSum / Math.max(1, lapN);
  const sharpness = lapSq / Math.max(1, lapN) - lapMean * lapMean;

  // Track bottom edge profile of the contiguous metal region to detect edge nicks/chips
  const bottomEdge = new Int32Array(w).fill(-1);
  for (let x = 0; x < w; x++) {
    for (let y = h - 2; y >= 1; y--) {
      if (brightMetal[y * w + x] || oxideMask[y * w + x]) {
        bottomEdge[x] = y;
        break;
      }
    }
  }
  const validYs: number[] = [];
  for (let x = Math.floor(w * 0.12); x < Math.floor(w * 0.88); x++) {
    if (bottomEdge[x] > 0) validYs.push(bottomEdge[x]);
  }
  validYs.sort((a, b) => a - b);
  const medianY = validYs.length > 10 ? validYs[Math.floor(validYs.length * 0.7)] : -1;

  const nickMask = new Uint8Array(w * h);
  const nickSegments: { x0: number; x1: number; maxDrop: number }[] = [];
  if (medianY > 20) {
    let inSeg = false, sx = 0, maxDrop = 0;
    for (let x = Math.floor(w * 0.1); x < Math.floor(w * 0.9); x++) {
      const y = bottomEdge[x];
      const drop = y > 0 ? medianY - y : 0;
      if (drop >= 5) {
        if (!inSeg) { inSeg = true; sx = x; maxDrop = drop; }
        else maxDrop = Math.max(maxDrop, drop);
        for (let yy = Math.max(0, y); yy <= Math.min(h - 1, medianY + 2); yy++) {
          nickMask[yy * w + x] = 1;
        }
      } else if (inSeg) {
        if (x - sx >= 3) nickSegments.push({ x0: sx, x1: x - 1, maxDrop });
        inSeg = false;
      }
    }
    if (inSeg && Math.floor(w * 0.9) - sx >= 3) {
      nickSegments.push({ x0: sx, x1: Math.floor(w * 0.9) - 1, maxDrop });
    }
  }

  // Paint overlay canvas
  const overlayCanvas = document.createElement('canvas');
  overlayCanvas.width = w;
  overlayCanvas.height = h;
  const octx = overlayCanvas.getContext('2d')!;
  const out = octx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    if (nickMask[i]) {
      out.data[i * 4] = 239; out.data[i * 4 + 1] = 68; out.data[i * 4 + 2] = 68; out.data[i * 4 + 3] = 215;
    } else if (oxideMask[i]) {
      out.data[i * 4] = 245; out.data[i * 4 + 1] = 158; out.data[i * 4 + 2] = 11; out.data[i * 4 + 3] = 200;
    } else if (glareMask[i]) {
      out.data[i * 4] = 56; out.data[i * 4 + 1] = 189; out.data[i * 4 + 2] = 248; out.data[i * 4 + 3] = 135;
    }
  }
  octx.putImageData(out, 0, 0);

  // Build clickable defect boxes
  const regions: BladeDefectBox[] = [];
  for (const seg of nickSegments) {
    const ymin = Math.max(0, Math.round(((medianY - seg.maxDrop - 6) / h) * 1000));
    const ymax = Math.min(1000, Math.round(((medianY + 6) / h) * 1000));
    regions.push({
      kind: 'edge_nick',
      title: seg.maxDrop >= 18 ? 'Major Edge Chip / Fracture' : 'Minor Edge Nick',
      confidence: Number(Math.min(0.95, 0.58 + seg.maxDrop * 0.015).toFixed(2)),
      box_2d: [ymin, Math.round((seg.x0 / w) * 1000), ymax, Math.round((seg.x1 / w) * 1000)],
      note: `Edge profile deviates ~${seg.maxDrop} px from baseline (${seg.x1 - seg.x0} px span).`,
    });
  }

  // Cluster oxide/rust on 5×4 grid
  const gCols = 5, gRows = 4;
  for (let gr = 0; gr < gRows; gr++) {
    for (let gc = 0; gc < gCols; gc++) {
      const y0 = Math.floor((gr * h) / gRows), y1 = Math.floor(((gr + 1) * h) / gRows);
      const x0 = Math.floor((gc * w) / gCols), x1 = Math.floor(((gc + 1) * w) / gCols);
      let ox = 0, gl = 0, tot = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          tot++;
          if (oxideMask[y * w + x]) ox++;
          if (glareMask[y * w + x]) gl++;
        }
      }
      const oxShare = ox / Math.max(1, tot);
      const glShare = gl / Math.max(1, tot);
      if (oxShare >= 0.08) {
        regions.push({
          kind: 'rust_oxide',
          title: 'Oxide / Rust Hue Cluster',
          confidence: Number(Math.min(0.94, 0.5 + oxShare * 1.4).toFixed(2)),
          box_2d: [Math.round((y0 / h) * 1000), Math.round((x0 / w) * 1000), Math.round((y1 / h) * 1000), Math.round((x1 / w) * 1000)],
          note: `${(oxShare * 100).toFixed(0)}% reddish-brown oxide pixels in cell.`,
        });
      } else if (glShare >= 0.35) {
        regions.push({
          kind: 'glare_uncertain',
          title: 'Glare / Occluded Reflection',
          confidence: Number(Math.min(0.92, 0.48 + glShare * 0.6).toFixed(2)),
          box_2d: [Math.round((y0 / h) * 1000), Math.round((x0 / w) * 1000), Math.round((y1 / h) * 1000), Math.round((x1 / w) * 1000)],
          note: `${(glShare * 100).toFixed(0)}% blown-out highlight — re-angle diffused LED.`,
        });
      }
    }
  }

  const refDenom = Math.max(1, metalCount + oxideCount);
  const rustPct = Number(((oxideCount / refDenom) * 100).toFixed(2));
  const glarePct = Number(((glareCount / (w * h)) * 100).toFixed(2));
  const maxDropPx = nickSegments.reduce((m, s) => Math.max(m, s.maxDrop), 0);
  const edgeUniformityPct = Number(Math.max(0, Math.min(100, 100 - maxDropPx * 2.1)).toFixed(1));

  let healthScore = 98;
  healthScore -= Math.min(48, maxDropPx * 2.2);
  healthScore -= Math.min(45, rustPct * 2.4);
  healthScore -= glarePct > 10 ? Math.min(28, (glarePct - 10) * 1.1) : 0;
  healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

  const decision: BladeInspectionResult['decision'] =
    maxDropPx >= 14 || rustPct >= 4.0
      ? 'HALT_INSPECT'
      : nickSegments.length > 0 || rustPct >= 1.2 || glarePct >= 12
        ? 'REVIEW'
        : 'PASS';

  const summary =
    decision === 'HALT_INSPECT'
      ? `Potential ${maxDropPx >= 14 ? 'major edge chip/fracture' : 'surface corrosion/oxide'} detected. Halt virtual line and hold batch for manual steel inspection.`
      : decision === 'REVIEW'
        ? `Elevated uncertainty or minor anomaly (${nickSegments.length} edge deviation(s), ${rustPct}% oxide cue, ${glarePct}% glare). Human sign-off recommended.`
        : 'Blade edge profile looks continuous with minimal oxide hue shift and low glare uncertainty (visual check only — not certified for micro-cracks).';

  const qualityBits: string[] = [];
  if (brightness < 45) qualityBits.push('Too dark — add diffused LED');
  else if (brightness > 215) qualityBits.push('Overexposed');
  else qualityBits.push('Good exposure');
  if (sharpness < 90) qualityBits.push('Soft focus');
  else qualityBits.push('Sharp steel edge');
  if (glarePct >= 12) qualityBits.push(`High glare (${glarePct.toFixed(1)}%)`);

  return {
    width: w,
    height: h,
    healthScore,
    decision,
    rustPct,
    nickCount: nickSegments.length,
    glarePct,
    sharpness,
    brightness,
    edgeUniformityPct,
    summary,
    qualityNote: qualityBits.join(' · '),
    overlayCanvas,
    regions: regions.slice(0, 12),
  };
}

// ─── Optional Browser ONNX Runner for SiameseBladeDiff (blade_diff_v5.onnx) ───
export async function runOnnxBladeDiff(
  modelBuffer: ArrayBuffer,
  img: HTMLImageElement,
  size = 96
): Promise<{ anomalyProb: number; status: 'HEALTHY' | 'DEFECT_FLAGGED'; inputSize: number; rawOutputs: number[] }> {
  const ort = await import('onnxruntime-web');
  const session = await ort.InferenceSession.create(modelBuffer, { executionProviders: ['wasm'] });
  const inputNames = session.inputNames;
  const outputName = session.outputNames[0];

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, size, size);
  const rgba = ctx.getImageData(0, 0, size, size).data;

  const chw = new Float32Array(3 * size * size);
  const plane = size * size;
  for (let i = 0; i < plane; i++) {
    chw[i] = rgba[i * 4] / 255;
    chw[plane + i] = rgba[i * 4 + 1] / 255;
    chw[2 * plane + i] = rgba[i * 4 + 2] / 255;
  }

  // Build clean neutral steel baseline tensor for single-photo comparison if Siamese takes 2 inputs
  const ref = new Float32Array(3 * size * size);
  for (let i = 0; i < plane; i++) {
    ref[i] = 0.72;
    ref[plane + i] = 0.74;
    ref[2 * plane + i] = 0.77;
  }

  const feeds: Record<string, import('onnxruntime-web').Tensor> = {};
  if (inputNames.length >= 2) {
    feeds[inputNames[0]] = new ort.Tensor('float32', ref, [1, 3, size, size]);
    feeds[inputNames[1]] = new ort.Tensor('float32', chw, [1, 3, size, size]);
  } else {
    feeds[inputNames[0]] = new ort.Tensor('float32', chw, [1, 3, size, size]);
  }

  const results = await session.run(feeds);
  const raw = Array.from(results[outputName].data as Float32Array);
  let anomalyProb = 0.5;
  if (raw.length === 1) {
    anomalyProb = 1 / (1 + Math.exp(-raw[0]));
  } else if (raw.length >= 2) {
    const p = softmax(raw);
    anomalyProb = 1 - p[0]; // index 0 = healthy baseline
  }
  return {
    anomalyProb,
    status: anomalyProb >= 0.5 ? 'DEFECT_FLAGGED' : 'HEALTHY',
    inputSize: size,
    rawOutputs: raw.slice(0, 6),
  };
}

