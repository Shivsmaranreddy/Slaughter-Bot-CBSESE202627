import type { MuttonCutId } from '../data/muttonCuts';

export type AppTab =
  | 'presenter'
  | 'digital-twin'
  | 'how-it-works'
  | 'goat-to-plate'
  | 'blade-health'
  | 'ai-lab'
  | 'dashboard'
  | 'experiments'
  | 'research'
  | 'existing-tech'
  | 'student-report'
  | 'msme-hub';

export type CompositionViewMode = 'original' | 'segmented' | '3d-composition';

export type CameraPreset = 'isometric' | 'front' | 'top' | 'side' | 'reset';

export type BladeScenario =
  | 'healthy'
  | 'minor_chip'
  | 'major_chip'
  | 'rust'
  | 'camera_failure'
  | 'sensor_failure'
  | 'uncertain'
  | 'emergency_stop';

export type TwinFaultScenario =
  | 'normal'
  | 'motor_failure'
  | 'conveyor_malfunction'
  | 'camera_failure'
  | 'sensor_malfunction'
  | 'blade_damage'
  | 'corrosion_detection'
  | 'emergency_shutdown'
  | 'maintenance_required';

export interface StageDefinition {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  activeSubsystems: string[];
  durationSec: number;
}

export interface MaintenanceLogEntry {
  id: string;
  timestamp: string;
  batchId: string;
  severity: 'info' | 'warning' | 'critical';
  source: string;
  message: string;
  resolved: boolean;
}

export interface TelemetryPoint {
  time: string;
  ultrasound: number;
  acoustic: number;
  aiConfidence: number;
  motorLoad: number;
  bladeHealth: number;
}

export interface BatchRecord {
  id: string;
  timestamp: string;
  sampleType: string;
  musclePct: number;
  fatPct: number;
  bonePct: number;
  cartilagePct: number;
  uncertainPct: number;
  bladeStatus: string;
  aiConfidence: number;
  decision: 'Cleared' | 'Quarantined' | 'Inspection Required';
}

export interface MachineComponentSpec {
  id: string;
  number: number;
  name: string;
  category: 'Structure' | 'Drive' | 'Sensing' | 'Compute & Control' | 'Safety' | 'Processing';
  purpose: string;
  scientificPrinciple: string;
  workingExplanation: string;
  importance: string;
  statusLabel: string;
  anchorPosition: [number, number, number];
}

export interface SimulationState {
  isRunning: boolean;
  isSlowMotion: boolean;
  isAutoMode: boolean;
  emergencyStop: boolean;
  manualInspectionRequired: boolean;
  currentStage: number; // 1..10
  stageProgress: number; // 0..1
  compositionView: CompositionViewMode;
  cutTypeId: MuttonCutId;
  autoCycleCut: boolean;
  bladeScenario: BladeScenario;
  twinFault: TwinFaultScenario;
  batchId: string;
  samplesProcessed: number;
  simulatedCuts: number;
  rejectedSamples: number;
  activeDefectAlert: string | null;
}

export const SIMULATION_STAGES: StageDefinition[] = [
  {
    id: 1,
    title: 'Sample Loading',
    shortTitle: 'Loading',
    description: 'A clean, non-graphic synthetic test block representing layered meat tissue is placed at the input loading station on Conveyor Belt 1.',
    activeSubsystems: ['input_loading', 'conveyor_1', 'status_lights'],
    durationSec: 2.6,
  },
  {
    id: 2,
    title: 'Transportation',
    shortTitle: 'Transport',
    description: 'Two coordinated 12V DC motors drive Conveyor Belt 1 rollers to move the synthetic sample smoothly toward the multimodal inspection bay.',
    activeSubsystems: ['conveyor_1', 'motor_1', 'motor_2', 'rollers', 'motor_drivers'],
    durationSec: 3.0,
  },
  {
    id: 3,
    title: 'Multimodal Scanning',
    shortTitle: 'Scanning',
    description: 'Overhead RGB camera captures external texture while ultrasound and acoustic modules acquire simulated internal depth and vibration profiles.',
    activeSubsystems: ['rgb_camera', 'ultrasound_module', 'acoustic_module', 'rust_module'],
    durationSec: 3.2,
  },
  {
    id: 4,
    title: 'AI Analysis',
    shortTitle: 'AI Analysis',
    description: 'Simulated sensor packets stream to the Raspberry Pi 4 Model B for conceptual MobileNetV3 classification and U-Net pixel-level segmentation.',
    activeSubsystems: ['raspberry_pi', 'control_cabinet', 'control_panel'],
    durationSec: 2.8,
  },
  {
    id: 5,
    title: 'Composition Visualisation',
    shortTitle: 'Composition',
    description: 'Color-coded regions visualize simulated tissue layers: Muscle (Red), Fat (Yellow), Bone (White), Cartilage (Blue), and Uncertain (Grey).',
    activeSubsystems: ['control_panel', 'rgb_camera', 'raspberry_pi'],
    durationSec: 2.8,
  },
  {
    id: 6,
    title: 'Automated Processing',
    shortTitle: 'Processing',
    description: 'Safe, enclosed conceptual cutting cycle operates inside the transparent protective guard without exposing fabrication specifications.',
    activeSubsystems: ['cutting_mechanism', 'safety_enclosure', 'status_lights'],
    durationSec: 2.8,
  },
  {
    id: 7,
    title: 'Output Transportation',
    shortTitle: 'Output',
    description: 'Motors 3 and 4 rotate Conveyor Belt 2 rollers to transfer the processed synthetic sample toward the collection zone.',
    activeSubsystems: ['conveyor_2', 'motor_3', 'motor_4', 'output_collection'],
    durationSec: 2.8,
  },
  {
    id: 8,
    title: 'Blade Inspection',
    shortTitle: 'Blade Check',
    description: 'After every simulated cut, the dedicated blade inspection camera captures a virtual frame and compares it against the reference and prior logs.',
    activeSubsystems: ['blade_camera', 'cutting_mechanism', 'rust_module', 'raspberry_pi'],
    durationSec: 3.0,
  },
  {
    id: 9,
    title: 'Safety Decision',
    shortTitle: 'Decision',
    description: 'If no simulated defect is flagged, the cycle continues. If chipping, corrosion, or sensor fault occurs, the batch halts for manual inspection.',
    activeSubsystems: ['emergency_stop', 'status_lights', 'control_panel'],
    durationSec: 2.4,
  },
  {
    id: 10,
    title: 'Report Generation',
    shortTitle: 'Report',
    description: 'Simulated inspection results, composition estimates, blade health status, and maintenance alerts are appended to the printable batch report.',
    activeSubsystems: ['control_panel', 'raspberry_pi', 'output_collection'],
    durationSec: 2.6,
  },
];
