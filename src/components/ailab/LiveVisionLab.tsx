import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  Eye,
  Sparkles,
  Cpu,
  SlidersHorizontal,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Layers,
  Film,
  ArrowRight,
  Camera,
  Video,
  X,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import {
  TISSUE_META,
  SPECTRAL_CLASS_ORDER,
  NOTEBOOK_TISSUE_ORDER,
  analyzeImageSpectral,
  analyzeBladeInspection,
  generateSyntheticBladeDataUrl,
  runOnnxUnetV4,
  runOnnxBladeDiff,
  formatTier,
  type BladeInspectionResult,
  type FeaturedSpecimenRow,
  type OfflineRegionBox,
  type TissueClassKey,
} from '../../lib/slaughterbotEngine';

interface AiRegion {
  label: TissueClassKey;
  title: string;
  confidence: number;
  box_2d: [number, number, number, number];
  note: string;
}

interface AiAnalysisResult {
  isMeatImage: boolean;
  detectedCut: string;
  summary: string;
  qualityNote: string;
  estimatedTier: string;
  tissueBreakdown: Record<TissueClassKey, number>;
  regions: AiRegion[];
}

interface LiveVisionLabProps {
  specimens: FeaturedSpecimenRow[];
  selectedSpecimenIdx: number;
  onSelectSpecimen: (idx: number) => void;
  onnxBuffer: ArrayBuffer | null;
  onnxFileName: string | null;
  bladeOnnxBuffer?: ArrayBuffer | null;
  bladeOnnxFileName?: string | null;
  initialSubject?: VisionSubject;
  onSubjectChange?: (subject: VisionSubject) => void;
}

type VisionMode = 'ai-real' | 'spectral' | 'onnx';
type VisionSubject = 'meat' | 'blade';
type BladeDemoKey = 'healthy' | 'minor_chip' | 'major_chip' | 'rust' | 'glare';

export const LiveVisionLab: React.FC<LiveVisionLabProps> = ({
  specimens,
  selectedSpecimenIdx,
  onSelectSpecimen,
  onnxBuffer,
  onnxFileName,
  bladeOnnxBuffer = null,
  bladeOnnxFileName = null,
  initialSubject,
  onSubjectChange,
}) => {
  const [subject, setSubject] = useState<VisionSubject>(initialSubject ?? 'meat');

  useEffect(() => {
    if (initialSubject) {
      setSubject(initialSubject);
      setIsCustomUpload(false);
      if (initialSubject === 'blade') setMode('spectral');
    }
  }, [initialSubject]);
  const [bladeDemoKey, setBladeDemoKey] = useState<BladeDemoKey>('minor_chip');
  const [bladeInfo, setBladeInfo] = useState<BladeInspectionResult | null>(null);
  const [bladeOnnxRes, setBladeOnnxRes] = useState<{ anomalyProb: number; status: 'HEALTHY' | 'DEFECT_FLAGGED'; inputSize: number } | null>(null);
  const [bladeRegionIdx, setBladeRegionIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<VisionMode>('spectral');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/png');
  const [imageLabel, setImageLabel] = useState<string>('Synthetic Specimen');
  const [isCustomUpload, setIsCustomUpload] = useState(false);

  const [opacity, setOpacity] = useState(0.55);
  const [splitPct, setSplitPct] = useState(100);
  const [activeLayers, setActiveLayers] = useState<Record<TissueClassKey, boolean>>({
    lean_muscle: true,
    marbling_fat: true,
    subcutaneous_fat: true,
    intermuscular_fat: true,
    cartilage: true,
    fascia_connective: true,
    bone: true,
    uncertain_glare: true,
  });
  const [selectedRegionIdx, setSelectedRegionIdx] = useState<number | null>(null);

  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiAnalysisResult | null>(null);

  const [loadingOnnx, setLoadingOnnx] = useState(false);
  const [onnxError, setOnnxError] = useState<string | null>(null);
  const [onnxPcts, setOnnxPcts] = useState<Record<TissueClassKey, number> | null>(null);
  const [onnxInputSize, setOnnxInputSize] = useState<number>(96);

  const [autoWhiteBalance, setAutoWhiteBalance] = useState(true);
  const [offlineFallbackNote, setOfflineFallbackNote] = useState<string | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string>('Uploaded Video');

  const [spectralInfo, setSpectralInfo] = useState<{
    brightness: number;
    sharpness: number;
    qualityNote: string;
    estimatedTier: string;
    pcts: Record<TissueClassKey, number>;
    offlineRegions: OfflineRegionBox[];
  } | null>(null);

  const [channelGrayscale, setChannelGrayscale] = useState(false);
  const [rgbStats, setRgbStats] = useState<{
    w: number;
    h: number;
    meanR: number;
    meanG: number;
    meanB: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const redCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const greenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const blueCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const spectralMaskRef = useRef<{ canvas: HTMLCanvasElement; maskClasses: Uint8Array; w: number; h: number } | null>(null);
  const onnxMaskRef = useRef<HTMLCanvasElement | null>(null);

  const activeSpecimen = specimens[selectedSpecimenIdx] ?? null;

  const bladeMaskRef = useRef<HTMLCanvasElement | null>(null);

  // Load specimen or synthetic blade image whenever subject / selection changes (unless custom upload)
  useEffect(() => {
    if (subject === 'blade') {
      if (!isCustomUpload) {
        const url = generateSyntheticBladeDataUrl(bladeDemoKey);
        const pretty: Record<BladeDemoKey, string> = {
          healthy: 'Healthy Blade Baseline',
          minor_chip: 'Minor Edge Chip',
          major_chip: 'Major Edge Fracture',
          rust: 'Rust / Oxide Surface',
          glare: 'Glare / Occluded Edge',
        };
        setImageSrc(url);
        setImageMime('image/png');
        setImageLabel(`Blade Demo · ${pretty[bladeDemoKey]}`);
        setAiResult(null);
        setAiError(null);
        setBladeRegionIdx(null);
      }
      return;
    }
    if (!isCustomUpload && activeSpecimen) {
      setImageSrc(activeSpecimen.rgb);
      setImageMime('image/png');
      setImageLabel(`Sample #${activeSpecimen.id} · ${activeSpecimen.species}`);
      setAiResult(null);
      setAiError(null);
      setSelectedRegionIdx(null);
    }
  }, [activeSpecimen, isCustomUpload, subject, bladeDemoKey]);

  // Run spectral meat analyzer or blade edge CV analyzer & optional ONNX whenever imageSrc changes
  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;

      if (subject === 'blade') {
        const bRes = analyzeBladeInspection(img, 240);
        bladeMaskRef.current = bRes.overlayCanvas;
        setBladeInfo(bRes);
        setBladeRegionIdx(null);
        if (bladeOnnxBuffer) {
          setLoadingOnnx(true);
          setOnnxError(null);
          runOnnxBladeDiff(bladeOnnxBuffer.slice(0), img, 96)
            .then((res) => setBladeOnnxRes({ anomalyProb: res.anomalyProb, status: res.status, inputSize: res.inputSize }))
            .catch((e) => {
              setOnnxError(e instanceof Error ? e.message : 'Blade ONNX inference failed.');
              setBladeOnnxRes(null);
            })
            .finally(() => setLoadingOnnx(false));
        } else {
          setBladeOnnxRes(null);
        }
        drawRgbChannels(img, channelGrayscale);
        redrawOverlay();
        return;
      }

      const spec = analyzeImageSpectral(img, 200, { autoWhiteBalance });
      spectralMaskRef.current = {
        canvas: spec.overlayCanvas,
        maskClasses: spec.maskClasses,
        w: spec.width,
        h: spec.height,
      };
      setSpectralInfo({
        brightness: spec.brightness,
        sharpness: spec.sharpness,
        qualityNote: spec.qualityNote,
        estimatedTier: spec.estimatedTier,
        pcts: spec.pcts,
        offlineRegions: spec.offlineRegions,
      });

      if (onnxBuffer) {
        setLoadingOnnx(true);
        setOnnxError(null);
        runOnnxUnetV4(onnxBuffer.slice(0), img, 96)
          .then((res) => {
            onnxMaskRef.current = res.overlayCanvas;
            setOnnxPcts(res.pcts);
            setOnnxInputSize(res.inputSize);
          })
          .catch((e) => {
            setOnnxError(e instanceof Error ? e.message : 'ONNX inference failed.');
            onnxMaskRef.current = null;
            setOnnxPcts(null);
          })
          .finally(() => setLoadingOnnx(false));
      } else {
        onnxMaskRef.current = null;
        setOnnxPcts(null);
      }
      drawRgbChannels(img, channelGrayscale);
      redrawOverlay();
    };
    img.src = imageSrc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageSrc, onnxBuffer, bladeOnnxBuffer, autoWhiteBalance, subject]);

  // Revoke any video object URL on change/unmount
  useEffect(() => {
    return () => {
      if (videoSrc) URL.revokeObjectURL(videoSrc);
    };
  }, [videoSrc]);

  // Split currently loaded image into live R, G, and B channel canvases
  const drawRgbChannels = (img: HTMLImageElement, grayscale: boolean) => {
    const rC = redCanvasRef.current;
    const gC = greenCanvasRef.current;
    const bC = blueCanvasRef.current;
    if (!rC || !gC || !bC) return;

    const maxW = 240;
    const scale = Math.min(1, maxW / Math.max(1, img.naturalWidth));
    const w = Math.max(96, Math.round(img.naturalWidth * scale));
    const h = Math.max(96, Math.round(img.naturalHeight * scale));

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = w;
    srcCanvas.height = h;
    const sctx = srcCanvas.getContext('2d');
    if (!sctx) return;
    sctx.drawImage(img, 0, 0, w, h);
    const src = sctx.getImageData(0, 0, w, h).data;

    [rC, gC, bC].forEach((c) => {
      c.width = w;
      c.height = h;
    });

    const rCtx = rC.getContext('2d')!;
    const gCtx = gC.getContext('2d')!;
    const bCtx = bC.getContext('2d')!;
    const rImg = rCtx.createImageData(w, h);
    const gImg = gCtx.createImageData(w, h);
    const bImg = bCtx.createImageData(w, h);

    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    const total = w * h;

    for (let i = 0; i < src.length; i += 4) {
      const r = src[i];
      const g = src[i + 1];
      const b = src[i + 2];
      sumR += r;
      sumG += g;
      sumB += b;

      rImg.data[i] = r;
      rImg.data[i + 1] = grayscale ? r : 0;
      rImg.data[i + 2] = grayscale ? r : 0;
      rImg.data[i + 3] = 255;

      gImg.data[i] = grayscale ? g : 0;
      gImg.data[i + 1] = g;
      gImg.data[i + 2] = grayscale ? g : 0;
      gImg.data[i + 3] = 255;

      bImg.data[i] = grayscale ? b : 0;
      bImg.data[i + 1] = grayscale ? b : 0;
      bImg.data[i + 2] = b;
      bImg.data[i + 3] = 255;
    }

    rCtx.putImageData(rImg, 0, 0);
    gCtx.putImageData(gImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);

    setRgbStats({
      w: img.naturalWidth,
      h: img.naturalHeight,
      meanR: sumR / total,
      meanG: sumG / total,
      meanB: sumB / total,
    });
  };

  useEffect(() => {
    if (imgRef.current) {
      drawRgbChannels(imgRef.current, channelGrayscale);
    }
  }, [channelGrayscale]);

  // Re-draw canvas whenever display options change
  const redrawOverlay = () => {
    const c = canvasRef.current;
    const img = imgRef.current;
    if (!c || !img) return;

    const maxW = 640;
    const scale = Math.min(1, maxW / Math.max(1, img.naturalWidth));
    const w = Math.max(320, Math.round(img.naturalWidth * scale));
    const h = Math.max(240, Math.round(img.naturalHeight * scale));
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const clipW = Math.round((splitPct / 100) * w);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, clipW, h);
    ctx.clip();

    if (subject === 'blade' && bladeMaskRef.current) {
      ctx.globalAlpha = opacity;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bladeMaskRef.current, 0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
      if (bladeInfo) {
        bladeInfo.regions.forEach((reg, idx) => {
          const [ymin, xmin, ymax, xmax] = reg.box_2d;
          const x0 = (xmin / 1000) * w;
          const y0 = (ymin / 1000) * h;
          const bw = Math.max(8, ((xmax - xmin) / 1000) * w);
          const bh = Math.max(8, ((ymax - ymin) / 1000) * h);
          const col = reg.kind === 'edge_nick' ? '#ef4444' : reg.kind === 'rust_oxide' ? '#f59e0b' : '#38bdf8';
          const isSel = bladeRegionIdx === idx;
          ctx.strokeStyle = isSel ? '#ffffff' : col;
          ctx.lineWidth = isSel ? 3 : 1.75;
          ctx.strokeRect(x0, y0, bw, bh);
        });
      }
    } else if (mode === 'spectral' && spectralMaskRef.current) {
      const { maskClasses, w: mw, h: mh } = spectralMaskRef.current;
      const tmp = document.createElement('canvas');
      tmp.width = mw;
      tmp.height = mh;
      const tctx = tmp.getContext('2d')!;
      const id = tctx.createImageData(mw, mh);
      for (let i = 0; i < maskClasses.length; i++) {
        const key = SPECTRAL_CLASS_ORDER[maskClasses[i]];
        if (!activeLayers[key]) continue;
        const meta = TISSUE_META[key];
        id.data[i * 4] = meta.rgb[0];
        id.data[i * 4 + 1] = meta.rgb[1];
        id.data[i * 4 + 2] = meta.rgb[2];
        id.data[i * 4 + 3] = Math.round(opacity * 255);
      }
      tctx.putImageData(id, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      // Highlight selected offline region cluster if clicked
      if (selectedRegionIdx !== null && spectralInfo?.offlineRegions[selectedRegionIdx]) {
        const reg = spectralInfo.offlineRegions[selectedRegionIdx];
        const [ymin, xmin, ymax, xmax] = reg.box_2d;
        const x0 = (xmin / 1000) * w;
        const y0 = (ymin / 1000) * h;
        const bw = Math.max(8, ((xmax - xmin) / 1000) * w);
        const bh = Math.max(8, ((ymax - ymin) / 1000) * h);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x0, y0, bw, bh);
      }
    } else if (mode === 'onnx' && onnxMaskRef.current) {
      ctx.globalAlpha = opacity;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(onnxMaskRef.current, 0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
    } else if (mode === 'ai-real' && aiResult) {
      aiResult.regions.forEach((reg, idx) => {
        if (!activeLayers[reg.label]) return;
        const [ymin, xmin, ymax, xmax] = reg.box_2d;
        const x0 = (xmin / 1000) * w;
        const y0 = (ymin / 1000) * h;
        const bw = Math.max(8, ((xmax - xmin) / 1000) * w);
        const bh = Math.max(8, ((ymax - ymin) / 1000) * h);
        const meta = TISSUE_META[reg.label] ?? TISSUE_META.uncertain_glare;
        const isSel = selectedRegionIdx === idx;
        ctx.fillStyle = meta.color;
        ctx.globalAlpha = isSel ? Math.min(0.65, opacity + 0.18) : opacity * 0.42;
        ctx.fillRect(x0, y0, bw, bh);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isSel ? '#ffffff' : meta.color;
        ctx.lineWidth = isSel ? 3 : 1.75;
        ctx.strokeRect(x0, y0, bw, bh);

        const tagText = `${meta.short}`;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        const tw = ctx.measureText(tagText).width + 8;
        ctx.fillStyle = 'rgba(6, 14, 31, 0.85)';
        ctx.fillRect(x0, Math.max(0, y0 - 15), tw, 15);
        ctx.fillStyle = meta.color;
        ctx.fillText(tagText, x0 + 4, Math.max(11, y0 - 4));
      });
    }
    ctx.restore();

    // Split wipe divider line when < 100%
    if (splitPct < 100 && splitPct > 0) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(clipW, 0);
      ctx.lineTo(clipW, h);
      ctx.stroke();
    }
  };

  useEffect(() => {
    redrawOverlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, opacity, splitPct, activeLayers, aiResult, selectedRegionIdx, subject, bladeInfo, bladeRegionIdx]);

  const handleVideoFileSelect = (file: File) => {
    if (!file.type.startsWith('video/')) {
      setAiError('Please choose a valid video file (MP4, WebM, or MOV).');
      return;
    }
    setAiError(null);
    setOfflineFallbackNote(null);
    if (videoSrc) URL.revokeObjectURL(videoSrc);
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setVideoName(file.name);
  };

  const captureVideoFrameToRgb = () => {
    const vid = videoRef.current;
    if (!vid || !vid.videoWidth || !vid.videoHeight) {
      setAiError('Play or scrub the video briefly so a frame is decoded first.');
      return;
    }
    vid.pause();
    const maxW = 960;
    const scale = Math.min(1, maxW / vid.videoWidth);
    const cw = Math.round(vid.videoWidth * scale);
    const ch = Math.round(vid.videoHeight * scale);
    const snap = document.createElement('canvas');
    snap.width = cw;
    snap.height = ch;
    const ctx = snap.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0, cw, ch);
    const dataUrl = snap.toDataURL('image/jpeg', 0.9);
    setImageSrc(dataUrl);
    setImageMime('image/jpeg');
    setImageLabel(`${videoName} @ ${vid.currentTime.toFixed(1)}s`);
    setIsCustomUpload(true);
    setAiResult(null);
    setAiError(null);
    setSelectedRegionIdx(null);
    setMode('spectral');
    setOfflineFallbackNote(
      'Video frame captured offline in browser and split into RGB channels + tissue mask.'
    );
  };

  const handleFileUpload = (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAiError('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setAiError('Please choose an image smaller than 6 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setImageSrc(dataUrl);
      setImageMime(file.type);
      setImageLabel(file.name);
      setIsCustomUpload(true);
      setAiResult(null);
      setAiError(null);
      setOfflineFallbackNote(null);
      setSelectedRegionIdx(null);
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setMode('spectral');
        setOfflineFallbackNote(
          'Offline detected — analyzed instantly in-browser with Smart Offline Vision (white-balance + texture + spatial fat classifier).'
        );
      } else {
        setMode('spectral');
      }
    };
    reader.readAsDataURL(file);
  };

  const runRealPhotoAnalysis = async (srcOverride?: string, mimeOverride?: string) => {
    const src = srcOverride ?? imageSrc;
    const mime = mimeOverride ?? imageMime;
    if (!src) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setMode('spectral');
      setOfflineFallbackNote(
        'No internet connection — switched automatically to Smart Offline Vision running inside your tablet browser.'
      );
      return;
    }
    setLoadingAi(true);
    setAiError(null);
    setOfflineFallbackNote(null);
    setMode('ai-real');
    try {
      const res = await fetch('/api/analyze-meat-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: src, mimeType: mime }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Vision inspection request failed.');
      }
      setAiResult(data.analysis as AiAnalysisResult);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unable to reach vision analysis server.';
      setAiError(null);
      setMode('spectral');
      setOfflineFallbackNote(
        `Online AI Vision unavailable (${msg}). Showing Smart Offline Vision results computed locally inside your browser.`
      );
    } finally {
      setLoadingAi(false);
    }
  };

  const activeBreakdown: Record<TissueClassKey, number> | null =
    mode === 'ai-real' && aiResult
      ? aiResult.tissueBreakdown
      : mode === 'onnx' && onnxPcts
        ? onnxPcts
        : spectralInfo?.pcts ?? null;

  const toggleAllLayers = (val: boolean) => {
    const next = { ...activeLayers };
    (Object.keys(next) as TissueClassKey[]).forEach((k) => {
      next[k] = val;
    });
    setActiveLayers(next);
  };

  return (
    <div className="space-y-5">
      {/* Subject Toggle: Meat Tissue Cut vs Blade Edge Inspection */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSubject('meat');
              setIsCustomUpload(false);
              onSubjectChange?.('meat');
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              subject === 'meat'
                ? 'bg-cyan-600 text-white'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Meat Tissue Cut (6/8-Class)
          </button>
          <button
            type="button"
            onClick={() => {
              setSubject('blade');
              setIsCustomUpload(false);
              setMode('spectral');
              onSubjectChange?.('blade');
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              subject === 'blade'
                ? 'bg-amber-500 text-slate-950'
                : 'border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            Blade Edge Inspection (Nick / Rust / Glare)
          </button>
        </div>
        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {subject === 'blade'
            ? bladeOnnxBuffer
              ? `SiameseBladeDiff ONNX Ready: ${bladeOnnxFileName}`
              : 'Offline Edge/Oxide CV Live · Optional blade_diff_v5.onnx'
            : onnxBuffer
              ? `ScratchUNetSE_v5 ONNX Ready: ${onnxFileName}`
              : 'Smart Offline CV Live · Optional vision_unet_v5.onnx'}
        </div>
      </div>

      {/* Control Strip (Tablet Touch-Friendly) */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
                e.target.value = '';
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
                e.target.value = '';
              }}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleVideoFileSelect(f);
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
            >
              <Camera className="h-4 w-4" />
              Take Photo (Rear Cam)
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Photo
            </button>

            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Video className="h-3.5 w-3.5" />
              Upload Video → RGB
            </button>

            <button
              type="button"
              onClick={() => runRealPhotoAnalysis()}
              disabled={!imageSrc || loadingAi || subject === 'blade'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-800 hover:bg-cyan-500/20 disabled:opacity-50 dark:text-cyan-300 whitespace-nowrap"
            >
              {loadingAi ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Online AI Vision
            </button>
          </div>

          {/* Model Mode Switcher */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(subject === 'blade'
              ? [
                  { id: 'spectral' as const, label: 'Offline Blade CV', icon: <Eye className="h-3.5 w-3.5" /> },
                  { id: 'onnx' as const, label: bladeOnnxBuffer ? 'SiameseBladeDiff (ONNX)' : 'Blade ONNX (.onnx)', icon: <Cpu className="h-3.5 w-3.5" /> },
                ]
              : [
                  { id: 'spectral' as const, label: 'Offline Smart Vision', icon: <Eye className="h-3.5 w-3.5" /> },
                  { id: 'ai-real' as const, label: 'Online AI Vision', icon: <Sparkles className="h-3.5 w-3.5" /> },
                  { id: 'onnx' as const, label: onnxBuffer ? 'ScratchUNetSE_v5 (ONNX)' : 'ONNX (.onnx)', icon: <Cpu className="h-3.5 w-3.5" /> },
                ]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  mode === m.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {m.icon}
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inline Video Frame Scrubber (when a video file is loaded) */}
        {videoSrc && (
          <div className="flex flex-col gap-3 rounded-lg border border-cyan-500/40 bg-cyan-50/50 p-3 sm:flex-row sm:items-center dark:bg-cyan-950/25">
            <video
              ref={videoRef}
              src={videoSrc}
              controls
              playsInline
              muted
              className="max-h-40 w-full rounded border border-slate-700 bg-black sm:w-64"
            />
            <div className="flex-1 space-y-2 text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">
                Video Loaded: {videoName}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Scrub or pause on a clear frame, then tap <strong>Capture Frame → RGB</strong> to convert that exact video frame into R/G/B planes and segment tissues offline.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={captureVideoFrameToRgb}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
                >
                  <Camera className="h-4 w-4" />
                  Capture Frame → RGB &amp; Analyze
                </button>
                <button
                  type="button"
                  onClick={() => setVideoSrc(null)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                  Close Video
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Offline White Balance Toggle + Notice */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[11px] dark:border-slate-800">
          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={autoWhiteBalance}
              onChange={(e) => setAutoWhiteBalance(e.target.checked)}
              className="accent-cyan-600"
            />
            <span>Auto White-Balance (compensates warm butcher-shop LEDs in Offline Smart Vision)</span>
          </label>
          <span className="font-mono text-slate-500 dark:text-slate-400">
            Works 100% offline in browser · Zero downloads
          </span>
        </div>

        {offlineFallbackNote && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{offlineFallbackNote}</span>
          </div>
        )}
      </div>

      {/* Main Asymmetric Inspection Stage */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left: Canvas Viewport + Sample Strip */}
        <div className="space-y-4 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5 text-xs dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                <span className="font-semibold">{imageLabel}</span>
                <span className="text-slate-400">·</span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {mode === 'ai-real'
                    ? 'Server AI Vision'
                    : mode === 'onnx'
                      ? onnxFileName ?? 'No .onnx loaded'
                      : 'Offline Optical Heuristic'}
                </span>
              </div>
              {spectralInfo && (
                <div className="flex items-center gap-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Bright {spectralInfo.brightness.toFixed(0)}</span>
                  <span>Sharp {spectralInfo.sharpness.toFixed(0)}</span>
                </div>
              )}
            </div>

            <div className="relative flex min-h-[340px] items-center justify-center bg-slate-950 p-3">
              {loadingAi && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-950/75 text-xs text-cyan-300">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span>Inspecting fat, cartilage, fascia, bone &amp; lean regions…</span>
                </div>
              )}
              {loadingOnnx && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-950/75 text-xs text-cyan-300">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span>
                    {subject === 'blade'
                      ? 'Running SiameseBladeDiff ONNX in browser WASM…'
                      : 'Running ScratchUNetSE_v5 ONNX in browser WASM…'}
                  </span>
                </div>
              )}
              <canvas
                ref={canvasRef}
                className="max-h-[430px] w-auto max-w-full rounded-lg border border-slate-800 cursor-crosshair"
              />
            </div>

            {/* Overlay Controls */}
            <div className="grid gap-4 border-t border-slate-200 px-4 py-3 text-xs sm:grid-cols-2 dark:border-slate-800">
              <label className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span className="w-24 shrink-0">Mask Opacity</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
                <span className="w-9 text-right font-mono tabular-nums">{Math.round(opacity * 100)}%</span>
              </label>

              <label className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                <Layers className="h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span className="w-24 shrink-0">Split Wipe</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={splitPct}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
                <span className="w-9 text-right font-mono tabular-nums">{splitPct}%</span>
              </label>
            </div>
          </div>

          {/* Alerts / Status Notices */}
          {aiError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-50 p-3 text-xs text-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{aiError}</span>
            </div>
          )}
          {subject === 'blade' && mode === 'onnx' && !bladeOnnxBuffer && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                No <code className="font-mono">blade_diff_v5.onnx</code> loaded yet. Run{' '}
                <strong>Slaughterbot_v5_Scratch_Colab.ipynb</strong> on free Colab T4, download{' '}
                <code className="font-mono">blade_diff_v5.onnx</code>, and drop it into <strong>Load &amp; Save .onnx / .json</strong> above. Meanwhile, Offline Blade CV is running live on the image.
              </span>
            </div>
          )}
          {subject === 'meat' && mode === 'onnx' && !onnxBuffer && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                No <code className="font-mono">vision_unet_v5.onnx</code> loaded yet. Run{' '}
                <strong>Slaughterbot_v5_Scratch_Colab.ipynb</strong> on free Colab T4, download{' '}
                <code className="font-mono">vision_unet_v5.onnx</code>, and drop it into{' '}
                <strong>Load &amp; Save .onnx / .json</strong> above to execute real from-scratch PyTorch segmentation inside your browser.
              </span>
            </div>
          )}
          {onnxError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-50 p-3 text-xs text-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>ONNX Error: {onnxError}</span>
            </div>
          )}

          {/* Blade Demo Selector Strip (when in Blade Edge Inspection mode) */}
          {subject === 'blade' && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
              <div className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                Quick-Test Synthetic Blade Conditions (or capture/upload a real steel blade photo above):
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['healthy', 'Healthy Blade'],
                    ['minor_chip', 'Minor Nick'],
                    ['major_chip', 'Major Chip'],
                    ['rust', 'Rust / Oxide'],
                    ['glare', 'Glare / Mist'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setIsCustomUpload(false);
                      setBladeDemoKey(key);
                    }}
                    className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      !isCustomUpload && bladeDemoKey === key
                        ? 'border-amber-500 bg-amber-500/20 text-amber-900 dark:text-amber-200'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Side-by-Side Synthetic Reference Strip (when viewing a meat dataset specimen) */}
          {subject === 'meat' && !isCustomUpload && activeSpecimen && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Notebook Specimen Pairings (Sample #{activeSpecimen.id} · {activeSpecimen.species})
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  Reference Tier: {formatTier(activeSpecimen.tier)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { title: 'RGB Surface', src: activeSpecimen.rgb },
                  { title: '6-Class Mask', src: activeSpecimen.refMask },
                  { title: 'B-Mode Ultrasound', src: activeSpecimen.ultrasound },
                ].map((item) => (
                  <figure key={item.title} className="space-y-1.5">
                    <img
                      src={item.src}
                      alt={item.title}
                      className="aspect-square w-full rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                    />
                    <figcaption className="text-center font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {item.title}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}

          {/* Specimen Selector Strip */}
          {subject === 'meat' && specimens.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0b1830]">
              <div className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                Or switch between loaded notebook test specimens:
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {specimens.map((sp, i) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setIsCustomUpload(false);
                      onSelectSpecimen(i);
                    }}
                    className={`shrink-0 rounded-lg border p-1 text-left transition-colors ${
                      !isCustomUpload && selectedSpecimenIdx === i
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-slate-200 hover:border-slate-400 dark:border-slate-700'
                    }`}
                  >
                    <img src={sp.rgb} alt={`Sample ${sp.id}`} className="h-12 w-12 rounded object-cover" />
                    <div className="mt-1 font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      #{sp.id}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Tissue Breakdown / Blade Inspection Diagnostics */}
        <div className="space-y-4 lg:col-span-5">
          {subject === 'blade' && bladeInfo ? (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Offline Blade Edge CV · {bladeOnnxRes ? `SiameseBladeDiff ONNX (${bladeOnnxRes.inputSize}px)` : 'Pixel Differential Engine'}
                    </div>
                    <h3 className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-white">
                      {bladeInfo.decision === 'HALT_INSPECT'
                        ? 'HALT & INSPECT BLADE'
                        : bladeInfo.decision === 'REVIEW'
                          ? 'MANUAL REVIEW NEEDED'
                          : 'EDGE PROFILE CLEAR (VISUAL)'}
                    </h3>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className={`text-2xl font-bold ${
                      bladeInfo.decision === 'HALT_INSPECT'
                        ? 'text-red-600 dark:text-red-400'
                        : bladeInfo.decision === 'REVIEW'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                    }`}>
                      {bladeInfo.healthScore}/100
                    </div>
                    <div className="text-[10px] text-slate-500">HEALTH INDEX</div>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">{bladeInfo.summary}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px] tabular-nums">
                  <div className="rounded-lg bg-slate-50 px-2.5 py-2 dark:bg-slate-900/70">
                    <span className="block text-[10px] text-slate-500">Edge Nicks Found</span>
                    <strong className="text-slate-900 dark:text-white">{bladeInfo.nickCount} zone(s)</strong>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-2 dark:bg-slate-900/70">
                    <span className="block text-[10px] text-slate-500">Edge Uniformity</span>
                    <strong className="text-slate-900 dark:text-white">{bladeInfo.edgeUniformityPct}%</strong>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-2 dark:bg-slate-900/70">
                    <span className="block text-[10px] text-slate-500">Oxide / Rust Cue</span>
                    <strong className="text-amber-700 dark:text-amber-400">{bladeInfo.rustPct}%</strong>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2.5 py-2 dark:bg-slate-900/70">
                    <span className="block text-[10px] text-slate-500">Glare / Uncertainty</span>
                    <strong className="text-sky-700 dark:text-sky-400">{bladeInfo.glarePct}%</strong>
                  </div>
                </div>
                {bladeOnnxRes && (
                  <div className="mt-3 rounded-lg border border-cyan-500/40 bg-cyan-50/60 px-3 py-2 text-xs font-mono dark:bg-cyan-950/30">
                    SiameseBladeDiff ONNX: <strong>{bladeOnnxRes.status}</strong> ({(bladeOnnxRes.anomalyProb * 100).toFixed(1)}% anomaly prob)
                  </div>
                )}
                <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <strong>Optical Quality:</strong> {bladeInfo.qualityNote}
                </p>
              </div>

              {bladeInfo.regions.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Flagged Blade Zones ({bladeInfo.regions.length})
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">Tap to highlight</span>
                  </div>
                  <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                    {bladeInfo.regions.map((reg, idx) => {
                      const active = bladeRegionIdx === idx;
                      const dot = reg.kind === 'edge_nick' ? '#ef4444' : reg.kind === 'rust_oxide' ? '#f59e0b' : '#38bdf8';
                      return (
                        <button
                          key={`${reg.title}-${idx}`}
                          type="button"
                          onClick={() => setBladeRegionIdx(active ? null : idx)}
                          className={`flex w-full min-h-[42px] items-start justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'border-amber-500 bg-amber-500/10'
                              : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/60'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: dot }} />
                              <span className="truncate">{reg.title}</span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{reg.note}</div>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] tabular-nums text-amber-700 dark:text-amber-400">
                            {Math.round(reg.confidence * 100)}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-50/70 p-3 text-xs text-amber-950 dark:bg-amber-950/25 dark:text-amber-100">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <p>
                  <strong>Safety Interlock Rule:</strong> Visual inspection supplements—never replaces—hardwired E-Stop circuits, magnetic guard switches, and inline food-grade metal detectors. Internal micro-fatigue cracks cannot be seen by RGB cameras.
                </p>
              </div>
            </>
          ) : (
            <>
          {/* Active Summary Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {mode === 'ai-real'
                    ? 'AI Vision Inspection'
                    : mode === 'onnx'
                      ? `ScratchUNetSE_v5 ONNX (${onnxInputSize}×${onnxInputSize})`
                      : 'Offline Spectral Pixel Estimate'}
                </div>
                <h3 className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-white">
                  {mode === 'ai-real' && aiResult
                    ? aiResult.detectedCut
                    : isCustomUpload
                      ? 'Uploaded Cut Inspection'
                      : activeSpecimen
                        ? `${activeSpecimen.species.toUpperCase()} Sample #${activeSpecimen.id}`
                        : 'No Sample Loaded'}
                </h3>
              </div>
              {mode === 'ai-real' && aiResult ? (
                <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
                  {formatTier(aiResult.estimatedTier)}
                </span>
              ) : mode === 'spectral' && spectralInfo ? (
                <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
                  {formatTier(spectralInfo.estimatedTier)}
                </span>
              ) : null}
            </div>

            {mode === 'ai-real' && aiResult ? (
              <div className="mt-2.5 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <p>{aiResult.summary}</p>
                <p className="text-slate-500 dark:text-slate-400">
                  <strong>Lighting &amp; Focus:</strong> {aiResult.qualityNote}
                </p>
                {!aiResult.isMeatImage && (
                  <p className="font-medium text-amber-600 dark:text-amber-400">
                    Note: This image may not be a meat cut — verify input photo.
                  </p>
                )}
              </div>
            ) : mode === 'spectral' && spectralInfo ? (
              <div className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  Running <strong>Smart Offline Vision</strong> directly in browser (Gray-World WB + Sobel texture + spatial Rim/Marbling/Seam fat separation). Zero internet needed.
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  <strong>Image Quality:</strong> {spectralInfo.qualityNote}
                </p>
              </div>
            ) : mode === 'ai-real' && !loadingAi ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Upload or capture a meat cut photo and click <strong>Online AI Vision</strong>. If Wi-Fi drops, it automatically falls back to Smart Offline Vision in-browser.
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Toggle any tissue class below to isolate fat types, cartilage, fascia, or bone on the canvas.
              </p>
            )}

            {/* Stacked Composition Bar */}
            {activeBreakdown && (
              <div className="mt-4">
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  {SPECTRAL_CLASS_ORDER.map((k) => {
                    const v = activeBreakdown[k] ?? 0;
                    if (v <= 0) return null;
                    return (
                      <div
                        key={k}
                        title={`${TISSUE_META[k].label}: ${v.toFixed(1)}%`}
                        style={{ width: `${v}%`, backgroundColor: TISSUE_META[k].color }}
                        className="h-full transition-all"
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Layer Toggles & Percentages */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">
                Tissue Layers ({mode === 'onnx' ? '6 Colab Classes' : '8 Classes'})
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleAllLayers(true)}
                  className="text-cyan-700 hover:underline dark:text-cyan-400"
                >
                  All
                </button>
                <span className="text-slate-400">·</span>
                <button
                  type="button"
                  onClick={() => toggleAllLayers(false)}
                  className="text-slate-500 hover:underline dark:text-slate-400"
                >
                  None
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {(mode === 'onnx' ? NOTEBOOK_TISSUE_ORDER : SPECTRAL_CLASS_ORDER).map((k) => {
                const meta = TISSUE_META[k];
                const on = activeLayers[k];
                const pct = activeBreakdown?.[k] ?? 0;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setActiveLayers((prev) => ({ ...prev, [k]: !prev[k] }))}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      on
                        ? 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/70'
                        : 'border-transparent opacity-45 hover:opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-3 w-3 shrink-0 rounded-sm border border-slate-400/50"
                        style={{ backgroundColor: meta.color }}
                      />
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate dark:text-slate-100">
                          {meta.label}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate dark:text-slate-400">
                          {meta.description}
                        </div>
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                      {pct.toFixed(1)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detected Region List (Both AI Vision and Offline Smart Vision) */}
          {(() => {
            const regions =
              mode === 'ai-real' && aiResult
                ? aiResult.regions
                : mode === 'spectral' && spectralInfo
                  ? spectralInfo.offlineRegions
                  : [];
            if (regions.length === 0) return null;
            return (
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Detected Regions ({regions.length}) · {mode === 'ai-real' ? 'Online AI' : 'Offline CV'}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    Tap to highlight
                  </span>
                </div>
                <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
                  {regions.map((reg, idx) => {
                    const meta = TISSUE_META[reg.label] ?? TISSUE_META.uncertain_glare;
                    const active = selectedRegionIdx === idx;
                    return (
                      <button
                        key={`${reg.title}-${idx}`}
                        type="button"
                        onClick={() => setSelectedRegionIdx(active ? null : idx)}
                        className={`flex w-full min-h-[44px] items-start justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-cyan-500 bg-cyan-500/10'
                            : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: meta.color }} />
                            <span className="truncate">{reg.title}</span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{reg.note}</div>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-cyan-700 dark:text-cyan-400">
                          {Math.round(reg.confidence * 100)}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Ground-Truth Comparison (when viewing a synthetic specimen) */}
          {!isCustomUpload && activeSpecimen && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-[#0b1830]">
              <div className="mb-2 flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Digital Twin Mass Priors (Sample #{activeSpecimen.id})
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[11px] tabular-nums text-slate-700 dark:text-slate-300">
                <div className="flex justify-between"><span>Total Fat</span><span>{activeSpecimen.fat_pct}%</span></div>
                <div className="flex justify-between"><span>Marbling</span><span>{activeSpecimen.marbling_fat_pct}%</span></div>
                <div className="flex justify-between"><span>Subcut. Fat</span><span>{activeSpecimen.subcut_fat_pct}%</span></div>
                <div className="flex justify-between"><span>Cartilage</span><span>{activeSpecimen.cartilage_pct}%</span></div>
                <div className="flex justify-between"><span>Fascia</span><span>{activeSpecimen.fascia_pct}%</span></div>
                <div className="flex justify-between"><span>Bone</span><span>{activeSpecimen.bone_pct}%</span></div>
                <div className="flex justify-between"><span>pH</span><span>{activeSpecimen.pH}</span></div>
                <div className="flex justify-between"><span>WBSF Proxy</span><span>{activeSpecimen.WBSF}</span></div>
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </div>

      {/* How Live Video Upload Converts to RGB Images */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Film className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              <h3 className="text-base font-semibold">
                How Live Video Upload Converts to RGB Images
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              AI vision models cannot read raw video streams directly — every uploaded video or camera feed is decoded into individual RGB pixel tensors before tissue detection runs.
            </p>
          </div>
          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            H×W×4 RGBA / BGR · → · 1×3×H×W float32 [0–1]
          </div>
        </div>

        {/* 6-Step Conversion Pipeline */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {[
            {
              step: '01',
              title: 'Video Stream / File',
              spec: 'MP4 · WebM · Webcam',
              text: 'Compressed video arrives as a sequence of motion frames encoded with temporal differences (H.264 / VP9).',
            },
            {
              step: '02',
              title: 'Frame Sampling',
              spec: '1–5 FPS Snapshots',
              text: 'The decoder extracts individual still frames at a steady interval so motion blur does not distort tissue edges.',
            },
            {
              step: '03',
              title: 'Resize & Letterbox',
              spec: '96×96 / 224×224',
              text: 'Each still frame is cropped or padded to the fixed square dimensions required by ScratchUNetSE_v5, ConvNeXtMini, and SiameseBladeDiff.',
            },
            {
              step: '04',
              title: 'YUV / BGR → RGB',
              spec: '3 Color Planes',
              text: 'Cameras send YUV, OpenCV reads BGR, and browser canvas uses RGBA. Reordering and dropping Alpha leaves pure R, G, B.',
            },
            {
              step: '05',
              title: 'Normalize Tensor',
              spec: 'uint8 ÷ 255.0',
              text: 'Integer values (0–255) are scaled to floats (0.0–1.0) and arranged channel-first as (1, 3, H, W) arrays.',
            },
            {
              step: '06',
              title: 'Model Inference',
              spec: '6-Class Mask Out',
              text: 'The normalized RGB tensor feeds the segmentation and classification layers to locate lean, fats, cartilage, and bone.',
            },
          ].map((item, idx) => (
            <div
              key={item.step}
              className="relative flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div>
                <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                  <span className="font-semibold text-cyan-700 dark:text-cyan-400">STEP {item.step}</span>
                  {idx < 5 && (
                    <ArrowRight className="hidden h-3 w-3 text-slate-400 xl:block" />
                  )}
                </div>
                <div className="mt-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.text}
                </p>
              </div>
              <div className="mt-2.5 border-t border-slate-200 pt-1.5 font-mono text-[10px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {item.spec}
              </div>
            </div>
          ))}
        </div>

        {/* Live R / G / B Channel Split of the Active Image */}
        <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Live RGB Channel Split — {imageLabel}
              </div>
              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {rgbStats
                  ? `Source ${rgbStats.w}×${rgbStats.h} px · Tensor shape (1, 3, ${rgbStats.h}, ${rgbStats.w})`
                  : 'Load any specimen or upload a meat photo to inspect its RGB matrices'}
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-[11px] dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setChannelGrayscale(false)}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  !channelGrayscale
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Color-Tinted Planes
              </button>
              <button
                type="button"
                onClick={() => setChannelGrayscale(true)}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  channelGrayscale
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Grayscale Matrix (Model View)
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                key: 'R',
                label: 'Red (R) Channel',
                ref: redCanvasRef,
                mean: rgbStats?.meanR,
                accent: 'text-rose-600 dark:text-rose-400',
                hint: 'High across lean red muscle, bright marbling, and oxygenated tissue.',
              },
              {
                key: 'G',
                label: 'Green (G) Channel',
                ref: greenCanvasRef,
                mean: rgbStats?.meanG,
                accent: 'text-emerald-600 dark:text-emerald-400',
                hint: 'Lower in deep red lean; rises sharply on white or yellowish fat seams.',
              },
              {
                key: 'B',
                label: 'Blue (B) Channel',
                ref: blueCanvasRef,
                mean: rgbStats?.meanB,
                accent: 'text-sky-600 dark:text-sky-400',
                hint: 'Lowest in muscle & yellow fat; slightly higher on cool cartilage, bone & glare.',
              },
            ].map((ch) => (
              <div
                key={ch.key}
                className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 text-xs dark:border-slate-800">
                  <span className={`font-semibold ${ch.accent}`}>{ch.label}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
                    {ch.mean !== undefined ? `Mean ${ch.mean.toFixed(0)} / 255` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-center bg-slate-950 p-2.5">
                  <canvas
                    ref={ch.ref}
                    className="max-h-40 w-auto max-w-full rounded border border-slate-800"
                  />
                </div>
                <p className="px-3 py-2 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  {ch.hint}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
            <div className="text-slate-500 dark:text-slate-400">
              // Browser Canvas (RGBA → RGBCHW tensor) &nbsp;·&nbsp; OpenCV Python (BGR → RGB)
            </div>
            <div className="mt-1 overflow-x-auto whitespace-nowrap">
              <span className="text-cyan-700 dark:text-cyan-400">Web:</span> rgb[c,y,x] = rgba[i + c] / 255.0 &nbsp;|&nbsp;{' '}
              <span className="text-cyan-700 dark:text-cyan-400">Python:</span> frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB).transpose(2, 0, 1) / 255.0
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
