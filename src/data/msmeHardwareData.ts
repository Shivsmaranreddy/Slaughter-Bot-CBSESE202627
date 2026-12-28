// Hardware BOM catalog, 3-tier component specs & indicative pricing (India INR + approx USD),
// wiring architecture, MSME SOP checklists, and Python edge-bridge starter template.
// All prices are typical indicative market ranges (2025–2026) excluding GST, shipping, and civil work.

export type HardwareTierId = 'budget' | 'standard' | 'industrial';

export interface TierOption {
  tier: HardwareTierId;
  tierLabel: string;
  componentName: string;
  specs: string;
  interface: string;
  ipRating: string;
  costInrLow: number;
  costInrHigh: number;
  typicalWatts: number;
  maintenanceNote: string;
  bestFor: string;
}

export interface HardwareFunctionSpec {
  id: string;
  number: number;
  category: 'Compute' | 'Vision' | 'Sensing' | 'Mechanics' | 'Safety' | 'Operations';
  functionTitle: string;
  roleSummary: string;
  criticality: 'Core' | 'Recommended' | 'Optional';
  tiers: Record<HardwareTierId, TierOption>;
}

export const INR_PER_USD = 84;

export const TIER_META: Record<
  HardwareTierId,
  { label: string; short: string; targetThroughput: string; accent: string; summary: string }
> = {
  budget: {
    label: 'Tier 1 · Budget / Prototype',
    short: 'Tier 1 · Budget',
    targetThroughput: 'Demo / Lab Pilot (Bench)',
    accent: 'text-emerald-700 dark:text-emerald-400',
    summary: 'Student exhibition & proof-of-concept bench using accessible USB/hobby modules.',
  },
  standard: {
    label: 'Tier 2 · MSME Standard',
    short: 'Tier 2 · MSME',
    targetThroughput: '150–400 kg/day Small Unit',
    accent: 'text-cyan-700 dark:text-cyan-400',
    summary: 'Reliable IP65/SS304 starter setup built for daily commercial meat-shop or micro-unit shifts.',
  },
  industrial: {
    label: 'Tier 3 · Industrial / Export',
    short: 'Tier 3 · Industrial',
    targetThroughput: '1,000+ kg/day Processing Line',
    accent: 'text-amber-700 dark:text-amber-400',
    summary: 'Washdown SS316L/IP69K food-grade hardware with calibrated sensors & SIL-3 safety PLC.',
  },
};

export const HARDWARE_FUNCTIONS: HardwareFunctionSpec[] = [
  {
    id: 'compute',
    number: 1,
    category: 'Compute',
    functionTitle: 'Edge AI Compute Unit',
    roleSummary: 'Runs exported ONNX models, acoustic FFT extraction, sensor logging, and local dashboard bridge.',
    criticality: 'Core',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'Raspberry Pi 4 Model B (4 GB) + 32 GB MicroSD + Heatsink',
        specs: 'Quad-core Cortex-A72, CPU ONNX Runtime (~1–3 FPS ScratchUNetSE_v5)',
        interface: 'USB 3.0 / GPIO / Ethernet',
        ipRating: 'Open / ABS Case',
        costInrLow: 6500,
        costInrHigh: 8500,
        typicalWatts: 10,
        maintenanceNote: 'Replace SD card annually; back up logs weekly.',
        bestFor: 'Exhibition bench & single-station testing.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: 'Raspberry Pi 5 (8 GB) + NVMe Hat + AI Kit (Hailo-8L 13 TOPS)',
        specs: 'Fast NVMe logging + hardware NPU acceleration (~12–25 FPS)',
        interface: 'PCIe NVMe / Dual USB 3.0 / GigE',
        ipRating: 'IP54 Fan-Filtered Metal Case',
        costInrLow: 18500,
        costInrHigh: 25000,
        typicalWatts: 18,
        maintenanceNote: 'Clean dust filter monthly; verify NVMe SMART health.',
        bestFor: 'Single-lane MSME quality inspection & batch logging.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'NVIDIA Jetson Orin NX Industrial / Advantech Fanless IPC',
        specs: 'Up to 100 TOPS TensorRT, multi-camera concurrent pipelines',
        interface: 'Dual GigE PoE / CAN / RS-485 / Isolated DIO',
        ipRating: 'IP65 Fanless Sealed Enclosure',
        costInrLow: 75000,
        costInrHigh: 145000,
        typicalWatts: 40,
        maintenanceNote: 'Annual thermal paste & firmware security audit.',
        bestFor: 'Continuous multi-shift export/cold-chain plants.',
      },
    },
  },
  {
    id: 'rgb_cam',
    number: 2,
    category: 'Vision',
    functionTitle: 'Overhead RGB Inspection Camera & Lighting',
    roleSummary: 'Captures top-down meat surface frames for lean, marbling, rim fat, cartilage & bone mapping.',
    criticality: 'Core',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'Logitech C920 / 1080p UVC Webcam + Diffused 12V LED Ring',
        specs: '1920×1080 30 FPS rolling shutter, manual white-balance fix',
        interface: 'USB 2.0 UVC',
        ipRating: 'Non-sealed (keep ≥35 cm high)',
        costInrLow: 4500,
        costInrHigh: 7500,
        typicalWatts: 12,
        maintenanceNote: 'Wipe lens daily; lock auto-exposure in software.',
        bestFor: 'Demo table & static sample capture.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: '2 MP Global-Shutter USB3 Industrial Cam + 6 mm Lens + Diffused Bar LEDs',
        specs: 'Zero motion blur on moving belts, fixed CRI>90 daylight LEDs',
        interface: 'USB 3.0 Vision / Trigger In',
        ipRating: 'IP65 Acrylic Dome Hood',
        costInrLow: 22000,
        costInrHigh: 38000,
        typicalWatts: 22,
        maintenanceNote: 'Weekly white-card color calibration; check LED diffuser.',
        bestFor: 'Moving MSME inspection conveyors (0.2–0.4 m/s).',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: '5 MP GigE Vision Washdown Camera + Polarized Coaxial LED Tunnel',
        specs: 'Glare-free specular suppression, hardware strobe sync',
        interface: 'GigE PoE+ / M12 Lock Connector',
        ipRating: 'IP67 / IP69K Washdown',
        costInrLow: 85000,
        costInrHigh: 165000,
        typicalWatts: 35,
        maintenanceNote: 'Quarterly optical & polarization alignment check.',
        bestFor: 'High-glare chilled meat lines with daily hot washdown.',
      },
    },
  },
  {
    id: 'blade_cam',
    number: 3,
    category: 'Vision',
    functionTitle: 'Blade Health Inspection Camera',
    roleSummary: 'Macro check after each cycle for edge chipping, burrs, wear streaks, or surface oxidation.',
    criticality: 'Core',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'Pi Camera Module 3 / USB Macro Endoscope + Dual Side LEDs',
        specs: 'Close-focus manual lens, basic before/after frame diff',
        interface: 'MIPI CSI / USB 2.0',
        ipRating: 'Open / 3D-printed hood',
        costInrLow: 2800,
        costInrHigh: 4500,
        typicalWatts: 5,
        maintenanceNote: 'Keep away from splatter; re-focus after cleaning.',
        bestFor: 'Foam-block / mock-blade defect demonstration.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: '5 MP USB3 Macro Industrial Camera + Ring Illuminator + Air Wipe',
        specs: 'Detects ~0.3 mm edge nicks & discoloration with fixed mount',
        interface: 'USB 3.0',
        ipRating: 'IP65 Sealed Optical Window',
        costInrLow: 24000,
        costInrHigh: 42000,
        typicalWatts: 10,
        maintenanceNote: 'Clean quartz window every shift; inspect air-wipe line.',
        bestFor: 'Daily automated blade-log verification before/after shifts.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'Telecentric Smart Vision Sensor (SS316L Washdown)',
        specs: 'Zero-perspective-error micron gauging of blade bevel',
        interface: 'Ethernet/IP · Profinet',
        ipRating: 'IP67 / IP69K',
        costInrLow: 110000,
        costInrHigh: 220000,
        typicalWatts: 18,
        maintenanceNote: '6-month gauge-block verification certificate.',
        bestFor: 'Automated high-speed slicing & export compliance.',
      },
    },
  },
  {
    id: 'ultrasound',
    number: 4,
    category: 'Sensing',
    functionTitle: 'Subsurface Ultrasound Probe',
    roleSummary: 'Measures internal fat cap depth, hidden cartilage/bone echoes, and layered attenuation.',
    criticality: 'Recommended',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'HC-SR04 / JSN-SR04T Distance Module (Demo Proxy Only)',
        specs: 'Air-coupled time-of-flight proxy only — cannot penetrate tissue',
        interface: 'GPIO 5V/3.3V Divider',
        ipRating: 'IP67 (JSN probe)',
        costInrLow: 600,
        costInrHigh: 1500,
        typicalWatts: 1,
        maintenanceNote: 'Note honestly: distance demo only, not B-mode imaging.',
        bestFor: 'School prototype demonstrating ultrasonic echo timing.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: 'Handheld USB Linear Veterinary Ultrasound Probe (5–7.5 MHz)',
        specs: 'Real B-mode subsurface cross-section via USB frame grab',
        interface: 'USB 2.0 / 3.0',
        ipRating: 'IPX6 Splashproof Probe Head',
        costInrLow: 48000,
        costInrHigh: 95000,
        typicalWatts: 8,
        maintenanceNote: 'Use food-safe acoustic coupling gel / sterile sleeve.',
        bestFor: 'MSME spot-checking backfat thickness & bone proximity.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'Inline Phased-Array Ultrasonic Transducer + Pulser Box',
        specs: 'Real-time multi-element depth scan with automated contact shoe',
        interface: 'GigE / Industrial SDK',
        ipRating: 'IP67 Stainless Housing',
        costInrLow: 280000,
        costInrHigh: 650000,
        typicalWatts: 45,
        maintenanceNote: 'Annual acoustic phantom calibration & shoe replacement.',
        bestFor: 'Fully automated carcass/primal fat & bone grading lines.',
      },
    },
  },
  {
    id: 'acoustic',
    number: 5,
    category: 'Sensing',
    functionTitle: 'Acoustic & Vibration Module (16 kHz FFT)',
    roleSummary: 'Captures tap-resonance and cutting-motor vibration signatures feeding the AcousticBranch MLP.',
    criticality: 'Core',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'INMP441 I2S Digital Mic + Piezo Disc + USB Sound Card',
        specs: '16–48 kHz mono audio, basic bearing/tap spectrum demo',
        interface: 'I2S / USB Audio',
        ipRating: 'Basic enclosure',
        costInrLow: 900,
        costInrHigh: 2200,
        typicalWatts: 1,
        maintenanceNote: 'Shield mic foam from condensation & fan hum.',
        bestFor: 'Live Sound & Fusion lab demonstration on a bench.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: 'USB Measurement Condenser Mic + ADXL355 MEMS Accelerometer',
        specs: 'Flat frequency response + 3-axis motor bearing vibration FFT',
        interface: 'USB Audio / SPI-to-USB Adapter',
        ipRating: 'IP65 Potted Sensor Pod',
        costInrLow: 11000,
        costInrHigh: 21000,
        typicalWatts: 3,
        maintenanceNote: 'Check stud-mount torque on motor frame quarterly.',
        bestFor: 'MSME blade-dullness, motor-health & tap-texture alerts.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'IEPE Industrial Piezo Accelerometer + 24-bit Ethernet DAQ',
        specs: 'Calibrated ISO-10816 vibration & acoustic emission monitoring',
        interface: 'Ethernet / BNC Coax',
        ipRating: 'IP68 Hermetic SS Case',
        costInrLow: 58000,
        costInrHigh: 120000,
        typicalWatts: 12,
        maintenanceNote: 'Annual NABL/ISO sensitivity recalibration.',
        bestFor: 'Predictive maintenance on 24×7 industrial cutting drives.',
      },
    },
  },
  {
    id: 'corrosion',
    number: 6,
    category: 'Sensing',
    functionTitle: 'Corrosion, Temp & Surface Moisture Sensors',
    roleSummary: 'Flags ambient cold-room drift, condensation risk, and metallic reflectance changes.',
    criticality: 'Recommended',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'TCS34725 RGB Color Module + DHT22 / DS18B20 Temp Probe',
        specs: 'Basic hue/reflectance & ambient temp/RH logging',
        interface: 'I2C / 1-Wire',
        ipRating: 'Non-sealed module',
        costInrLow: 700,
        costInrHigh: 1400,
        typicalWatts: 1,
        maintenanceNote: 'Avoid direct water contact; recalibrate white reference.',
        bestFor: 'Simulated rust-cue & cold-chain drift demos.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: 'Industrial Pt100 RTD + Sealed RH Transmitter + Color/Gloss Sensor',
        specs: '±0.2°C HACCP-ready cold-room logging + blade oxide cueing',
        interface: 'RS-485 Modbus RTU',
        ipRating: 'IP65 SS Probe',
        costInrLow: 9500,
        costInrHigh: 18500,
        typicalWatts: 4,
        maintenanceNote: 'Ice-bath/reference check every 6 months.',
        bestFor: 'MSME chill-room audit logs & rust early warning.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'Inline NIR / Hyperspectral Moisture & Oxide Analyzer',
        specs: 'Non-contact fat/moisture/pH proxy + metallic oxide index',
        interface: 'Modbus TCP / OPC-UA',
        ipRating: 'IP67 / IP69K Sanitary',
        costInrLow: 320000,
        costInrHigh: 780000,
        typicalWatts: 30,
        maintenanceNote: 'Certified optical reference tile check every shift.',
        bestFor: 'Export plants needing inline fat/moisture certification.',
      },
    },
  },
  {
    id: 'conveyor',
    number: 7,
    category: 'Mechanics',
    functionTitle: 'Conveyor Belts & Structural Frame',
    roleSummary: 'Two-stage sample transport carrying cuts through the inspection bay to output grading.',
    criticality: 'Core',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: '2020 Aluminium Extrusion Frame + Dual Mini PVC Belts (60 cm)',
        specs: 'Tabletop lightweight rig for foam/synthetic demo blocks',
        interface: 'Mechanical Shaft',
        ipRating: 'Dry bench only',
        costInrLow: 5500,
        costInrHigh: 10500,
        typicalWatts: 0,
        maintenanceNote: 'Check belt tracking & tension screws before demos.',
        bestFor: 'School/college tabletop model.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: 'SS304 Food-Grade Frame + Quick-Release White PU Belts (1.8 m)',
        specs: 'Tool-free belt lift for rapid sanitation, drip tray underneath',
        interface: 'Food-grade rollers + guides',
        ipRating: 'IP65 Splash Washdown',
        costInrLow: 42000,
        costInrHigh: 78000,
        typicalWatts: 0,
        maintenanceNote: 'Sanitize belt nightly; inspect PU surface for cracks.',
        bestFor: 'Small butcheries & MSME central kitchens.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'SS316L Sanitary Frame + Blue Modular Intralox Belting (3 m)',
        specs: 'High-contrast blue belt for optimal CV segmentation + CIP spray bar',
        interface: 'Sanitary welded bearings',
        ipRating: 'IP69K High-Pressure Washdown',
        costInrLow: 165000,
        costInrHigh: 320000,
        typicalWatts: 0,
        maintenanceNote: 'Weekly ATP hygiene swab & modular link inspection.',
        bestFor: 'Automated meat plants with steam/caustic cleaning.',
      },
    },
  },
  {
    id: 'motors',
    number: 8,
    category: 'Mechanics',
    functionTitle: 'Drive Motors & Motor Controllers',
    roleSummary: 'Controls smooth conveyor speed, start/stop indexing, and synchronized belt motion.',
    criticality: 'Core',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: '4× 12V Geared DC Motors + 2× L298N / BTS7960 Drivers',
        specs: 'Simple PWM speed control via Arduino/Raspberry Pi',
        interface: 'PWM + Direction GPIO',
        ipRating: 'Open hobby modules',
        costInrLow: 2800,
        costInrHigh: 5200,
        typicalWatts: 48,
        maintenanceNote: 'Check heatsinks & fuse ratings; keep strictly dry.',
        bestFor: 'Low-torque benchtop demonstration.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: '4× 24V Brushless DC Gearmotors + DIN-Rail PWM/Modbus Drivers',
        specs: 'Quiet, spark-free, encoder feedback & current-limit jam trip',
        interface: 'RS-485 Modbus / 24V Enable',
        ipRating: 'IP65 Sealed Gearhead',
        costInrLow: 28000,
        costInrHigh: 52000,
        typicalWatts: 180,
        maintenanceNote: 'Monitor current draw spike as early jam indicator.',
        bestFor: 'Smooth, food-safe MSME belt indexing.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: '4× SS304 Washdown AC Gearmotors + VFDs + Optical Encoders',
        specs: 'Closed-loop belt tracking tied directly to vision camera trigger',
        interface: 'Ethernet/IP · Profinet · STO',
        ipRating: 'IP67 / IP69K',
        costInrLow: 115000,
        costInrHigh: 210000,
        typicalWatts: 750,
        maintenanceNote: 'Annual gearbox food-grade oil (NSF H1) check.',
        bestFor: 'Heavy primal cuts & synchronized cutting lines.',
      },
    },
  },
  {
    id: 'cutter',
    number: 9,
    category: 'Mechanics',
    functionTitle: 'Cutting / Portioning Module',
    roleSummary: 'Performs controlled portioning inside a guarded zone (demo uses soft foam blocks only).',
    criticality: 'Optional',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'Safe Acrylic/Servo Guillotine Arm (Blunt Edge · Foam Only)',
        specs: 'Strictly non-sharp educational actuator for stage visualization',
        interface: 'Servo PWM / Relay',
        ipRating: 'Guarded Acrylic Box',
        costInrLow: 3000,
        costInrHigh: 6500,
        typicalWatts: 15,
        maintenanceNote: 'NEVER fit real blades to student/hobby frames.',
        bestFor: 'Safe science exhibition stage demo.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: 'Commercial SS304 Portioning Bandsaw / Guided Bone-Cutter + Guard',
        specs: 'Certified food-grade cutter with mechanical guard & operator push-bar',
        interface: 'Hardwired Safety Relay Interlock',
        ipRating: 'IP55–IP65 Food Zone',
        costInrLow: 65000,
        costInrHigh: 135000,
        typicalWatts: 1100,
        maintenanceNote: 'Replace/sharpen blade per shift log; verify brake stop <2 s.',
        bestFor: 'Human-assisted MSME precision portioning guided by AI overlay.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'Automated Ultrasonic / Robotic Waterjet Portioner Cell',
        specs: 'Weight-targeted automatic portioning using 3D vision coordinates',
        interface: 'Industrial Robot Controller + Safety PLC',
        ipRating: 'IP67 Full Guarded Cell',
        costInrLow: 950000,
        costInrHigh: 2400000,
        typicalWatts: 3500,
        maintenanceNote: 'OEM preventive service contract & blade sonotrode audit.',
        bestFor: 'High-volume export retail-pack factories.',
      },
    },
  },
  {
    id: 'safety',
    number: 10,
    category: 'Safety',
    functionTitle: 'Hardware Safety Interlocks & E-Stop Loop',
    roleSummary: 'Independent hardwired circuit that cuts motor power instantly — never relies on software alone.',
    criticality: 'Core',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'Latching E-Stop Mushroom Button + 12V Relay + 3-Color Tower Light',
        specs: 'Cuts DC motor supply directly; notifies Pi via opto-isolated pin',
        interface: 'Hardwired NC Contact + Opto Pin',
        ipRating: 'IP54 Box',
        costInrLow: 1200,
        costInrHigh: 2400,
        typicalWatts: 5,
        maintenanceNote: 'Test E-Stop drop-out before every demo session.',
        bestFor: 'School/bench prototype safe power cut.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: 'Dual-Channel Safety Relay (Cat.3) + 2× Guard Switches + IP65 Tower',
        specs: 'Stops drives in <100 ms when guard opens or E-Stop pressed',
        interface: 'Dual NC Hardwired Loop',
        ipRating: 'IP65',
        costInrLow: 14500,
        costInrHigh: 28000,
        typicalWatts: 10,
        maintenanceNote: 'Daily start-of-shift guard-open interlock check (log in SOP).',
        bestFor: 'Mandatory baseline for any real commercial MSME unit.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'Safety PLC (SIL-3 / PLe) + Light Curtain + Solenoid Guard Locks',
        specs: 'Certified zero-speed monitoring prevents guard unlock while spinning',
        interface: 'FSoE / PROFIsafe',
        ipRating: 'IP67',
        costInrLow: 95000,
        costInrHigh: 195000,
        typicalWatts: 25,
        maintenanceNote: 'Annual third-party machinery safety compliance audit.',
        bestFor: 'Automated robotic cutting cells & export audits.',
      },
    },
  },
  {
    id: 'power',
    number: 11,
    category: 'Safety',
    functionTitle: 'Enclosure, Power Supply & UPS Backup',
    roleSummary: 'Clean isolated DC power for electronics, separate from motor spikes, plus clean shutdown on power cuts.',
    criticality: 'Core',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'Acrylic Guard + 12V/5A SMPS + USB-C 5V/3A Pi Adapter + MCB',
        specs: 'Dedicated rails prevent brownouts when motors start',
        interface: 'AC 230V → DC 12V / 5V',
        ipRating: 'Indoor Dry Only',
        costInrLow: 2500,
        costInrHigh: 4500,
        typicalWatts: 10,
        maintenanceNote: 'Add earth-leakage MCB/RCCB on AC mains plug.',
        bestFor: 'Safe indoor tabletop testing.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: 'IP65 SS304 Control Panel + 24V/10A DIN SMPS + 1 kVA Line-Interactive UPS',
        specs: 'Protects Pi/SSD/cameras from Indian grid voltage swings + 15 min graceful stop',
        interface: 'AC 230V + 30 mA RCCB + SPD',
        ipRating: 'IP65 Gasketed Panel',
        costInrLow: 22000,
        costInrHigh: 38000,
        typicalWatts: 25,
        maintenanceNote: 'Test UPS battery transfer quarterly; check door gasket.',
        bestFor: 'Small plants in areas with intermittent power outages.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: 'IP69K Sloped-Roof SS316L Cabinet + 3 kVA Online Double-Conversion UPS',
        specs: 'Zero-transfer-time pure sine backup + active cabinet cooling/dehumidifier',
        interface: '3-Phase / Isolated Control Bus',
        ipRating: 'IP69K Washdown',
        costInrLow: 95000,
        costInrHigh: 185000,
        typicalWatts: 60,
        maintenanceNote: 'Annual thermography scan & battery bank impedance test.',
        bestFor: 'Zero-downtime cold-chain facilities.',
      },
    },
  },
  {
    id: 'hmi',
    number: 12,
    category: 'Operations',
    functionTitle: 'Operator Display, Label Printer & LAN',
    roleSummary: 'Runs this web dashboard on the shop floor, prints batch QC labels, and stores local backups.',
    criticality: 'Recommended',
    tiers: {
      budget: {
        tier: 'budget',
        tierLabel: 'Tier 1 · Budget',
        componentName: 'Existing Laptop / 10" HDMI Monitor + Home Wi-Fi Router',
        specs: 'View dashboard on local browser; PDF print to standard printer',
        interface: 'HDMI / Wi-Fi',
        ipRating: 'Non-industrial',
        costInrLow: 4000,
        costInrHigh: 9000,
        typicalWatts: 15,
        maintenanceNote: 'Keep laptop outside wet splash zone.',
        bestFor: 'Exhibition booth & early MSME trial.',
      },
      standard: {
        tier: 'standard',
        tierLabel: 'Tier 2 · MSME',
        componentName: '15.6" IP65 Capacitive Touch Panel + Thermal Batch Printer + Ethernet Switch',
        specs: 'Glove-friendly shop-floor UI + QR lot labels for cold-room trays',
        interface: 'GigE LAN / USB Printer',
        ipRating: 'IP65 Front Bezel',
        costInrLow: 28000,
        costInrHigh: 49000,
        typicalWatts: 30,
        maintenanceNote: 'Keep direct thermal moisture-resistant label rolls stocked.',
        bestFor: 'Daily batch traceability for hotels, retail & FSSAI records.',
      },
      industrial: {
        tier: 'industrial',
        tierLabel: 'Tier 3 · Industrial',
        componentName: '21.5" Stainless Washdown Panel PC + Rugged Barcode Scanner + Local NAS',
        specs: 'Full RAID-1 archive of batch photos, audio FFTs & ERP/MES sync',
        interface: 'Dual GigE / REST API',
        ipRating: 'IP69K Fully Sealed',
        costInrLow: 115000,
        costInrHigh: 215000,
        typicalWatts: 55,
        maintenanceNote: 'Weekly automated encrypted off-site backup test.',
        bestFor: 'Multi-line audit-ready traceability & ERP integration.',
      },
    },
  },
];

export const WIRING_INTERFACES = [
  {
    subsystem: 'Overhead RGB Camera',
    connectsTo: 'Edge Compute (USB 3.0 / GigE PoE)',
    voltage: '5V USB / 48V PoE',
    protocol: 'UVC / GigE Vision',
    cableNote: 'Use ferrite-choked shielded cable ≤3 m (USB) or Cat6 STP (GigE).',
    safetyRule: 'Keep cable routed above belt frame away from drip zones.',
  },
  {
    subsystem: 'Blade Inspection Camera',
    connectsTo: 'Edge Compute (Dedicated USB3 Port / CSI)',
    voltage: '5V USB / 3.3V CSI',
    protocol: 'UVC / MIPI CSI',
    cableNote: 'Mount separately from main camera bus to avoid USB bandwidth drops.',
    safetyRule: 'Protect lens with replaceable clear quartz/acrylic window.',
  },
  {
    subsystem: 'Acoustic Mic + Accelerometer',
    connectsTo: 'Edge Compute (USB Audio / I2S / SPI)',
    voltage: '3.3V – 5V DC',
    protocol: 'PCM 16 kHz / SPI / Ethernet',
    cableNote: 'Shield signal wires from motor PWM cables (separate trunking ≥10 cm).',
    safetyRule: 'Use rubber grommet isolation to block conveyor frame hum.',
  },
  {
    subsystem: 'Ultrasound Probe',
    connectsTo: 'Edge Compute (USB 3.0 / SDK Box)',
    voltage: '5V – 12V DC',
    protocol: 'Vendor SDK / UVC',
    cableNote: 'Keep strain-relief loop on probe cable so frequent wipes do not crack leads.',
    safetyRule: 'Use food-safe sterile sheath or gel approved for food contact surfaces.',
  },
  {
    subsystem: 'Temp / RH / Oxide Sensors',
    connectsTo: 'USB-to-RS485 Adapter on Edge Compute',
    voltage: '24V DC Loop',
    protocol: 'Modbus RTU (9600–115200 baud)',
    cableNote: 'Twisted pair shielded cable with 120 Ω end resistor.',
    safetyRule: 'Read-only telemetry bus; never share ground with AC motor mains.',
  },
  {
    subsystem: 'Conveyor Drives (4× Motors)',
    connectsTo: 'DIN-Rail Motor Drivers ← Safety Relay Output',
    voltage: '12V / 24V / 230V–415V',
    protocol: 'PWM / Modbus RTU / VFD',
    cableNote: 'Size wire gauge for peak stall current + 25% margin; fuse every driver.',
    safetyRule: 'MANDATORY: Power MUST pass through hardwired E-Stop Safety Relay first.',
  },
  {
    subsystem: 'E-Stop & Guard Switches',
    connectsTo: 'Dual-Channel Safety Relay Coil (HARDWIRED)',
    voltage: '24V DC Safety Loop',
    protocol: 'Dual NC Hardware Circuit',
    cableNote: 'Status mirror goes to Pi GPIO via opto-isolator (read-only alert).',
    safetyRule: 'CRITICAL: Never allow software or AI to bypass or auto-reset an E-Stop.',
  },
];

export const MSME_OPEX_GUIDE = [
  { item: 'Electrical Power (avg 1.5–4 kWh/shift)', monthlyInr: '₹800 – ₹4,500', note: 'Depends on cutter motor & chill-room load.' },
  { item: 'Food-Grade Sanitation & Consumables', monthlyInr: '₹2,000 – ₹7,500', note: 'NSF H1 lube, sanitizers, thermal labels, sterile probe sleeves.' },
  { item: 'Calibration & Spare Wear Parts', monthlyInr: '₹1,500 – ₹6,000', note: 'Reserve for belts, blades, LED diffusers & color reference cards.' },
  { item: 'Local Backup / Optional Cloud Sync', monthlyInr: '₹0 – ₹1,500', note: 'Runs 100% offline on local NVMe/NAS if desired.' },
  { item: 'Statutory Licenses & Safety Audits', monthlyInr: 'Varies by state', note: 'Confirm FSSAI food-business license, pollution/effluent & electrical earthing rules locally.' },
];

export const MSME_DAILY_SOP_ITEMS = [
  { id: 'sop-clean', phase: 'Start of Shift', text: 'Visual check: Conveyor belts, drip trays, and camera glass windows clean & dry.' },
  { id: 'sop-estop', phase: 'Start of Shift', text: 'Safety check: Press E-Stop & open guard — verify drives halt immediately and require manual reset.' },
  { id: 'sop-lighting', phase: 'Start of Shift', text: 'Optical check: LED tunnel at fixed brightness; capture 1 white-card frame for color baseline.' },
  { id: 'sop-blade', phase: 'Start of Shift', text: 'Blade check: Run post-cleaning blade reference photo and verify zero new chips or rust cues.' },
  { id: 'sop-bridge', phase: 'Start of Shift', text: 'Software check: Start local Edge Bridge (`edge_bridge_msme.py`), confirm camera/mic green status.' },
  { id: 'sop-human', phase: 'During Production', text: 'Human-in-the-loop: Manually inspect every batch flagged "Inspection Required" or "Quarantined".' },
  { id: 'sop-export', phase: 'End of Shift', text: 'Traceability: Print/export Batch Summary CSV & back up flagged images to secondary drive.' },
  { id: 'sop-wash', phase: 'End of Shift', text: 'Power off main breaker before washdown; protect cameras/electronics with IP-rated covers.' },
];

export const MSME_ONBOARDING_STAGES = [
  {
    step: '01',
    title: 'Site, Hygiene & Power Readiness',
    duration: 'Week 1',
    detail: 'Dedicated dry corner for control cabinet, 30 mA RCCB + proper earthing, stainless washdown floor drain, and separate clean/raw zones.',
  },
  {
    step: '02',
    title: 'Choose Tier & Procure Hardware',
    duration: 'Weeks 1–2',
    detail: 'Use the 3-Tier BOM configurator to mix components (e.g., Tier 2 Camera + Tier 2 Safety + Tier 1 Probe to start lean and upgrade later).',
  },
  {
    step: '03',
    title: 'Mechanical Assembly & Safety Loop',
    duration: 'Week 3',
    detail: 'Bolt conveyors & guarded cutter; wire E-Stop & guard interlocks directly through the safety relay before powering any motor.',
  },
  {
    step: '04',
    title: 'Sensor Mounting & Calibration',
    duration: 'Week 3',
    detail: 'Lock camera white-balance/exposure, position diffused LEDs to kill glare, mount microphone away from motor hum, and save baseline blade photo.',
  },
  {
    step: '05',
    title: 'Train/Swap Real Local Model',
    duration: 'Weeks 4–6',
    detail: 'Collect 200–500 labeled photos from YOUR actual cuts and lighting, retrain `Slaughterbot_v5_Scratch_Colab.ipynb`, and load the exported `.onnx` models.',
  },
  {
    step: '06',
    title: 'Pilot Shadow Mode (No Auto-Cut)',
    duration: 'Weeks 6–8',
    detail: 'Run AI alongside your master butcher for 2 weeks comparing predicted composition & alerts against manual judgment before trusting automation.',
  },
  {
    step: '07',
    title: 'Daily SOP & Periodic Audits',
    duration: 'Ongoing',
    detail: 'Follow the 8-point shift checklist, review weekly batch CSV logs, keep blade/belt spare stock, and verify food-safety compliance locally.',
  },
];

export const EDGE_BRIDGE_PYTHON_SCRIPT = `#!/usr/bin/env python3
"""
Slaughter Bot — Local MSME Hardware Edge Bridge (Starter Template)
Connects USB Camera, Microphone (16 kHz FFT), and Safety/Relay inputs
to the Slaughter Bot Web Dashboard over localhost (http://127.0.0.1:8765).

Install:
  pip install fastapi uvicorn opencv-python numpy sounddevice onnxruntime

Run:
  python edge_bridge_msme.py

NOTE: Never bypass hardwired E-Stop safety relays in software.
"""
import base64
import time
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    import cv2
except ImportError:
    cv2 = None

app = FastAPI(title="Slaughter Bot Edge Bridge")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

CAMERA_INDEX = 0  # Change to 1/2 if multiple USB cameras attached

@app.get("/health")
def health():
    return {
        "ok": True,
        "opencv_ready": cv2 is not None,
        "timestamp": time.time(),
        "note": "Read-only sensor bridge. E-Stop remains hardwired.",
    }

@app.get("/frame/rgb")
def capture_rgb_frame():
    if cv2 is None:
        return {"ok": False, "error": "Install opencv-python first."}
    cap = cv2.VideoCapture(CAMERA_INDEX)
    if not cap.isOpened():
        return {"ok": False, "error": f"Camera index {CAMERA_INDEX} not found."}
    ok, frame_bgr = cap.read()
    cap.release()
    if not ok:
        return {"ok": False, "error": "Failed to capture frame."}
    # Convert OpenCV BGR -> RGB -> JPEG preview + tensor stats
    frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
    h, w, _ = frame_rgb.shape
    ok_enc, buf = cv2.imencode(".jpg", frame_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
    if not ok_enc:
        return {"ok": False, "error": "JPEG encode failed."}
    return {
        "ok": True,
        "width": w,
        "height": h,
        "mean_rgb": [round(float(frame_rgb[:, :, c].mean()), 1) for c in range(3)],
        "image_base64": "data:image/jpeg;base64," + base64.b64encode(buf).decode("ascii"),
    }

@app.get("/sensor/safety")
def read_safety_loop():
    # Replace with real opto-isolated GPIO / Modbus coil read (READ-ONLY)
    return {
        "ok": True,
        "estop_pressed": False,
        "guard_closed": True,
        "mode": "READ_ONLY_MONITOR",
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8765)
`;

export function formatInr(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function formatUsdApprox(inr: number): string {
  return '$' + Math.round(inr / INR_PER_USD).toLocaleString('en-US');
}
