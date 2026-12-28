import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  Play,
  Pause,
  RotateCcw,
  OctagonX,
  Eye,
  Tag,
  Layers,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Gauge,
  X,
  Maximize2,
  Minimize2,
  Box,
  Info,
  ZoomIn,
  Presentation,
  ArrowRight,
  Lightbulb,
} from 'lucide-react';
import {
  SIMULATION_STAGES,
  type CameraPreset,
  type CompositionViewMode,
  type MachineComponentSpec,
  type SimulationState,
} from '../types/simulation';
import { MACHINE_COMPONENTS } from '../data/machineComponents';
import {
  MUTTON_CUTS,
  MUTTON_CUT_MAP,
  MUTTON_COLORS,
  MUTTON_SEGMENTED_COLORS,
  type MuttonCutId,
} from '../data/muttonCuts';
import { HARDWARE_PRESENTATION_SLIDES } from '../data/presentationDeck';

interface DigitalTwin3DProps {
  sim: SimulationState;
  isDark: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onTogglePlay: () => void;
  onResetSim: () => void;
  onEmergencyStop: () => void;
  onToggleSlowMo: () => void;
  onToggleAutoMode: () => void;
  onStepStage: (stageId: number) => void;
  onChangeComposition: (mode: CompositionViewMode) => void;
  onClearManualInspection: () => void;
  onSelectCut: (cutId: MuttonCutId) => void;
  onToggleAutoCycleCut: () => void;
  onOpenSoftwarePresentation: () => void;
  autoStartHardwareTour?: number;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  isometric: { pos: [5.9, 3.85, 6.45], target: [0, 1.38, 0] },
  front: { pos: [0, 1.95, 8.8], target: [0, 1.38, 0] },
  top: { pos: [0, 9.2, 0.25], target: [0, 1.2, 0] },
  side: { pos: [8.8, 2.1, 0.1], target: [0, 1.38, 0] },
  reset: { pos: [5.9, 3.85, 6.45], target: [0, 1.38, 0] },
};

const EXPLODED_OVERVIEW_PRESET: { pos: [number, number, number]; target: [number, number, number] } = {
  pos: [6.85, 4.45, 7.65],
  target: [0, 1.52, 0.12],
};

// Preferred camera approach direction & minimum framing distance for each part
// so zooming into any label never clips behind the cabinet or gantry.
const COMPONENT_FOCUS_VIEW: Record<string, { dir: [number, number, number]; dist: number }> = {
  frame: { dir: [0.55, 0.42, 0.72], dist: 6.8 },
  conveyor_1: { dir: [-0.36, 0.56, 0.74], dist: 3.4 },
  conveyor_2: { dir: [0.36, 0.56, 0.74], dist: 3.4 },
  motor_1: { dir: [-0.35, 0.3, 0.88], dist: 1.75 },
  motor_2: { dir: [0.22, 0.3, 0.92], dist: 1.75 },
  motor_3: { dir: [-0.22, 0.3, 0.92], dist: 1.75 },
  motor_4: { dir: [0.35, 0.3, 0.88], dist: 1.75 },
  rollers: { dir: [-0.42, 0.46, 0.78], dist: 4.5 },
  raspberry_pi: { dir: [-0.28, 0.44, 0.85], dist: 1.55 },
  rgb_camera: { dir: [-0.45, 0.25, 0.85], dist: 2.25 },
  ultrasound_module: { dir: [0.24, 0.22, 0.94], dist: 1.95 },
  acoustic_module: { dir: [-0.48, 0.32, -0.81], dist: 1.95 },
  rust_module: { dir: [0.55, 0.28, -0.78], dist: 1.95 },
  motor_drivers: { dir: [0.18, 0.44, 0.88], dist: 1.55 },
  cutting_mechanism: { dir: [0.42, 0.22, 0.88], dist: 2.95 },
  safety_enclosure: { dir: [0.52, 0.3, 0.8], dist: 3.65 },
  emergency_stop: { dir: [0.35, 0.32, 0.88], dist: 1.55 },
  control_panel: { dir: [0.14, 0.28, 0.95], dist: 2.15 },
  input_loading: { dir: [-0.68, 0.48, 0.55], dist: 2.25 },
  output_collection: { dir: [0.68, 0.48, 0.55], dist: 2.35 },
  blade_camera: { dir: [0.58, 0.26, 0.77], dist: 1.65 },
  control_cabinet: { dir: [-0.24, 0.26, 0.93], dist: 3.45 },
  status_lights: { dir: [0.55, 0.22, 0.8], dist: 1.95 },
};

const _tmpVec = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _focusBox = new THREE.Box3();
const _focusCenter = new THREE.Vector3();
const _focusSize = new THREE.Vector3();
const _focusDir = new THREE.Vector3();

// ---------- Procedural PBR Texture Factories ----------

function createBrushedSteelMaps() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  cCtx.fillStyle = '#cfd8e3';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#4f4f4f';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * size;
    const h = Math.random() > 0.8 ? 2 : 1;
    const alpha = 0.03 + Math.random() * 0.08;
    cCtx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(30,41,59,${alpha * 0.85})`;
    cCtx.fillRect(0, y, size, h);

    const rv = 60 + Math.floor(Math.random() * 55);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, size, h);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap, bumpMap: roughnessMap };
}

function createConveyorBeltMaps() {
  const w = 512;
  const h = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = w;
  cCanvas.height = h;
  const ctx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext('2d')!;

  ctx.fillStyle = '#1b2432';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#505050';
  bCtx.fillRect(0, 0, w, h);

  // Subtle woven rubber grain
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, y, 4, 2);
  }

  // Cleated food-grade belt ribs
  for (let x = 0; x < w; x += 32) {
    ctx.fillStyle = '#283548';
    ctx.fillRect(x, 0, 9, h);
    ctx.fillStyle = '#0f1622';
    ctx.fillRect(x + 9, 0, 3, h);

    bCtx.fillStyle = '#dcdcdc';
    bCtx.fillRect(x, 0, 9, h);
    bCtx.fillStyle = '#181818';
    bCtx.fillRect(x + 9, 0, 3, h);
  }

  // Precision edge tracking lines
  ctx.fillStyle = 'rgba(56,189,248,0.42)';
  ctx.fillRect(0, 14, w, 5);
  ctx.fillRect(0, h - 19, w, 5);

  // Subtle directional chevrons
  ctx.strokeStyle = 'rgba(125,211,252,0.38)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let x = 22; x < w; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 82);
    ctx.lineTo(x + 28, h / 2);
    ctx.lineTo(x, h - 82);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.2, 1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3.2, 1);

  return { map, bumpMap };
}

function createLabFloorTexture(dark: boolean): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = dark ? '#0a1428' : '#dde6f1';
  ctx.fillRect(0, 0, size, size);

  // Subtle epoxy speckle
  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = dark
      ? i % 2 === 0 ? 'rgba(56,189,248,0.035)' : 'rgba(255,255,255,0.018)'
      : i % 2 === 0 ? 'rgba(15,23,42,0.03)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Tile seams
  ctx.strokeStyle = dark ? 'rgba(56,189,248,0.14)' : 'rgba(15,23,42,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.strokeStyle = dark ? 'rgba(56,189,248,0.06)' : 'rgba(15,23,42,0.05)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSafetyZoneTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Subtle floor mat shadow inside perimeter
  ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
  ctx.beginPath();
  ctx.roundRect(24, 24, w - 48, h - 48, 18);
  ctx.fill();

  // Hazard dashed border
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
  ctx.lineWidth = 12;
  ctx.setLineDash([28, 20]);
  ctx.strokeRect(20, 20, w - 40, h - 40);
  ctx.restore();

  // Clean corner brackets
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
  ctx.lineWidth = 6;
  const c = 44;
  const corners = [
    [10, 10, 1, 1],
    [w - 10, 10, -1, 1],
    [10, h - 10, 1, -1],
    [w - 10, h - 10, -1, -1],
  ];
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * c, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * c);
    ctx.stroke();
  });

  // Floor markings
  ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('INPUT ZONE', 72, h - 48);
  ctx.fillText('ENCLOSED PROCESSING BAY', w / 2 - 140, h - 48);
  ctx.fillText('OUTPUT / QUARANTINE', w - 315, h - 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSampleTexture(mode: CompositionViewMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (mode === 'original') {
    // Clean, non-graphic synthetic layered silicone/gel laboratory block
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#ead4c6');
    grad.addColorStop(0.22, '#d58984');
    grad.addColorStop(0.75, '#c4716d');
    grad.addColorStop(1, '#e7cfc0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Soft synthetic marbling veins
    ctx.strokeStyle = 'rgba(248,236,225,0.45)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(30 + i * 78, 52);
      ctx.bezierCurveTo(60 + i * 72, 110, 10 + i * 78, 150, 75 + i * 70, 200);
      ctx.stroke();
    }
    // Synthetic bone core indicator
    ctx.fillStyle = '#f3ece0';
    ctx.beginPath();
    ctx.ellipse(246, 130, 56, 26, 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4c3ad';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Synthetic cartilage band
    ctx.fillStyle = '#bfd0e2';
    ctx.beginPath();
    ctx.roundRect(352, 134, 88, 38, 10);
    ctx.fill();
    // Center seam guide
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 256);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(15,23,42,0.55)';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('SYNTHETIC TEST BLOCK', 148, 236);
  } else {
    // Crisp U-Net pixel segmentation map (PDF spec colors)
    ctx.fillStyle = '#dc2626'; // Muscle - Red
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#facc15'; // Fat - Yellow
    ctx.fillRect(0, 0, 512, 58);
    ctx.fillRect(0, 200, 208, 56);
    ctx.fillStyle = '#f8fafc'; // Bone - White
    ctx.beginPath();
    ctx.ellipse(246, 130, 62, 32, 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2563eb'; // Cartilage - Blue
    ctx.beginPath();
    ctx.roundRect(344, 128, 104, 54, 12);
    ctx.fill();
    ctx.fillStyle = '#64748b'; // Uncertain - Grey
    ctx.fillRect(424, 58, 88, 64);

    // High-precision pixel grid & contour outlines
    ctx.strokeStyle = 'rgba(15,23,42,0.28)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 512; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 0; y < 256; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRpiTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0d6f3d';
  ctx.fillRect(0, 0, 512, 320);

  // PCB silkscreen border
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 300);

  // Copper routing traces
  ctx.strokeStyle = '#38a169';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(32, 74 + i * 13);
    ctx.lineTo(290 + (i % 3) * 18, 74 + i * 13);
    ctx.lineTo(320 + (i % 3) * 18, 52 + i * 14);
    ctx.stroke();
  }
  // 40-pin GPIO silkscreen
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(28, 22, 310, 36);
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(40 + i * 15, 32, 4, 0, Math.PI * 2);
    ctx.arc(40 + i * 15, 48, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Broadcom metal shield SoC
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(160, 104, 108, 104);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(160, 104, 108, 104);
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('BCM2711', 180, 160);
  // RAM chip
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(286, 118, 58, 86);
  // Labels
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Raspberry Pi 4B', 42, 274);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#bbf7d0';
  ctx.fillText('EDGE AI NODE', 42, 294);
  // Power & ACT LEDs
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(48, 210, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(68, 210, 6, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createControlScreen(
  ctx: CanvasRenderingContext2D,
  stage: number,
  progress: number,
  isFault: boolean,
  isRunning: boolean,
  batchId: string,
  elapsed: number
) {
  ctx.fillStyle = isFault ? '#23060a' : '#031124';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = isFault ? '#ef4444' : '#06b6d4';
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 500, 244);

  // Header strip
  ctx.fillStyle = isFault ? 'rgba(239,68,68,0.2)' : 'rgba(6,182,212,0.16)';
  ctx.fillRect(9, 9, 494, 46);
  ctx.fillStyle = isFault ? '#fca5a5' : '#67e8f9';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SLAUGHTER BOT', 22, 40);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '14px monospace';
  ctx.fillText(`BATCH ${batchId}`, 362, 38);

  const stageDef = SIMULATION_STAGES[stage - 1] ?? SIMULATION_STAGES[0];
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`STAGE ${stage}/10 · ${stageDef.shortTitle.toUpperCase()}`, 22, 92);

  // Live stage progress bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(22, 106, 468, 12);
  ctx.fillStyle = isFault ? '#ef4444' : '#22d3ee';
  ctx.fillRect(22, 106, Math.max(12, Math.round(468 * progress)), 12);

  // Mini live waveform monitor
  ctx.fillStyle = '#071c36';
  ctx.fillRect(22, 130, 286, 66);
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 130, 286, 66);
  ctx.strokeStyle = isFault ? '#f87171' : '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x < 280; x += 6) {
    const y = 163 + Math.sin(elapsed * 4 + x * 0.08) * (isFault ? 4 : 18) * Math.cos(x * 0.02);
    if (x === 0) ctx.moveTo(25 + x, y);
    else ctx.lineTo(25 + x, y);
  }
  ctx.stroke();

  // Right status tile
  ctx.fillStyle = isFault ? '#7f1d1d' : isRunning ? '#064e3b' : '#78350f';
  ctx.fillRect(322, 130, 168, 66);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(isFault ? 'SAFETY HALT' : isRunning ? 'NOMINAL RUN' : 'PAUSED', 340, 158);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('4×12V DC · RPi4B', 340, 180);

  // Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText('SIMULATED DATA · MULTIMODAL DIGITAL TWIN', 22, 228);
}

function createMeatFiberBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  // Fine organic muscle striations running along the cut grain
  for (let i = 0; i < 420; i++) {
    const y = (i * 256) / 420;
    const tone = 112 + Math.round(Math.sin(i * 0.65) * 26 + Math.cos(i * 1.9) * 14);
    ctx.strokeStyle = `rgba(${tone},${tone},${tone},0.55)`;
    ctx.lineWidth = 0.8 + (i % 3) * 0.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) {
      const wave = Math.sin(x * 0.055 + i * 0.35) * 2.1;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Subtle moist surface micro-dimples
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 900; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 0.6 + rand() * 1.8;
    const bright = rand() > 0.45 ? 168 : 88;
    ctx.fillStyle = `rgba(${bright},${bright},${bright},0.18)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createBonePorousBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 8831;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Matte trabecular / speckled ivory pores
  for (let i = 0; i < 2200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 0.7 + rand() * 2.4;
    const tone = rand() > 0.6 ? 210 : 72;
    ctx.fillStyle = `rgba(${tone},${tone},${tone},0.22)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Slight lengthwise bone flutes
  for (let i = 0; i < 36; i++) {
    const x = rand() * 256;
    ctx.strokeStyle = 'rgba(110,110,110,0.18)';
    ctx.lineWidth = 1 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (rand() - 0.5) * 14, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

type MuttonPieceId = 'bone' | 'meat_1' | 'meat_2' | 'meat_3';

interface MuttonPiece {
  id: MuttonPieceId;
  group: THREE.Group;
  originalMeshes: THREE.InstancedMesh;
  segmentedMeshes: THREE.InstancedMesh;
  splitOffset: { x: number; y: number; z: number; rotY: number };
}

interface MuttonCutModel {
  root: THREE.Group;
  pieces: MuttonPiece[];
  voxelHeight: number;
}

function getMuttonPieceId(row: number, cell: string): MuttonPieceId {
  if (cell === 'K' || cell === 'W' || cell === 'H') return 'bone';
  if (row <= 3) return 'meat_1';
  if (row <= 6) return 'meat_2';
  return 'meat_3';
}

function buildAllMuttonCutModels(
  isSoftwareGl: boolean,
  meatBumpTex: THREE.CanvasTexture,
  boneBumpTex: THREE.CanvasTexture
): Map<MuttonCutId, MuttonCutModel> {
  const models = new Map<MuttonCutId, MuttonCutModel>();
  const tmpColor = new THREE.Color();
  const mat4 = new THREE.Matrix4();

  MUTTON_CUTS.forEach((cut) => {
    const rows = cut.grid.length;
    const cols = cut.grid[0].length;
    const midCol = cols / 2;
    const midRow = rows / 2;

    const buckets: Record<MuttonPieceId, { x: number; z: number; key: string }[]> = {
      bone: [],
      meat_1: [],
      meat_2: [],
      meat_3: [],
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = cut.grid[r][c];
        if (!ch || ch === '.') continue;
        const pieceId = getMuttonPieceId(r, ch);
        const x = (c - midCol + 0.5) * cut.voxelSize;
        const z = (r - midRow + 0.5) * cut.voxelSize;
        buckets[pieceId].push({ x, z, key: ch });
      }
    }

    // Subtle beveled voxel block catches soft specular light along every edge
    const geo = new RoundedBoxGeometry(
      cut.voxelSize * 0.992,
      cut.voxelHeight,
      cut.voxelSize * 0.992,
      isSoftwareGl ? 1 : 2,
      cut.voxelSize * 0.09
    );

    const root = new THREE.Group();
    root.visible = cut.id === 'rib_rack';

    const pieceIds: MuttonPieceId[] = ['bone', 'meat_1', 'meat_2', 'meat_3'];
    const pieces: MuttonPiece[] = pieceIds
      .filter((id) => buckets[id].length > 0)
      .map((id) => {
        const coords = buckets[id];
        const isBone = id === 'bone';

        const origMat = isBone
          ? new THREE.MeshStandardMaterial({
              roughness: 0.66,
              metalness: 0.02,
              bumpMap: boneBumpTex,
              bumpScale: 0.014,
            })
          : new THREE.MeshPhysicalMaterial({
              roughness: 0.44,
              metalness: 0.02,
              clearcoat: 0.34,
              clearcoatRoughness: 0.36,
              bumpMap: meatBumpTex,
              bumpScale: 0.011,
            });

        const segMat = new THREE.MeshStandardMaterial({
          roughness: 0.42,
          metalness: 0.04,
        });

        const originalMeshes = new THREE.InstancedMesh(geo, origMat, coords.length);
        const segmentedMeshes = new THREE.InstancedMesh(geo, segMat, coords.length);

        coords.forEach((cell, i) => {
          // Slight natural voxel height relief so fat cap, crust, and bone protrude authentically
          const yScale =
            cell.key === 'O'
              ? 0.88
              : cell.key === 'W' || cell.key === 'H'
                ? 1.12
                : cell.key === 'K'
                  ? 0.96
                  : cell.key === 'F'
                    ? 1.05
                    : 1.0;

          mat4.makeScale(1, yScale, 1);
          mat4.setPosition(cell.x, 0, cell.z);

          originalMeshes.setMatrixAt(i, mat4);
          tmpColor.setHex(MUTTON_COLORS[cell.key] ?? 0xc23239);
          originalMeshes.setColorAt(i, tmpColor);

          segmentedMeshes.setMatrixAt(i, mat4);
          tmpColor.setHex(MUTTON_SEGMENTED_COLORS[cell.key] ?? 0xdc2626);
          segmentedMeshes.setColorAt(i, tmpColor);
        });

        originalMeshes.instanceMatrix.needsUpdate = true;
        if (originalMeshes.instanceColor) originalMeshes.instanceColor.needsUpdate = true;
        originalMeshes.computeBoundingSphere();
        originalMeshes.castShadow = !isSoftwareGl;
        originalMeshes.receiveShadow = true;

        segmentedMeshes.instanceMatrix.needsUpdate = true;
        if (segmentedMeshes.instanceColor) segmentedMeshes.instanceColor.needsUpdate = true;
        segmentedMeshes.computeBoundingSphere();
        segmentedMeshes.castShadow = !isSoftwareGl;
        segmentedMeshes.receiveShadow = true;
        segmentedMeshes.visible = false;

        const group = new THREE.Group();
        group.add(originalMeshes);
        group.add(segmentedMeshes);
        root.add(group);
        return {
          id,
          group,
          originalMeshes,
          segmentedMeshes,
          splitOffset: cut.splitOffsets[id],
        };
      });

    models.set(cut.id, { root, pieces, voxelHeight: cut.voxelHeight });
  });

  return models;
}

export const DigitalTwin3D: React.FC<DigitalTwin3DProps> = ({
  sim,
  isDark,
  isFullscreen,
  onToggleFullscreen,
  onTogglePlay,
  onResetSim,
  onEmergencyStop,
  onToggleSlowMo,
  onToggleAutoMode,
  onStepStage,
  onChangeComposition,
  onClearManualInspection,
  onSelectCut,
  onToggleAutoCycleCut,
  onOpenSoftwarePresentation,
  autoStartHardwareTour = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [exploded, setExploded] = useState<number>(0);
  const [transparentGuard, setTransparentGuard] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);

  const [showExplodedBanner, setShowExplodedBanner] = useState<boolean>(false);
  const [hwTourOpen, setHwTourOpen] = useState<boolean>(false);
  const [hwSlideIdx, setHwSlideIdx] = useState<number>(0);
  const [hwAutoPlay, setHwAutoPlay] = useState<boolean>(false);

  const simRef = useRef(sim);
  const isDarkRef = useRef(isDark);
  const explodedRef = useRef(exploded);
  const transparentRef = useRef(transparentGuard);
  const showLabelsRef = useRef(showLabels);
  const selectedIdRef = useRef(selectedId);
  const cameraGoalRef = useRef<{ pos: [number, number, number]; target: [number, number, number] } | null>(null);
  const focusComponentRef = useRef<(id: string, targetExploded?: number) => void>(() => {});
  const setSelectedIdRef = useRef(setSelectedId);

  simRef.current = sim;
  isDarkRef.current = isDark;
  explodedRef.current = exploded;
  transparentRef.current = transparentGuard;
  showLabelsRef.current = showLabels;
  selectedIdRef.current = selectedId;

  const triggerPreset = (preset: CameraPreset) => {
    cameraGoalRef.current = CAMERA_PRESETS[preset];
  };

  const handleSelectComponent = (id: string | null, opts?: { targetExploded?: number; resetOnClear?: boolean }) => {
    setSelectedId(id);
    if (id) {
      setShowExplodedBanner(false);
      explodedRef.current = opts?.targetExploded ?? exploded;
      focusComponentRef.current(id, opts?.targetExploded ?? exploded);
    } else if (opts?.resetOnClear) {
      cameraGoalRef.current = exploded > 0.1 ? EXPLODED_OVERVIEW_PRESET : CAMERA_PRESETS.isometric;
    }
  };

  const handleToggleExploded = () => {
    const next = exploded > 0.5 ? 0 : 1;
    setExploded(next);
    explodedRef.current = next;
    if (next > 0) {
      if (selectedId) {
        focusComponentRef.current(selectedId, next);
      } else {
        setShowExplodedBanner(true);
        cameraGoalRef.current = EXPLODED_OVERVIEW_PRESET;
      }
    } else {
      setShowExplodedBanner(false);
      if (selectedId) {
        focusComponentRef.current(selectedId, next);
      } else {
        cameraGoalRef.current = CAMERA_PRESETS.isometric;
      }
    }
  };

  const applyHardwareSlide = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(HARDWARE_PRESENTATION_SLIDES.length - 1, idx));
    const slide = HARDWARE_PRESENTATION_SLIDES[safeIdx];
    setHwSlideIdx(safeIdx);
    setExploded(slide.exploded);
    explodedRef.current = slide.exploded;
    if (slide.stageId) {
      onStepStage(slide.stageId);
    }
    if (slide.primaryComponentId) {
      setShowExplodedBanner(false);
      setSelectedId(slide.primaryComponentId);
      focusComponentRef.current(slide.primaryComponentId, slide.exploded);
    } else {
      setSelectedId(null);
      if (slide.cameraPreset === 'exploded') {
        setShowExplodedBanner(true);
        cameraGoalRef.current = EXPLODED_OVERVIEW_PRESET;
      } else {
        setShowExplodedBanner(false);
        cameraGoalRef.current = CAMERA_PRESETS.isometric;
      }
    }
  };

  const startHardwareTour = (idx = 0) => {
    setHwTourOpen(true);
    setHwAutoPlay(false);
    applyHardwareSlide(idx);
  };

  const closeHardwareTour = () => {
    setHwTourOpen(false);
    setHwAutoPlay(false);
    setShowExplodedBanner(false);
    setExploded(0);
    explodedRef.current = 0;
    setSelectedId(null);
    cameraGoalRef.current = CAMERA_PRESETS.isometric;
  };

  // Triggered when user jumps back from the Software Presentation tab
  useEffect(() => {
    if (autoStartHardwareTour > 0) {
      startHardwareTour(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartHardwareTour]);

  // Auto-advance Hardware Presentation slides every 8s when playing
  useEffect(() => {
    if (!hwTourOpen || !hwAutoPlay) return;
    const timer = window.setInterval(() => {
      const next = hwSlideIdx + 1 < HARDWARE_PRESENTATION_SLIDES.length ? hwSlideIdx + 1 : 0;
      applyHardwareSlide(next);
    }, 8000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hwTourOpen, hwAutoPlay, hwSlideIdx]);

  // Keyboard arrow shortcuts during Hardware Presentation
  useEffect(() => {
    if (!hwTourOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setHwAutoPlay(false);
        applyHardwareSlide((hwSlideIdx + 1) % HARDWARE_PRESENTATION_SLIDES.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setHwAutoPlay(false);
        applyHardwareSlide(
          (hwSlideIdx - 1 + HARDWARE_PRESENTATION_SLIDES.length) % HARDWARE_PRESENTATION_SLIDES.length
        );
      } else if (e.key === 'Escape') {
        closeHardwareTour();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hwTourOpen, hwSlideIdx]);

  const handleStepComponent = (delta: number) => {
    const idx = selectedId ? MACHINE_COMPONENTS.findIndex((c) => c.id === selectedId) : -1;
    const nextIdx =
      idx === -1
        ? delta > 0
          ? 0
          : MACHINE_COMPONENTS.length - 1
        : (idx + delta + MACHINE_COMPONENTS.length) % MACHINE_COMPONENTS.length;
    handleSelectComponent(MACHINE_COMPONENTS[nextIdx].id);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 960, container.clientHeight || 540);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialBg = isDarkRef.current ? 0x050c1b : 0xe6edf6;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 960) / (container.clientHeight || 540),
      0.1,
      90
    );
    camera.position.set(...CAMERA_PRESETS.isometric.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.isometric.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI * 0.488;
    controls.minDistance = 1.15;
    controls.maxDistance = 18;
    controls.update();

    const onControlStart = () => {
      cameraGoalRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // ---------- Balanced Industrial Studio Lighting Rig ----------
    const hemi = new THREE.HemisphereLight(0xdceeff, 0x16243a, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 2.35);
    keyLight.position.set(6.5, 11, 6.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc0dbff, 0.85);
    fillLight.position.set(-7, 5, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-6, 5.5, -7);
    scene.add(rimLight);

    // Overhead studio softbox area lights (hardware GPU only per skill guide)
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox1 = new THREE.RectAreaLight(0xffffff, 2.4, 7.5, 1.4);
      softbox1.position.set(0, 5.8, 1.8);
      softbox1.lookAt(0, 1.2, 0);
      scene.add(softbox1);

      const softbox2 = new THREE.RectAreaLight(0xbae6fd, 1.8, 6.0, 1.2);
      softbox2.position.set(0, 5.4, -2.2);
      softbox2.lookAt(0, 1.3, 0);
      scene.add(softbox2);
    }

    // Dynamic accent lights (cutting bay interior + tower beacon bounce)
    const bayLight = new THREE.PointLight(0x38bdf8, 1.4, 3.6);
    bayLight.position.set(0, 2.55, 0.15);
    scene.add(bayLight);

    const towerPointLight = new THREE.PointLight(0x10b981, 1.2, 3.8);
    towerPointLight.position.set(0.65, 3.55, -0.65);
    scene.add(towerPointLight);

    // ---------- Procedural Textures & PBR Materials ----------
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const steelMaps = createBrushedSteelMaps();
    steelMaps.map.anisotropy = maxAniso;
    steelMaps.roughnessMap.anisotropy = maxAniso;

    const belt1Maps = createConveyorBeltMaps();
    belt1Maps.map.anisotropy = maxAniso;
    const belt2Maps = createConveyorBeltMaps();
    belt2Maps.map.anisotropy = maxAniso;

    const floorDarkTex = createLabFloorTexture(true);
    floorDarkTex.anisotropy = maxAniso;
    const floorLightTex = createLabFloorTexture(false);
    floorLightTex.anisotropy = maxAniso;
    const safetyZoneTex = createSafetyZoneTexture();
    safetyZoneTex.anisotropy = maxAniso;
    const rpiTex = createRpiTexture();
    rpiTex.anisotropy = maxAniso;
    const sampleTexOrig = createSampleTexture('original');
    sampleTexOrig.anisotropy = maxAniso;
    const sampleTexSeg = createSampleTexture('segmented');
    sampleTexSeg.anisotropy = maxAniso;

    const steelMat = new THREE.MeshPhysicalMaterial({
      map: steelMaps.map,
      roughnessMap: steelMaps.roughnessMap,
      bumpMap: steelMaps.bumpMap,
      bumpScale: 0.008,
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.34,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
    });
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      metalness: 0.98,
      roughness: 0.12,
      clearcoat: 0.6,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x263449,
      metalness: 0.74,
      roughness: 0.44,
    });
    const anodizedBlueMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c4a6e,
      metalness: 0.85,
      roughness: 0.26,
      clearcoat: 0.4,
    });
    const accentCyanMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.55,
      metalness: 0.55,
      roughness: 0.22,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a04a,
      metalness: 0.88,
      roughness: 0.28,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.05,
      roughness: 0.88,
    });
    const cableMat = new THREE.MeshStandardMaterial({
      color: 0x172030,
      metalness: 0.15,
      roughness: 0.72,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.22,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    });

    // ---------- Industrial Floor & Safety Footprint ----------
    const floorMat = new THREE.MeshStandardMaterial({
      map: isDarkRef.current ? floorDarkTex : floorLightTex,
      roughness: 0.55,
      metalness: 0.22,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const safetyZoneMat = new THREE.MeshBasicMaterial({
      map: safetyZoneTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const safetyZone = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 3.85), safetyZoneMat);
    safetyZone.rotation.x = -Math.PI / 2;
    safetyZone.position.y = 0.016;
    scene.add(safetyZone);

    // Subtle overhead light fixture bar above machine (visual framing anchor)
    const ceilingBar = new THREE.Group();
    ceilingBar.position.set(0, 4.95, 0);
    const barFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 0.34), darkMetalMat);
    ceilingBar.add(barFrame);
    const barDiffuser = new THREE.Mesh(
      new THREE.BoxGeometry(6.9, 0.03, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    barDiffuser.position.y = -0.045;
    ceilingBar.add(barDiffuser);
    scene.add(ceilingBar);

    // Helper for registering clickable component groups + explode offsets
    const componentGroups = new Map<string, { group: THREE.Group; explodeOffset: THREE.Vector3 }>();
    const clickableMeshes: THREE.Object3D[] = [];
    const registerComponent = (id: string, explodeOffset: [number, number, number] = [0, 0, 0]) => {
      const g = new THREE.Group();
      g.userData.componentId = id;
      scene.add(g);
      componentGroups.set(id, { group: g, explodeOffset: new THREE.Vector3(...explodeOffset) });
      return g;
    };
    const tagGroupMeshes = (group: THREE.Group, id: string) => {
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.componentId = id;
          child.castShadow = !isSoftwareGl;
          child.receiveShadow = true;
          clickableMeshes.push(child);
        }
      });
    };

    // ---------- 1. STAINLESS STEEL SUPPORTING FRAME + INSTANCED BOLTS ----------
    const frameGroup = registerComponent('frame', [0, -0.35, 0]);
    const legCoords: [number, number][] = [
      [-3.72, -0.82],
      [-3.72, 0.82],
      [-1.08, -0.82],
      [-1.08, 0.82],
      [1.08, -0.82],
      [1.08, 0.82],
      [3.72, -0.82],
      [3.72, 0.82],
    ];
    legCoords.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.0, 0.11), steelMat);
      leg.position.set(lx, 0.57, lz);
      frameGroup.add(leg);
      // Machined collar & stainless leveling flange foot
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.16), darkMetalMat);
      collar.position.set(lx, 0.1, lz);
      frameGroup.add(collar);
      const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.07, 12), chromeMat);
      thread.position.set(lx, 0.055, lz);
      frameGroup.add(thread);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.045, 20), rubberMat);
      foot.position.set(lx, 0.0225, lz);
      frameGroup.add(foot);
      // Upper gusset plate
      const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.13), steelMat);
      gusset.position.set(lx, 0.99, lz);
      frameGroup.add(gusset);
    });
    [-0.82, 0.82].forEach((rz) => {
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(7.72, 0.1, 0.1), steelMat);
      topBeam.position.set(0, 1.06, rz);
      frameGroup.add(topBeam);
      const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(7.56, 0.065, 0.07), darkMetalMat);
      lowerRail.position.set(0, 0.28, rz);
      frameGroup.add(lowerRail);
    });
    [-3.72, -1.08, 1.08, 3.72].forEach((rx) => {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 1.7), darkMetalMat);
      cross.position.set(rx, 0.28, 0);
      frameGroup.add(cross);
    });
    // Instanced stainless hex flange bolts along front/back top rails
    const boltGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.024, 6);
    boltGeo.rotateX(Math.PI / 2);
    const boltPositions: [number, number, number][] = [];
    for (let x = -3.6; x <= 3.6; x += 0.45) {
      boltPositions.push([x, 1.06, 0.88]);
      boltPositions.push([x, 1.06, -0.88]);
    }
    const bolts = new THREE.InstancedMesh(boltGeo, chromeMat, boltPositions.length);
    boltPositions.forEach(([bx, by, bz], i) => {
      _dummy.position.set(bx, by, bz);
      _dummy.updateMatrix();
      bolts.setMatrixAt(i, _dummy.matrix);
    });
    bolts.instanceMatrix.needsUpdate = true;
    bolts.computeBoundingSphere();
    frameGroup.add(bolts);
    tagGroupMeshes(frameGroup, 'frame');

    // ---------- 2 & 3. CONVEYOR BELTS 1 & 2 (Machined Side Channels) ----------
    const buildConveyor = (id: string, cx: number, maps: ReturnType<typeof createConveyorBeltMaps>, explode: [number, number, number]) => {
      const g = registerComponent(id, explode);
      const bMat = new THREE.MeshStandardMaterial({
        map: maps.map,
        bumpMap: maps.bumpMap,
        bumpScale: 0.015,
        roughness: 0.72,
        metalness: 0.12,
      });
      const bed = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.16, 1.32), bMat);
      bed.position.set(cx, 1.18, 0);
      g.add(bed);
      // Curved bullnose belt end cylinders
      [-1.34, 1.34].forEach((ox) => {
        const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.32, 20), bMat);
        nose.rotation.x = Math.PI / 2;
        nose.position.set(cx + ox, 1.18, 0);
        g.add(nose);
      });
      // Machined stainless side skirts + extruded side rails + guide strips
      [-0.71, 0.71].forEach((sz) => {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 0.065), steelMat);
        skirt.position.set(cx, 1.21, sz);
        g.add(skirt);
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.74, 12), chromeMat);
        rail.rotation.z = Math.PI / 2;
        rail.position.set(cx, 1.39, sz);
        g.add(rail);
        [-1.1, 0, 1.1].forEach((px) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.04), darkMetalMat);
          post.position.set(cx + px, 1.32, sz);
          g.add(post);
        });
      });
      tagGroupMeshes(g, id);
    };
    buildConveyor('conveyor_1', -2.24, belt1Maps, [-0.42, 0.28, 0]);
    buildConveyor('conveyor_2', 2.24, belt2Maps, [0.42, 0.28, 0]);

    // ---------- 8. ROLLERS & PILLOW-BLOCK BEARINGS ----------
    const rollersGroup = registerComponent('rollers', [0, 0.18, -0.35]);
    const rollerMeshes: THREE.Mesh[] = [];
    const rollerXs = [-3.54, -2.68, -1.8, -0.94, 0.94, 1.8, 2.68, 3.54];
    rollerXs.forEach((rx) => {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.4, 24), chromeMat);
      roller.rotation.x = Math.PI / 2;
      roller.position.set(rx, 1.18, 0);
      rollersGroup.add(roller);
      rollerMeshes.push(roller);
      [-0.78, 0.78].forEach((bz) => {
        const block = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.07), darkMetalMat);
        block.position.set(rx, 1.18, bz);
        rollersGroup.add(block);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 16), accentCyanMat);
        cap.rotation.x = Math.PI / 2;
        cap.position.set(rx, 1.18, bz + (bz > 0 ? 0.035 : -0.035));
        rollersGroup.add(cap);
      });
    });
    tagGroupMeshes(rollersGroup, 'rollers');

    // ---------- 4–7. FOUR 12V DC GEARED MOTORS + COOLING FINS + CABLES ----------
    const motorRotors: THREE.Group[] = [];
    const buildMotor = (id: string, x: number, z: number, explode: [number, number, number]) => {
      const mg = registerComponent(id, explode);
      // Anodized ribbed motor housing
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.34, 24), anodizedBlueMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(x, 1.07, z);
      mg.add(barrel);
      // Cooling fin rings
      for (let f = -0.1; f <= 0.1; f += 0.05) {
        const fin = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.012, 8, 24), darkMetalMat);
        fin.position.set(x, 1.07, z + f);
        mg.add(fin);
      }
      // Brushed aluminum planetary gearbox flange
      const gearbox = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.14, 20), steelMat);
      gearbox.rotation.x = Math.PI / 2;
      gearbox.position.set(x, 1.07, z - 0.18);
      mg.add(gearbox);
      // Electrical junction box on top
      const jbox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.14), darkMetalMat);
      jbox.position.set(x, 1.24, z);
      mg.add(jbox);
      // Rotating slotted shaft coupler wheel
      const rotor = new THREE.Group();
      rotor.position.set(x, 1.07, z + 0.195);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 24), chromeMat);
      disc.rotation.x = Math.PI / 2;
      rotor.add(disc);
      const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.048), accentCyanMat);
      rotor.add(bar1);
      const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.048), darkMetalMat);
      rotor.add(bar2);
      mg.add(rotor);
      motorRotors.push(rotor);

      // Curved braided power cable routed cleanly to lower control cabinet
      const cableCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, 1.24, z),
        new THREE.Vector3(x, 1.24, z - 0.18),
        new THREE.Vector3(x * 0.72, 0.92, 0.78),
        new THREE.Vector3(Math.max(-1.6, Math.min(-0.3, x * 0.4)), 0.72, 0.65),
      ]);
      const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 22, 0.018, 8, false), cableMat);
      mg.add(cable);

      tagGroupMeshes(mg, id);
    };
    buildMotor('motor_1', -3.38, 1.02, [-0.55, 0, 0.65]);
    buildMotor('motor_2', -0.96, 1.02, [-0.25, 0, 0.65]);
    buildMotor('motor_3', 0.96, 1.02, [0.25, 0, 0.65]);
    buildMotor('motor_4', 3.38, 1.02, [0.55, 0, 0.65]);

    // ---------- 19. INPUT LOADING CHUTE ----------
    const inputGroup = registerComponent('input_loading', [-0.75, 0.22, 0]);
    const chutePlate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.055, 1.48), steelMat);
    chutePlate.position.set(-3.78, 1.25, 0);
    chutePlate.rotation.z = -0.18;
    inputGroup.add(chutePlate);
    [-0.72, 0.72].forEach((gz) => {
      const guide = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 0.05), steelMat);
      guide.position.set(-3.72, 1.38, gz);
      inputGroup.add(guide);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.065), accentCyanMat);
      lip.position.set(-3.72, 1.5, gz);
      inputGroup.add(lip);
    });
    tagGroupMeshes(inputGroup, 'input_loading');

    // ---------- 20. OUTPUT COLLECTION SECTION ----------
    const outputGroup = registerComponent('output_collection', [0.75, 0.1, 0]);
    const trayFloor = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 1.56), steelMat);
    trayFloor.position.set(4.02, 1.02, 0);
    outputGroup.add(trayFloor);
    [-0.76, 0.76].forEach((tz) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.26, 0.06), steelMat);
      wall.position.set(4.02, 1.14, tz);
      outputGroup.add(wall);
    });
    const endWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 1.58), darkMetalMat);
    endWall.position.set(4.52, 1.14, 0);
    outputGroup.add(endWall);
    const trayPadMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const trayPad = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 1.4), trayPadMat);
    trayPad.position.set(4.02, 1.06, 0);
    outputGroup.add(trayPad);
    tagGroupMeshes(outputGroup, 'output_collection');

    // ---------- 22. ELECTRICAL CONTROL CABINET ----------
    const cabinetGroup = registerComponent('control_cabinet', [0, -0.25, -0.35]);
    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.72, 1.24), darkMetalMat);
    cabBody.position.set(-1.12, 0.62, 0);
    cabinetGroup.add(cabBody);
    // Double brushed stainless cabinet doors
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.56, 0.05), steelMat);
    doorL.position.set(-1.92, 0.62, 0.62);
    cabinetGroup.add(doorL);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.56, 0.05), steelMat);
    doorR.position.set(-0.32, 0.62, 0.62);
    cabinetGroup.add(doorR);
    // Louvers & chrome door handles
    for (let i = 0; i < 4; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.025, 0.03), darkMetalMat);
      louver.position.set(0.18, 0.46 + i * 0.07, 0.65);
      cabinetGroup.add(louver);
    }
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), chromeMat);
    handle.position.set(-1.24, 0.62, 0.67);
    cabinetGroup.add(handle);
    tagGroupMeshes(cabinetGroup, 'control_cabinet');

    // ---------- 9. RASPBERRY PI 4 MODEL B (Detailed PCB Assembly) ----------
    const rpiGroup = registerComponent('raspberry_pi', [-0.45, 0.15, 0.85]);
    const rpiHolder = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.56), anodizedBlueMat);
    rpiHolder.position.set(-1.88, 0.66, 0.72);
    rpiHolder.rotation.x = 0.28;
    rpiGroup.add(rpiHolder);
    const rpiBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.03, 0.48),
      new THREE.MeshStandardMaterial({ map: rpiTex, roughness: 0.42, metalness: 0.22 })
    );
    rpiBoard.position.set(-1.88, 0.695, 0.73);
    rpiBoard.rotation.x = 0.28;
    rpiGroup.add(rpiBoard);
    // Stacked Ethernet + USB ports
    [0.62, 0.72, 0.82].forEach((oz, idx) => {
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.11), chromeMat);
      port.position.set(-1.55, 0.73 + (idx === 0 ? 0.02 : 0), oz + 0.01);
      port.rotation.x = 0.28;
      rpiGroup.add(port);
    });
    tagGroupMeshes(rpiGroup, 'raspberry_pi');

    // ---------- 14. DUAL MOTOR DRIVER MODULES ----------
    const driverGroup = registerComponent('motor_drivers', [0.1, 0.15, 0.85]);
    [-0.98, -0.52].forEach((dx) => {
      const pcb = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.035, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.22 })
      );
      pcb.position.set(dx, 0.69, 0.73);
      pcb.rotation.x = 0.28;
      driverGroup.add(pcb);
      // Multi-fin aluminum heatsink
      for (let f = -0.05; f <= 0.05; f += 0.033) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.014), chromeMat);
        fin.position.set(dx, 0.76, 0.73 + f);
        fin.rotation.x = 0.28;
        driverGroup.add(fin);
      }
      // Screw terminal blocks
      const term = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.06, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 })
      );
      term.position.set(dx, 0.71, 0.86);
      term.rotation.x = 0.28;
      driverGroup.add(term);
    });
    tagGroupMeshes(driverGroup, 'motor_drivers');

    // ---------- 10. INDUSTRIAL OVERHEAD RGB CAMERA & LED RING ----------
    const rgbGroup = registerComponent('rgb_camera', [-0.45, 0.88, 0]);
    [-0.8, 0.8].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.54, 0.09), steelMat);
      post.position.set(-2.05, 1.94, pz);
      rgbGroup.add(post);
      const flange = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.18), darkMetalMat);
      flange.position.set(-2.05, 1.18, pz);
      rgbGroup.add(flange);
    });
    const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 1.78), darkMetalMat);
    crossbar.position.set(-1.76, 2.66, 0);
    rgbGroup.add(crossbar);
    const camHead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.34), anodizedBlueMat);
    camHead.position.set(-2.05, 2.46, 0);
    rgbGroup.add(camHead);
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.16, 24), chromeMat);
    lensBarrel.position.set(-2.05, 2.27, 0);
    rgbGroup.add(lensBarrel);
    const glassLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.02, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x0284c7, metalness: 0.4, roughness: 0.05, clearcoat: 1 })
    );
    glassLens.position.set(-2.05, 2.185, 0);
    rgbGroup.add(glassLens);
    // Glowing diffused LED illuminator ring
    const ringHousing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 12, 32), darkMetalMat);
    ringHousing.rotation.x = Math.PI / 2;
    ringHousing.position.set(-2.05, 2.23, 0);
    rgbGroup.add(ringHousing);
    const ledRingMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 10, 32), ledRingMat);
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.set(-2.05, 2.21, 0);
    rgbGroup.add(ledRing);
    tagGroupMeshes(rgbGroup, 'rgb_camera');

    // ---------- 11. ULTRASOUND SENSING MODULE ----------
    const usGroup = registerComponent('ultrasound_module', [-0.12, 0.72, 0]);
    const usBlock = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.68), steelMat);
    usBlock.position.set(-1.42, 2.34, 0);
    usGroup.add(usBlock);
    [-0.15, 0.15].forEach((oz) => {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.13, 24), chromeMat);
      barrel.position.set(-1.42, 2.2, oz);
      usGroup.add(barrel);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 24), brassMat);
      face.position.set(-1.42, 2.13, oz);
      usGroup.add(face);
    });
    tagGroupMeshes(usGroup, 'ultrasound_module');

    // ---------- 12. ACOUSTIC & VIBRATION MODULE ----------
    const acGroup = registerComponent('acoustic_module', [-0.08, 0.42, -0.75]);
    const acArm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 16), chromeMat);
    acArm.rotation.x = Math.PI / 2;
    acArm.position.set(-1.42, 1.84, -0.7);
    acGroup.add(acArm);
    const acCapsule = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.12, 24), darkMetalMat);
    acCapsule.rotation.x = Math.PI / 2;
    acCapsule.position.set(-1.42, 1.84, -0.5);
    acGroup.add(acCapsule);
    const acGrille = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 12), brassMat);
    acGrille.position.set(-1.42, 1.84, -0.44);
    acGroup.add(acGrille);
    tagGroupMeshes(acGroup, 'acoustic_module');

    // ---------- 13. RUST / CORROSION DETECTION MODULE ----------
    const rustGroup = registerComponent('rust_module', [0.35, 0.55, -0.72]);
    const rustBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.22, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.65, roughness: 0.3 })
    );
    rustBox.position.set(0.55, 2.02, -0.62);
    rustGroup.add(rustBox);
    const rustLens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.08, 20), chromeMat);
    rustLens.rotation.x = Math.PI / 2;
    rustLens.position.set(0.55, 2.02, -0.52);
    rustGroup.add(rustLens);
    tagGroupMeshes(rustGroup, 'rust_module');

    // ---------- 15. ENCLOSED CONCEPTUAL CUTTING BAY ----------
    const cutGroup = registerComponent('cutting_mechanism', [0, 0.72, 0]);
    const gantryBack = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.72, 0.16), darkMetalMat);
    gantryBack.position.set(0, 2.06, -0.77);
    cutGroup.add(gantryBack);
    const headUnit = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.44, 0.68), steelMat);
    headUnit.position.set(0, 2.68, 0);
    cutGroup.add(headUnit);
    // Pneumatic air tubes arching into head unit
    [-0.2, 0.2].forEach((tx) => {
      const tubeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(tx, 2.9, -0.1),
        new THREE.Vector3(tx, 3.16, -0.42),
        new THREE.Vector3(tx, 2.7, -0.72),
      ]);
      const airTube = new THREE.Mesh(
        new THREE.TubeGeometry(tubeCurve, 18, 0.018, 8, false),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 })
      );
      cutGroup.add(airTube);
    });
    // Vertical moving actuator carriage (safe conceptual assembly)
    const movingCarriage = new THREE.Group();
    movingCarriage.position.set(0, 2.22, 0);
    [-0.26, 0.26].forEach((px) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.85, 20), chromeMat);
      rod.position.set(px, 0.28, 0);
      movingCarriage.add(rod);
    });
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 1.24), anodizedBlueMat);
    crossBar.position.set(0, -0.14, 0);
    movingCarriage.add(crossBar);
    // Enclosed clean processing blade housing (safe conceptual representation)
    const bladePlate = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 1.12), chromeMat);
    bladePlate.position.set(0, -0.34, 0);
    movingCarriage.add(bladePlate);
    // Subtle cyan laser alignment hairline beneath carriage
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.35,
    });
    const laserLine = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.015, 1.24), laserMat);
    laserLine.position.set(0, -0.5, 0);
    movingCarriage.add(laserLine);
    cutGroup.add(movingCarriage);
    // Entry/exit safety light curtain strips
    [-0.86, 0.86].forEach((sx) => {
      const curtainBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.65, 0.08), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
      curtainBar.position.set(sx, 1.56, 0.72);
      cutGroup.add(curtainBar);
    });
    tagGroupMeshes(cutGroup, 'cutting_mechanism');

    // ---------- 21. BLADE INSPECTION CAMERA ----------
    const bladeCamGroup = registerComponent('blade_camera', [0.75, 0.45, 0.75]);
    const bMount = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.24), anodizedBlueMat);
    bMount.position.set(0.66, 1.9, 0.5);
    bMount.rotation.y = -0.78;
    bladeCamGroup.add(bMount);
    const bLens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.1, 20), chromeMat);
    bLens.rotation.z = Math.PI / 2;
    bLens.rotation.y = -0.78;
    bLens.position.set(0.58, 1.9, 0.42);
    bladeCamGroup.add(bLens);
    tagGroupMeshes(bladeCamGroup, 'blade_camera');

    // ---------- 16. TRANSPARENT PROTECTIVE ENCLOSURE ----------
    const enclosureGroup = registerComponent('safety_enclosure', [0, 1.05, 0.85]);
    const encFront = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.66, 0.04), glassMat);
    encFront.position.set(0, 2.06, 0.84);
    encFront.renderOrder = 4;
    enclosureGroup.add(encFront);
    const encTop = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.045, 1.72), glassMat);
    encTop.position.set(0, 2.9, 0);
    encTop.renderOrder = 4;
    enclosureGroup.add(encTop);
    const encLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.94, 1.66), glassMat);
    encLeft.position.set(-0.91, 2.43, 0);
    encLeft.renderOrder = 4;
    enclosureGroup.add(encLeft);
    const encRight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.94, 1.66), glassMat);
    encRight.position.set(0.91, 2.43, 0);
    encRight.renderOrder = 4;
    enclosureGroup.add(encRight);
    // Framed extruded corner pillars
    [
      [-0.91, 0.84],
      [0.91, 0.84],
      [-0.91, -0.84],
      [0.91, -0.84],
    ].forEach(([cx, cz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.74, 0.08), steelMat);
      p.position.set(cx, 2.06, cz);
      enclosureGroup.add(p);
    });
    // Door pull handle & magnetic interlock
    const guardHandle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.06), chromeMat);
    guardHandle.position.set(0.72, 2.02, 0.89);
    enclosureGroup.add(guardHandle);
    const interlock = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.08), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 }));
    interlock.position.set(0.91, 1.68, 0.88);
    enclosureGroup.add(interlock);
    tagGroupMeshes(enclosureGroup, 'safety_enclosure');

    // ---------- 23. STATUS INDICATOR SIGNAL TOWER ----------
    const towerGroup = registerComponent('status_lights', [0.5, 0.95, -0.45]);
    const tPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.44, 16), chromeMat);
    tPole.position.set(0.65, 3.06, -0.65);
    towerGroup.add(tPole);
    const lampRedMat = new THREE.MeshPhysicalMaterial({ color: 0x450a0a, emissive: 0xef4444, emissiveIntensity: 0.06, roughness: 0.15, clearcoat: 1 });
    const lampAmberMat = new THREE.MeshPhysicalMaterial({ color: 0x451a03, emissive: 0xf59e0b, emissiveIntensity: 0.06, roughness: 0.15, clearcoat: 1 });
    const lampGreenMat = new THREE.MeshPhysicalMaterial({ color: 0x064e3b, emissive: 0x10b981, emissiveIntensity: 1.9, roughness: 0.15, clearcoat: 1 });
    const lG = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.13, 24), lampGreenMat);
    lG.position.set(0.65, 3.24, -0.65);
    towerGroup.add(lG);
    const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.13, 24), lampAmberMat);
    lA.position.set(0.65, 3.38, -0.65);
    towerGroup.add(lA);
    const lR = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.13, 24), lampRedMat);
    lR.position.set(0.65, 3.52, -0.65);
    towerGroup.add(lR);
    [3.17, 3.31, 3.45, 3.59].forEach((ry) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.022, 24), chromeMat);
      collar.position.set(0.65, ry, -0.65);
      towerGroup.add(collar);
    });
    tagGroupMeshes(towerGroup, 'status_lights');

    // ---------- 18. CONTROL PANEL WITH LIVE LCD DISPLAY ----------
    const panelGroup = registerComponent('control_panel', [0.45, 0.25, 0.9]);
    const pArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.56, 16), steelMat);
    pArm.position.set(1.9, 1.32, 0.96);
    panelGroup.add(pArm);
    const pHousing = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.68, 0.11), darkMetalMat);
    pHousing.position.set(1.9, 1.64, 1.03);
    pHousing.rotation.x = -0.34;
    panelGroup.add(pHousing);

    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 256;
    const screenCtx = screenCanvas.getContext('2d')!;
    createControlScreen(screenCtx, 1, 0.2, false, true, 'SB-101', 0);
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = maxAniso;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.56), new THREE.MeshBasicMaterial({ map: screenTex }));
    screenMesh.position.set(1.9, 1.66, 1.09);
    screenMesh.rotation.x = -0.34;
    panelGroup.add(screenMesh);
    tagGroupMeshes(panelGroup, 'control_panel');

    // ---------- 17. EMERGENCY STOP SWITCH ----------
    const estopGroup = registerComponent('emergency_stop', [0.75, 0.2, 0.9]);
    const ePed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.08), darkMetalMat);
    ePed.position.set(2.75, 1.24, 0.92);
    estopGroup.add(ePed);
    const eBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.3, 0.19),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.15 })
    );
    eBox.position.set(2.75, 1.48, 0.94);
    estopGroup.add(eBox);
    const eCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 24), darkMetalMat);
    eCollar.rotation.x = Math.PI / 2;
    eCollar.position.set(2.75, 1.48, 1.04);
    estopGroup.add(eCollar);
    const eButton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.075, 0.09, 28),
      new THREE.MeshPhysicalMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.35, roughness: 0.22, clearcoat: 0.9 })
    );
    eButton.rotation.x = Math.PI / 2;
    eButton.position.set(2.75, 1.48, 1.1);
    estopGroup.add(eButton);
    tagGroupMeshes(estopGroup, 'emergency_stop');

    // ---------- 5 REALISTIC 3D MINECRAFT RAW MUTTON CUTS (Bone + 3 Meat Cuts) ----------
    const sampleGroup = new THREE.Group();
    sampleGroup.position.set(-3.2, 1.36, 0);
    const meatBumpTex = createMeatFiberBumpTexture();
    const boneBumpTex = createBonePorousBumpTexture();
    const muttonCutModels = buildAllMuttonCutModels(isSoftwareGl, meatBumpTex, boneBumpTex);
    muttonCutModels.forEach((model) => sampleGroup.add(model.root));

    // 3D composition cutaway internal layers group
    const compLayersGroup = new THREE.Group();
    const muscleLayer = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.54), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }));
    muscleLayer.position.y = -0.05;
    compLayersGroup.add(muscleLayer);
    const fatLayer = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.54), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 }));
    fatLayer.position.y = 0.11;
    compLayersGroup.add(fatLayer);
    const boneCore = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.46, 20), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 }));
    boneCore.rotation.z = Math.PI / 2;
    boneCore.position.set(-0.04, 0.04, 0.05);
    compLayersGroup.add(boneCore);
    const cartilageCore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.2), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.32 }));
    cartilageCore.position.set(0.22, 0.04, -0.12);
    compLayersGroup.add(cartilageCore);
    const uncertainBlock = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.16), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6 }));
    uncertainBlock.position.set(0.24, 0.17, 0.14);
    compLayersGroup.add(uncertainBlock);
    compLayersGroup.visible = false;
    sampleGroup.add(compLayersGroup);
    scene.add(sampleGroup);

    // ---------- SCANNING BEAMS, ECHO RINGS & DATA STREAM ----------
    const rgbBeamMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const rgbBeam = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.0, 28, 1, true), rgbBeamMat);
    rgbBeam.position.set(-2.05, 1.76, 0);
    scene.add(rgbBeam);

    // Blade inspection angled cone (active during Stage 8)
    const bladeBeamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const bladeBeam = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 20, 1, true), bladeBeamMat);
    bladeBeam.position.set(0.35, 1.9, 0.22);
    bladeBeam.rotation.z = Math.PI / 2;
    bladeBeam.rotation.y = -0.78;
    scene.add(bladeBeam);

    const usRings = [0, 1, 2].map(() => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.14, 0.185, 36),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-1.42, 2.05, 0);
      scene.add(ring);
      return ring;
    });

    const dataCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.05, 2.32, 0),
      new THREE.Vector3(-1.42, 2.15, -0.22),
      new THREE.Vector3(-1.88, 0.85, 0.72),
      new THREE.Vector3(1.52, 1.38, 0.96),
    ]);
    const dataTube = new THREE.Mesh(
      new THREE.TubeGeometry(dataCurve, 44, 0.015, 8, false),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.35 })
    );
    scene.add(dataTube);
    const dataPackets = Array.from({ length: 7 }, () => {
      const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
      scene.add(pkt);
      return pkt;
    });

    const highlightHelper = new THREE.BoxHelper(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1)), 0x22d3ee);
    highlightHelper.visible = false;
    scene.add(highlightHelper);

    // Focus helper computes target exploded bounding center + unobstructed approach camera pose
    focusComponentRef.current = (id: string, targetExploded?: number) => {
      const entry = componentGroups.get(id);
      if (!entry) return;
      const expTarget = targetExploded ?? explodedRef.current;

      // Measure actual mesh bounds shifted to destination exploded position
      _focusBox.setFromObject(entry.group);
      const dx = entry.explodeOffset.x * expTarget - entry.group.position.x;
      const dy = entry.explodeOffset.y * expTarget - entry.group.position.y;
      const dz = entry.explodeOffset.z * expTarget - entry.group.position.z;
      _focusBox.translate(_tmpVec.set(dx, dy, dz));
      _focusBox.getCenter(_focusCenter);
      _focusBox.getSize(_focusSize);

      const profile = COMPONENT_FOCUS_VIEW[id];
      if (profile) {
        _focusDir.set(...profile.dir).normalize();
      } else {
        _focusDir.set(0.45, 0.35, 0.82).normalize();
      }
      const maxDim = Math.max(_focusSize.x, _focusSize.y, _focusSize.z);
      const dist = profile ? Math.max(profile.dist, maxDim * 1.15) : Math.max(1.85, maxDim * 1.65);

      const camX = _focusCenter.x + _focusDir.x * dist;
      const camY = Math.max(0.58, _focusCenter.y + _focusDir.y * dist);
      const camZ = _focusCenter.z + _focusDir.z * dist;

      cameraGoalRef.current = {
        pos: [camX, camY, camZ],
        target: [_focusCenter.x, _focusCenter.y, _focusCenter.z],
      };
    };

    // Raycasting click picking
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const cid = hits[0].object.userData.componentId as string | undefined;
        if (cid) {
          setShowExplodedBanner(false);
          setSelectedIdRef.current(cid);
          focusComponentRef.current(cid);
        }
      } else {
        setSelectedIdRef.current(null);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastScreenDraw = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 6);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      const s = simRef.current;
      const isFault =
        s.emergencyStop ||
        s.bladeScenario !== 'healthy' ||
        (s.twinFault !== 'normal' && s.twinFault !== 'maintenance_required');
      const isAmber = s.twinFault === 'maintenance_required' || s.manualInspectionRequired || !s.isRunning;
      const activeSpeed = s.isRunning && !isFault ? (s.isSlowMotion ? 0.35 : 1.0) : 0;
      elapsed += dt * (activeSpeed > 0 ? activeSpeed : 0.25);

      // Theme sync
      const targetBg = isDarkRef.current ? 0x050c1b : 0xe6edf6;
      if ((scene.background as THREE.Color).getHex() !== targetBg) {
        (scene.background as THREE.Color).setHex(targetBg);
        (scene.fog as THREE.FogExp2).color.setHex(targetBg);
        floorMat.map = isDarkRef.current ? floorDarkTex : floorLightTex;
        floorMat.needsUpdate = true;
      }

      // Smooth damped camera preset transitions
      const goal = cameraGoalRef.current;
      if (goal) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.pos[0], 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.pos[1], 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.pos[2], 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, goal.target[0], 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goal.target[1], 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goal.target[2], 6, dt);
        if (Math.hypot(camera.position.x - goal.pos[0], camera.position.y - goal.pos[1], camera.position.z - goal.pos[2]) < 0.04) {
          cameraGoalRef.current = null;
        }
      }
      controls.update();

      // Exploded view damping
      const exp = explodedRef.current;
      componentGroups.forEach(({ group, explodeOffset }) => {
        group.position.x = THREE.MathUtils.damp(group.position.x, explodeOffset.x * exp, 6, dt);
        group.position.y = THREE.MathUtils.damp(group.position.y, explodeOffset.y * exp, 6, dt);
        group.position.z = THREE.MathUtils.damp(group.position.z, explodeOffset.z * exp, 6, dt);
      });

      glassMat.opacity = THREE.MathUtils.damp(glassMat.opacity, transparentRef.current ? 0.2 : 0.68, 6, dt);

      // Coordinated belts, rollers & 4 DC motors
      const belt1Active = activeSpeed > 0 && s.twinFault !== 'conveyor_malfunction' && s.twinFault !== 'motor_failure';
      const belt2Active = activeSpeed > 0 && s.twinFault !== 'conveyor_malfunction';
      if (belt1Active) {
        belt1Maps.map.offset.x -= dt * 0.68 * activeSpeed;
        belt1Maps.bumpMap.offset.x -= dt * 0.68 * activeSpeed;
        for (let i = 0; i < 4; i++) rollerMeshes[i].rotation.y += dt * 4.0 * activeSpeed;
        motorRotors[0].rotation.z -= dt * 5.6 * activeSpeed;
        motorRotors[1].rotation.z -= dt * 5.6 * activeSpeed;
      }
      if (belt2Active) {
        belt2Maps.map.offset.x -= dt * 0.68 * activeSpeed;
        belt2Maps.bumpMap.offset.x -= dt * 0.68 * activeSpeed;
        for (let i = 4; i < 8; i++) rollerMeshes[i].rotation.y += dt * 4.0 * activeSpeed;
        motorRotors[2].rotation.z -= dt * 5.6 * activeSpeed;
        motorRotors[3].rotation.z -= dt * 5.6 * activeSpeed;
      }

      // Sample travel & clean portion split after Stage 6
      let sampleX = -3.2;
      if (s.currentStage === 1) sampleX = THREE.MathUtils.lerp(-3.65, -2.95, s.stageProgress);
      else if (s.currentStage === 2) sampleX = THREE.MathUtils.lerp(-2.95, -2.05, s.stageProgress);
      else if (s.currentStage === 3) sampleX = THREE.MathUtils.lerp(-2.05, -1.42, s.stageProgress);
      else if (s.currentStage === 4 || s.currentStage === 5) sampleX = THREE.MathUtils.lerp(-1.42, -1.05, s.stageProgress);
      else if (s.currentStage === 6) sampleX = 0;
      else if (s.currentStage === 7) sampleX = THREE.MathUtils.lerp(0.95, 2.95, s.stageProgress);
      else sampleX = 3.85;

      const activeCutModel = muttonCutModels.get(s.cutTypeId) ?? muttonCutModels.get('rib_rack')!;
      const heightAdjust = (activeCutModel.voxelHeight - 0.145) * 0.5;
      sampleGroup.position.x = THREE.MathUtils.damp(sampleGroup.position.x, sampleX, 5.5, dt);
      sampleGroup.position.y = (s.currentStage >= 8 ? 1.15 : 1.34) + heightAdjust;

      // Multi-piece separation: detaches bone from 3 meat cuts during/after Stage 6
      const splitFactor =
        s.currentStage >= 7
          ? 1
          : s.currentStage === 6 && s.stageProgress > 0.35
            ? Math.min(1, (s.stageProgress - 0.35) / 0.55)
            : 0;
      const showOrig = s.compositionView === 'original';
      const showSeg = s.compositionView === 'segmented';
      muttonCutModels.forEach((model, cutId) => {
        const isActive = cutId === s.cutTypeId;
        model.root.visible = isActive && (showOrig || showSeg);
        if (!isActive) return;
        model.pieces.forEach((piece) => {
          piece.group.position.x = THREE.MathUtils.damp(piece.group.position.x, piece.splitOffset.x * splitFactor, 6.5, dt);
          piece.group.position.y = THREE.MathUtils.damp(piece.group.position.y, piece.splitOffset.y * splitFactor, 6.5, dt);
          piece.group.position.z = THREE.MathUtils.damp(piece.group.position.z, piece.splitOffset.z * splitFactor, 6.5, dt);
          piece.group.rotation.y = THREE.MathUtils.damp(piece.group.rotation.y, piece.splitOffset.rotY * splitFactor, 6.5, dt);
          piece.originalMeshes.visible = showOrig;
          piece.segmentedMeshes.visible = showSeg;
        });
      });
      compLayersGroup.visible = s.compositionView === '3d-composition';

      // Safe enclosed cutting actuator stroke & laser alignment line
      const cutActive = s.currentStage === 6 && !isFault;
      const stroke = cutActive ? Math.sin(s.stageProgress * Math.PI * 2) * 0.24 - 0.14 : 0.18;
      movingCarriage.position.y = THREE.MathUtils.damp(movingCarriage.position.y, 2.16 + stroke, 8, dt);
      laserMat.opacity = cutActive ? 0.85 : 0.18;

      // Overhead RGB & Ultrasound scanning waves + Stage 8 Blade Inspection beam
      const scanning = (s.currentStage === 3 || s.currentStage === 4 || s.currentStage === 5) && !isFault;
      rgbBeam.visible = !isFault && (scanning || s.twinFault === 'normal');
      rgbBeamMat.opacity = scanning ? 0.18 + Math.sin(elapsed * 6) * 0.06 : 0.045;
      bladeBeamMat.opacity = s.currentStage === 8 && !isFault ? 0.26 + Math.sin(elapsed * 7) * 0.08 : 0;
      usRings.forEach((ring, idx) => {
        const phase = (elapsed * 1.2 + idx / 3) % 1;
        ring.visible = !isFault && (scanning || s.twinFault === 'normal');
        ring.position.y = THREE.MathUtils.lerp(2.1, 1.4, phase);
        const sc = THREE.MathUtils.lerp(0.65, 2.05, phase);
        ring.scale.set(sc, sc, 1);
        (ring.material as THREE.MeshBasicMaterial).opacity = (scanning ? 0.72 : 0.2) * (1 - phase);
      });

      // Data packets along cable curve
      dataPackets.forEach((pkt, idx) => {
        pkt.visible = !isFault;
        const t = (elapsed * 0.36 + idx / dataPackets.length) % 1;
        dataCurve.getPointAt(t, pkt.position);
      });

      // Signal tower & bay dynamic lighting
      lampGreenMat.emissiveIntensity = !isFault && !isAmber ? 2.1 : 0.06;
      lampAmberMat.emissiveIntensity = !isFault && isAmber ? 2.1 : 0.06;
      lampRedMat.emissiveIntensity = isFault ? 2.4 : 0.06;
      towerPointLight.color.setHex(isFault ? 0xef4444 : isAmber ? 0xf59e0b : 0x10b981);
      bayLight.color.setHex(isFault ? 0xef4444 : cutActive ? 0x22d3ee : 0x38bdf8);
      trayPadMat.color.setHex(isFault ? 0xef4444 : 0x10b981);
      trayPadMat.emissive.setHex(isFault ? 0xdc2626 : 0x059669);

      // Refresh live dynamic LCD panel ~6 times/sec
      if (now - lastScreenDraw > 160) {
        lastScreenDraw = now;
        createControlScreen(screenCtx, s.currentStage, s.stageProgress, isFault, s.isRunning, s.batchId, elapsed);
        screenTex.needsUpdate = true;
      }

      const sel = selectedIdRef.current;
      if (sel && componentGroups.has(sel)) {
        highlightHelper.setFromObject(componentGroups.get(sel)!.group);
        highlightHelper.visible = true;
      } else {
        highlightHelper.visible = false;
      }

      renderer.render(scene, camera);

      // Update projected component labels
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (showLabelsRef.current && w > 0 && h > 0) {
        MACHINE_COMPONENTS.forEach((comp) => {
          const el = labelRefs.current[comp.id];
          if (!el) return;
          const entry = componentGroups.get(comp.id);
          _tmpVec.set(...comp.anchorPosition);
          if (entry) {
            _tmpVec.x += entry.group.position.x;
            _tmpVec.y += entry.group.position.y;
            _tmpVec.z += entry.group.position.z;
          }
          _tmpVec.project(camera);
          const visible = _tmpVec.z < 1 && _tmpVec.x > -0.96 && _tmpVec.x < 0.96 && _tmpVec.y > -0.9 && _tmpVec.y < 0.92;
          if (visible) {
            const x = ((_tmpVec.x + 1) / 2) * w;
            const y = (-(_tmpVec.y - 1) / 2) * h;
            el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
            el.style.opacity = selectedIdRef.current === comp.id ? '1' : '0.88';
            el.style.pointerEvents = 'auto';
          } else {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          }
        });
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
      steelMaps.map.dispose();
      steelMaps.roughnessMap.dispose();
      belt1Maps.map.dispose();
      belt1Maps.bumpMap.dispose();
      belt2Maps.map.dispose();
      belt2Maps.bumpMap.dispose();
      floorDarkTex.dispose();
      floorLightTex.dispose();
      safetyZoneTex.dispose();
      rpiTex.dispose();
      sampleTexOrig.dispose();
      sampleTexSeg.dispose();
      meatBumpTex.dispose();
      boneBumpTex.dispose();
      screenTex.dispose();
      renderer.dispose();
    };
  }, []);

  const currentStageDef = SIMULATION_STAGES[sim.currentStage - 1] ?? SIMULATION_STAGES[0];
  const activeCut = MUTTON_CUT_MAP[sim.cutTypeId] ?? MUTTON_CUTS[0];
  const selectedComponent: MachineComponentSpec | null =
    MACHINE_COMPONENTS.find((c) => c.id === selectedId) ?? null;

  const isFaultActive =
    sim.emergencyStop ||
    sim.bladeScenario !== 'healthy' ||
    (sim.twinFault !== 'normal' && sim.twinFault !== 'maintenance_required');

  return (
    <section className="space-y-4">
      {/* Main 3D Viewport Stage */}
      <div className="relative h-[62vh] min-h-[460px] max-h-[720px] w-full overflow-hidden rounded-xl border border-slate-300 bg-[#e6edf6] dark:border-slate-700/80 dark:bg-[#050c1b]">
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing touch-none" />
        <div className="pointer-events-none absolute bottom-2.5 left-3 z-10 rounded bg-slate-950/65 px-2.5 py-1 font-mono text-[10px] text-slate-200 backdrop-blur-sm">
          1-finger drag: rotate · Pinch: zoom · 2-finger: pan
        </div>

        {webglError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/90 p-6 text-center text-white">
            <Box className="mb-3 h-10 w-10 text-cyan-400" />
            <h3 className="text-lg font-semibold">3D WebGL Preview Unavailable</h3>
            <p className="mt-1 max-w-md text-sm text-slate-300">
              Hardware or software WebGL context could not be initialized. You can still inspect all 23 components, run the 10-stage workflow, and use the Blade Health, AI Lab, and Dashboard panels.
            </p>
          </div>
        )}

        {/* Projected 3D Component Number Labels */}
        {showLabels && !webglError && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {MACHINE_COMPONENTS.map((comp) => {
              const isSelected = selectedId === comp.id;
              return (
                <button
                  key={comp.id}
                  ref={(el) => {
                    labelRefs.current[comp.id] = el;
                  }}
                  type="button"
                  onClick={() => handleSelectComponent(comp.id)}
                  title={`${comp.number}. ${comp.name} — Click to zoom & inspect`}
                  style={{ opacity: 0, left: 0, top: 0 }}
                  className={`absolute flex h-6 min-w-6 items-center justify-center gap-1 rounded-full px-1.5 font-mono text-[10px] font-semibold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'z-20 border-2 border-cyan-200 bg-cyan-500 px-2 text-slate-950 shadow-md'
                      : 'border border-cyan-400/60 bg-slate-950/85 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950'
                  }`}
                >
                  <span>{comp.number}</span>
                  {isSelected && <span className="hidden font-sans text-[10px] font-semibold sm:inline">{comp.name.split(' (')[0]}</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Top-Left Stage Indicator */}
        <div className="pointer-events-none absolute top-3 left-3 z-20 max-w-xs rounded-lg border border-slate-300/80 bg-white/95 px-3 py-2 text-slate-900 dark:border-slate-700/80 dark:bg-[#08152b]/95 dark:text-slate-100">
          <div className="font-mono text-[11px] font-medium text-cyan-700 dark:text-cyan-400">
            Stage {currentStageDef.id}/10 · {activeCut.shortName} · Simulated
          </div>
          <div className="font-display text-sm font-semibold">{currentStageDef.title}</div>
          <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
            Click any label or part to zoom in · Drag to rotate
          </div>
        </div>

        {/* Top-Right Brief Focus Card (Selected Component or Exploded View) */}
        {(selectedComponent || (showExplodedBanner && exploded > 0.1)) && (
          <div className="absolute top-[74px] right-3 left-3 z-20 rounded-xl border border-cyan-500/70 bg-white/95 p-3.5 text-slate-900 shadow-lg sm:top-3 sm:left-auto sm:w-[300px] dark:border-cyan-400/50 dark:bg-[#08152b]/95 dark:text-slate-100">
            {selectedComponent ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-cyan-700 dark:text-cyan-400">
                      <ZoomIn className="h-3 w-3 shrink-0" />
                      <span>PART #{String(selectedComponent.number).padStart(2, '0')} · {selectedComponent.category.toUpperCase()}</span>
                    </div>
                    <h4 className="mt-0.5 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                      {selectedComponent.name}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectComponent(null, { resetOnClear: true })}
                    title="Close & reset camera"
                    className="rounded-md border border-slate-300 p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2.5 space-y-2 text-xs leading-relaxed">
                  <div>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">About: </span>
                    <span className="text-slate-800 dark:text-slate-200">{selectedComponent.workingExplanation}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-cyan-700 dark:text-cyan-400">Function in Machine: </span>
                    <span className="text-slate-800 dark:text-slate-200">{selectedComponent.purpose}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5 dark:border-slate-700/80">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStepComponent(-1)}
                      title="Previous part"
                      className="rounded-md border border-slate-300 p-1 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepComponent(1)}
                      title="Next part"
                      className="rounded-md border border-slate-300 p-1 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <span className="ml-1 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {selectedComponent.number}/{MACHINE_COMPONENTS.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectComponent(null, { resetOnClear: true })}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Overview
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-cyan-700 dark:text-cyan-400">
                      <Layers className="h-3 w-3 shrink-0" />
                      <span>EXPLODED ASSEMBLY VIEW</span>
                    </div>
                    <h4 className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                      23 Modular Sub-Assemblies
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowExplodedBanner(false)}
                    title="Dismiss"
                    className="rounded-md border border-slate-300 p-1 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  Outer guards, sensors, motors, and electronics are separated to expose how mechanical drive, multimodal sensing, and edge computing fit together.
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5 dark:border-slate-700/80">
                  <button
                    type="button"
                    onClick={() => handleSelectComponent(MACHINE_COMPONENTS[0].id)}
                    className="inline-flex items-center gap-1 rounded-md bg-cyan-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
                  >
                    <ZoomIn className="h-3 w-3" />
                    Tour Parts (1–23)
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleExploded}
                    className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                  >
                    Assemble
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Fault / Manual Inspection Banner */}
        {(isFaultActive || sim.manualInspectionRequired) && (
          <div className="absolute top-3 left-1/2 z-30 flex -translate-x-1/2 flex-wrap items-center gap-3 rounded-lg border border-red-500/80 bg-red-950/95 px-4 py-2 text-xs text-red-100">
            <span className="font-semibold">
              {sim.activeDefectAlert ?? 'Safety halt active — manual inspection required before restart.'}
            </span>
            <button
              type="button"
              onClick={onClearManualInspection}
              className="rounded-md bg-white px-2.5 py-1 font-semibold text-red-900 hover:bg-red-100 whitespace-nowrap"
            >
              Confirm Manual Inspection
            </button>
          </div>
        )}

        {/* Collapsible Unified Bottom Control Dock */}
        <div className="absolute bottom-3 left-1/2 z-20 flex w-[min(940px,96%)] -translate-x-1/2 flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="mb-1 flex items-center gap-1 rounded-md border border-slate-300 bg-white/95 px-3 py-1 text-[11px] font-medium text-slate-700 hover:text-cyan-700 dark:border-slate-700 dark:bg-[#08152b]/95 dark:text-slate-200 dark:hover:text-cyan-300"
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
          </button>

          {dockOpen && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white/95 px-3 py-2.5 text-xs dark:border-slate-700/90 dark:bg-[#08152b]/95">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  disabled={sim.manualInspectionRequired}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 font-semibold text-white hover:bg-cyan-500 disabled:opacity-45 whitespace-nowrap"
                >
                  {sim.isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {sim.isRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={onResetSim}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={onToggleSlowMo}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-medium whitespace-nowrap ${
                    sim.isSlowMotion
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-300'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Gauge className="h-3.5 w-3.5" />
                  Slow-Mo
                </button>
                <button
                  type="button"
                  onClick={onEmergencyStop}
                  className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 font-semibold text-white hover:bg-red-500 whitespace-nowrap"
                >
                  <OctagonX className="h-3.5 w-3.5" />
                  E-Stop
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1 border-l border-slate-300 pl-2 dark:border-slate-700">
                {(['isometric', 'front', 'top', 'side'] as CameraPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => triggerPreset(preset)}
                    className="rounded-md px-2 py-1.5 font-medium capitalize text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    {preset}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => triggerPreset('reset')}
                  className="rounded-md px-2 py-1.5 font-medium text-cyan-700 hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Reset Cam
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-l border-slate-300 pl-2 dark:border-slate-700">
                <button
                  type="button"
                  onClick={handleToggleExploded}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 font-medium whitespace-nowrap ${
                    exploded > 0
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-300'
                      : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Exploded
                </button>
                <button
                  type="button"
                  onClick={() => setTransparentGuard((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 font-medium whitespace-nowrap ${
                    transparentGuard
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-300'
                      : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Transparent
                </button>
                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 font-medium whitespace-nowrap ${
                    showLabels
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-300'
                      : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" />
                  Labels
                </button>
                <button
                  type="button"
                  onClick={() => (hwTourOpen ? closeHardwareTour() : startHardwareTour(0))}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 font-semibold whitespace-nowrap ${
                    hwTourOpen
                      ? 'border-cyan-400 bg-cyan-600 text-white'
                      : 'border-cyan-500/60 bg-cyan-500/12 text-cyan-800 hover:bg-cyan-500/20 dark:text-cyan-300'
                  }`}
                >
                  <Presentation className="h-3.5 w-3.5" />
                  {hwTourOpen ? 'Exit Tour' : 'Hardware Tour'}
                </button>
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  title="Full-screen exhibition mode"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step-by-Step Hardware Presentation Deck (Synced to 3D Camera) */}
      {(() => {
        const activeSlide = HARDWARE_PRESENTATION_SLIDES[hwSlideIdx] ?? HARDWARE_PRESENTATION_SLIDES[0];
        const hwProgressPct = ((hwSlideIdx + 1) / HARDWARE_PRESENTATION_SLIDES.length) * 100;
        const isLastSlide = hwSlideIdx === HARDWARE_PRESENTATION_SLIDES.length - 1;

        if (!hwTourOpen) {
          return (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/35 bg-white px-4 py-3 dark:border-cyan-500/30 dark:bg-[#0b1830]">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-cyan-500/15 p-2 text-cyan-700 dark:text-cyan-400">
                  <Presentation className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                    Guided Exhibition Presentation · Hardware &amp; Software
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    Step-by-Step Hardware Tour (11 Slides) synced with live 3D camera zoom
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Walk judges through every physical part, sensor, safety guard, and cabinet—then hand off seamlessly to the Software Presentation.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => startHardwareTour(0)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start Hardware Tour
                </button>
                <button
                  type="button"
                  onClick={onOpenSoftwarePresentation}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Software Presentation
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        }

        return (
          <div className="rounded-xl border-2 border-cyan-500/70 bg-white p-5 dark:border-cyan-400/50 dark:bg-[#0b1830]">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-slate-800">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-cyan-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    <Presentation className="h-3 w-3" />
                    HARDWARE SLIDE {activeSlide.id}/{HARDWARE_PRESENTATION_SLIDES.length}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-cyan-700 dark:text-cyan-400">
                    {activeSlide.tag.toUpperCase()}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                      activeSlide.hardwareStatus === 'Safety Critical'
                        ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300'
                        : activeSlide.hardwareStatus === 'Low-Voltage Safe Part'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {activeSlide.hardwareStatus}
                  </span>
                </div>
                <h3 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                  {activeSlide.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setHwAutoPlay(false);
                    applyHardwareSlide(
                      (hwSlideIdx - 1 + HARDWARE_PRESENTATION_SLIDES.length) % HARDWARE_PRESENTATION_SLIDES.length
                    );
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setHwAutoPlay((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                    hwAutoPlay
                      ? 'border-emerald-500 bg-emerald-600 text-white'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {hwAutoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {hwAutoPlay ? 'Pause' : 'Auto-Play'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHwAutoPlay(false);
                    applyHardwareSlide((hwSlideIdx + 1) % HARDWARE_PRESENTATION_SLIDES.length);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closeHardwareTour}
                  title="Exit presentation (Esc)"
                  className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-cyan-500 transition-all duration-300"
                style={{ width: `${hwProgressPct}%` }}
              />
            </div>

            {/* Body */}
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-3">
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeSlide.summary}
                </p>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {activeSlide.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/70"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-600/15 font-mono text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                        {i + 1}
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {activeSlide.relatedIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Zoom to part:
                    </span>
                    {activeSlide.relatedIds.map((rid) => {
                      const comp = MACHINE_COMPONENTS.find((c) => c.id === rid);
                      if (!comp) return null;
                      const isSel = selectedId === comp.id;
                      return (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() => handleSelectComponent(comp.id, { targetExploded: activeSlide.exploded })}
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                            isSel
                              ? 'border-cyan-500 bg-cyan-600 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                          }`}
                        >
                          <span className="font-mono text-[10px] opacity-80">#{comp.number}</span>
                          {comp.name.split(' (')[0]}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Engineering / Science Principle
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeSlide.sciencePrinciple}
                  </p>
                </div>
                <div className="rounded-lg border border-amber-400/50 bg-amber-50/70 p-3 dark:border-amber-500/35 dark:bg-amber-950/30">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-300">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Presenter Tip
                  </div>
                  <p className="mt-1 leading-relaxed text-amber-950 dark:text-amber-100">
                    {activeSlide.presenterTip}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenSoftwarePresentation}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-semibold transition-colors whitespace-nowrap ${
                    isLastSlide
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'border border-cyan-500/50 bg-cyan-500/10 text-cyan-800 hover:bg-cyan-500/20 dark:text-cyan-300'
                  }`}
                >
                  {isLastSlide ? 'Continue to Software Presentation' : 'Jump to Software Presentation'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Slide Step Index Strip */}
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
              {HARDWARE_PRESENTATION_SLIDES.map((sl, idx) => (
                <button
                  key={sl.id}
                  type="button"
                  onClick={() => {
                    setHwAutoPlay(false);
                    applyHardwareSlide(idx);
                  }}
                  title={sl.title}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    idx === hwSlideIdx
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                  }`}
                >
                  {String(sl.id).padStart(2, '0')}
                </button>
              ))}
              <span className="ml-auto hidden items-center text-[10px] text-slate-400 sm:flex">
                Tip: Use ← / → arrow keys or Esc to exit
              </span>
            </div>
          </div>
        );
      })()}

      {/* Selected Component Engineering Inspector */}
      {selectedComponent && (
        <div className="rounded-xl border border-cyan-500/60 bg-white p-5 dark:border-cyan-500/40 dark:bg-[#0b1830]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
                Component #{selectedComponent.number} · {selectedComponent.category} · {selectedComponent.statusLabel}
              </div>
              <h3 className="mt-0.5 text-xl font-semibold text-slate-900 dark:text-white">
                {selectedComponent.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Purpose</div>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{selectedComponent.purpose}</p>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Scientific Principle</div>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{selectedComponent.scientificPrinciple}</p>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Working Explanation</div>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{selectedComponent.workingExplanation}</p>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Importance</div>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{selectedComponent.importance}</p>
            </div>
          </div>
        </div>
      )}

      {/* 10-Stage Automated / Manual Workflow Strip + Composition Switcher */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830] lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                10-Stage Automated Processing Demonstration
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between automatic loop or manual step-by-step exhibition walkthrough
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => !sim.isAutoMode && onToggleAutoMode()}
                  className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap ${
                    sim.isAutoMode
                      ? 'bg-white text-slate-900 dark:bg-cyan-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Automatic
                </button>
                <button
                  type="button"
                  onClick={() => sim.isAutoMode && onToggleAutoMode()}
                  className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap ${
                    !sim.isAutoMode
                      ? 'bg-white text-slate-900 dark:bg-cyan-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Manual Step
                </button>
              </div>
              <button
                type="button"
                onClick={() => onStepStage(sim.currentStage > 1 ? sim.currentStage - 1 : 10)}
                className="rounded-lg border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                title="Previous stage"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onStepStage(sim.currentStage < 10 ? sim.currentStage + 1 : 1)}
                className="rounded-lg border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                title="Next stage"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {SIMULATION_STAGES.map((st) => {
              const active = st.id === sim.currentStage;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onStepStage(st.id)}
                  className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    active
                      ? 'border-cyan-500 bg-cyan-500/12 text-slate-900 dark:text-white'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="font-mono text-[10px] text-cyan-700 dark:text-cyan-400">
                    Stage {st.id}
                  </div>
                  <div className="truncate text-xs font-medium">{st.shortTitle}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
            <span className="font-semibold text-cyan-700 dark:text-cyan-400">
              Stage {currentStageDef.id} — {currentStageDef.title}:
            </span>{' '}
            {currentStageDef.description}
          </div>
        </div>

        {/* Composition Visualization Switcher & 5-Cut Selector */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Mutton Cut &amp; Composition
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {activeCut.name} — beveled 3D voxel texture with bone &amp; meat separation
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleAutoCycleCut}
              className={`rounded-md border px-2 py-1 text-[10px] font-semibold whitespace-nowrap transition-colors ${
                sim.autoCycleCut
                  ? 'border-emerald-500/60 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
              title="Automatically switch to the next mutton cut type after each completed cycle"
            >
              {sim.autoCycleCut ? 'Auto-Cycle ON' : 'Cut Locked'}
            </button>
          </div>

          {/* 5 Cut Type Selector */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {MUTTON_CUTS.map((cut) => {
              const active = cut.id === activeCut.id;
              return (
                <button
                  key={cut.id}
                  type="button"
                  onClick={() => onSelectCut(cut.id)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-rose-500 bg-rose-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {cut.shortName}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
            {activeCut.description}
          </p>

          <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 text-xs dark:bg-slate-900">
            {(
              [
                ['original', 'Original'],
                ['segmented', 'Segmented'],
                ['3d-composition', '3D Layers'],
              ] as [CompositionViewMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeComposition(mode)}
                className={`rounded-md py-1.5 font-medium whitespace-nowrap ${
                  sim.compositionView === mode
                    ? 'bg-white text-slate-900 dark:bg-cyan-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
            {[
              { color: 'bg-red-600', label: 'Muscle tissue', pct: `${activeCut.musclePct}%` },
              { color: 'bg-yellow-400', label: 'Fat marbling', pct: `${activeCut.fatPct}%` },
              { color: 'bg-slate-100 border border-slate-300', label: 'Bone core', pct: `${activeCut.bonePct}%` },
              { color: 'bg-blue-600', label: 'Cartilage', pct: `${activeCut.cartilagePct}%` },
              { color: 'bg-slate-500', label: 'Uncertain zone', pct: `${activeCut.uncertainPct}%` },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-md bg-slate-50 px-2.5 py-1.5 dark:bg-slate-900/60">
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />
                  {item.label}
                </span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{item.pct}</span>
              </div>
            ))}
          </div>

          {/* 4 Separated Pieces Legend */}
          <div className="mt-2.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Stage 6 Separation Pieces
            </div>
            <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-slate-700 dark:text-slate-300">
              <span><strong className="text-slate-900 dark:text-white">Bone:</strong> {activeCut.pieceLabels.bone}</span>
              <span><strong className="text-rose-600 dark:text-rose-400">Cut 1:</strong> {activeCut.pieceLabels.meat_1}</span>
              <span><strong className="text-rose-600 dark:text-rose-400">Cut 2:</strong> {activeCut.pieceLabels.meat_2}</span>
              <span><strong className="text-rose-600 dark:text-rose-400">Cut 3:</strong> {activeCut.pieceLabels.meat_3}</span>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            Exploded assembly slider:
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={exploded}
              onChange={(e) => {
                const val = Number(e.target.value);
                setExploded(val);
                explodedRef.current = val;
                if (val > 0.1 && !selectedId) setShowExplodedBanner(true);
                if (val <= 0.1) setShowExplodedBanner(false);
              }}
              aria-label="Exploded view amount"
              className="mt-1.5 block w-full accent-cyan-500"
            />
          </p>
        </div>
      </div>

      {/* Component Directory Grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex items-center gap-2 mb-3">
          <Info className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Interactive Machine Assembly Directory (Click any part to highlight &amp; inspect in 3D)
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
          {MACHINE_COMPONENTS.map((comp) => (
            <button
              key={comp.id}
              type="button"
              onClick={() => {
                handleSelectComponent(comp.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                selectedId === comp.id
                  ? 'border-cyan-500 bg-cyan-500/12 text-slate-900 dark:text-white'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="font-mono text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 tabular-nums w-5 shrink-0">
                {String(comp.number).padStart(2, '0')}
              </span>
              <span className="truncate">{comp.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
