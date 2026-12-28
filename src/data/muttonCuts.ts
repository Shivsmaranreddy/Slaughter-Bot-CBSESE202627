export type MuttonCutId = 'rib_rack' | 'leg_roast' | 'shoulder' | 'neck_spine' | 'belly_flank';

export interface MuttonCutSpec {
  id: MuttonCutId;
  shortName: string;
  name: string;
  description: string;
  voxelSize: number;
  voxelHeight: number;
  musclePct: number;
  fatPct: number;
  bonePct: number;
  cartilagePct: number;
  uncertainPct: number;
  grid: string[];
  pieceLabels: {
    bone: string;
    meat_1: string;
    meat_2: string;
    meat_3: string;
  };
  splitOffsets: {
    bone: { x: number; y: number; z: number; rotY: number };
    meat_1: { x: number; y: number; z: number; rotY: number };
    meat_2: { x: number; y: number; z: number; rotY: number };
    meat_3: { x: number; y: number; z: number; rotY: number };
  };
  plateUse: string;
  cookingMethod: string;
  boneUse: string;
  tempNote: string;
}

// Color legend used across all 5 3D voxel cuts:
// . = empty
// O = dark maroon outer rim / crust
// D = deep raw mutton red shadow
// R = rich classic Minecraft raw mutton crimson
// L = rosy pink tender muscle fiber
// F = cream fat marbling / fat cap
// K = bone outline / shadow
// W = ivory bone shaft
// H = bright white marrow/bone highlight
// C = pale blue-tinted tendon / cartilage accent (shown clearly in segmented view)

export const MUTTON_CUTS: MuttonCutSpec[] = [
  {
    id: 'rib_rack',
    shortName: 'Rib Rack',
    name: 'Rib Rack / Loin Chop',
    description: 'Classic curved raw mutton chop with prominent ivory rib shank, rosy loin eye, and marbled fat cap.',
    voxelSize: 0.056,
    voxelHeight: 0.145,
    musclePct: 52,
    fatPct: 18,
    bonePct: 16,
    cartilagePct: 9,
    uncertainPct: 5,
    grid: [
      '......OOOOO...',
      '....OORRRRLOO.',
      '...OORRLFFRRLO',
      '..OORLFFRRRLLO',
      '..ORRLLRRRRRRO',
      '.KKHWRRLLFRRDO',
      'KWHHWWORRDRDDO',
      'KWHHWKODDRRDO.',
      '.KKHWWKODDDDO.',
      '..KKHWWKOOOO..',
      '...KKHHWK.....',
      '....KKKK......',
    ],
    pieceLabels: {
      bone: 'Rib Bone Shank',
      meat_1: 'Upper Loin Cap',
      meat_2: 'Prime Rib Eye',
      meat_3: 'Lower Chop Cut',
    },
    splitOffsets: {
      bone: { x: -0.26, y: 0, z: 0.15, rotY: -0.28 },
      meat_1: { x: 0.16, y: 0, z: -0.2, rotY: 0.12 },
      meat_2: { x: 0.28, y: 0, z: 0.02, rotY: -0.04 },
      meat_3: { x: 0.12, y: 0, z: 0.22, rotY: 0.16 },
    },
    plateUse: 'Grilled mutton chops, roasted rack, or pan-seared cutlets',
    cookingMethod: 'High-heat sear / grill or oven roast',
    boneUse: 'French-trimmed stock base or rich bone broth',
    tempNote: 'Keep chilled 0–4 °C prior to cooking; cook thoroughly until safe internal temperature',
  },
  {
    id: 'leg_roast',
    shortName: 'Leg (Raan)',
    name: 'Bone-In Leg Roast (Raan)',
    description: 'Thick, rounded hind-leg haunch with a central marrow femur bone, dense lean muscle, and subtle outer marbling.',
    voxelSize: 0.055,
    voxelHeight: 0.185,
    musclePct: 60,
    fatPct: 12,
    bonePct: 15,
    cartilagePct: 8,
    uncertainPct: 5,
    grid: [
      '....OOOOOO....',
      '..OORRRRRRLO..',
      '.ORRLLRRRRRLO.',
      '.ORRLRFFRRRRO.',
      'ORRLRKKWWRRLDO',
      'ORRLRKWHHWRRDO',
      'ORRLRKWHHWRDDO',
      'ORLLRKKWWRRDDO',
      '.ORRLRRRRDDDO.',
      '..ODRRLLDRDO..',
      '...OODDDDDO...',
      '.....OOOOO....',
    ],
    pieceLabels: {
      bone: 'Central Femur Bone',
      meat_1: 'Top Round Muscle',
      meat_2: 'Center Haunch Core',
      meat_3: 'Shank Cushion Cut',
    },
    splitOffsets: {
      bone: { x: -0.28, y: 0.02, z: -0.08, rotY: -0.18 },
      meat_1: { x: 0.14, y: 0, z: -0.24, rotY: 0.1 },
      meat_2: { x: 0.26, y: 0, z: 0.0, rotY: -0.06 },
      meat_3: { x: 0.1, y: 0, z: 0.24, rotY: 0.14 },
    },
    plateUse: 'Slow-roasted Raan, boneless biryani cubes, or braised steaks',
    cookingMethod: 'Marinate & slow roast, pressure-braise, or simmer',
    boneUse: 'Marrow-rich soup & gravy foundation',
    tempNote: 'Large cuts benefit from even chilling and resting after cooking',
  },
  {
    id: 'shoulder',
    shortName: 'Shoulder',
    name: 'Marbled Shoulder Cut (Chuck)',
    description: 'Broad, well-marbled shoulder cut featuring a curved scapula bone edge, rich fat veins, and connective bands.',
    voxelSize: 0.056,
    voxelHeight: 0.155,
    musclePct: 49,
    fatPct: 21,
    bonePct: 16,
    cartilagePct: 10,
    uncertainPct: 4,
    grid: [
      '..OOOOOOOOO...',
      '.ORRFFLLRRRLO.',
      'ORRLFFRRRRLLRO',
      'ORRRRLFFRRRLLO',
      'ORLLRRFFDRRRDO',
      'ODRRLLRRRDRDO.',
      'KKHWWWRRRLRDO.',
      'KWHHHHWRDDDO..',
      'KKHWWWRDDDDO..',
      '.KKHWWOOOOO...',
      '..KKKK........',
      '..............',
    ],
    pieceLabels: {
      bone: 'Scapula Blade Bone',
      meat_1: 'Upper Chuck Trim',
      meat_2: 'Marbled Heart Cut',
      meat_3: 'Shoulder Neck End',
    },
    splitOffsets: {
      bone: { x: -0.24, y: 0, z: 0.2, rotY: -0.3 },
      meat_1: { x: 0.08, y: 0, z: -0.22, rotY: 0.08 },
      meat_2: { x: 0.26, y: 0, z: -0.02, rotY: -0.05 },
      meat_3: { x: 0.18, y: 0, z: 0.22, rotY: 0.18 },
    },
    plateUse: 'Traditional goat curry, pulled mutton, or slow-cooked stew',
    cookingMethod: 'Moist heat braising or slow curry simmer',
    boneUse: 'Collagen-dense gravy stock',
    tempNote: 'Marbled collagen breaks down gradually during gentle cooking',
  },
  {
    id: 'neck_spine',
    shortName: 'Neck & Spine',
    name: 'Neck & Spine Medallions',
    description: 'Ring-shaped neck cut with prominent central vertebrae bone, cartilage ring, and tender surrounding fillets.',
    voxelSize: 0.056,
    voxelHeight: 0.165,
    musclePct: 42,
    fatPct: 15,
    bonePct: 26,
    cartilagePct: 12,
    uncertainPct: 5,
    grid: [
      '....OOOOOO....',
      '..OORLLLLROO..',
      '.ORRLRFFRRLRO.',
      'ORRLKKWWKKRLDO',
      'ORRKWHHHHWKRDO',
      'ORRKWHKKHWKRDO',
      'ORRKWHHHHWKRDO',
      'ODRLKKWWKKRDDO',
      '.ODRRLLLLRDDO.',
      '..ODDRFFDRDO..',
      '...OODDDDDO...',
      '.....OOOOO....',
    ],
    pieceLabels: {
      bone: 'Vertebrae Ring Bone',
      meat_1: 'Top Neck Fillet',
      meat_2: 'Side Medallions',
      meat_3: 'Lower Tendon Cut',
    },
    splitOffsets: {
      bone: { x: -0.28, y: 0.03, z: 0.0, rotY: 0.22 },
      meat_1: { x: 0.12, y: 0, z: -0.24, rotY: -0.1 },
      meat_2: { x: 0.28, y: 0, z: 0.02, rotY: 0.06 },
      meat_3: { x: 0.12, y: 0, z: 0.24, rotY: -0.14 },
    },
    plateUse: 'Hearty mutton yakhni, spiced bone curry, or slow broth',
    cookingMethod: 'Long simmering / pressure cooking',
    boneUse: 'High-gelatin soup stock base',
    tempNote: 'Keep bone-in cuts sealed during cold storage to prevent drip loss',
  },
  {
    id: 'belly_flank',
    shortName: 'Belly / Flank',
    name: 'Layered Belly & Flank Strip',
    description: 'Elongated strip cut showing distinct alternating ribbons of cream fat and crimson meat with a slim outer rib edge.',
    voxelSize: 0.056,
    voxelHeight: 0.115,
    musclePct: 46,
    fatPct: 34,
    bonePct: 7,
    cartilagePct: 8,
    uncertainPct: 5,
    grid: [
      '..............',
      '..............',
      '.OOOOOOOOOOOO.',
      'ORRRFFFFRRRRRO',
      'OLLRRRRRLLLLRO',
      'OFFFFLRRFFFFFO',
      'ORRRLLRRRRDDDO',
      'ODDDFFFFDDDDDO',
      '.KKHWWWWWHHKK.',
      '..KKKKKKKKKK..',
      '..............',
      '..............',
    ],
    pieceLabels: {
      bone: 'Slim Rib Edge Bone',
      meat_1: 'Top Marbled Ribbon',
      meat_2: 'Center Flank Strip',
      meat_3: 'Lean Lower Strip',
    },
    splitOffsets: {
      bone: { x: -0.1, y: 0, z: 0.28, rotY: -0.12 },
      meat_1: { x: -0.14, y: 0, z: -0.2, rotY: 0.08 },
      meat_2: { x: 0.18, y: 0, z: -0.02, rotY: -0.05 },
      meat_3: { x: 0.22, y: 0, z: 0.12, rotY: 0.14 },
    },
    plateUse: 'Charcoal kebabs, crisp belly bites, or rich minced keema',
    cookingMethod: 'Skewer grilling, roasting, or mincing',
    boneUse: 'Rendered trimming stock',
    tempNote: 'Higher fat content benefits from crisp cold handling prior to portioning',
  },
];

export const MUTTON_CUT_MAP: Record<MuttonCutId, MuttonCutSpec> = MUTTON_CUTS.reduce(
  (acc, cut) => {
    acc[cut.id] = cut;
    return acc;
  },
  {} as Record<MuttonCutId, MuttonCutSpec>
);

export const MUTTON_COLORS: Record<string, number> = {
  O: 0x561318, // dark maroon outer crust
  D: 0x8b1e25, // deep crimson muscle shadow
  R: 0xc23239, // vibrant raw goat/mutton red
  L: 0xde6569, // rosy pink muscle fiber
  F: 0xf5e2dc, // cream fat marbling
  K: 0xb5aa9c, // porous bone shadow
  W: 0xede6d9, // warm ivory bone
  H: 0xfcfaf4, // bright white marrow highlight
};

export const MUTTON_SEGMENTED_COLORS: Record<string, number> = {
  O: 0xdc2626, // Muscle
  D: 0xdc2626, // Muscle
  R: 0xdc2626, // Muscle
  L: 0x2563eb, // Cartilage / connective tint
  F: 0xfacc15, // Fat
  K: 0xf8fafc, // Bone
  W: 0xf8fafc, // Bone
  H: 0xf8fafc, // Bone
};
