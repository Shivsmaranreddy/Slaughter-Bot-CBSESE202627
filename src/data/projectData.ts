export interface ProblemSolutionPair {
  id: number;
  problem: string;
  solution: string;
  pillar: string;
  benefit: string;
}

export const PROBLEM_SOLUTION_PAIRS: ProblemSolutionPair[] = [
  {
    id: 1,
    problem: 'Risk of injuries during manual meat processing.',
    solution: 'Conveyor-based automation and enclosed processing zone keep hands away from moving parts.',
    pillar: 'Conveyor Automation & Enclosure',
    benefit: 'Expected to reduce direct operator exposure to sharp mechanisms.',
  },
  {
    id: 2,
    problem: 'Inconsistent portion sizes.',
    solution: 'Controlled belt indexing combined with vision-guided spatial mapping.',
    pillar: 'Computer Vision',
    benefit: 'Supports repeatable conceptual sizing across simulated batches.',
  },
  {
    id: 3,
    problem: 'Difficulty in identifying internal composition.',
    solution: 'Conceptual fusion of RGB imagery with ultrasound echo and acoustic profiles.',
    pillar: 'Multimodal Sensing',
    benefit: 'Demonstrates awareness of subsurface regions beyond external color alone.',
  },
  {
    id: 4,
    problem: 'Possibility of unnoticed blade damage.',
    solution: 'Virtual blade image comparison after every processing cycle against baseline records.',
    pillar: 'Blade Health Monitoring',
    benefit: 'Aims to surface visible chipping or deformation earlier than periodic checks.',
  },
  {
    id: 5,
    problem: 'Risk of metal fragments entering processed food.',
    solution: 'Immediate batch halt and output isolation recommendation on suspected chipping.',
    pillar: 'Emergency Shutdown & Isolation',
    benefit: 'Flags potentially affected batches for human inspection before release.',
  },
  {
    id: 6,
    problem: 'Corrosion-related contamination concerns.',
    solution: 'Visual surface shift checks paired with a conceptual corrosion sensing module.',
    pillar: 'Corrosion Detection',
    benefit: 'Provides early prompts for cleaning, maintenance, or blade replacement.',
  },
  {
    id: 7,
    problem: 'Dependence on repeated manual inspection.',
    solution: 'Automated optical capture and standardized software logging per cycle.',
    pillar: 'Automated Visual Inspection',
    benefit: 'Complements human judgment with consistent cycle-by-cycle records.',
  },
  {
    id: 8,
    problem: 'Human fatigue and repetitive work.',
    solution: 'Dual motorized conveyors handle continuous sample movement between stations.',
    pillar: 'Human Supervisory Control',
    benefit: 'Shifts staff toward oversight, quality review, and maintenance planning.',
  },
  {
    id: 9,
    problem: 'Unnecessary material wastage.',
    solution: 'Tissue segmentation concepts (U-Net) visualize usable muscle versus trim layers.',
    pillar: 'Artificial Intelligence',
    benefit: 'Explores better planning and utilization of processed material.',
  },
  {
    id: 10,
    problem: 'Unexpected machinery breakdown.',
    solution: 'Acoustic vibration tracking and Digital Twin fault simulation scenarios.',
    pillar: 'Preventive Maintenance',
    benefit: 'Helps visualize developing wear patterns prior to severe downtime.',
  },
  {
    id: 11,
    problem: 'Limited access to advanced automation among small businesses.',
    solution: 'Modular prototype architecture centered around affordable single-board edge compute.',
    pillar: 'Edge Computing',
    benefit: 'Investigates lower-barrier entry points for SMEs without cloud lock-in.',
  },
  {
    id: 12,
    problem: 'Lack of digital inspection and maintenance records.',
    solution: 'Batch-level CSV export, timeline history, and printable light-mode reports.',
    pillar: 'Batch-Level Traceability',
    benefit: 'Builds structured digital logs for audits and maintenance reviews.',
  },
  {
    id: 13,
    problem: 'Difficulty in maintaining consistent quality.',
    solution: 'Unified offline dashboard combining ConvNeXtMini, ScratchUNetSE_v5, Blade Edge CV, Acoustic v5 & RL outputs.',
    pillar: 'Digital Twin Technology',
    benefit: 'Gives supervisors clear, comparable visual indicators across runs.',
  },
  {
    id: 14,
    problem: 'Delayed identification of equipment defects.',
    solution: 'Immediate status tower alert (red), machine stop, and manual sign-off workflow.',
    pillar: 'Safety Interlock Logic',
    benefit: 'Minimizes runtime delay between defect appearance and operator notice.',
  },
];

export const OBJECTIVES = [
  'To develop an intelligent automated processing prototype.',
  'To explore AI-based tissue classification.',
  'To investigate multimodal sensor integration.',
  'To improve consistency in processing.',
  'To identify visible blade defects after every cut.',
  'To reduce potential contamination risks.',
  'To explore methods of minimising material wastage.',
  'To improve machinery monitoring.',
  'To demonstrate digital twin technology.',
  'To investigate affordable automation for small businesses.',
  'To promote responsible and safe technological innovation.',
];

export const RESEARCH_QUESTIONS = [
  'Can multimodal sensing improve classification compared with RGB images alone?',
  'Can image comparison identify simulated blade chipping?',
  'Can inspection after every processing cycle improve defect detection time?',
  'Can a digital twin help demonstrate machine faults before physical implementation?',
  'Can lightweight AI models support affordable edge computing?',
];

export const ADVANTAGES = [
  { title: 'Improved operator safety', desc: 'Separates hands from moving zones through enclosed processing and conveyor transport.' },
  { title: 'Reduced direct handling', desc: 'Minimizes manual transfer between loading, inspection, and collection trays.' },
  { title: 'Improved processing consistency', desc: 'Repeatable belt speed and indexed sensor framing standardize inspection geometry.' },
  { title: 'Early defect identification', desc: 'Post-cut blade checks aim to flag visible surface damage sooner than rare manual reviews.' },
  { title: 'Reduced contamination risk', desc: 'Flags suspected corrosion or chipping immediately for human containment.' },
  { title: 'Reduced material wastage', desc: 'Segmentation visualization highlights composition regions to support thoughtful portioning.' },
  { title: 'Improved maintenance planning', desc: 'Historical inspection timelines help schedule servicing before failures accumulate.' },
  { title: 'Digital record keeping', desc: 'Structured batch tables and downloadable CSV logs replace fragile paper notes.' },
  { title: 'Better traceability', desc: 'Every simulated sample links to a Batch ID, sensor status, and safety decision.' },
  { title: 'Continuous equipment monitoring', desc: 'Unified dashboard consolidates motors, sensors, blade status, and alerts.' },
  { title: 'Reduced repetitive manual work', desc: 'Automates transport and capture steps so operators focus on supervision.' },
  { title: 'Educational value', desc: 'Bridges physics, mathematics, robotics, and computer vision in one interactive lab.' },
  { title: 'Potential scalability', desc: 'Modular conveyor-and-sensor architecture can inform future industrial designs.' },
  { title: 'Local AI processing', desc: 'Raspberry Pi edge concept reduces continuous internet dependency.' },
  { title: 'Improved resource planning', desc: 'Aggregated batch records help operators review utilization trends over time.' },
];

export const INNOVATIONS = [
  { title: 'Integration of mechanical automation and artificial intelligence', contrast: 'Conventional conveyors move material passively without inspection intelligence.' },
  { title: 'Combination of RGB, ultrasound and acoustic information', contrast: 'Standard vision setups inspect only surface color and miss subsurface or vibration cues.' },
  { title: 'From-scratch ConvNeXtMini & ScratchUNetSE_v5', contrast: 'Compact offline-capable architectures (plus Smart Spectral CV) rather than heavy cloud-only server stacks.' },
  { title: 'Pixel-level tissue & blade-edge segmentation', contrast: 'Moves beyond single-label sorting toward mapped multi-tissue and blade nick/rust/glare regions.' },
  { title: 'Blade image inspection after every cut', contrast: 'Replaces occasional end-of-shift visual checks with per-cycle inspection logic.' },
  { title: 'Comparison with historical blade images', contrast: 'Tracks gradual wear trends against original reference and prior frames.' },
  { title: 'Combined visual and sensor-based corrosion monitoring', contrast: 'Adds cross-checking between color-shift cues and surface readings.' },
  { title: 'Automatic simulated batch interruption', contrast: 'Links defect flags directly to halting output and requiring manual review.' },
  { title: 'Digital twin-based fault simulation', contrast: 'Lets students and judges test failure states safely in software before hardware trials.' },
  { title: 'Intelligent maintenance recommendations', contrast: 'Translates raw simulated warnings into actionable supervisory checklists.' },
  { title: 'Integration of multiple monitoring systems into one dashboard', contrast: 'Consolidates scattered gauges, logs, and safety states into one interface.' },
];

export const SCIENTIFIC_TOPICS = {
  physics: [
    'Electromagnetic effect of electric current',
    'Working principle of DC motors',
    "Fleming's left-hand rule",
    'Rotational motion',
    'Torque',
    'Friction',
    'Mechanical power',
    'Electrical power',
    'Energy conversion',
    'Reflection of light',
    'Sound waves',
    'Ultrasonic waves',
    'Echo and time of flight',
    'Vibration and frequency',
  ],
  mathematics: [
    'Percentage calculation',
    'Probability',
    'Statistical analysis',
    'Image matrices',
    'Measurement uncertainty',
    'Classification accuracy',
  ],
  computerScience: [
    'Artificial intelligence',
    'Machine learning',
    'Deep learning',
    'Computer vision',
    'Image segmentation',
    'Sensor fusion',
    'Edge computing',
    'Digital twins',
    'Data analytics',
  ],
};

export const AI_AGENTS = [
  {
    id: 'quality',
    name: 'Quality Analysis Agent',
    role: 'Agent 1',
    task: 'Analyses simulated sample composition from RGB, ultrasound, and acoustic inputs.',
    output: 'Drafts region composition summary & confidence flag.',
    target: 'supervisory',
  },
  {
    id: 'safety',
    name: 'Safety Monitoring Agent',
    role: 'Agent 2',
    task: 'Monitors simulated equipment status, enclosure interlock, and E-Stop priority.',
    output: 'Raises halt command when critical anomaly appears.',
    target: 'supervisory',
  },
  {
    id: 'maintenance',
    name: 'Maintenance Agent',
    role: 'Agent 3',
    task: 'Tracks blade condition comparisons, corrosion cues, and historical inspection logs.',
    output: 'Schedules preventive inspection prompts.',
    target: 'supervisory',
  },
  {
    id: 'resource',
    name: 'Resource Optimisation Agent',
    role: 'Agent 4',
    task: 'Estimates simulated material utilisation and trim-waste proportions across batches.',
    output: 'Prepares batch efficiency comparison notes.',
    target: 'supervisory',
  },
  {
    id: 'supervisory',
    name: 'Supervisory Agent',
    role: 'Agent 5',
    task: 'Combines recommendations from Agents 1–4 and presents clear alerts to the human operator.',
    output: 'Human-readable decision brief (human retains final authority).',
    target: 'operator',
  },
];

export interface ExperimentRow {
  label: string;
  metricA: number;
  metricB: number;
  notes: string;
}

export interface ExperimentDef {
  id: number;
  title: string;
  aim: string;
  hypothesis: string;
  materials: string;
  independentVar: string;
  dependentVar: string;
  controlledVars: string;
  procedure: string[];
  metricALabel: string;
  metricBLabel: string;
  unit: string;
  defaultRows: ExperimentRow[];
  interpretation: string;
  limitations: string;
  conclusion: string;
}

export const DEFAULT_EXPERIMENTS: ExperimentDef[] = [
  {
    id: 1,
    title: 'RGB-Only vs Multimodal Classification',
    aim: 'To compare illustrative simulated classification consistency using RGB imagery alone versus fused RGB, ultrasound, and acoustic cues.',
    hypothesis: 'Multimodal input may yield higher consistency on subsurface-ambiguous synthetic samples than surface RGB alone.',
    materials: 'Synthetic layered test blocks, RGB camera module, ultrasound module, acoustic sensor, Raspberry Pi 4B.',
    independentVar: 'Sensor modality configuration (RGB-only vs Multimodal).',
    dependentVar: 'Illustrative classification confidence score (0–100 scale).',
    controlledVars: 'Ambient lighting, conveyor speed, camera distance, sample orientation.',
    procedure: [
      'Position synthetic sample on Belt 1 at the fixed loading rail.',
      'Record simulated RGB-only baseline confidence across 5 test blocks.',
      'Enable ultrasound echo and acoustic channels in software.',
      'Record simulated multimodal scores and compare differences in the chart.',
    ],
    metricALabel: 'RGB Only',
    metricBLabel: 'Multimodal',
    unit: 'sim pts',
    defaultRows: [
      { label: 'Sample A (Lean)', metricA: 72, metricB: 84, notes: 'Clear surface contrast' },
      { label: 'Sample B (Fat Layer)', metricA: 64, metricB: 81, notes: 'Subsurface fat depth ambiguity' },
      { label: 'Sample C (Bone Inside)', metricA: 48, metricB: 79, notes: 'Hidden internal boundary' },
      { label: 'Sample D (Cartilage)', metricA: 55, metricB: 76, notes: 'Low RGB distinction' },
      { label: 'Sample E (Mixed)', metricA: 60, metricB: 82, notes: 'Complex layered block' },
    ],
    interpretation: 'Illustrative pattern suggests non-visual sensors add helpful contrast when layers are concealed beneath the surface.',
    limitations: 'Values are hypothetical simulation placeholders. Real validation requires labeled physical samples and calibrated transducers.',
    conclusion: 'A structured physical trial is needed before reporting actual accuracy gains.',
  },
  {
    id: 2,
    title: 'Healthy vs Synthetically Damaged Blade Inspection',
    aim: 'To evaluate whether frame-by-frame image comparison differentiates a reference blade from synthetic surface defects.',
    hypothesis: 'Comparing post-cut images against an undamaged baseline may highlight visible chipping, cracks, or rust patches.',
    materials: 'Safe synthetic blade mock-up, controlled LED light ring, blade inspection camera, software comparison script.',
    independentVar: 'Blade surface condition (healthy, minor mark, major chip, oxide patch).',
    dependentVar: 'Illustrative anomaly difference index (0–100 scale).',
    controlledVars: 'Camera focal distance, exposure level, mounting angle.',
    procedure: [
      'Capture the clean reference frame under uniform lighting.',
      'Present synthetic test overlays simulating minor and major edge marks.',
      'Run pixel-difference comparison against the saved reference image.',
      'Verify whether the software alert threshold triggers a simulated stop.',
    ],
    metricALabel: 'Baseline Diff',
    metricBLabel: 'Observed Diff',
    unit: 'idx',
    defaultRows: [
      { label: 'Healthy Ref', metricA: 4, metricB: 5, notes: 'Normal optical noise' },
      { label: 'Minor Mark', metricA: 4, metricB: 28, notes: 'Small simulated nick' },
      { label: 'Surface Rust', metricA: 4, metricB: 42, notes: 'Color-shift cue' },
      { label: 'Major Chip', metricA: 4, metricB: 74, notes: 'Large edge delta' },
      { label: 'Unclear Frame', metricA: 4, metricB: 50, notes: 'Glare/blur test' },
    ],
    interpretation: 'Illustrative delta values separate clear reference states from larger synthetic markings, while glare raises uncertainty.',
    limitations: 'Visual inspection cannot detect internal metal fatigue or microscopic fractures.',
    conclusion: 'Physical trials must also incorporate independent hardware safety protections.',
  },
  {
    id: 3,
    title: 'Periodic Inspection vs After-Every-Cut Inspection',
    aim: 'To compare illustrative defect detection lag between periodic end-of-batch checks and per-cut inspection cycles.',
    hypothesis: 'Checking after every cycle may limit how many subsequent simulated cuts occur after a visible defect appears.',
    materials: 'Digital Twin timeline simulator, virtual fault injection button, batch log counter.',
    independentVar: 'Inspection schedule (periodic vs every cycle).',
    dependentVar: 'Illustrative uninspected cuts elapsed before alert.',
    controlledVars: 'Conveyor velocity, fault injection point, operator response delay.',
    procedure: [
      'Inject a simulated chipping fault at Cycle 2 in the virtual lab.',
      'Compare how many cycles elapse under periodic review (every 10 cuts).',
      'Repeat with per-cycle inspection enabled.',
      'Record affected batch count for manual review.',
    ],
    metricALabel: 'Periodic (10)',
    metricBLabel: 'Every Cut',
    unit: 'cuts',
    defaultRows: [
      { label: 'Trial 1 (Cut 2)', metricA: 8, metricB: 1, notes: 'Early-batch fault' },
      { label: 'Trial 2 (Cut 5)', metricA: 5, metricB: 1, notes: 'Mid-batch fault' },
      { label: 'Trial 3 (Cut 1)', metricA: 9, metricB: 1, notes: 'Immediate fault' },
      { label: 'Trial 4 (Cut 7)', metricA: 3, metricB: 1, notes: 'Late-batch fault' },
    ],
    interpretation: 'Per-cycle logic theoretically bounds exposure to a single simulated cut before operator flagging.',
    limitations: 'Assumes the camera frame is unobstructed and properly illuminated after each cut.',
    conclusion: 'Inspection frequency must be balanced with cycle-time constraints on real hardware.',
  },
  {
    id: 4,
    title: 'Normal Operation vs Simulated Motor Failure',
    aim: 'To observe how simulated motor current/vibration and digital twin indicators respond during a Belt 1 motor stall.',
    hypothesis: 'A simulated motor fault will shift load indicators and trigger an automated transport halt alert.',
    materials: 'Digital Twin motor model, acoustic waveform generator, telemetry dashboard.',
    independentVar: 'Motor state (normal coordinated drive vs simulated fault).',
    dependentVar: 'Illustrative motor load index (%).',
    controlledVars: 'Target belt speed, synthetic sample mass.',
    procedure: [
      'Run the digital twin in Normal Operation and note baseline load.',
      'Activate Motor Failure in the Digital Twin fault simulator.',
      'Verify dashboard status changes to red and Maintenance Agent logs the event.',
    ],
    metricALabel: 'Normal Load',
    metricBLabel: 'Fault Load',
    unit: '%',
    defaultRows: [
      { label: 'Motor 1', metricA: 42, metricB: 92, notes: 'Stalled primary drive' },
      { label: 'Motor 2', metricA: 40, metricB: 78, notes: 'Overload compensation' },
      { label: 'Motor 3', metricA: 38, metricB: 10, notes: 'Safety deceleration' },
      { label: 'Motor 4', metricA: 39, metricB: 8, notes: 'Safety deceleration' },
    ],
    interpretation: 'Illustrative profiles show immediate load asymmetry between stalled and interlocked motors.',
    limitations: 'Real DC motors require physical current sensors (e.g. ACS712) and thermal fuses.',
    conclusion: 'Simulation clarifies fault response logic before wiring hardware.',
  },
  {
    id: 5,
    title: 'Material Utilisation Under Different Simulated Scenarios',
    aim: 'To compare illustrative usable-portion vs trim-waste proportions across unguided and segmentation-guided conceptual runs.',
    hypothesis: 'Visualizing tissue boundaries may help operators plan cleaner cuts and reduce avoidable trim waste.',
    materials: 'Synthetic multi-layer foam/clay blocks, U-Net visualization overlay.',
    independentVar: 'Planning guidance (unguided vs simulated segmentation view).',
    dependentVar: 'Illustrative utilized portion index (%).',
    controlledVars: 'Synthetic block dimensions, operator count.',
    procedure: [
      'Estimate usable proportion without overlay guidance.',
      'Display simulated U-Net color map across Muscle, Fat, Bone, and Cartilage.',
      'Compare illustrative allocation metrics in the table below.',
    ],
    metricALabel: 'Unguided',
    metricBLabel: 'Guided (Sim)',
    unit: '%',
    defaultRows: [
      { label: 'Block Type 1', metricA: 68, metricB: 76, notes: 'Regular shape' },
      { label: 'Block Type 2', metricA: 61, metricB: 71, notes: 'Curved bone mock-up' },
      { label: 'Block Type 3', metricA: 65, metricB: 74, notes: 'High fat rim' },
      { label: 'Block Type 4', metricA: 63, metricB: 73, notes: 'Mixed cartilage' },
    ],
    interpretation: 'Visual layer guidance offers an educational view of how trim planning can be structured.',
    limitations: 'Placeholder percentages do not represent verified industrial yield savings.',
    conclusion: 'Must be measured physically with calibrated weighing scales before citing real outcomes.',
  },
  {
    id: 6,
    title: 'Effect of Lighting Conditions on Image Quality',
    aim: 'To study how illumination intensity and glare affect illustrative camera clarity scores.',
    hypothesis: 'Controlled diffused lighting yields higher image-quality indices than dim or harshly glaring setups.',
    materials: 'RGB camera module, adjustable desk LED light, synthetic sample, blade mock-up.',
    independentVar: 'Lighting condition (dim, glare, uneven, diffused optimal).',
    dependentVar: 'Illustrative image quality score (0–100).',
    controlledVars: 'Camera height, lens focus, background mat.',
    procedure: [
      'Capture reference metrics under dim ambient room lighting.',
      'Introduce directional glare simulating overhead reflection.',
      'Switch to diffused ring lighting and compare scores.',
    ],
    metricALabel: 'Glare Risk',
    metricBLabel: 'Clarity Index',
    unit: 'pts',
    defaultRows: [
      { label: 'Dim Light', metricA: 18, metricB: 42, notes: 'Low contrast & noise' },
      { label: 'Harsh Glare', metricA: 76, metricB: 54, notes: 'Specular washout' },
      { label: 'Side Shadow', metricA: 34, metricB: 63, notes: 'Partial occlusion' },
      { label: 'Diffused LED', metricA: 12, metricB: 88, notes: 'Recommended housing' },
    ],
    interpretation: 'Enclosed diffused lighting reduces glare and stabilizes feature extraction.',
    limitations: 'Actual moisture or residue on lenses will further degrade real-world clarity.',
    conclusion: 'Optical shrouds and lens-cleaning schedules are essential in physical prototypes.',
  },
  {
    id: 7,
    title: 'Effect of Sensor Failure on Prediction Confidence',
    aim: 'To examine how disabling individual sensor streams shifts the illustrative fused prediction confidence.',
    hypothesis: 'Losing one or more sensors lowers overall confidence and should shift the system toward conservative manual review.',
    materials: 'Multimodal fusion panel, simulated sensor toggle switches.',
    independentVar: 'Active sensor combination.',
    dependentVar: 'Illustrative fused confidence score (0–100).',
    controlledVars: 'Sample scenario, reference blade state.',
    procedure: [
      'Record baseline illustrative confidence with all 5 conceptual channels active.',
      'Disable RGB camera, then Ultrasound, then Rust module one at a time.',
      'Check if fallback logic flags Uncertain Inspection appropriately.',
    ],
    metricALabel: 'Uncertainty',
    metricBLabel: 'Confidence',
    unit: 'pts',
    defaultRows: [
      { label: 'All 5 Active', metricA: 10, metricB: 90, notes: 'Full conceptual fusion' },
      { label: 'No Acoustic', metricA: 18, metricB: 82, notes: 'Minor vibration blind spot' },
      { label: 'No Ultrasound', metricA: 35, metricB: 65, notes: 'Internal blind spot' },
      { label: 'No RGB Cam', metricA: 58, metricB: 42, notes: 'Manual review required' },
      { label: 'Multi-Fault', metricA: 82, metricB: 18, notes: 'Automatic halt state' },
    ],
    interpretation: 'Redundant modalities help flag uncertainty instead of failing silently with false confidence.',
    limitations: 'Weights in the fusion formula are educational assumptions rather than learned parameters.',
    conclusion: 'Safety-critical systems must halt gracefully when primary sensing degrades.',
  },
];

export interface BomItem {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
  purpose: string;
  availability: string;
}

export const INITIAL_PROTOTYPE_BOM: BomItem[] = [
  { id: 'p1', name: '12V DC Geared Motors', qty: 4, unitPrice: 350, purpose: 'Independent dual-motor drive for Belts 1 & 2', availability: 'Common (Local / Online)' },
  { id: 'p2', name: 'Conveyor Belt Assemblies (Rollers & Belt)', qty: 2, unitPrice: 1400, purpose: 'Input and output transport beds', availability: 'Custom DIY / Hardware' },
  { id: 'p3', name: 'Raspberry Pi 4 Model B (4GB)', qty: 1, unitPrice: 5200, purpose: 'Proposed central edge controller', availability: 'Electronics Distributors' },
  { id: 'p4', name: 'USB / CSI RGB Camera Module', qty: 2, unitPrice: 650, purpose: 'Overhead sample & blade inspection cams', availability: 'Common (Online)' },
  { id: 'p5', name: 'Ultrasound Sensing Module (HC-SR04 / Demo)', qty: 1, unitPrice: 180, purpose: 'Conceptual internal depth/echo demo', availability: 'Common (Electronics Shop)' },
  { id: 'p6', name: 'Acoustic / Sound Sensor Module', qty: 1, unitPrice: 140, purpose: 'Operating sound & vibration demonstration', availability: 'Common (Electronics Shop)' },
  { id: 'p7', name: 'Corrosion / Surface Sensor Demo Module', qty: 1, unitPrice: 300, purpose: 'Conceptual oxidation detection module', availability: 'Educational Sensor Kit' },
  { id: 'p8', name: 'Dual H-Bridge Motor Drivers (L298N)', qty: 2, unitPrice: 220, purpose: 'PWM control for 4 DC motors', availability: 'Common (Electronics Shop)' },
  { id: 'p9', name: 'Mechanical Frame (Aluminium / SS Profile)', qty: 1, unitPrice: 2800, purpose: 'Rigid supporting table structure', availability: 'Local Fabrication' },
  { id: 'p10', name: '12V 5A Regulated Power Supply (SMPS)', qty: 1, unitPrice: 650, purpose: 'DC power for motors & electronics', availability: 'Common (Electrical Shop)' },
  { id: 'p11', name: 'Emergency Stop Push-Button Switch', qty: 1, unitPrice: 260, purpose: 'Manual latch safety cutoff', availability: 'Industrial Electrical Shop' },
  { id: 'p12', name: 'Transparent Acrylic Safety Enclosure', qty: 1, unitPrice: 1200, purpose: 'Safe clear viewing guard', availability: 'Local Acrylic Fabricator' },
  { id: 'p13', name: 'Control Panel & LCD/LED Indicators', qty: 1, unitPrice: 750, purpose: 'Local stage display & status tower', availability: 'Common (Online)' },
  { id: 'p14', name: 'Miscellaneous (Wires, Fasteners, Buck Converter)', qty: 1, unitPrice: 900, purpose: 'Mounting, harnesses, cable sleeves', availability: 'Local Hardware' },
];

export const INITIAL_INDUSTRIAL_BOM: BomItem[] = [
  { id: 'i1', name: 'Industrial Gearmotors (Food-Grade Washdown)', qty: 4, unitPrice: 18500, purpose: 'Continuous-duty sanitary conveyor drives', availability: 'Industrial OEM' },
  { id: 'i2', name: 'Food-Grade PU Conveyor Assemblies', qty: 2, unitPrice: 65000, purpose: 'CIP-washable stainless conveyor beds', availability: 'Food Machinery Vendors' },
  { id: 'i3', name: 'Industrial Edge Compute IPC / Jetson Class', qty: 1, unitPrice: 85000, purpose: 'High-speed local AI & camera processing', availability: 'Industrial Automation' },
  { id: 'i4', name: 'IP67 Machine Vision Cameras & Ring LEDs', qty: 2, unitPrice: 32000, purpose: 'High-resolution sample & blade optics', availability: 'Vision OEM Suppliers' },
  { id: 'i5', name: 'Medical/Food-Grade Ultrasonic Array', qty: 1, unitPrice: 140000, purpose: 'Calibrated subsurface tissue sensing', availability: 'Specialized OEM' },
  { id: 'i6', name: 'Industrial Piezo Vibration & Acoustic Kit', qty: 1, unitPrice: 28000, purpose: 'Bearing & drive health monitoring', availability: 'Condition Monitoring OEM' },
  { id: 'i7', name: 'Spectro/Surface Corrosion Inspection Unit', qty: 1, unitPrice: 45000, purpose: 'Continuous oxide & contamination checks', availability: 'Specialized Sensor Vendor' },
  { id: 'i8', name: 'VFDs / Industrial Motor Controllers', qty: 4, unitPrice: 12000, purpose: 'Closed-loop torque & safe-torque-off', availability: 'Automation Distributors' },
  { id: 'i9', name: 'SS 304/316 Welded Sanitary Frame', qty: 1, unitPrice: 95000, purpose: 'Hygienic washdown mechanical base', availability: 'Local SS Fabricator' },
  { id: 'i10', name: 'IP65 Electrical Control Cabinet & SMPS', qty: 1, unitPrice: 42000, purpose: 'Sealed PLC/driver power panel', availability: 'Panel Builders' },
  { id: 'i11', name: 'Dual-Channel Safety E-Stop & Interlocks', qty: 1, unitPrice: 18000, purpose: 'Independent hardware safety circuit', availability: 'Safety Automation OEM' },
  { id: 'i12', name: 'Polycarbonate Interlocked Guard Housing', qty: 1, unitPrice: 35000, purpose: 'Certified protective barrier', availability: 'Machine Guard Vendor' },
  { id: 'i13', name: 'Industrial Touchscreen HMI & Stack Light', qty: 1, unitPrice: 26000, purpose: 'Washdown operator console', availability: 'Automation Distributors' },
  { id: 'i14', name: 'Certification, Wiring, Commissioning Misc.', qty: 1, unitPrice: 75000, purpose: 'Electrical safety audit & integration', availability: 'Engineering Contractor' },
];

export const SDG_GOALS = [
  { code: 'SDG 3', title: 'Good Health and Well-being', desc: 'Explores reduced operator injury exposure and early contamination risk flagging to support safer workplaces and food hygiene.' },
  { code: 'SDG 8', title: 'Decent Work and Economic Growth', desc: 'Examines affordable, human-supervised automation concepts that assist small and medium enterprises while shifting roles away from repetitive strain.' },
  { code: 'SDG 9', title: 'Industry, Innovation and Infrastructure', desc: 'Combines accessible edge computing, digital twin simulation, and multi-sensor inspection in an educational engineering prototype.' },
  { code: 'SDG 12', title: 'Responsible Consumption and Production', desc: 'Investigates tissue segmentation and preventive maintenance to explore reduced avoidable food wastage and longer equipment lifespan.' },
];

export const LIMITATIONS = [
  { title: 'Requirement for labelled real-world datasets', desc: 'Synthetic v5 models prove the pipeline offline, while genuine commercial ConvNeXtMini, ScratchUNetSE_v5 & SiameseBladeDiff accuracy depends on ethically gathered real-world shop datasets.' },
  { title: 'Difficulty in identifying internal tissues using RGB alone', desc: 'Standard optical cameras capture only surface reflectance and cannot reliably map concealed bone, cartilage, or deep fat layers.' },
  { title: 'Ultrasound contact and calibration requirements', desc: 'Real ultrasonic imaging typically requires acoustic coupling media or specialized non-contact transducers calibrated to temperature and moisture.' },
  { title: 'Acoustic interference', desc: 'Background workshop or plant noise can mask faint mechanical anomalies unless filtered with properly placed directional sensors.' },
  { title: 'Changes in lighting conditions', desc: 'Ambient light shifts, shadows, and wet specular glare strongly affect image comparison and color-based corrosion checks.' },
  { title: 'Camera resolution and lens hygiene', desc: 'Low-resolution sensors, motion blur, or surface condensation/debris can obscure tiny chips or micro-cracks on blades.' },
  { title: 'Inspection cannot guarantee 100% defect detection', desc: 'Visual checks detect surface issues only and cannot replace independent hardware interlocks, metal detection, and certified safety engineering.' },
  { title: 'Simulation vs physical synchronization', desc: 'This web application runs simulated models; real-time hardware synchronization is future integration work requiring physical DAQ connections.' },
];
