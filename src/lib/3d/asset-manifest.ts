/**
 * AURELIA 3D Asset Manifest & Customisation Compatibility Matrix
 *
 * ASSET INTEGRATION BOUNDARY:
 * The .glb files referenced below under `/models/*.glb` are programmatically generated
 * multi-mesh demonstration GLB models (built via `scripts/generate-glb-assets.mjs`).
 * They are NOT bespoke CAD/studio scans; replace any `glbPath` with a production
 * Draco-compressed studio GLB (keeping the standard node naming contract:
 * `Metal_Band`, `Metal_Setting`, `Metal_Prongs`, `Gem_Center`, `Gem_Accents`)
 * to upgrade visual assets without modifying viewer or configurator code.
 */

export type MetalId = 'yellow-gold' | 'rose-gold' | 'white-gold' | 'platinum';
export type GemstoneId = 'diamond' | 'ruby' | 'emerald' | 'sapphire';
export type DiamondShapeId = 'round' | 'princess' | 'oval' | 'pear' | 'emerald-cut';
export type SettingId = 'solitaire' | 'halo' | 'three-stone' | 'pave';
export type LightingPresetId = 'luxury-dark' | 'neutral-studio' | 'warm-golden' | 'natural-daylight';

export interface MetalSpec {
  id: MetalId;
  label: string;
  purityNote: string;
  hex: string;
  roughness: number;
  metalness: number;
  envMapIntensity: number;
  swatchGradient: string;
  demoEstimateDeltaINR: number;
}

export interface GemstoneSpec {
  id: GemstoneId;
  label: string;
  hex: string;
  attenuationHex: string;
  ior: number;
  transmission: number;
  thickness: number;
  roughness: number;
  dispersion: number;
  swatchColor: string;
  demoEstimateDeltaINR: number;
}

export interface ShapeSpec {
  id: DiamondShapeId;
  label: string;
  glbPath: string;
  description: string;
  demoEstimateDeltaINR: number;
}

export interface SettingSpec {
  id: SettingId;
  label: string;
  glbPath: string;
  description: string;
  supportedShapes: DiamondShapeId[];
  incompatibilityNotes: Partial<Record<DiamondShapeId, string>>;
  demoEstimateDeltaINR: number;
}

export interface LightingPresetSpec {
  id: LightingPresetId;
  label: string;
  subtitle: string;
  backgroundHex: string;
  ambientIntensity: number;
  keyLightColor: string;
  keyLightIntensity: number;
  rimLightColor: string;
  rimLightIntensity: number;
  fillLightColor: string;
  fillLightIntensity: number;
  envIntensity: number;
  exposure: number;
}

export const METALS: Record<MetalId, MetalSpec> = {
  'yellow-gold': {
    id: 'yellow-gold',
    label: 'Yellow Gold',
    purityNote: '18K Yellow Gold Tone (Demonstration Spec)',
    hex: '#D4AF37',
    roughness: 0.14,
    metalness: 1.0,
    envMapIntensity: 1.55,
    swatchGradient: 'linear-gradient(135deg, #F5E1A4 0%, #D4AF37 55%, #9C7A22 100%)',
    demoEstimateDeltaINR: 0,
  },
  'rose-gold': {
    id: 'rose-gold',
    label: 'Rose Gold',
    purityNote: '18K Rose Gold Tone (Demonstration Spec)',
    hex: '#E0A387',
    roughness: 0.15,
    metalness: 1.0,
    envMapIntensity: 1.48,
    swatchGradient: 'linear-gradient(135deg, #F4C7B2 0%, #E0A387 55%, #AE7259 100%)',
    demoEstimateDeltaINR: 8000,
  },
  'white-gold': {
    id: 'white-gold',
    label: 'White Gold',
    purityNote: '18K Rhodium-Finished Tone (Demonstration Spec)',
    hex: '#ECEEEF',
    roughness: 0.11,
    metalness: 1.0,
    envMapIntensity: 1.65,
    swatchGradient: 'linear-gradient(135deg, #FFFFFF 0%, #E1E4E8 55%, #A5ACB8 100%)',
    demoEstimateDeltaINR: 12000,
  },
  platinum: {
    id: 'platinum',
    label: 'Platinum',
    purityNote: '950 Platinum Tone (Demonstration Spec)',
    hex: '#DFE3E8',
    roughness: 0.12,
    metalness: 1.0,
    envMapIntensity: 1.7,
    swatchGradient: 'linear-gradient(135deg, #F4F6F9 0%, #CFD5DE 55%, #8B93A1 100%)',
    demoEstimateDeltaINR: 38000,
  },
};

export const GEMSTONES: Record<GemstoneId, GemstoneSpec> = {
  diamond: {
    id: 'diamond',
    label: 'Diamond',
    hex: '#FFFFFF',
    attenuationHex: '#F4F8FF',
    ior: 2.417,
    transmission: 0.96,
    thickness: 0.95,
    roughness: 0.02,
    dispersion: 0.044,
    swatchColor: '#F6F9FF',
    demoEstimateDeltaINR: 0,
  },
  ruby: {
    id: 'ruby',
    label: 'Ruby (Manik)',
    hex: '#B11226',
    attenuationHex: '#7B0818',
    ior: 1.77,
    transmission: 0.88,
    thickness: 1.1,
    roughness: 0.04,
    dispersion: 0.018,
    swatchColor: '#B11226',
    demoEstimateDeltaINR: 42000,
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald (Panna)',
    hex: '#0B6E4F',
    attenuationHex: '#044732',
    ior: 1.58,
    transmission: 0.85,
    thickness: 1.2,
    roughness: 0.05,
    dispersion: 0.014,
    swatchColor: '#0B6E4F',
    demoEstimateDeltaINR: 48000,
  },
  sapphire: {
    id: 'sapphire',
    label: 'Sapphire (Neelam)',
    hex: '#1034A6',
    attenuationHex: '#091E66',
    ior: 1.77,
    transmission: 0.89,
    thickness: 1.1,
    roughness: 0.04,
    dispersion: 0.018,
    swatchColor: '#1034A6',
    demoEstimateDeltaINR: 36000,
  },
};

export const DIAMOND_SHAPES: Record<DiamondShapeId, ShapeSpec> = {
  round: {
    id: 'round',
    label: 'Round',
    glbPath: '/models/gem-round.glb',
    description: 'Classic 58-facet brilliant symmetry crafted for radiant light return.',
    demoEstimateDeltaINR: 0,
  },
  princess: {
    id: 'princess',
    label: 'Princess',
    glbPath: '/models/gem-princess.glb',
    description: 'Architectural square silhouette with crisp geometric corners.',
    demoEstimateDeltaINR: 15000,
  },
  oval: {
    id: 'oval',
    label: 'Oval',
    glbPath: '/models/gem-oval.glb',
    description: 'Elongated brilliant geometry offering graceful finger proportion.',
    demoEstimateDeltaINR: 22000,
  },
  pear: {
    id: 'pear',
    label: 'Pear',
    glbPath: '/models/gem-pear.glb',
    description: 'Teardrop contour combining round brilliance with a tapered crest.',
    demoEstimateDeltaINR: 26000,
  },
  'emerald-cut': {
    id: 'emerald-cut',
    label: 'Emerald Cut',
    glbPath: '/models/gem-emerald.glb',
    description: 'Step-cut rectangular mirror facets with refined bevelled corners.',
    demoEstimateDeltaINR: 29000,
  },
};

export const SETTINGS: Record<SettingId, SettingSpec> = {
  solitaire: {
    id: 'solitaire',
    label: 'Solitaire',
    glbPath: '/models/ring-solitaire.glb',
    description: 'Sculpted cathedral shank elevating a single centre stone in four-prong tension.',
    supportedShapes: ['round', 'princess', 'oval', 'pear', 'emerald-cut'],
    incompatibilityNotes: {},
    demoEstimateDeltaINR: 0,
  },
  halo: {
    id: 'halo',
    label: 'Halo',
    glbPath: '/models/ring-halo.glb',
    description: 'A luminous micro-pavé frame encircling the centre stone to amplify brilliance.',
    supportedShapes: ['round', 'oval', 'pear'],
    incompatibilityNotes: {
      princess: 'This circular Halo gallery GLB is calibrated for curved silhouettes (Round, Oval, Pear); square Princess corners are disabled.',
      'emerald-cut': 'This circular Halo gallery GLB does not align with stepped Emerald Cut corners.',
    },
    demoEstimateDeltaINR: 34000,
  },
  'three-stone': {
    id: 'three-stone',
    label: 'Three-stone',
    glbPath: '/models/ring-three-stone.glb',
    description: 'Timeless trilogy flanked by calibrated side stones on a sculpted bridge.',
    supportedShapes: ['round', 'oval', 'emerald-cut'],
    incompatibilityNotes: {
      princess: 'Three-stone side-basket geometry is not fitted for square Princess seats in this demonstration model.',
      pear: 'Asymmetric Pear orientation is incompatible with the symmetrical Three-stone basket.',
    },
    demoEstimateDeltaINR: 52000,
  },
  pave: {
    id: 'pave',
    label: 'Pavé',
    glbPath: '/models/ring-pave.glb',
    description: 'Continuous bead-set diamond shoulders along a delicate knife-edge gallery.',
    supportedShapes: ['round', 'princess', 'oval', 'emerald-cut'],
    incompatibilityNotes: {
      pear: 'The V-tip apex protection required for Pear cuts is not present on this Pavé gallery model.',
    },
    demoEstimateDeltaINR: 28000,
  },
};

export const RING_SIZES = [
  { code: 'IN-10', label: 'Indian Size 10 (15.7 mm)' },
  { code: 'IN-12', label: 'Indian Size 12 (16.5 mm)' },
  { code: 'IN-14', label: 'Indian Size 14 (17.3 mm)' },
  { code: 'IN-16', label: 'Indian Size 16 (18.1 mm)' },
  { code: 'IN-18', label: 'Indian Size 18 (18.9 mm)' },
  { code: 'IN-20', label: 'Indian Size 20 (19.8 mm)' },
] as const;

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPresetSpec> = {
  'luxury-dark': {
    id: 'luxury-dark',
    label: 'Obsidian Evening',
    subtitle: 'Deep evening contrast with warm champagne rim light',
    backgroundHex: '#070709',
    ambientIntensity: 0.28,
    keyLightColor: '#FFF7E8',
    keyLightIntensity: 2.6,
    rimLightColor: '#E5C98B',
    rimLightIntensity: 2.2,
    fillLightColor: '#B8C4D8',
    fillLightIntensity: 0.9,
    envIntensity: 1.35,
    exposure: 1.12,
  },
  'neutral-studio': {
    id: 'neutral-studio',
    label: 'Atelier Daylight',
    subtitle: 'Balanced gallery lighting for true metal tone',
    backgroundHex: '#181A20',
    ambientIntensity: 0.45,
    keyLightColor: '#FFFFFF',
    keyLightIntensity: 2.4,
    rimLightColor: '#E8ECF4',
    rimLightIntensity: 1.5,
    fillLightColor: '#DDE2EA',
    fillLightIntensity: 1.25,
    envIntensity: 1.45,
    exposure: 1.08,
  },
  'warm-golden': {
    id: 'warm-golden',
    label: 'Festive Diya Gold',
    subtitle: 'Warm candlelit glow celebrating 22K-inspired gold lustre',
    backgroundHex: '#130E09',
    ambientIntensity: 0.35,
    keyLightColor: '#FFDCA8',
    keyLightIntensity: 2.7,
    rimLightColor: '#E8A854',
    rimLightIntensity: 2.3,
    fillLightColor: '#F3D2A6',
    fillLightIntensity: 1.0,
    envIntensity: 1.4,
    exposure: 1.15,
  },
  'natural-daylight': {
    id: 'natural-daylight',
    label: 'Natural Morning',
    subtitle: 'Crisp natural daylight for accurate gemstone hue',
    backgroundHex: '#222730',
    ambientIntensity: 0.65,
    keyLightColor: '#F4F8FF',
    keyLightIntensity: 2.5,
    rimLightColor: '#CFE0FF',
    rimLightIntensity: 1.6,
    fillLightColor: '#E9F0FA',
    fillLightIntensity: 1.45,
    envIntensity: 1.6,
    exposure: 1.1,
  },
};

export const HERO_NECKLACE_ASSET = {
  id: 'aurelia-eternity-necklace',
  name: 'Aurelia Heritage Diamond Haar (Demonstration 3D Asset)',
  glbPath: '/models/aurelia-eternity-necklace.glb',
  provenance: 'Programmatically generated binary GLB demonstration asset (scripts/generate-glb-assets.mjs)',
};
