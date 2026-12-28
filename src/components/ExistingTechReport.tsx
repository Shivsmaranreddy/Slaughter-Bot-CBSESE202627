import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  Printer,
  Search,
  Globe,
  FlaskConical,
  Factory,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  Monitor,
  Cpu,
} from 'lucide-react';

type TechStage = 'all' | 'commercial' | 'research';
type ProjectStageView = 'both' | 'current' | 'hardware';

interface BenchmarkSystem {
  id: string;
  name: string;
  org: string;
  stage: 'commercial' | 'research';
  category: string;
  coreTech: string;
  summary: string;
  strengths: string;
  limitations: string;
  relevanceToProject: string;
  hardwareRelation: string;
  sourceLabel: string;
  sourceUrl: string;
}

const BENCHMARK_SYSTEMS: BenchmarkSystem[] = [
  {
    id: 'jbt-marel-sensorx',
    name: 'SensorX (Poultry, Magna & Accuro)',
    org: 'JBT Marel',
    stage: 'commercial',
    category: 'X-Ray Inspection & Composition',
    coreTech: 'Dual-energy X-ray inline scanning',
    summary:
      'Industry-standard inline inspection systems that detect hard bone fragments (down to about 2 mm) and foreign contaminants in poultry and red meat, while variants such as Magna and Accuro simultaneously measure fat-to-lean (chemical lean) ratios.',
    strengths:
      'Proven commercial deployment at high line speeds; penetrates meat non-destructively to detect subsurface bones without frequent recalibration.',
    limitations:
      'Very high capital expenditure and radiation-shielding requirements put it far out of reach of school labs and small domestic slaughterhouses; focuses on meat inspection rather than blade-edge imaging.',
    relevanceToProject:
      'Current Stage: Establishes why dual-energy X-ray is the commercial benchmark while this twin only simulates subsurface layers.',
    hardwareRelation:
      'Complete Hardware: Even with real ultrasound + RGB installed, the full prototype cannot match SensorX’s 2 mm bone penetration or chemical-lean accuracy without X-ray physics.',
    sourceLabel: 'jbtmarel.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHT-OQ1-1hvQpUDkBSIg6LbTN4NGXhez-3kxNOqoESwUzxeJJcvQUNZI5UolIQYE5pJtsIe1Zr_lbHtgRh5C5ySGS0K18pN-uUrUqxApQ8MCdPD0jdn1uVjOXxl57eM-50nTgqROqtfdBiDBQxDeyvkzswN5ZDiJXJf2sLKW_c_Z0t3CMfhi-0=',
  },
  {
    id: 'jbt-marel-dsi',
    name: 'DSI Waterjet Portioning (800 S / Flexscan)',
    org: 'JBT Marel (Dynamic Systems Inc.)',
    stage: 'commercial',
    category: 'Guided Automated Portioning',
    coreTech: 'Laser/vision + X-ray guidance + 60,000–87,000 psi waterjet',
    summary:
      'High-speed computer-guided portioning lines that scan shape, thickness, weight, and internal structure using vision and Flexscan X-ray, then dynamically calculate cutting paths (DSI Q-Link software) executed via high-pressure waterjets.',
    strengths:
      'Extremely accurate portion weights and dynamic avoidance of internal bones and fat pockets; minimal physical blade wear since waterjets cut instead of metal blades.',
    limitations:
      'Complex ultra-high-pressure hydraulics, heavy water/power demand, and industrial enterprise pricing unsuitable for low-budget or small-scale operations.',
    relevanceToProject:
      'Current Stage: Gold standard for scan-guided cutting—shows the conceptual vertical cutter animation is strictly illustrative.',
    hardwareRelation:
      'Complete Hardware: A physical single-axis blade lacks DSI’s bone-avoidance waterjet paths, ultra-high pressure, and high-speed portion weight accuracy.',
    sourceLabel: 'jbtmarel.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHLnqdvJJ_CSrIX8CpcXtY6tV2heLjhDuq5lB6XkNQQV2KZiyMlpUNtRJe4Rj4JEw9y-pUZ3YrYR9cB74m9aTFEvqU18SshxefSd24RGkobyF6mBfVjIBQyhJuAmUN2sW0Yc8sXQ4Ue9akprICfcb-kT2Hq0i4wqlXHa6CqJdsgCVkY',
  },
  {
    id: 'scott-dexa',
    name: 'DEXA Robotic Lamb & Beef Cutting Lines',
    org: 'Scott Automation (with MLA, JBS Australia)',
    stage: 'commercial',
    category: 'Skeletal Mapping & Robotic Cutting',
    coreTech: 'DEXA X-ray + 3D vision + robotic blades & saws',
    summary:
      'Combines Dual-Energy X-ray Absorptiometry (DEXA) with 3D surface mapping to measure lean meat, fat, and internal skeletal layout in whole lamb and beef sides, guiding robotic arms to execute primal cuts and beef rib scribing.',
    strengths:
      'Objective Lean Meat Yield (LMY) grading, millimeter-level skeletal cut accuracy, and major worker safety gains by removing operators from industrial bandsaws.',
    limitations:
      'Large footprint, X-ray safety compliance overhead, and multi-million-dollar plant integration typically justified only by high-throughput export abattoirs.',
    relevanceToProject:
      'Current Stage: Closest industrial analog for operator safety and composition-guided cutting motivation.',
    hardwareRelation:
      'Complete Hardware: A tabletop conveyor + enclosed blade is far more affordable and compact, but lacks DEXA skeletal mapping and robotic rib/primal articulation.',
    sourceLabel: 'scottautomation.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFU8esKqN5HkHWmP4lHeRqCps3FTqJrrjSvj1KIouBbTwWosxcvBu0uPAiyEIdQkECcZXjus7uwzQzgJi84EVakF173xLxI2XkAOlaShI7cyqR13uab2PiQkZiJrbl_eoeDdlFMdTvMsng3-XC20kqyqw7lAIQ-VY69StCVyuqDQfGY0cPgEYNGr30=',
  },
  {
    id: 'mayekawa-hamdas',
    name: 'HAMDAS-R / HAMDAS-RX',
    org: 'Mayekawa (MYCOM)',
    stage: 'commercial',
    category: 'Compliant Robotic Deboning',
    coreTech: '6-axis robot + spring-loaded force-compliant wrist',
    summary:
      'Automated pork ham deboning and slitting robot handling around 500 hams per hour. Uses mechanical compliance mimicking a human wrist so cutting force and blade trajectory adapt dynamically to bone resistance.',
    strengths:
      'Solves real soft-tissue biological variability without stalling or fracturing bone; proven commercial throughput and reduced repetitive-strain injuries.',
    limitations:
      'Specialized single-task anatomy (pork ham); not a general-purpose modular inspection/education platform or multi-sensor digital twin.',
    relevanceToProject:
      'Current Stage: Highlights that uniform voxel blocks do not represent real soft-tissue deformation or bone resistance.',
    hardwareRelation:
      'Complete Hardware: Even fully assembled, a rigid 12V motor conveyor and vertical actuator cannot adapt dynamically to irregular bones like HAMDAS-R’s 6-axis compliant wrist.',
    sourceLabel: 'mayekawa.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFEwoITP3Ko6wPymO6si9RcK6cr7KO8ScHNtci7YeNODO5LTg2L5ERRQEDWu3ZpHHTOBW4fyjM8JDE9rfWAgIsDDr66PZDvYFuCX9vC3iWkC0TpBv2RXKImZ2q-UzxMrLtEKbwEeDo=',
  },
  {
    id: 'frontmatec-autofom-aira',
    name: 'AutoFom III & AiRA Robotics',
    org: 'Frontmatec',
    stage: 'commercial',
    category: 'Ultrasound Grading & Vision Robotics',
    coreTech: 'Multi-transducer ultrasound + 3D stereo vision + AI robotics',
    summary:
      'AutoFom III uses arrays of ultrasound transducers to grade pig carcasses non-destructively (lean meat %, SEUROP grade, primal yields). Frontmatec’s AiRA series adds AI-vision robotic carcass splitting, opening, and automated approval stamping.',
    strengths:
      'Validates that ultrasound genuinely works in real slaughterhouses for grading and yield prediction, seamlessly tied to individual carcass traceability.',
    limitations:
      'Requires calibrated multi-transducer contact/coupling rigs and specialized slaughterhouse rails; high installation cost for small regional units.',
    relevanceToProject:
      'Current Stage: Confirms that pairing ultrasound, vision, and batch traceability is scientifically valid in meat processing.',
    hardwareRelation:
      'Complete Hardware: A single non-contact hobby ultrasonic module cannot replicate AutoFom III’s calibrated multi-transducer coupling rig without physical contact fixtures.',
    sourceLabel: 'frontmatec.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH4fpb51smaR6Vzfd3iDJxeZZasjBPxMzDNg8yEnzuqzr0Emo_dvz5uJlHN-0DaDO9UT4ykkQHIJQ4BLnftLzoZR9oJa-7YWtp7Gjg2vm83cOwHohxZfOZEzNM9zINpylc-mvkbYhZ5xjBplprwLnp5dWvdOZ305KlmcdqzNZzQnQmhiUoSCdmaV0mD_hXyJGGGoJhdqt1L7w==',
  },
  {
    id: 'tomra-meyn',
    name: 'TOMRA 5B/5C NIR Sorting & Meyn Robotic Lines',
    org: 'TOMRA Food & Meyn',
    stage: 'commercial',
    category: 'Spectroscopic Quality & High-Speed Poultry',
    coreTech: 'BSI+ optical/NIR spectroscopy + 360° AI vision grading',
    summary:
      'TOMRA sorters combine optical imaging, Biometric Signature Identification (BSI+), and near-infrared (NIR) analytics to eject contaminants and detect hidden muscle defects (e.g., wooden breast). Meyn pairs 360° AI quality grading with robotic poultry lines running 7,500–15,000 birds/hour.',
    strengths:
      'Sub-surface biochemical defect detection (NIR) and extreme industrial speed with air-jet rejection and centralized yield dashboards.',
    limitations:
      'Designed for high-volume standardized poultry/meat plants; expensive spectral sensors and high maintenance complexity.',
    relevanceToProject:
      'Current Stage: Shows industrial quality inspection prefers NIR/BSI+ for biochemical defects instead of simulated RGB alone.',
    hardwareRelation:
      'Complete Hardware: A real RGB + acoustic + ultrasonic prototype will still miss biochemical issues like wooden breast and operate far below 7,500–15,000 birds/hr throughput.',
    sourceLabel: 'tomra.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEkF1HrkSud7MZW3yvoxhSg__t4w_NtzRfJd8pJyAyfUwNF_Z4wmUjenchVu3CbnNE5WUXwvYVr0YFcQUJd4j4dQ-GFAOEHWwaOu1WqWTr_Jgyaanoh-LCydvQRaf9TCJr2e4iTmfeuPGM=',
  },
  {
    id: 'robutcher-mfc',
    name: 'RoBUTCHER / Meat Factory Cell (MFC)',
    org: 'NMBU, SINTEF & EU Horizon Partners',
    stage: 'research',
    category: 'Cognitive Robotic Cell (Research)',
    coreTech: 'U-Net RGB-D vision + adaptive cognitive robotics',
    summary:
      'A landmark European research initiative replacing rigid linear slaughter lines with modular, flexible robotic cells. Uses deep-learning vision models (including U-Net architectures on RGB-D scans) so robots autonomously find gripping and cutting points across variable pig carcasses.',
    strengths:
      'Addresses biological variability through modular AI cells and Industry 5.0 human-robot collaboration; published peer-reviewed prototypes.',
    limitations:
      'Still transitioning from pilot research cells to widespread commercial replacement; requires heavy industrial robotic arms and strict sanitary cell certification.',
    relevanceToProject:
      'Current Stage: Validates SLAUGHTER BOT’s choice of U-Net segmentation and modular cell layout as active research directions.',
    hardwareRelation:
      'Complete Hardware: Moving to physical hardware would mirror RoBUTCHER conceptually at school scale, though without real 3D RGB-D depth cameras or industrial robotic arms.',
    sourceLabel: 'robutcher.eu',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE1Dd4ckYV9uCd1rdSSGNqDZZNjvjlWxmuI_BF1tNGbkNWu6bzZdevrtllZdaO672jvI9bQloxr24-DhYwUKjgipSoHOGOuXM2X02yB1qkU2wCQ1Wgfuj5Y7xfX8Q==',
  },
  {
    id: 'multimodal-mobileunetv3',
    name: 'Multimodal RGB + HSI + Ultrasound (MobileUNetV3)',
    org: 'Peer-Reviewed Food AI Literature (MDPI / arXiv)',
    stage: 'research',
    category: 'Lightweight Composition Segmentation',
    coreTech: 'RGB + Hyperspectral (HSI) + Ultrasound + MobileNetV3 / U-Net',
    summary:
      'Academic studies fuse surface RGB, chemical-fingerprint hyperspectral cubes, and penetrating ultrasound profiles using encoder-decoder U-Net variants—often replacing heavy encoders with lightweight MobileNetV3 backbones (MobileUNetV3) for faster edge inference.',
    strengths:
      'Balances pixel-accurate fat/lean/connective tissue segmentation (Dice/IoU) with lower compute footprints suited to embedded or handheld grading devices.',
    limitations:
      'Requires large expert-annotated, chemically assayed ground-truth datasets; aligning multi-sensor spatial coordinates (image registration) remains error-prone in real lines.',
    relevanceToProject:
      'Current Stage: Directly informs our from-scratch v5 ScratchUNetSE_v5 + ConvNeXtMini + offline spectral CV pipeline in the AI Lab.',
    hardwareRelation:
      'Complete Hardware: Running real quantized MobileUNetV3 on a Raspberry Pi 4B is feasible for low-FPS tests once annotated datasets are collected, though slower than GPU/TPU rigs.',
    sourceLabel: 'mdpi.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEF1CrLedQGfNeonzGN1wc_QpazgrpzYv7kPSVUrw3XUgokttYijy1Q5bK2lROTPNrZep7nTqO_emknVUxfhBcunOn8S2MMlbXgbsRk025Oe6skinqxOH8JwufOrq9BSQ==',
  },
  {
    id: 'blade-corrosion-cv',
    name: 'AI Blade Wear, Chipping & Corrosion Monitoring',
    org: 'Industrial Vision Research (MDPI / NIH / PMC)',
    stage: 'research',
    category: 'Predictive Equipment Integrity',
    coreTech: 'Polarized CMOS / Multispectral + CNN / YOLO-seg / FPN + Fractal analysis',
    summary:
      'Research systems inspect slicer blades, mincer plates, and stainless frames for edge rounding, micro-chips, pitting, and corrosion using controlled narrow-band/polarized lighting, instance segmentation, and fractal surface roughness quantification.',
    strengths:
      'Aims to prevent dangerous metal-fragment contamination and bacterial harborages (e.g., Listeria/Salmonella) while supporting predictive maintenance scheduling.',
    limitations:
      'Severe rare-defect data scarcity (healthy blades vastly outnumber chipped ones), washdown/steam/grease lens fouling (IP69K needed), and high risk of false positives causing needless shutdowns.',
    relevanceToProject:
      'Current Stage: Strongly supports making after-every-cut blade chipping & corrosion checking a core innovation theme.',
    hardwareRelation:
      'Complete Hardware: Physical blade cameras will immediately encounter moisture glare, residue stains, and rare-defect imbalance unless paired with polarized LEDs and strict datasets.',
    sourceLabel: 'mdpi.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG4IfDeuOanjT61Oq85FljNl0OTal7nycZlgVSnLJZ3EnvFK4LQJTbj-pqtGQtyIoO53QvbJrNOp0jxhTZHp7XRKoAbu42tw3edm1eXhutG4Fff7AwwtpUxnglAiAqsLQ==',
  },
  {
    id: 'india-small-scale-dt',
    name: 'Frugal Digital Twins for Small-Scale Slaughterhouses',
    org: 'Agri-Food Industry 4.0 Literature (India Context)',
    stage: 'research',
    category: 'Accessible Automation & Digital Twins',
    coreTech: 'Edge-computed digital twins + low-cost IoT + explainable HMI',
    summary:
      'Research studying decentralized, small-scale Indian slaughterhouses highlights why Western export-scale automation fails to transfer directly—pointing toward offline-capable edge computing, modular plug-and-play retrofits, and intuitive dashboards.',
    strengths:
      'Targets razor-thin margins, intermittent power/internet, cold-chain/waste optimization, and regulatory traceability (e.g., FSSAI) with frugal hardware.',
    limitations:
      'Extreme livestock breed variability, fragmented manual data chains, scarcity of skilled maintenance technicians, and strict municipal/religious compliance mandates (Halal/Jhatka).',
    relevanceToProject:
      'Current Stage: Shapes the offline-first, low-cost, human-supervisory design philosophy behind the Digital Twin UI.',
    hardwareRelation:
      'Complete Hardware: Even if fully built on 12V DC + Raspberry Pi 4B hardware, real-world adoption in India still demands power backup, skill training, breed adaptation, and FSSAI compliance.',
    sourceLabel: 'acspublisher.com',
    sourceUrl:
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH5JdNiNr8_L-p3VH7O0unHs1TUNxZE-NhAUiNH1Dk2n01p7LhQoT-JicHMWNSf0RB4uiwOBM50FG7REYYbJxWmwWXuv76xNRxcXiqxBndYXpMC4TS2QXu_-vXpduyC65FxWYvy8eiyoSBt0ueYRd7OFxwOF4DHhIPAfiOmqg_pFqUazl8=',
  },
];

type MatrixStatus = 'strong' | 'partial' | 'gap';

interface MatrixRow {
  capability: string;
  commercial: { status: MatrixStatus; label: string };
  research: { status: MatrixStatus; label: string };
  currentStage: { status: MatrixStatus; label: string };
  completeHardware: { status: MatrixStatus; label: string };
}

const CAPABILITY_MATRIX: MatrixRow[] = [
  {
    capability: 'Non-destructive internal tissue/bone detection',
    commercial: { status: 'strong', label: 'Dual-energy X-ray / DEXA / AutoFom ultrasound' },
    research: { status: 'partial', label: 'HSI, RGB-D & lab ultrasound trials' },
    currentStage: { status: 'gap', label: 'Simulated voxel mask only' },
    completeHardware: { status: 'partial', label: 'RGB + low-cost ultrasound (air-gap/depth limited)' },
  },
  {
    capability: 'Physical cutting precision & soft-tissue compliance',
    commercial: { status: 'strong', label: 'Waterjets & 6-axis compliant robots' },
    research: { status: 'partial', label: 'Prototype robotic cells (RoBUTCHER)' },
    currentStage: { status: 'gap', label: 'Conceptual animation only' },
    completeHardware: { status: 'partial', label: 'Enclosed vertical actuator (no 6-axis compliance)' },
  },
  {
    capability: 'After-every-cut blade chipping & corrosion check',
    commercial: { status: 'gap', label: 'Typically periodic manual checks' },
    research: { status: 'partial', label: 'Emerging vision/fractal studies' },
    currentStage: { status: 'strong', label: 'Core workflow modeled (simulated)' },
    completeHardware: { status: 'strong', label: 'Dedicated blade camera + oxide sensor every cut' },
  },
  {
    capability: 'Unified interactive 3D Digital Twin simulator',
    commercial: { status: 'partial', label: 'Proprietary plant analytics/SCADA' },
    research: { status: 'partial', label: 'Conceptual/offline simulation models' },
    currentStage: { status: 'strong', label: '3D twin, exploded view & fault lab' },
    completeHardware: { status: 'strong', label: 'Live twin synced to RPi/sensor MQTT telemetry' },
  },
  {
    capability: 'Multi-agent decision & batch-quarantine workflow',
    commercial: { status: 'strong', label: 'Automated reject gates & traceability ERP' },
    research: { status: 'partial', label: 'Cooperative / MARL scheduling concepts' },
    currentStage: { status: 'partial', label: 'Simulated 5-agent logic & UI flags' },
    completeHardware: { status: 'partial', label: 'Real stop/halt alerts & logs (manual tray pull)' },
  },
  {
    capability: 'Offline-first frugal edge-AI architecture',
    commercial: { status: 'gap', label: 'Enterprise servers & proprietary racks' },
    research: { status: 'partial', label: 'MobileUNetV3 & edge-DT proposals' },
    currentStage: { status: 'strong', label: 'Architected for Raspberry Pi 4B' },
    completeHardware: { status: 'strong', label: 'Local RPi 4B inference, zero cloud required' },
  },
  {
    capability: 'Real labeled dataset & measured accuracy (IoU/F1)',
    commercial: { status: 'strong', label: 'Validated at commercial recall/yield scale' },
    research: { status: 'strong', label: 'Peer-reviewed lab/pilot benchmarks' },
    currentStage: { status: 'gap', label: 'No dataset collected yet' },
    completeHardware: { status: 'partial', label: 'Small lab phantom/blade dataset once tested' },
  },
  {
    capability: 'IP69K washdown, hygiene & food-safety cert',
    commercial: { status: 'strong', label: 'Certified industrial food-grade hardware' },
    research: { status: 'partial', label: 'Sanitary design hurdles still active' },
    currentStage: { status: 'gap', label: 'Not applicable (software only)' },
    completeHardware: { status: 'gap', label: 'No IP69K sealing, CIP or FSSAI/HACCP cert' },
  },
  {
    capability: 'Independent hardware safety interlocks (PL d/e)',
    commercial: { status: 'strong', label: 'Certified guards, light curtains & relays' },
    research: { status: 'partial', label: 'Pilot-cell fenced safety testing' },
    currentStage: { status: 'gap', label: 'Software E-Stop simulation only' },
    completeHardware: { status: 'partial', label: 'Hardwired E-Stop relay possible (uncertified)' },
  },
  {
    capability: 'Proven industrial throughput (500–15,000 units/hr)',
    commercial: { status: 'strong', label: 'High-speed continuous plant output' },
    research: { status: 'partial', label: 'Low-volume pilot cell cycle rates' },
    currentStage: { status: 'gap', label: 'Simulated cycle timer only' },
    completeHardware: { status: 'gap', label: 'Slow tabletop demonstration throughput' },
  },
  {
    capability: 'Accessibility for schools & small Indian processors',
    commercial: { status: 'gap', label: 'Prohibitive CapEx & specialist upkeep' },
    research: { status: 'partial', label: 'Frugal-tech frameworks emerging' },
    currentStage: { status: 'strong', label: 'Zero-cost browser twin for education' },
    completeHardware: { status: 'strong', label: 'Modular low-voltage 12V prototype budget' },
  },
];

const CURRENT_STANDS_OUT = [
  {
    title: 'Unified All-in-One Digital Twin & Fault Lab',
    detail:
      'Brings an interactive 3D exploded machine (23 inspectable parts), live telemetry dashboard, fault injection (motor loss, glare, rust, sensor dropout), and editable scientific experiments into one zero-cost browser app.',
  },
  {
    title: 'Post-Cut Blade Health + Corrosion Workflow Design',
    detail:
      'Whereas commercial lines (SensorX, DEXA, TOMRA) center on carcass grading and yield, this model treats blade-edge chipping and corrosion verification after every cut cycle as a primary safety gate linked to batch quarantine.',
  },
  {
    title: 'Human-in-the-Loop Safety & Transparent Honesty',
    detail:
      'Enforces E-Stop priority, “Uncertain Inspection” escalation, and mandatory manual human sign-off—while explicitly labeling all readings as simulated instead of fabricating accuracy scores or financial claims.',
  },
  {
    title: 'Accessible Educational & Exhibition Readiness',
    detail:
      'Runs smoothly on ordinary school laptops or projectors with zero radiation hazards, zero biohazard risk, and step-by-step interactive explanations of physics, math, AI, and engineering principles.',
  },
  {
    title: 'Pre-Hardware Risk Exploration',
    detail:
      'Lets students and evaluators test failure modes (camera failure, belt jam, minor vs. major chipping, lighting glare) virtually before spending money or risking injury on physical cutting hardware.',
  },
];

const CURRENT_FAILS = [
  {
    title: 'Synthetic-Only Data & No Physical Machine Validation Yet',
    detail:
      'All core AI demos run live offline (1,200 synthetic cuts, v5 Acoustic Ensemble at 73.9%, Offline Meat & Blade CV, and IPPO/MAPPO RL policies), but no physical conveyors/motors are wired and real-world meat/blade field data has not yet been collected for production certification.',
  },
  {
    title: 'Simulated Telemetry (No True Bi-Directional Sync)',
    detail:
      'Telemetry waveforms and composition percentages are generated mathematically in software rather than streamed live from physical sensors over MQTT, OPC-UA, or PLC hardware.',
  },
  {
    title: 'No Real Optical, Acoustic, or Ultrasonic Physics',
    detail:
      'Glare, steam, lens condensation, meat surface deformation, background slaughterhouse noise, and ultrasonic echo attenuation are only conceptually modeled—not physically measured.',
  },
  {
    title: 'Idealized Synthetic Voxel Sample Only',
    detail:
      'Uses uniform synthetic blocks (3D voxel representation) instead of highly variable biological carcasses, connective tissue, irregular bones, or varying Indian livestock breeds.',
  },
  {
    title: 'Unverified Edge-AI Speed & Thermal Behavior',
    detail:
      'Because inference runs conceptually in software, real Raspberry Pi 4B CPU latency, RAM consumption, power stability, and thermal throttling under continuous load remain untested.',
  },
];

const HARDWARE_STANDS_OUT = [
  {
    title: 'Real Low-Voltage Conveyor + Enclosed Safety Bay',
    detail:
      'Physically separates operators from the moving cutting zone using dual coordinated conveyor belts, four 12V DC geared motors, stainless steel framing, and a transparent protective enclosure with physical E-Stop power cutoff.',
  },
  {
    title: 'Dedicated Post-Cut Blade Inspection Camera + Oxide Sensor',
    detail:
      'Captures actual post-cut blade surface frames on every cycle and combines visual comparison with corrosion sensing—directly filling a safety monitoring gap that most basic SME machines and periodic manual checks miss.',
  },
  {
    title: 'Local, Offline-First Raspberry Pi 4B Edge Computing',
    detail:
      'Runs quantized lightweight vision models locally without requiring continuous internet or expensive cloud GPU subscriptions—directly matching Indian small-scale processing constraints identified in recent research.',
  },
  {
    title: 'Real Multimodal Sensor Fusion Testbed',
    detail:
      'Once wired, enables real controlled student/research experiments comparing RGB-only vs. RGB + ultrasound + acoustic inputs, lighting glare effects, and actual sensor dropout behavior using real logged measurements.',
  },
  {
    title: 'Dramatically Lower Cost & Modular Repairability',
    detail:
      'Replaces proprietary multi-million-dollar X-ray/robotic plants with off-the-shelf replaceable 12V motors, motor drivers, stainless frame parts, and single-board compute—ideal for schools, research labs, and SME retrofits.',
  },
];

const HARDWARE_FAILS = [
  {
    title: 'Sensing Physics Gap vs. X-Ray, DEXA & NIR',
    detail:
      'Even completely built, a hobby ultrasound module + RGB camera cannot penetrate dense bone and fat like JBT Marel SensorX (dual-energy X-ray), Scott DEXA, or TOMRA NIR spectroscopy. Air-gap coupling severely weakens non-contact ultrasound.',
  },
  {
    title: 'No Compliant Robotics or Soft-Tissue Cutting Kinematics',
    detail:
      'A single-axis enclosed vertical actuator cannot follow curved skeletal anatomy or adapt to bone resistance like Mayekawa HAMDAS-R (spring-loaded 6-axis compliant wrist) or DSI’s 60,000–87,000 psi bone-avoiding waterjets.',
  },
  {
    title: 'No IP69K Washdown, CIP Hygiene or Food-Safety Certs',
    detail:
      'Exposed hobby electronics, standard PCBs, non-sealed bearings, and acrylic guards cannot survive daily high-pressure hot chemical washdowns, blood/fat splatter, or meet FSSAI/HACCP sanitary design certification.',
  },
  {
    title: 'Raspberry Pi 4B Latency & Thermal Bottlenecks',
    detail:
      'Running simultaneous camera capture, U-Net segmentation, acoustic FFT, ultrasonic parsing, blade inspection, and dashboard serving on bare RPi 4B CPU cores causes frame drops and heat buildup without an AI accelerator (Hailo-8L, Coral TPU, or Jetson).',
  },
  {
    title: 'Optics Glare, Residue & False-Positive Shutdowns',
    detail:
      'Fat smears, condensation, and reddish surface stains mimic rust or micro-chipping on metallic blades. Without cross-polarized narrow-band optics and large rare-defect datasets, false positives could halt processing repeatedly or miss hairline fractures.',
  },
  {
    title: 'Low Tabletop Speed & Small-Scale India Deployment Hurdles',
    detail:
      'Throughput is suited to slow demonstration batches rather than industrial rates (500–15,000 units/hr). Real deployment in India still requires power backup, trained technicians, multi-breed datasets, and Halal/Jhatka/municipal compliance.',
  },
];

const UPGRADE_ROADMAP = [
  {
    gap: 'Synthetic-to-real domain shift',
    nextStep: 'Run Slaughterbot_v5_Scratch_Colab.ipynb on T4 for initial ONNX weights, then collect 500–2,000 real FSSAI-compliant shop photos + stainless test blades (healthy, scratched, rusted, chipped) to fine-tune ScratchUNetSE_v5, ConvNeXtMini & SiameseBladeDiff.',
  },
  {
    gap: 'Ultrasound air-gap physics limit',
    nextStep: 'Switch to food-safe contact/immersion ultrasonic transducer fixture with calibrated gel coupling—or clearly limit the low-cost prototype to surface RGB + load-cell weight estimation.',
  },
  {
    gap: 'Blade glare & false positives',
    nextStep: 'Add cross-polarized LED ring illumination and matte-diffused shroud; use multi-frame majority voting and confidence thresholds before triggering a line halt.',
  },
  {
    gap: 'Raspberry Pi 4B throughput limits',
    nextStep: 'Move from CPU-only inference to INT8 quantization (TFLite/ONNX) with a low-cost accelerator HAT (e.g., Raspberry Pi AI Kit / Hailo-8L or Jetson Nano class board).',
  },
  {
    gap: 'Safety & industrial certification',
    nextStep: 'Pair software alerts with hardwired magnetic door interlocks, physical E-Stop relay cutout (independent of software), and food-grade sealed enclosures before testing near any live blade.',
  },
];

const REFERENCES = [
  {
    title: 'JBT Marel — SensorX Dual-Energy X-Ray Bone Detection & Trim Management',
    domain: 'jbtmarel.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHT-OQ1-1hvQpUDkBSIg6LbTN4NGXhez-3kxNOqoESwUzxeJJcvQUNZI5UolIQYE5pJtsIe1Zr_lbHtgRh5C5ySGS0K18pN-uUrUqxApQ8MCdPD0jdn1uVjOXxl57eM-50nTgqROqtfdBiDBQxDeyvkzswN5ZDiJXJf2sLKW_c_Z0t3CMfhi-0=',
  },
  {
    title: 'JBT Marel — DSI Waterjet Portioning & X-Ray Guided Flexscan Systems',
    domain: 'jbtmarel.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHLnqdvJJ_CSrIX8CpcXtY6tV2heLjhDuq5lB6XkNQQV2KZiyMlpUNtRJe4Rj4JEw9y-pUZ3YrYR9cB74m9aTFEvqU18SshxefSd24RGkobyF6mBfVjIBQyhJuAmUN2sW0Yc8sXQ4Ue9akprICfcb-kT2Hq0i4wqlXHa6CqJdsgCVkY',
  },
  {
    title: 'Scott Automation — DEXA X-Ray & Robotic Lamb/Beef Primal Cutting',
    domain: 'scottautomation.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFU8esKqN5HkHWmP4lHeRqCps3FTqJrrjSvj1KIouBbTwWosxcvBu0uPAiyEIdQkECcZXjus7uwzQzgJi84EVakF173xLxI2XkAOlaShI7cyqR13uab2PiQkZiJrbl_eoeDdlFMdTvMsng3-XC20kqyqw7lAIQ-VY69StCVyuqDQfGY0cPgEYNGr30=',
  },
  {
    title: 'Mayekawa (MYCOM) — HAMDAS-R / HAMDAS-RX Automated Pork Ham Deboning Robot',
    domain: 'mayekawa.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFEwoITP3Ko6wPymO6si9RcK6cr7KO8ScHNtci7YeNODO5LTg2L5ERRQEDWu3ZpHHTOBW4fyjM8JDE9rfWAgIsDDr66PZDvYFuCX9vC3iWkC0TpBv2RXKImZ2q-UzxMrLtEKbwEeDo=',
  },
  {
    title: 'Frontmatec — AutoFom III Ultrasonic Carcass Grading & AiRA Robotic Systems',
    domain: 'frontmatec.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH4fpb51smaR6Vzfd3iDJxeZZasjBPxMzDNg8yEnzuqzr0Emo_dvz5uJlHN-0DaDO9UT4ykkQHIJQ4BLnftLzoZR9oJa-7YWtp7Gjg2vm83cOwHohxZfOZEzNM9zINpylc-mvkbYhZ5xjBplprwLnp5dWvdOZ305KlmcdqzNZzQnQmhiUoSCdmaV0mD_hXyJGGGoJhdqt1L7w==',
  },
  {
    title: 'TOMRA Food — Optical/NIR Sorting, BSI+ & Wooden Breast Inspection in Protein',
    domain: 'tomra.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEkF1HrkSud7MZW3yvoxhSg__t4w_NtzRfJd8pJyAyfUwNF_Z4wmUjenchVu3CbnNE5WUXwvYVr0YFcQUJd4j4dQ-GFAOEHWwaOu1WqWTr_Jgyaanoh-LCydvQRaf9TCJr2e4iTmfeuPGM=',
  },
  {
    title: 'Meyn — High-Speed Poultry Cut-Up & 360° AI Multi-Vision Quality Grading',
    domain: 'meyn.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGr9iRBRWBKJS4iO_Wa6Lq0K9hHygJZrf1KMPh35CXEaAYLbIQnTZh8mG0dfKCGUO-_cguj4n3SesTm-1et8zOY8I4CjSb0q3_-iEjTtz1xaJ-NqJtBWJg6CUFe8MwhZiTJMKIVSNo-lR0Glk3HWBHPVmj2Qi3f0Own82V-R2oiSA7W5td29D4=',
  },
  {
    title: 'RoBUTCHER Project — Meat Factory Cell (NMBU & SINTEF, EU Horizon)',
    domain: 'robutcher.eu',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE1Dd4ckYV9uCd1rdSSGNqDZZNjvjlWxmuI_BF1tNGbkNWu6bzZdevrtllZdaO672jvI9bQloxr24-DhYwUKjgipSoHOGOuXM2X02yB1qkU2wCQ1Wgfuj5Y7xfX8Q==',
  },
  {
    title: 'MDPI — MobileNetV3-Backed U-Net (MobileUNetV3) & Lightweight Segmentation Research',
    domain: 'mdpi.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEF1CrLedQGfNeonzGN1wc_QpazgrpzYv7kPSVUrw3XUgokttYijy1Q5bK2lROTPNrZep7nTqO_emknVUxfhBcunOn8S2MMlbXgbsRk025Oe6skinqxOH8JwufOrq9BSQ==',
  },
  {
    title: 'MDPI — Computer Vision & Deep Learning for Equipment Wear, Defects & Safety Monitoring',
    domain: 'mdpi.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG4IfDeuOanjT61Oq85FljNl0OTal7nycZlgVSnLJZ3EnvFK4LQJTbj-pqtGQtyIoO53QvbJrNOp0jxhTZHp7XRKoAbu42tw3edm1eXhutG4Fff7AwwtpUxnglAiAqsLQ==',
  },
  {
    title: 'ACS Publisher — Digital Twin & Automation Challenges in Food/Small-Scale Processing',
    domain: 'acspublisher.com',
    url: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH5JdNiNr8_L-p3VH7O0unHs1TUNxZE-NhAUiNH1Dk2n01p7LhQoT-JicHMWNSf0RB4uiwOBM50FG7REYYbJxWmwWXuv76xNRxcXiqxBndYXpMC4TS2QXu_-vXpduyC65FxWYvy8eiyoSBt0ueYRd7OFxwOF4DHhIPAfiOmqg_pFqUazl8=',
  },
];

function StatusIcon({ status }: { status: MatrixStatus }) {
  if (status === 'strong') return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />;
  if (status === 'partial') return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />;
  return <XCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />;
}

export const ExistingTechReport: React.FC = () => {
  const [projectView, setProjectView] = useState<ProjectStageView>('both');
  const [stageFilter, setStageFilter] = useState<TechStage>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const showCurrent = projectView === 'both' || projectView === 'current';
  const showHardware = projectView === 'both' || projectView === 'hardware';

  const filteredSystems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BENCHMARK_SYSTEMS.filter((s) => {
      if (stageFilter !== 'all' && s.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.org.toLowerCase().includes(q) ||
        s.coreTech.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
      );
    });
  }, [stageFilter, searchQuery]);

  const handleCopyReport = async () => {
    const lines: string[] = [
      'SLAUGHTER BOT — EXISTING TECHNOLOGY REPORT (CURRENT STAGE & COMPLETE HARDWARE)',
      'Sources: Verified web research (Commercial Market Systems & Academic/EU Research Projects)',
      '',
      '1A. CURRENT STAGE (SOFTWARE DIGITAL TWIN) — WHERE IT STANDS OUT',
      ...CURRENT_STANDS_OUT.map((p, idx) => `${idx + 1}. ${p.title}: ${p.detail}`),
      '',
      '1B. CURRENT STAGE (SOFTWARE DIGITAL TWIN) — WHERE IT FAILS / FALLS SHORT',
      ...CURRENT_FAILS.map((p, idx) => `${idx + 1}. ${p.title}: ${p.detail}`),
      '',
      '2A. COMPLETE HARDWARE BUILD (PROPOSED PHYSICAL PROTOTYPE) — WHERE IT STANDS OUT',
      ...HARDWARE_STANDS_OUT.map((p, idx) => `${idx + 1}. ${p.title}: ${p.detail}`),
      '',
      '2B. COMPLETE HARDWARE BUILD (PROPOSED PHYSICAL PROTOTYPE) — WHERE IT FAILS / FALLS SHORT',
      ...HARDWARE_FAILS.map((p, idx) => `${idx + 1}. ${p.title}: ${p.detail}`),
      '',
      '3. MARKET & RESEARCH SYSTEMS REVIEWED',
      ...BENCHMARK_SYSTEMS.map(
        (s, idx) =>
          `${idx + 1}. ${s.name} (${s.org}) [${s.stage === 'commercial' ? 'Commercial Market' : 'Research Stage'}]\n   Tech: ${s.coreTech}\n   Summary: ${s.summary}\n   ${s.relevanceToProject}\n   ${s.hardwareRelation}`
      ),
      '',
      '4. UPGRADE ROADMAP',
      ...UPGRADE_ROADMAP.map((r, idx) => `${idx + 1}. ${r.gap} -> ${r.nextStep}`),
      '',
      '5. REFERENCES',
      ...REFERENCES.map((r, idx) => `${idx + 1}. ${r.title} (${r.domain})`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in restricted frame
    }
  };

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="print-surface rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400">
              <Globe className="h-3.5 w-3.5" />
              <span>EXISTING TECHNOLOGY BENCHMARK REPORT · DUAL-STAGE EVALUATION</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Market &amp; Research Systems vs. Current Stage &amp; Complete Hardware
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Evaluates SLAUGHTER BOT across two clear stages—the <strong>Current Software Digital Twin</strong> and the <strong>Complete Proposed Hardware Build</strong> (12V conveyors, Raspberry Pi 4B, RGB, ultrasound, acoustic, rust &amp; blade inspection camera)—against deployed market leaders and active research prototypes.
            </p>
          </div>
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Report' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Dual-Stage View Switcher */}
        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Evaluation Scope:
          </div>
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1 text-xs dark:bg-slate-900">
            {(
              [
                ['both', 'Compare Both Stages'],
                ['current', 'Current Stage (Software Twin)'],
                ['hardware', 'Complete Hardware Build'],
              ] as [ProjectStageView, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setProjectView(val)}
                className={`rounded-md px-3 py-1.5 font-medium whitespace-nowrap transition-colors ${
                  projectView === val
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Market / Research</div>
            <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white tabular-nums">6 + 4 Systems</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Verified Citations</div>
            <div className="mt-0.5 text-lg font-bold text-cyan-700 dark:text-cyan-400 tabular-nums">{REFERENCES.length} Web Sources</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Current Stage</div>
            <div className="mt-0.5 text-sm font-bold text-amber-600 dark:text-amber-400">Software Digital Twin</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">Complete Hardware</div>
            <div className="mt-0.5 text-sm font-bold text-violet-700 dark:text-violet-400">12V + RPi 4B Prototype</div>
          </div>
        </div>
      </div>

      {/* Section 1A: Current Stage (Software Digital Twin) */}
      {showCurrent && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Monitor className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Stage A — Current Stage: Software Digital Twin Simulation
            </h3>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="print-surface rounded-xl border border-emerald-500/40 bg-white p-5 dark:border-emerald-500/35 dark:bg-[#0b1830]">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                    Where Current Stage Stands Out
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Strengths of the interactive 3D simulation today</p>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {CURRENT_STANDS_OUT.map((item, i) => (
                  <div key={item.title} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {i + 1}
                    </span>
                    <div>
                      <h5 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h5>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="print-surface rounded-xl border border-red-500/40 bg-white p-5 dark:border-red-500/35 dark:bg-[#0b1830]">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400" />
                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                    Where Current Stage Fails / Falls Short
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Simulation limits before hardware assembly</p>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {CURRENT_FAILS.map((item, i) => (
                  <div key={item.title} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500/15 font-mono text-[11px] font-bold text-red-700 dark:text-red-300">
                      {i + 1}
                    </span>
                    <div>
                      <h5 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h5>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 1B: Complete Hardware Build (Proposed Full Physical System) */}
      {showHardware && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Cpu className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Stage B — Complete Hardware Build: Full Proposed Physical Prototype
            </h3>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="print-surface rounded-xl border border-emerald-500/40 bg-white p-5 dark:border-emerald-500/35 dark:bg-[#0b1830]">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                    Where Complete Hardware Stands Out
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Strengths once all proposed physical parts &amp; AI are built</p>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {HARDWARE_STANDS_OUT.map((item, i) => (
                  <div key={item.title} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {i + 1}
                    </span>
                    <div>
                      <h5 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h5>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="print-surface rounded-xl border border-red-500/40 bg-white p-5 dark:border-red-500/35 dark:bg-[#0b1830]">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400" />
                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                    Where Complete Hardware Still Fails / Falls Short
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Persistent gaps vs. certified industrial meat-processing lines</p>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {HARDWARE_FAILS.map((item, i) => (
                  <div key={item.title} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500/15 font-mono text-[11px] font-bold text-red-700 dark:text-red-300">
                      {i + 1}
                    </span>
                    <div>
                      <h5 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h5>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 2: Head-to-Head Capability Matrix */}
      <div className="print-surface rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Head-to-Head Capability Comparison
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Side-by-side matrix comparing Commercial Market, Research Stage, Current Software Twin, and Complete Hardware Build
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300">
                <th className="py-2.5 pr-4 font-semibold">Capability / Criterion</th>
                <th className="px-3 py-2.5 font-semibold">Commercial Market</th>
                <th className="px-3 py-2.5 font-semibold">Research Stage</th>
                {showCurrent && (
                  <th className="px-3 py-2.5 font-semibold text-amber-700 dark:text-amber-400">
                    Current Stage (Twin)
                  </th>
                )}
                {showHardware && (
                  <th className="pl-3 py-2.5 font-semibold text-violet-700 dark:text-violet-400">
                    Complete Hardware
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {CAPABILITY_MATRIX.map((row) => (
                <tr key={row.capability} className="align-top hover:bg-slate-50/80 dark:hover:bg-slate-900/40">
                  <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">{row.capability}</td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-start gap-1.5">
                      <StatusIcon status={row.commercial.status} />
                      <span>{row.commercial.label}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-start gap-1.5">
                      <StatusIcon status={row.research.status} />
                      <span>{row.research.label}</span>
                    </span>
                  </td>
                  {showCurrent && (
                    <td className="px-3 py-3 font-medium text-slate-900 dark:text-white">
                      <span className="inline-flex items-start gap-1.5">
                        <StatusIcon status={row.currentStage.status} />
                        <span>{row.currentStage.label}</span>
                      </span>
                    </td>
                  )}
                  {showHardware && (
                    <td className="pl-3 py-3 font-medium text-slate-900 dark:text-white">
                      <span className="inline-flex items-start gap-1.5">
                        <StatusIcon status={row.completeHardware.status} />
                        <span>{row.completeHardware.label}</span>
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Strong / Implemented
          </span>
          <span className="inline-flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Partial / Emerging / Limited
          </span>
          <span className="inline-flex items-center gap-1">
            <XCircle className="h-3.5 w-3.5 text-red-500" /> Gap / Missing / High Barrier
          </span>
        </div>
      </div>

      {/* Section 3: Filterable Market & Research Systems Directory */}
      <div className="print-surface rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Reviewed Market Products &amp; Research Projects
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter by maturity stage or search technologies (X-ray, ultrasound, U-Net, NIR, blade wear, digital twin)
            </p>
          </div>
          <div className="no-print flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs dark:bg-slate-900">
              {(
                [
                  ['all', 'All (10)'],
                  ['commercial', 'Market (6)'],
                  ['research', 'Research (4)'],
                ] as [TechStage, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setStageFilter(val)}
                  className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap ${
                    stageFilter === val
                      ? 'bg-white text-slate-900 dark:bg-cyan-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search systems..."
                aria-label="Search existing technology systems"
                className="w-44 rounded-lg border border-slate-300 bg-white py-1.5 pr-2.5 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {filteredSystems.map((sys) => {
            const isMarket = sys.stage === 'commercial';
            return (
              <article
                key={sys.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold">
                      {isMarket ? (
                        <span className="inline-flex items-center gap-1 rounded bg-cyan-500/15 px-1.5 py-0.5 text-cyan-800 dark:text-cyan-300">
                          <Factory className="h-3 w-3" /> COMMERCIAL MARKET
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-violet-500/15 px-1.5 py-0.5 text-violet-800 dark:text-violet-300">
                          <FlaskConical className="h-3 w-3" /> RESEARCH STAGE
                        </span>
                      )}
                      <span className="text-slate-500 dark:text-slate-400">{sys.category}</span>
                    </div>
                    <h4 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white">{sys.name}</h4>
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{sys.org}</div>
                  </div>
                  <a
                    href={sys.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 font-mono text-[10px] font-medium text-cyan-700 hover:bg-cyan-50 dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-300 dark:hover:bg-slate-700 shrink-0"
                  >
                    {sys.sourceLabel}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>

                <div className="mt-2.5 rounded-md bg-white px-2.5 py-1.5 text-xs dark:bg-slate-950/60">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">Core Tech: </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{sys.coreTech}</span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">{sys.summary}</p>

                <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-md border border-emerald-500/25 bg-emerald-500/5 p-2">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-400">Strength</div>
                    <p className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">{sys.strengths}</p>
                  </div>
                  <div className="rounded-md border border-red-500/25 bg-red-500/5 p-2">
                    <div className="font-semibold text-red-700 dark:text-red-400">Limitation / Barrier</div>
                    <p className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">{sys.limitations}</p>
                  </div>
                </div>

                <div className="mt-auto space-y-1.5 pt-3 text-[11px] text-slate-600 dark:text-slate-400">
                  {showCurrent && (
                    <div className="rounded bg-amber-500/8 px-2 py-1">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">Current Stage: </span>
                      {sys.relevanceToProject.replace(/^Current Stage:\s*/, '')}
                    </div>
                  )}
                  {showHardware && (
                    <div className="rounded bg-violet-500/8 px-2 py-1">
                      <span className="font-semibold text-violet-700 dark:text-violet-400">Complete Hardware: </span>
                      {sys.hardwareRelation.replace(/^Complete Hardware:\s*/, '')}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
          {filteredSystems.length === 0 && (
            <div className="col-span-full py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching systems found for “{searchQuery}”.
            </div>
          )}
        </div>
      </div>

      {/* Section 4: Engineering Roadmap to Close the Gaps */}
      <div className="print-surface rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Engineering Roadmap: Turning Gaps into Next Milestones
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Practical steps needed to progress from a software Digital Twin exhibition model to a physically validated research prototype
        </p>
        <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
          {UPGRADE_ROADMAP.map((row) => (
            <div key={row.gap} className="grid gap-2 py-3 sm:grid-cols-[240px_1fr] sm:items-center sm:gap-4">
              <div className="text-xs font-semibold text-red-700 dark:text-red-400">{row.gap}</div>
              <div className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span>{row.nextStep}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 5: Web Sources & References */}
      <div className="print-surface rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0b1830]">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Verified Web Sources &amp; References
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Information summarized from published manufacturer documentation and peer-reviewed / institutional web sources.
        </p>
        <ol className="mt-3 grid gap-2 text-xs md:grid-cols-2">
          {REFERENCES.map((ref, idx) => (
            <li
              key={`${ref.domain}-${idx}`}
              className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <span className="text-slate-700 dark:text-slate-300">
                <span className="mr-1.5 font-mono font-semibold text-cyan-700 dark:text-cyan-400">
                  [{idx + 1}]
                </span>
                {ref.title}
              </span>
              <a
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-medium text-cyan-700 hover:underline dark:text-cyan-400"
              >
                {ref.domain}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
