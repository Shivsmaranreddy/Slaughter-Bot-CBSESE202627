export interface HardwareSlide {
  id: number;
  tag: string;
  title: string;
  summary: string;
  primaryComponentId: string | null;
  relatedIds: string[];
  exploded: number;
  cameraPreset?: 'isometric' | 'exploded';
  stageId?: number;
  keyPoints: string[];
  sciencePrinciple: string;
  presenterTip: string;
  hardwareStatus: 'Conceptual Prototype' | 'Low-Voltage Safe Part' | 'Safety Critical';
}

export const HARDWARE_PRESENTATION_SLIDES: HardwareSlide[] = [
  {
    id: 1,
    tag: 'Hardware Overview',
    title: 'Meet the SLAUGHTER BOT Assembly',
    summary:
      'A modular, enclosed post-dressing automation prototype organized into 23 labelled sub-assemblies covering structure, conveyors, sensing, actuation, edge compute, and human safety.',
    primaryComponentId: null,
    relatedIds: ['frame', 'safety_enclosure', 'control_cabinet'],
    exploded: 0,
    cameraPreset: 'isometric',
    stageId: 1,
    keyPoints: [
      'Material moves left-to-right across two independent conveyor belts.',
      'All sensing and processing zones are mounted on a rigid stainless frame.',
      'Current build is a safe software Digital Twin awaiting physical hardware validation.',
    ],
    sciencePrinciple: 'Modular mechatronic architecture separating mechanical motion, sensing, compute, and safety.',
    presenterTip: 'Start by rotating the model briefly, then step forward to zoom into each physical zone automatically.',
    hardwareStatus: 'Conceptual Prototype',
  },
  {
    id: 2,
    tag: 'Structure & Safety',
    title: 'Stainless Frame & Transparent Safety Guard',
    summary:
      'The square-section stainless steel frame supports all moving loads rigidly while a clear polycarbonate-style enclosure shields operators from the central processing bay.',
    primaryComponentId: 'safety_enclosure',
    relatedIds: ['frame', 'safety_enclosure'],
    exploded: 0,
    keyPoints: [
      'Corrosion-resistant frame prevents vibration that would blur optical cameras.',
      'Clear front and side guards give judges full visual access without exposed moving parts.',
      'In a real build, magnetic interlock switches halt motion immediately if a guard opens.',
    ],
    sciencePrinciple: 'Structural statics, chromium-oxide passivation, and physical barrier guarding.',
    presenterTip: 'Toggle the Transparent button in the dock to show how operators inspect the bay safely.',
    hardwareStatus: 'Safety Critical',
  },
  {
    id: 3,
    tag: 'Material Handling',
    title: 'Input Chute & Dual Independent Conveyors',
    summary:
      'Guided stainless side rails center each sample onto Belt 1 (scan zone), while a separate Belt 2 transports cleared or quarantined pieces to the exit tray.',
    primaryComponentId: 'conveyor_1',
    relatedIds: ['input_loading', 'conveyor_1', 'conveyor_2'],
    exploded: 0,
    stageId: 2,
    keyPoints: [
      'Input rails keep incoming cuts aligned beneath the camera and ultrasound head.',
      'Splitting into Belt 1 and Belt 2 lets the machine isolate flagged batches downstream.',
      'Eliminates manual hand-feeding anywhere near the enclosed cutting bay.',
    ],
    sciencePrinciple: 'Guided alignment channels and independent linear conveyor kinematics (v = rω).',
    presenterTip: 'Point out the gap between Belt 1 and Belt 2 where the cutting station sits inside the guard.',
    hardwareStatus: 'Conceptual Prototype',
  },
  {
    id: 4,
    tag: 'Drive System',
    title: 'Four 12V DC Motors & Precision Rollers',
    summary:
      'Each conveyor belt uses two synchronized 12V DC motors paired with low-friction stainless rollers so heavy or uneven cuts move smoothly without slip.',
    primaryComponentId: 'motor_1',
    relatedIds: ['motor_1', 'motor_2', 'motor_3', 'motor_4', 'rollers'],
    exploded: 0,
    keyPoints: [
      'Low-voltage 12V DC drives are safe for school exhibition benches and prototypes.',
      'Dual-motor load sharing cuts heat and keeps scan velocity steady.',
      'Pillow-block bearings and cylindrical rollers minimize vibration and belt drift.',
    ],
    sciencePrinciple: 'Electromagnetic torque (F = BIl), PWM speed regulation, and rolling friction minimization.',
    presenterTip: 'Click the related motor chips below to inspect Motors 1–4 around both ends of the machine.',
    hardwareStatus: 'Low-Voltage Safe Part',
  },
  {
    id: 5,
    tag: 'Multimodal Sensing A',
    title: 'Overhead RGB Camera & Ultrasound Module',
    summary:
      'Surface vision alone cannot see hidden bone. Our gantry pairs an overhead RGB optical camera with an ultrasound echo module directly above Belt 1.',
    primaryComponentId: 'rgb_camera',
    relatedIds: ['rgb_camera', 'ultrasound_module'],
    exploded: 0,
    stageId: 3,
    keyPoints: [
      'RGB camera captures outer color, marbling, shape, and visible anomalies.',
      'Ultrasound pulses model subsurface tissue boundaries (muscle, fat, bone, cartilage).',
      'Diffused gantry lighting reduces glare before images reach the AI pipeline.',
    ],
    sciencePrinciple: 'Optical CMOS reflection imaging + ultrasonic echo time-of-flight (d = vt / 2).',
    presenterTip: 'Switch the 3D sample to "Segmented" mode below to show what the sensors map onto the cut.',
    hardwareStatus: 'Conceptual Prototype',
  },
  {
    id: 6,
    tag: 'Multimodal Sensing B',
    title: 'Acoustic Vibration & Corrosion Cue Sensors',
    summary:
      'Two secondary modules listen for abnormal motor chatter and monitor metallic surfaces near the cutting bay for reddish-brown rust/oxide cues.',
    primaryComponentId: 'acoustic_module',
    relatedIds: ['acoustic_module', 'rust_module'],
    exploded: 0,
    stageId: 4,
    keyPoints: [
      'Acoustic sensing flags bearing friction, belt tension issues, or motor strain early.',
      'Surface/optical reflectance checks detect corrosion risk on stainless tools.',
      'Multi-sensor cross-checking avoids relying on a single camera view.',
    ],
    sciencePrinciple: 'Spectral frequency analysis of mechanical waves and oxide spectral reflectance shift.',
    presenterTip: 'Explain how these sensors act like an early-warning stethoscope for machine maintenance.',
    hardwareStatus: 'Conceptual Prototype',
  },
  {
    id: 7,
    tag: 'Automated Processing',
    title: 'Enclosed Cutting & Bone Separation Station',
    summary:
      'At Stage 6, the enclosed vertical actuator demonstrates bone-aware portioning—separating the bone shank cleanly from three distinct raw mutton meat cuts.',
    primaryComponentId: 'cutting_mechanism',
    relatedIds: ['cutting_mechanism', 'safety_enclosure'],
    exploded: 0,
    stageId: 6,
    keyPoints: [
      'Animated strictly inside the transparent guard; zero fabrication blade details exposed.',
      'Supports 5 distinct mutton cuts (Rib Rack, Leg, Shoulder, Neck & Spine, Belly/Flank).',
      'Actuator cycles only when the safety status beacon is Green and guards are closed.',
    ],
    sciencePrinciple: 'Controlled vertical linear actuation coupled with closed-loop position indexing.',
    presenterTip: 'Watch the sample split into Bone + 3 Meat Cuts right here at Stage 6—try another cut below!',
    hardwareStatus: 'Safety Critical',
  },
  {
    id: 8,
    tag: 'Quality Assurance',
    title: 'Post-Cut Blade Inspection Camera',
    summary:
      'Instead of waiting for weekly manual checks, an angled camera inspects the resting blade surface after every cycle for chips, dulling, rust, or glare uncertainty.',
    primaryComponentId: 'blade_camera',
    relatedIds: ['blade_camera', 'rust_module'],
    exploded: 0,
    stageId: 8,
    keyPoints: [
      'Compares the live post-cut frame against a healthy reference image.',
      'Flags minor chips, major chips, rust, camera loss, or ambiguous glare.',
      'Triggers a mandatory pause until a human supervisor inspects and signs off.',
    ],
    sciencePrinciple: 'Differential image anomaly detection and baseline edge-geometry comparison.',
    presenterTip: 'Tell judges: "After the presentation, we can trigger a simulated chip in the Blade Health tab."',
    hardwareStatus: 'Safety Critical',
  },
  {
    id: 9,
    tag: 'Compute & Power',
    title: 'Control Cabinet, Raspberry Pi & Motor Drivers',
    summary:
      'We partially explode the assembly so you can look inside the vented lower steel cabinet housing the Raspberry Pi 4B edge computer and H-bridge motor drivers.',
    primaryComponentId: 'raspberry_pi',
    relatedIds: ['control_cabinet', 'raspberry_pi', 'motor_drivers'],
    exploded: 0.85,
    keyPoints: [
      'Compartmentalized lower cabinet separates low-voltage electronics from damp zones.',
      'Raspberry Pi 4B coordinates sensors, lightweight local AI inference, and logging.',
      'Dual H-bridge motor drivers isolate the Pi GPIO pins from 12V DC motor current.',
    ],
    sciencePrinciple: 'Edge computing, IP-style compartmentalization, and H-bridge PWM power amplification.',
    presenterTip: 'Highlight why low-cost single-board computers make smart automation accessible to small units.',
    hardwareStatus: 'Low-Voltage Safe Part',
  },
  {
    id: 10,
    tag: 'HMI & Fail-Safe',
    title: 'Control Panel, Signal Tower, E-Stop & Exit Tray',
    summary:
      'The front operator console shows live batch telemetry, the 3-tier LED beacon signals machine health across the floor, and the red E-Stop overrides all software immediately.',
    primaryComponentId: 'control_panel',
    relatedIds: ['control_panel', 'status_lights', 'emergency_stop', 'output_collection'],
    exploded: 0,
    stageId: 9,
    keyPoints: [
      'Green = Normal run, Amber = Manual inspection/pause, Red = Safety halt & quarantine.',
      'Mushroom-head E-Stop cuts drive priority before software logic can respond.',
      'Output tray distinguishes cleared cuts from quarantined batches.',
    ],
    sciencePrinciple: 'Human-Machine Interface (HMI) design and fail-safe latch circuit priority.',
    presenterTip: 'You can press the red E-Stop in the top bar at any time to demonstrate instant safety halting.',
    hardwareStatus: 'Safety Critical',
  },
  {
    id: 11,
    tag: 'Assembly Finale',
    title: 'Full Exploded View — Ready for Software Tour',
    summary:
      'All 23 sub-assemblies are separated to show how mechanical framing, multimodal sensors, edge electronics, and safety hardware integrate into one cohesive machine.',
    primaryComponentId: null,
    relatedIds: [],
    exploded: 1,
    cameraPreset: 'exploded',
    keyPoints: [
      'Click any numbered label (1–23) to zoom directly into a specific part.',
      'Switch to the Software Presentation next to see the AI models, Digital Twin code, and RL agents.',
      'Honest note: hardware specs are proposed engineering targets for future physical prototyping.',
    ],
    sciencePrinciple: 'Integrated cyber-physical systems uniting hardware safety with software intelligence.',
    presenterTip: 'Finish the hardware talk here, then click "Open Software Presentation" to continue smoothly.',
    hardwareStatus: 'Conceptual Prototype',
  },
];

export interface SoftwareSlide {
  id: number;
  tag: string;
  layer: 'Data' | 'AI Vision' | 'Signal & Fusion' | 'Digital Twin' | 'RL & Safety';
  title: string;
  summary: string;
  keyPoints: string[];
  ioFlow: { input: string; engine: string; output: string };
  presenterTip: string;
  widget?: 'fusion' | 'voxel' | 'rl' | 'stack' | 'software-pipeline';
  targetTab?: 'ai-lab' | 'blade-health' | 'dashboard' | 'experiments';
  targetTabLabel?: string;
}

export const SOFTWARE_PRESENTATION_SLIDES: SoftwareSlide[] = [
  {
    id: 1,
    tag: 'Software Architecture',
    layer: 'Data',
    title: 'Six-Layer Software Stack at a Glance',
    summary:
      'Behind the 3D machine runs a modular software pipeline combining synthetic data generation, lightweight deep learning, multimodal fusion, a live WebGL Digital Twin, and simulated planning agents.',
    keyPoints: [
      'Built with Python/PyTorch concepts for the AI pipeline and React + TypeScript + Three.js for the live twin.',
      'Runs locally in the browser with simulated data—no cloud server or paid external APIs required.',
      'Strictly separates real-time perception from human-supervised safety interlocks.',
    ],
    ioFlow: {
      input: 'Synthetic Modalities (4 streams)',
      engine: 'AI Models + Fusion + 3D Engine',
      output: 'Interactive Twin, QA Alerts & Logs',
    },
    presenterTip: 'Introduce this slide right after finishing the 3D Hardware Tour so judges see the "brain" behind the frame.',
    widget: 'software-pipeline',
  },
  {
    id: 2,
    tag: 'Data Generation',
    layer: 'Data',
    title: 'Synthetic Multimodal Data Generator',
    summary:
      'Because validated real abattoir datasets require licensing and veterinary governance, Slaughter Bot v5 generates 1,200 synthetic sheep/goat samples programmatically across four synchronized modalities with zero pretrained weights.',
    keyPoints: [
      'RGB Surface Image: synthetic color, marbling, and surface texture matrix.',
      'Segmentation Mask: pixel-by-pixel ground truth for Lean, Fat, Bone, and Cartilage.',
      'Ultrasound B-Mode Image: mathematically modeled grayscale depth cross-section.',
      'Acoustic Waveform: simulated 16 kHz tap resonance with mass-closure error 4.44e-16.',
    ],
    ioFlow: {
      input: 'Random Seed + Physics Priors',
      engine: 'Modes A–H Procedural Generator',
      output: '1,200 Paired Multimodal Cuts',
    },
    presenterTip: 'Be transparent with judges: explicitly state that inputs are synthetic educational data, not live scans.',
  },
  {
    id: 3,
    tag: 'Data Prep',
    layer: 'Data',
    title: 'Preprocessing & Modality Availability Flags',
    summary:
      'Before reaching any neural network, every modality is normalized into structured numerical tensors accompanied by binary flags indicating whether each sensor stream is active.',
    keyPoints: [
      'RGB & B-Mode arrays are scaled to consistent spatial dimensions and pixel ranges.',
      'Acoustic signals are converted from raw waveform samples into a compact 12-number feature vector.',
      'Availability flags (1 = present, 0 = missing) let the model degrade gracefully if a sensor drops offline.',
    ],
    ioFlow: {
      input: 'Raw Synthetic Arrays',
      engine: 'Normalization & Flag Tagging',
      output: 'Aligned Tensors + [Acoustic, US] Flags',
    },
    presenterTip: 'Explain why availability flags matter: real factory sensors occasionally get blocked, dirty, or unplugged.',
  },
  {
    id: 4,
    tag: 'Vision Branch 1',
    layer: 'AI Vision',
    title: 'ConvNeXtMini & SiameseBladeDiff — Surface & Blade Check',
    summary:
      'Lightweight from-scratch CNNs inspect meat texture tiers (Tier A/B/C) and compare live blade photos against undamaged baselines for chips, nicks, rust, and glare — with Offline Blade CV active even without internet.',
    keyPoints: [
      'Zero pretrained weights: initialized randomly and trained strictly on synthetic frames.',
      'Dual-purpose Vision Models tab handles both Meat Tissue Cuts and Blade Edge Inspection.',
      'Supports optional blade_diff_v5.onnx in browser WASM (persisted permanently in IndexedDB).',
    ],
    ioFlow: {
      input: 'RGB Meat or Steel Blade Photo',
      engine: 'ConvNeXtMini / Blade Diff CV',
      output: 'Tier A–C or Blade Health (0–100)',
    },
    presenterTip: 'Switch Vision Upload between "Meat Tissue Cut" and "Blade Edge Inspection" live during your talk!',
    targetTab: 'ai-lab',
    targetTabLabel: 'Explore AI Lab',
  },
  {
    id: 5,
    tag: 'Vision Branch 2',
    layer: 'AI Vision',
    title: 'ScratchUNetSE_v5 — Pixel-Level Tissue Segmentation',
    summary:
      'ScratchUNetSE_v5 uses an encoder–decoder layout with Squeeze-and-Excitation channel attention and skip connections to label every pixel as Lean, Marbling Fat, Subcutaneous Fat, Cartilage, Fascia, or Bone.',
    keyPoints: [
      'Encoder compresses spatial size to understand global tissue context.',
      'Decoder restores full image resolution for crisp boundary masks.',
      'SE attention + Dice/CE loss keeps tiny marbling flecks and fascia sharp.',
    ],
    ioFlow: {
      input: 'RGB Frame + Auto White-Balance',
      engine: 'ScratchUNetSE_v5 / Offline CV',
      output: '6/8-Class Mask + Tissue %',
    },
    presenterTip: 'Tie this directly to Stage 6 in the 3D Twin where Bone separates cleanly from the 3 Meat Cuts.',
  },
  {
    id: 6,
    tag: 'Signal Branch',
    layer: 'Signal & Fusion',
    title: 'v5 Acoustic Ensemble (Calibrated MLP + Decision Stumps)',
    summary:
      'From 16 kHz tap resonance waveforms, 12 compact FFT features feed a live from-scratch MLP (T=2.5 calibrated) blended 78/22 with a Decision-Stump vote — improving held-out accuracy from 67.2% (stumps) and 70.6% (MLP) to 73.9% (ensemble).',
    keyPoints: [
      'Captures RMS energy, spectral centroid, 85% rolloff, ZCR, and 8 log-power bands.',
      'Runs live in browser JavaScript with zero external dependencies or pretrained weights.',
      'Honest synthetic noise floor shows genuine ensemble improvement over single models.',
    ],
    ioFlow: {
      input: '16 kHz Tap / Uploaded WAV',
      engine: '12-FFT → MLP (78%) + Stumps (22%)',
      output: 'Calibrated Tier A / B / C Probs',
    },
    presenterTip: 'Analogize this to a mechanic listening for an unusual hum in an engine—just turned into numbers.',
  },
  {
    id: 7,
    tag: 'Depth Branch',
    layer: 'Signal & Fusion',
    title: 'Residual CNN — Ultrasound-Like B-Mode Analysis',
    summary:
      'A Residual CNN analyzes the mathematically generated grayscale B-mode depth slice using shortcut connections so subsurface boundaries stay sharp during deep feature learning.',
    keyPoints: [
      'Residual skip shortcuts prevent vanishing gradients in deeper convolutional blocks.',
      'Focuses on vertical intensity jumps representing soft-tissue-to-bone transitions.',
      'Supplies internal structure features that RGB surface cameras cannot see.',
    ],
    ioFlow: {
      input: 'Grayscale B-Mode Array',
      engine: 'Residual CNN Blocks',
      output: 'Subsurface Feature Vector',
    },
    presenterTip: 'Remind the audience that future hardware work would swap in a calibrated real ultrasound probe.',
  },
  {
    id: 8,
    tag: 'Multimodal Fusion',
    layer: 'Signal & Fusion',
    title: 'Feature Fusion & Graceful Missing-Sensor Handling',
    summary:
      'The acoustic and ultrasound embeddings are concatenated together with availability flags so the system makes structured decisions across all four sensor-availability scenarios.',
    keyPoints: [
      'Handles Both ON, Acoustic Only, Ultrasound Only, and Neither (fallback alert).',
      'Uncertainty explicitly triggers human inspection instead of forcing a risky blind prediction.',
      'Try toggling Acoustic and Ultrasound ON/OFF right inside the interactive widget below.',
    ],
    ioFlow: {
      input: 'Acoustic + US Vectors + Flags',
      engine: 'Fusion Dense Head',
      output: 'Fused Decision & Uncertainty State',
    },
    presenterTip: 'Click the two toggle buttons below live during your talk to demonstrate robust sensor dropout handling!',
    widget: 'fusion',
  },
  {
    id: 9,
    tag: 'Digital Twin Engine',
    layer: 'Digital Twin',
    title: 'Real-Time 3D WebGL Digital Twin & Cut State Machine',
    summary:
      'Built in Three.js with React state synchronization, the Digital Twin coordinates 23 clickable parts, 10 automated stages, live LCD textures, blade-fault interlocks, and 5 beveled 3D mutton cuts.',
    keyPoints: [
      'Uses RoundedBoxGeometry voxels with procedural meat-fiber and porous-bone bump maps.',
      'Pre-builds all 5 cuts once for zero-flicker switching and optional Auto-Cycle after Stage 10.',
      'Dedicated 24 × 24 × 18 = 10,368 voxel concept model lets viewers slice internal layers.',
    ],
    ioFlow: {
      input: 'Simulation State & Cut Type',
      engine: 'Three.js + React State Machine',
      output: 'Interactive 60fps 3D Scene & HUD',
    },
    presenterTip: 'Drag the Z-Layer slider below to illustrate how software represents internal tissue depth in 3D.',
    widget: 'voxel',
    targetTab: 'dashboard',
    targetTabLabel: 'Open Live Dashboard',
  },
  {
    id: 10,
    tag: 'Planning & Safety',
    layer: 'RL & Safety',
    title: 'IPPO vs MAPPO Planning & Human-in-the-Loop Safety',
    summary:
      'Separate from the vision pipeline, two simulated reinforcement-learning agents (Planner & Budget) explore queue and cooling/staff scheduling—while strict safety logic guarantees humans override software.',
    keyPoints: [
      'Planner Agent manages simulated queue order; Budget Agent balances cooling & staff.',
      'Compares independent learning (IPPO) vs centralized-critic coordination (MAPPO).',
      'Mandatory safety rule: E-Stop, blade chips, rust, or camera loss halt everything until human reset.',
    ],
    ioFlow: {
      input: 'Queue State + Safety Signals',
      engine: 'RL Policy + Hard Interlock Rules',
      output: 'Schedule Policy / Safe Halt + Batch Log',
    },
    presenterTip: 'Close your presentation with the core takeaway: AI assists humans, never bypasses safety.',
    widget: 'rl',
    targetTab: 'blade-health',
    targetTabLabel: 'Test Blade Safety Lab',
  },
];
