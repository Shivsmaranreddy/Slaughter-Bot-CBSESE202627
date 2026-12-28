import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, Upload, Mic, MicOff, Radio, EyeOff, Eye, AlertCircle } from 'lucide-react';
import {
  ACOUSTIC_FEATURE_NAMES,
  TIERS,
  computeSpectrogram,
  extractAcousticFeatures,
  formatTier,
  resampleTo16k,
  runAcousticMlp,
  synthesizeResonanceWave,
  type AcousticModelJson,
  type FeaturedSpecimenRow,
  type SyntheticDatasetRow,
} from '../../lib/slaughterbotEngine';

interface LiveAcousticLabProps {
  specimens: FeaturedSpecimenRow[];
  selectedSpecimenIdx: number;
  onSelectSpecimen: (idx: number) => void;
  acousticModel: AcousticModelJson | null;
  externalRow: { row: SyntheticDatasetRow; seed: number } | null;
  onClearExternalRow: () => void;
}

export const LiveAcousticLab: React.FC<LiveAcousticLabProps> = ({
  specimens,
  selectedSpecimenIdx,
  onSelectSpecimen,
  acousticModel,
  externalRow,
  onClearExternalRow,
}) => {
  const [customSignal, setCustomSignal] = useState<{ label: string; wave: Float32Array } | null>(null);
  const [withholdUltrasound, setWithholdUltrasound] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioErr, setAudioErr] = useState<string | null>(null);

  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const activeSpecimen = specimens[selectedSpecimenIdx] ?? null;

  // Build active 16 kHz / 4800-sample signal
  const activeSignalInfo = useMemo(() => {
    if (customSignal) {
      return {
        label: customSignal.label,
        wave: customSignal.wave,
        source: 'live_upload_or_mic',
      };
    }
    if (externalRow) {
      return {
        label: `Dataset Row #${externalRow.row.id} (${externalRow.row.species} · WBSF ${externalRow.row.WBSF.toFixed(1)})`,
        wave: synthesizeResonanceWave(externalRow.row, externalRow.seed),
        source: 'dataset_generator',
      };
    }
    if (activeSpecimen) {
      const wave = synthesizeResonanceWave(activeSpecimen, 73);
      return {
        label: `Specimen #${activeSpecimen.id} (${activeSpecimen.species} · ${formatTier(activeSpecimen.tier)})`,
        wave,
        source: 'notebook_specimen',
      };
    }
    return null;
  }, [customSignal, externalRow, activeSpecimen]);

  const features = useMemo(() => {
    if (!activeSignalInfo) return [];
    return extractAcousticFeatures(activeSignalInfo.wave, 16000);
  }, [activeSignalInfo]);

  const acousticPred = useMemo(() => {
    if (!acousticModel || features.length !== 12) return null;
    return runAcousticMlp(acousticModel, features);
  }, [acousticModel, features]);

  // Draw waveform & spectrogram canvases
  useEffect(() => {
    if (!activeSignalInfo) return;
    const wave = activeSignalInfo.wave;

    // Waveform
    const wc = waveCanvasRef.current;
    if (wc) {
      const ctx = wc.getContext('2d')!;
      const w = wc.width;
      const h = wc.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#060e1f';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(148,163,184,0.2)';
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const step = Math.max(1, Math.floor(wave.length / w));
      for (let x = 0; x < w; x++) {
        const v = wave[Math.min(wave.length - 1, x * step)] ?? 0;
        const y = h / 2 - v * (h * 0.44);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Spectrogram
    const sc = specCanvasRef.current;
    if (sc) {
      const ctx = sc.getContext('2d')!;
      const w = sc.width;
      const h = sc.height;
      const spec = computeSpectrogram(wave, 32, 32);
      let lo = Infinity, hi = -Infinity;
      for (const col of spec) for (const v of col) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const span = Math.max(1e-5, hi - lo);
      const cw = w / spec.length;
      const ch = h / spec[0].length;
      for (let f = 0; f < spec.length; f++) {
        for (let b = 0; b < spec[f].length; b++) {
          const norm = Math.max(0, Math.min(1, (spec[f][b] - lo) / span));
          const r = Math.round(12 + norm * 238);
          const g = Math.round(24 + Math.pow(norm, 0.85) * 192);
          const bl = Math.round(58 + (1 - Math.abs(norm - 0.5) * 2) * 165);
          ctx.fillStyle = `rgb(${r},${g},${bl})`;
          ctx.fillRect(f * cw, h - (b + 1) * ch, Math.ceil(cw), Math.ceil(ch));
        }
      }
    }
  }, [activeSignalInfo]);

  const playSound = async () => {
    if (!activeSignalInfo) return;
    setAudioErr(null);
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = audioCtxRef.current ?? new Ctx();
      audioCtxRef.current = ctx;
      await ctx.resume();
      const buf = ctx.createBuffer(1, activeSignalInfo.wave.length, 16000);
      buf.getChannelData(0).set(activeSignalInfo.wave);
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = 0.25;
      src.buffer = buf;
      src.connect(gain).connect(ctx.destination);
      src.start();
    } catch {
      setAudioErr('Audio playback blocked by browser.');
    }
  };

  const handleWavUpload = async (file: File) => {
    setAudioErr(null);
    try {
      const arr = await file.arrayBuffer();
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = audioCtxRef.current ?? new Ctx();
      audioCtxRef.current = ctx;
      const decoded = await ctx.decodeAudioData(arr);
      const raw = decoded.getChannelData(0);
      const resampled = resampleTo16k(raw, decoded.sampleRate, 4800);
      setCustomSignal({ label: `Uploaded WAV · ${file.name}`, wave: resampled });
    } catch {
      setAudioErr('Could not decode audio file. Please upload a valid .wav or .mp3 clip.');
    }
  };

  const handleMicRecord = async () => {
    if (isRecording) return;
    setAudioErr(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setIsRecording(false);
        try {
          const blob = new Blob(chunks, { type: rec.mimeType });
          const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = audioCtxRef.current ?? new Ctx();
          audioCtxRef.current = ctx;
          const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
          const resampled = resampleTo16k(decoded.getChannelData(0), decoded.sampleRate, 4800);
          setCustomSignal({ label: 'Live Mic Tap (0.3s @ 16 kHz)', wave: resampled });
        } catch {
          setAudioErr('Unable to process microphone capture.');
        }
      };
      setIsRecording(true);
      rec.start();
      window.setTimeout(() => {
        if (rec.state === 'recording') rec.stop();
      }, 600);
    } catch {
      setIsRecording(false);
      setAudioErr('Microphone permission denied or unavailable.');
    }
  };

  // Fusion comparison readouts (real MLP for live audio + specimen ultrasound when available)
  const usPred = !customSignal && !externalRow && activeSpecimen ? activeSpecimen.predictions.ultrasound : null;
  const fusionPred = !customSignal && !externalRow && activeSpecimen
    ? withholdUltrasound
      ? activeSpecimen.predictions.fusionAudioOnly
      : activeSpecimen.predictions.fusion
    : acousticPred;

  return (
    <div className="space-y-5">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={playSound}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Play Resonance (16 kHz)
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleWavUpload(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload WAV
          </button>

          <button
            type="button"
            onClick={handleMicRecord}
            disabled={isRecording}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {isRecording ? <MicOff className="h-3.5 w-3.5 text-rose-500" /> : <Mic className="h-3.5 w-3.5" />}
            {isRecording ? 'Listening…' : 'Record Tap (Mic)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedSpecimenIdx}
            onChange={(e) => {
              setCustomSignal(null);
              onClearExternalRow();
              onSelectSpecimen(Number(e.target.value));
            }}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {specimens.map((sp, i) => (
              <option key={sp.id} value={i}>
                Specimen #{sp.id} · {sp.species}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setWithholdUltrasound((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap ${
              withholdUltrasound
                ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {withholdUltrasound ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {withholdUltrasound ? 'Restore Ultrasound' : 'Withhold Ultrasound'}
          </button>
        </div>
      </div>

      {audioErr && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{audioErr}</span>
        </div>
      )}

      {/* Waveform + Spectrogram + Live B-Mode Panel */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">
                Time-Domain Resonance Waveform (0.3s @ 16 kHz)
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {activeSignalInfo?.label}
              </span>
            </div>
            <canvas ref={waveCanvasRef} width={600} height={150} className="w-full rounded-lg border border-slate-800" />

            <div className="mt-4 mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">
                Frequency Spectrogram (0 – 4 kHz)
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                STFT · 1024-pt Hann window
              </span>
            </div>
            <canvas ref={specCanvasRef} width={600} height={140} className="w-full rounded-lg border border-slate-800" />
          </div>

          {/* 12 Exact FFT Features matching audio_model.py */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              Extracted 12-Feature Acoustic Vector (Input to AcousticBranch MLP)
            </h4>
            <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2 font-mono text-[11px] tabular-nums">
              {ACOUSTIC_FEATURE_NAMES.map((name, i) => (
                <div key={name} className="flex items-center justify-between border-b border-slate-100 pb-1 dark:border-slate-800/70">
                  <span className="text-slate-500 dark:text-slate-400">{name}</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {features[i] !== undefined ? features[i].toFixed(i === 1 || i === 2 ? 0 : 4) : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Real Neural Inference & Multimodal Fusion Ablation */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
              <Radio className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              {acousticPred?.usedEnsemble
                ? 'Live v5 Acoustic Ensemble (78% MLP + 22% Stumps)'
                : 'Live AcousticBranch MLP Output (12 → 32 → 3)'}
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {acousticModel?.format === 'SB5-acoustic-mlp' ? (
                <>
                  Running <code className="font-mono">acoustic_model_v5.json</code> from scratch (1,200 cuts,{' '}
                  <strong>T={acousticPred?.temperature ?? 2.5}</strong> calibrated,{' '}
                  <strong>{((acousticModel.ensemble_accuracy ?? 0.739) * 100).toFixed(1)}%</strong> held-out).
                </>
              ) : (
                <>
                  Executed in real time using loaded weights (<code className="font-mono">{acousticModel?.format ?? 'acoustic_model_v5.json'}</code>).
                </>
              )}
            </p>

            {acousticPred ? (
              <div className="mt-4 space-y-2.5">
                {TIERS.map((tier, idx) => {
                  const p = acousticPred.probs[idx] ?? 0;
                  const mp = acousticPred.mlpProbs?.[idx];
                  const sp = acousticPred.stumpProbs?.[idx];
                  const best = acousticPred.tier === tier;
                  return (
                    <div key={tier} className="space-y-1">
                      <div className="flex justify-between gap-2 text-xs">
                        <span className={best ? 'font-semibold text-cyan-700 dark:text-cyan-300' : 'text-slate-600 dark:text-slate-400'}>
                          {formatTier(tier)}
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {(p * 100).toFixed(1)}%
                          {acousticPred.usedEnsemble && mp !== undefined && sp !== undefined && (
                            <span className="ml-1.5 text-[10px] font-normal text-slate-500 dark:text-slate-400">
                              (MLP {(mp * 100).toFixed(0)} / St {(sp * 100).toFixed(0)})
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full transition-all ${best ? 'bg-cyan-500' : 'bg-slate-400 dark:bg-slate-600'}`}
                          style={{ width: `${Math.max(2, p * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-3 text-xs text-slate-500">No acoustic weights loaded.</div>
            )}
          </div>

          {/* Gated Ultrasound + Acoustic Comparison */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">
                Gated Multimodal Fusion Check
              </span>
              <span className="font-mono text-[11px] text-cyan-700 dark:text-cyan-400">
                Flags [{activeSignalInfo ? 1 : 0}, {withholdUltrasound || customSignal || externalRow ? 0 : 1}]
              </span>
            </div>

            {activeSpecimen && !customSignal && !externalRow && (
              <div className="mt-3 flex items-center gap-3">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-300 bg-slate-950 dark:border-slate-700">
                  {!withholdUltrasound ? (
                    <img src={activeSpecimen.ultrasound} alt="Simulated B-mode ultrasound" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-center text-[10px] font-mono text-amber-400 px-1">
                      WITHHELD
                    </div>
                  )}
                </div>
                <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  <div>
                    <strong>Acoustic Branch:</strong> {acousticPred ? formatTier(acousticPred.tier) : '—'}
                  </div>
                  <div>
                    <strong>Ultrasound Branch:</strong>{' '}
                    {withholdUltrasound ? 'Zero-masked' : usPred ? formatTier(usPred.tier) : '—'}
                  </div>
                  <div>
                    <strong>Fusion Output:</strong> {fusionPred ? formatTier(fusionPred.tier) : '—'}
                  </div>
                </div>
              </div>
            )}

            {(customSignal || externalRow) && (
              <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                No paired B-mode ultrasound frame is attached to this uploaded/generated sound, so the fusion availability gate automatically routes through the audio branch only (<code className="font-mono">[1, 0]</code>).
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0b1830] dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">How to Explain to Judges:</strong>{' '}
            Higher stiffness (WBSF) and cartilage shift the dominant resonance frequency upward, while bone adds crisp upper harmonics and casts a dark shadow on B-mode ultrasound. Click <em>Withhold Ultrasound</em> to demonstrate graceful fallback when a sensor drops offline.
          </div>
        </div>
      </div>
    </div>
  );
};
