import type {
  DiamondShapeId,
  GemstoneId,
  MetalId,
  SettingId,
} from '@/lib/3d/asset-manifest';

// ============================================================
// COLLECTIONS
// ============================================================

export const COLLECTION_SLUGS = [
  'engagement-rings',
  'diamond-rings',
  'gold-necklaces',
  'bridal-jewellery',
  'earrings',
  'bracelets',
  'bangles',
  'luxury-collections',
] as const;

export type CollectionSlug = (typeof COLLECTION_SLUGS)[number];

export interface CollectionMeta {
  slug: CollectionSlug;
  name: string;
  tagline: string;
  description: string;
}

export const COLLECTIONS: CollectionMeta[] = [
  {
    slug: 'engagement-rings',
    name: 'Engagement Rings',
    tagline: 'Timeless sagai & proposal solitaires',
    description:
      'Refined solitaire and halo silhouettes engineered for luminous brilliance.',
  },
  {
    slug: 'diamond-rings',
    name: 'Diamond Rings',
    tagline: 'Crafted radiance for everyday grace',
    description:
      'Signature pavé and trilogy rings blending modern proportions with Indian craft.',
  },
  {
    slug: 'gold-necklaces',
    name: 'Gold Necklaces',
    tagline: 'Luminous haars and suspended drops',
    description:
      'Articulated gold collars paired with graduated brilliant and pear-cut stones.',
  },
  {
    slug: 'bridal-jewellery',
    name: 'Bridal Jewellery',
    tagline: 'Muhurat & wedding trousseau heirlooms',
    description:
      'Ceremonial bridal suites celebrating Indian wedding heritage with quiet sophistication.',
  },
  {
    slug: 'earrings',
    name: 'Earrings',
    tagline: 'Graceful movement in gold and light',
    description:
      'Cascading chandbalis, drops, and studs balanced for effortless poise.',
  },
  {
    slug: 'bracelets',
    name: 'Bracelets',
    tagline: 'Fluid lines across the wrist',
    description:
      'Supple diamond tennis bracelets designed for festive layering or daily wear.',
  },
  {
    slug: 'bangles',
    name: 'Bangles',
    tagline: 'Sculpted kangan geometry in gold',
    description:
      'Architectural Indian kangans and diamond-set hinged bangles in traditional sizes.',
  },
  {
    slug: 'luxury-collections',
    name: 'Luxury Collections',
    tagline: 'Flagship atelier high-jewellery editions',
    description:
      'Limited showcase pieces uniting rare colour tones and interactive 3D craftsmanship.',
  },
];

// ============================================================
// PRODUCT TYPES
// ============================================================

export interface ProductRecord {
  image: string | string[];
  id: string;
  slug: string;
  sku: string;
  name: string;
  collection: CollectionSlug;
  collectionName: string;
  shortDescription: string;
  description: string;
  priceINR: number;
  stockStatus: 'in_stock' | 'made_to_order' | 'limited_edition';
  stockCount: number;
  isDemoInventory: boolean;
  pricingBasis: 'demonstration-estimate';
  glbPath: string;
  secondaryShapeGlbPath?: string;
  isConfigurableRing: boolean;
  defaultMetal: MetalId;
  availableMetals: MetalId[];
  defaultGemstone: GemstoneId;
  availableGemstones: GemstoneId[];
  defaultShape?: DiamondShapeId;
  defaultSetting?: SettingId;
  availableSizes: string[];
  specifications: {
    label: string;
    value: string;
  }[];
  featured?: boolean;
  tryOnCategory: 'ring' | 'necklace' | 'earring' | 'wrist';
  galleryGradients: string[];
  images: string[];
}

// ============================================================
// DEMONSTRATION PRODUCTS
// ============================================================

export const DEMONSTRATION_PRODUCTS: ProductRecord[] = [
  {
    id: 'aur-eng-001',
    slug: 'aarohi-cathedral-solitaire',
    sku: 'AUR-ENG-001',
    name: 'Aarohi Cathedral Solitaire',
    collection: 'engagement-rings',
    collectionName: 'Engagement Rings',
    shortDescription: 'Elevated four-prong sagai solitaire crafted for uninterrupted light entry.',
    description: 'A quintessential Aurelia proposal ring. The tapered cathedral shank rises gracefully into a four-prong basket, letting you inspect brilliance from all angles in the 3D studio.',
    priceINR: 185000,
    stockStatus: 'made_to_order',
    stockCount: 4,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/ring-solitaire.glb',
    secondaryShapeGlbPath: '/models/gem-round.glb',
    isConfigurableRing: true,
    defaultMetal: 'yellow-gold',
    availableMetals: [
      'yellow-gold',
      'rose-gold',
      'white-gold',
      'platinum',
    ],
    defaultGemstone: 'diamond',
    availableGemstones: ['diamond', 'ruby', 'emerald', 'sapphire'],
    defaultShape: 'round',
    defaultSetting: 'solitaire',
    availableSizes: ['IN-10', 'IN-12', 'IN-14', 'IN-16', 'IN-18'],
    specifications: [
      {
        label: 'Setting Profile',
        value: '4-Prong Cathedral Solitaire',
      },
    ],
    featured: true,
    tryOnCategory: 'ring',
    galleryGradients: ['radial-gradient(...)', 'radial-gradient(...)'],
    image: ['/images/products/Aarohi-Cathedral-Solitaire.jpeg'],
    images: []
  },

  {
    id: 'aur-eng-002',
    slug: 'noor-halo-oval-ring',
    sku: 'AUR-ENG-002',
    name: 'Noor Halo Oval Ring',
    collection: 'engagement-rings',
    collectionName: 'Engagement Rings',
    shortDescription: 'Micro-pavé halo framing an elongated oval centre gemstone.',
    description: 'Designed with a luminous scalloped halo that encircles curved oval or round centre stones, bringing soft ceremonial warmth to modern engagement styling.',
    priceINR: 224000,
    stockStatus: 'in_stock',
    stockCount: 3,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/ring-halo.glb',
    secondaryShapeGlbPath: '/models/gem-oval.glb',
    isConfigurableRing: true,
    defaultMetal: 'rose-gold',
    availableMetals: [
      'yellow-gold',
      'rose-gold',
      'white-gold',
      'platinum',
    ],
    defaultGemstone: 'diamond',
    availableGemstones: ['diamond', 'ruby', 'sapphire'],
    defaultShape: 'oval',
    defaultSetting: 'halo',
    availableSizes: ['IN-10', 'IN-12', 'IN-14', 'IN-16'],
    specifications: [
      {
        label: 'Setting Profile',
        value: 'Circular Scalloped Halo',
      },
    ],
    featured: true,
    tryOnCategory: 'ring',
    galleryGradients: ['radial-gradient(...)', 'radial-gradient(...)'],
    image: ['/images/products/Noor-Halo-Oval-Ring.jpg'],
    images: []
  },

  {
    id: 'aur-dia-003',
    slug: 'tara-trilogy-emerald-ring',
    sku: 'AUR-DIA-003',
    name: 'Tara Trilogy Panna-Cut Ring',
    collection: 'diamond-rings',
    collectionName: 'Diamond Rings',
    shortDescription: 'Three-stone architectural ring showcasing an emerald-cut centre stone.',
    description: 'Tara pairs a step-cut emerald silhouette with calibrated twin side stones seated on a graceful three-stone bridge—equally suited for cocktail evenings and bridal trousseaus.',
    priceINR: 268000,
    stockStatus: 'made_to_order',
    stockCount: 2,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/ring-three-stone.glb',
    secondaryShapeGlbPath: '/models/gem-emerald.glb',
    isConfigurableRing: true,
    defaultMetal: 'yellow-gold',
    availableMetals: ['yellow-gold', 'white-gold', 'platinum'],
    defaultGemstone: 'emerald',
    availableGemstones: ['diamond', 'emerald', 'sapphire'],
    defaultShape: 'emerald-cut',
    defaultSetting: 'three-stone',
    availableSizes: ['IN-12', 'IN-14', 'IN-16', 'IN-18'],
    specifications: [
      {
        label: 'Setting Profile',
        value: 'Symmetrical Three-Stone Bridge',
      },
    ],
    featured: true,
    tryOnCategory: 'ring',
    galleryGradients: ['radial-gradient(...)', 'radial-gradient(...)'],
    image: ['/images/products/Tara-Trilogy-Panna-Cut-Ring.jpg'],
    images: []
  },

  {
    id: 'aur-dia-004',
    slug: 'kavya-pave-diamond-ring',
    sku: 'AUR-DIA-004',
    name: 'Kavya Pavé Diamond Ring',
    collection: 'diamond-rings',
    collectionName: 'Diamond Rings',
    shortDescription: 'Micropavé elements along a delicate, narrow luxury diamond band.',
    description: 'A brilliant contemporary pavé design balancing structural durability with optimal gemstone light entry parameters.',
    priceINR: 195000,
    stockStatus: 'in_stock',
    stockCount: 5,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/ring-pave.glb',
    isConfigurableRing: true,
    defaultMetal: 'white-gold',
    availableMetals: [
      'yellow-gold',
      'rose-gold',
      'white-gold',
      'platinum',
    ],
    defaultGemstone: 'diamond',
    availableGemstones: ['diamond'],
    defaultShape: 'round',
    defaultSetting: 'pave',
    availableSizes: ['IN-10', 'IN-12', 'IN-14', 'IN-16'],
    specifications: [
      {
        label: 'Setting Profile',
        value: 'Micro-Pavé Band Solitaire',
      },
    ],
    tryOnCategory: 'ring',
    galleryGradients: ['radial-gradient(...)'],
    image: ['/images/products/Kavya-Pavé-Diamond-Ring.jpg'],
    images: []
  },

  {
    id: 'aur-neck-005',
    slug: 'aurelia-heritage-diamond-haar',
    sku: 'AUR-NEC-005',
    name: 'Aurelia Heritage Diamond Haar',
    collection: 'gold-necklaces',
    collectionName: 'Gold Necklaces',
    shortDescription: 'Grand layered diamond lace collar with cascading pear drops.',
    description: 'A structural high-jewellery masterpiece. Featuring intricate geometric lace links balancing brilliant micro-settings with elegant tear drops.',
    priceINR: 1850000,
    stockStatus: 'limited_edition',
    stockCount: 1,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/aurelia-eternity-necklace.glb',
    isConfigurableRing: false,
    defaultMetal: 'white-gold',
    availableMetals: ['white-gold', 'platinum'],
    defaultGemstone: 'diamond',
    availableGemstones: ['diamond'],
    availableSizes: ['Standard-Neck'],
    specifications: [
      {
        label: 'Style Profile',
        value: 'Grand Ceremonial Lace Collar',
      },
    ],
    tryOnCategory: 'necklace',
    galleryGradients: ['radial-gradient(...)'],
    image: ['/images/products/Aurelia-Heritage-Diamond-Haar.jpg'],
    images: []
  },

  {
    id: 'aur-brid-006',
    slug: 'rajwada-bridal-manik-haar',
    sku: 'AUR-BRID-006',
    name: 'Rajwada Bridal Manik Haar',
    collection: 'bridal-jewellery',
    collectionName: 'Bridal Jewellery',
    shortDescription: 'Ceremonial antique gold polki set enriched with ruby cabochons.',
    description: 'A deep heritage wedding trousseau heirloom suite celebrating traditional Indian symmetry with exquisite setting techniques.',
    priceINR: 2450000,
    stockStatus: 'limited_edition',
    stockCount: 1,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/aurelia-eternity-necklace.glb',
    isConfigurableRing: false,
    defaultMetal: 'yellow-gold',
    availableMetals: ['yellow-gold'],
    defaultGemstone: 'ruby',
    availableGemstones: ['ruby'],
    availableSizes: ['Adjustable-Choker-String'],
    specifications: [
      {
        label: 'Artisan Technique',
        value: 'Antique Gold Patina & Polki Setting',
      },
    ],
    tryOnCategory: 'necklace',
    galleryGradients: ['radial-gradient(...)'],
    image: ['/images/products/Rajwada-Bridal-Manik-Haar.jpg'],
    images: []
  },

  {
    id: 'aur-ear-007',
    slug: 'chandni-pear-drop-earrings',
    sku: 'AUR-EAR-007',
    name: 'Chandni Pear Drop Earrings',
    collection: 'earrings',
    collectionName: 'Earrings',
    shortDescription: 'Brilliant pear-cut statement drops suspended on diamond chains.',
    description: 'Fluid chandelier drops catching light with every movement, securely mounted on a strong platinum structural link layer.',
    priceINR: 320000,
    stockStatus: 'in_stock',
    stockCount: 3,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/earring-drop.glb',
    isConfigurableRing: false,
    defaultMetal: 'platinum',
    availableMetals: ['white-gold', 'platinum'],
    defaultGemstone: 'diamond',
    availableGemstones: ['diamond', 'sapphire'],
    availableSizes: ['Standard-Ear-Post'],
    specifications: [
      {
        label: 'Drop Mechanism',
        value: 'Articulated Platinum Chain Link',
      },
    ],
    tryOnCategory: 'earring',
    galleryGradients: ['radial-gradient(...)'],
    image: ['/images/products/Chandni-Pear-Drop-Earrings.jpg'],
    images: []
  },

  {
    id: 'aur-brace-008',
    slug: 'meera-diamond-tennis-bracelet',
    sku: 'AUR-BRACE-008',
    name: 'Meera Diamond Tennis Bracelet',
    collection: 'bracelets',
    collectionName: 'Bracelets',
    shortDescription: 'Endless uniform alignment of round brilliant-cut diamonds.',
    description: 'A supple, premium fluid wrist layout crafted for daily elegant layering and exceptional light reflection parameters.',
    priceINR: 420000,
    stockStatus: 'in_stock',
    stockCount: 6,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/bracelet-tennis.glb',
    isConfigurableRing: false,
    defaultMetal: 'white-gold',
    availableMetals: [
      'yellow-gold',
      'rose-gold',
      'white-gold',
      'platinum',
    ],
    defaultGemstone: 'diamond',
    availableGemstones: ['diamond'],
    availableSizes: ['6.5-IN', '7.0-IN', '7.5-IN'],
    specifications: [
      {
        label: 'Clasp Engineering',
        value: 'Double-Secured Tongue & Groove Safety Lock',
      },
    ],
    tryOnCategory: 'wrist',
    galleryGradients: ['radial-gradient(...)'],
    image: ['/images/products/Meera-Diamond-Tennis-Bracelet.jpg'],
    images: []
  },

  {
    id: 'aur-bang-009',
    slug: 'kangan-sculpted-gold-bangle',
    sku: 'AUR-BANG-009',
    name: 'Kangan Sculpted Gold Bangle',
    collection: 'bangles',
    collectionName: 'Bangles',
    shortDescription: 'Architectural traditional gold kangan with deep relief linework.',
    description: 'Hinged design celebrating ancient sculpting geometry in an authentic 22k matte gold luxury finish framework.',
    priceINR: 580000,
    stockStatus: 'made_to_order',
    stockCount: 2,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/bangle-sculpted.glb',
    isConfigurableRing: false,
    defaultMetal: 'yellow-gold',
    availableMetals: ['yellow-gold'],
    defaultGemstone: 'diamond',
    availableGemstones: ['diamond'],
    availableSizes: ['2-4', '2-6', '2-8'],
    specifications: [
      {
        label: 'Hinged Mechanism',
        value: 'Hidden Screw Rivet Safety Assembly',
      },
    ],
    tryOnCategory: 'wrist',
    galleryGradients: ['radial-gradient(...)'],
    image: ['/images/products/Kangan-Sculpted-Gold-Bangle.jpg'],
    images: []
  },

  {
    id: 'aur-lux-010',
    slug: 'neelam-royal-atelier-edition',
    sku: 'AUR-LUX-010',
    name: 'Neelam Royal Atelier Edition Ring',
    collection: 'luxury-collections',
    collectionName: 'Luxury Collections',
    shortDescription: 'Flagship cushion-cut royal blue sapphire set in deep micropavé.',
    description: 'An elite signature collector piece uniting deep color sapphire fire with pristine platinum PBR material layouts.',
    priceINR: 1250000,
    stockStatus: 'limited_edition',
    stockCount: 1,
    isDemoInventory: true,
    pricingBasis: 'demonstration-estimate',
    glbPath: '/models/ring-halo.glb',
    isConfigurableRing: false,
    defaultMetal: 'platinum',
    availableMetals: ['platinum'],
    defaultGemstone: 'sapphire',
    availableGemstones: ['sapphire'],
    availableSizes: ['IN-12', 'IN-14', 'IN-16'],
    specifications: [
      {
        label: 'Gemstone Weight',
        value: '4.5 Carat Vivid Royal Blue (Unheated)',
      },
    ],
    tryOnCategory: 'ring',
    galleryGradients: ['radial-gradient(...)'],
    image: ['/images/products/Neelam-Royal-Atelier-Edition.jpg'],
    images: []
  },
];

export function getProductBySlug(slug: string) {
  return DEMONSTRATION_PRODUCTS.find(
    (product) => product.slug === slug
  );
}