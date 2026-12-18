import type { ProductCategory } from '../data/catalogRecords.ts';
import type { PartnerStoreOrigin } from './regionProfile.ts';
import { resolveProductImages, sanitizeImageUrl } from './imageFallback.ts';

export type ActiveProductCategory = Exclude<ProductCategory, 'All Departments (Mega Store)'>;

export interface ProductCategoryDefinition {
  category: ActiveProductCategory;
  departmentLabel: string;
  stores: PartnerStoreOrigin[];
  keywords: string[];
  description: string;
}

export const PRODUCT_CATEGORY_DEFINITIONS: readonly ProductCategoryDefinition[] = [
  {
    category: 'Amazon Fashion & Jewelry',
    departmentLabel: 'Amazon Fashion & Jewelry',
    stores: ['Amazon'],
    keywords: [
      'dress',
      'sweater',
      'cardigan',
      'knit',
      'jeans',
      'shirt',
      'blouse',
      'top',
      'leggings',
      'tights',
      'boots',
      'shoes',
      'heel',
      'necklace',
      'ring',
      'bracelet',
      'earring',
      'jewelry',
      'fashion',
      'apparel'
    ],
    description:
      'Amazon dresses, sweaters, knitwear, tops, jeans, footwear, beauty, necklaces, rings, bracelets, and jewelry.'
  },
  {
    category: 'Computers & Accessories',
    departmentLabel: 'Computers & Accessories',
    stores: ['Amazon', 'Shopz BD', 'Star Tech', 'TechDeal BD'],
    keywords: [
      'laptop',
      'monitor',
      'keyboard',
      'mouse',
      'dock',
      'ssd',
      'gpu',
      'motherboard',
      'router',
      'webcam',
      'computer',
      'pc'
    ],
    description: 'Laptops, monitors, mice, keyboards, USB-C docks, SSDs, and PC peripherals.'
  },
  {
    category: 'Audio & Headphones',
    departmentLabel: 'Audio & Headphones',
    stores: ['Amazon', 'Shopz BD', 'Star Tech', 'TechDeal BD'],
    keywords: [
      'headphone',
      'headset',
      'earbud',
      'earphone',
      'speaker',
      'microphone',
      'mic',
      'audio',
      'soundbar',
      'tws'
    ],
    description: 'Headphones, earbuds, speakers, microphones, and studio audio hardware.'
  },
  {
    category: 'Smart Home & Power',
    departmentLabel: 'Smart Home & Power',
    stores: ['Amazon', 'Shopz BD', 'Star Tech', 'TechDeal BD'],
    keywords: [
      'charger',
      'power bank',
      'powerbank',
      'power station',
      'ups',
      'gan',
      'magsafe',
      'smart home',
      'fan',
      'bulb',
      'light bulb',
      'flashlight',
      'insect',
      'air fryer'
    ],
    description: 'GaN chargers, MagSafe stands, power banks, power stations, smart lighting, and cooling fans.'
  },
  {
    category: 'Wearables & Smartwatches',
    departmentLabel: 'Wearables & Smartwatches',
    stores: ['Amazon', 'Shopz BD', 'Star Tech', 'TechDeal BD', 'Illin BD'],
    keywords: [
      'watch',
      'smartwatch',
      'smart watch',
      'wristwear',
      'band',
      'chronograph',
      'poedagar',
      'colmi',
      'skmei',
      'curren',
      'naviforce',
      'olevs',
      'zeblaze',
      'casio f-91',
      'casio a'
    ],
    description: 'Smartwatches, quartz/digital wristwatches, and fitness wearables.'
  },
  {
    category: 'Office & Workspace',
    departmentLabel: 'Office & Workspace',
    stores: ['Amazon', 'Shopz BD', 'TechDeal BD'],
    keywords: [
      'monitor arm',
      'desk mat',
      'desk lamp',
      'clip lamp',
      'table lamp',
      'photographic lighting',
      'laptop stand',
      'calculator',
      'stand mixer',
      'ergonomic',
      'workspace',
      'office',
      'tripod',
      'stand'
    ],
    description: 'Ergonomic monitor arms, desk mats, desk lamps, laptop stands, and desk accessories.'
  },
  {
    category: 'Electronics & Gadgets',
    departmentLabel: 'Electronics & Gadgets',
    stores: ['Amazon', 'Shopz BD', 'Star Tech', 'TechDeal BD'],
    keywords: [
      'drone',
      'trimmer',
      'shaver',
      'cooler',
      'lens',
      'tv box',
      'mobiles',
      'hand tool',
      'camera',
      'gadget',
      'projector'
    ],
    description: 'General consumer electronics, drones, trimmers, calculators, and camera gear.'
  },
  {
    category: 'Shopz BD Tech Deals',
    departmentLabel: 'Shopz BD Tech Deals',
    stores: ['Shopz BD'],
    keywords: ['shopz', 'tech deal', 'appliance', 'kettle', 'blender', 'kitchen'],
    description: 'Shopz BD catalog products when not mapped to a specialized hardware category.'
  },
  {
    category: 'Star Tech BD Gadgets',
    departmentLabel: 'Star Tech BD Gadgets',
    stores: ['Star Tech'],
    keywords: ['startech', 'star tech', 'ryzen', 'geforce', 'gaming pc'],
    description: 'Star Tech laptops, PC components, monitors, drones, smartwatches, and accessories.'
  },
  {
    category: 'TechDeal BD Hardware',
    departmentLabel: 'TechDeal BD Hardware',
    stores: ['TechDeal BD'],
    keywords: ['techdeal', 'tech deal', 'mikrotik', 'tp-link', 'printer', 'scanner', 'router', 'switch'],
    description:
      'TechDeal BD computer peripherals, networking routers & switches, office equipment, and mobile accessories.'
  },
  {
    category: 'Releva BD Picks',
    departmentLabel: 'Releva BD Picks',
    stores: ['Releva BD'],
    keywords: ['releva'],
    description: 'Releva BD curated storefront products.'
  },
  {
    category: 'Illin BD Home & Tech',
    departmentLabel: 'Illin BD Home & Tech',
    stores: ['Illin BD'],
    keywords: ['bedsheet', 'coffee maker', 'toaster', 'soap', 'toothpaste', 'illin', 'home'],
    description: 'Illin BD home essentials, appliances, fans, coffee makers, and watches.'
  },
  {
    category: 'Shop in Shop Picks',
    departmentLabel: 'Shop in Shop Picks',
    stores: ['Shop in Shop'],
    keywords: [
      'shop in shop',
      'shopinshop',
      'grooming',
      'perfume',
      'deo',
      'fragrance',
      'makeup',
      'diabetic',
      'travel gadget'
    ],
    description:
      "Shop in Shop Bangladesh men's grooming, perfumes, home fragrances, women's makeup, diabetic-friendly foods, and travel gadgets."
  },
  {
    category: 'Clothxtra Kids & Baby',
    departmentLabel: 'Clothxtra Kids & Baby',
    stores: ['Clothxtra'],
    keywords: [
      'clothxtra',
      'toddler',
      'baby',
      'kids winter',
      'hoodie',
      'sweatshirt',
      'flare pants',
      'kuromi',
      'bluey',
      'hello kitty',
      'frozen'
    ],
    description:
      'Clothxtra Bangladesh toddler clothes, baby clothes, and kids winter hoodies, sweatshirts, flare pants, and outfit sets.'
  },
  {
    category: 'Fabrilife Winterwear',
    departmentLabel: 'Fabrilife Winterwear',
    stores: ['Fabrilife'],
    keywords: [
      'fabrilife',
      'winterwear',
      'hoodie',
      'sweatshirt',
      'windbreaker',
      'jacket',
      'kurti',
      'palazzo',
      'tunic',
      'salwar kameez',
      'full sleeve'
    ],
    description:
      'Fabrilife Bangladesh men, women, and kids winter hoodies, sweatshirts, jackets, full-sleeve tees, kurti sets, and palazzos.'
  },
  {
    category: 'AliExpress Global Picks',
    departmentLabel: 'AliExpress Global Picks',
    stores: ['AliExpress'],
    keywords: ['aliexpress', 'global pick', 'toys', 'womens clothing'],
    description: 'AliExpress jewelry, beauty, toys, and women clothing category picks.'
  }
];

export const VALID_PRODUCT_CATEGORIES = new Set<ActiveProductCategory>(
  PRODUCT_CATEGORY_DEFINITIONS.map((def) => def.category)
);

export const PRODUCT_CATEGORY_MAPPING_RULES: readonly string[] = PRODUCT_CATEGORY_DEFINITIONS.map(
  (def) => `${def.category} -> ${def.description}`
);

function matchesDefinitionKeywords(haystack: string, keywords: string[]): boolean {
  return keywords.some((kw) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}`, 'i').test(haystack);
  });
}

export function inferShopzSubCategory(title: string): string {
  const t = title.toLowerCase();
  if (/(earbud|tws|airbud|airpod)/.test(t)) return 'Wireless Earbuds';
  if (/(iem|earphone|in-ear|neckband)/.test(t)) return 'Earphones & IEM';
  if (/(headphone|headset)/.test(t)) return 'Headphones & Headsets';
  if (/(speaker|soundbar)/.test(t)) return 'Bluetooth Speakers';
  if (/(microphone|mic |lavalier|sound card|audio mixer)/.test(t)) return 'Microphones & Studio';
  if (/(smartwatch|smart watch|watch|band )/.test(t)) return 'Smartwatches & Watches';
  if (/(power bank|powerbank|ups|mini dc)/.test(t)) return 'Power Banks & Mini UPS';
  if (/(charger|charging|adapter|cable|hub|dock|usb-c|type-c|card reader|splitter)/.test(t)) {
    return 'Chargers, Cables & Hubs';
  }
  if (/(fan|cooler|radiator|air cooler)/.test(t)) return 'Cooling & Portable Fans';
  if (/(lamp|light|bulb|flashlight|torch|ring light|studio box)/.test(t)) return 'Lighting & Lamps';
  if (/(tripod|gimbal|selfie|monopod|holder|mount|stand)/.test(t)) return 'Stands, Tripods & Mounts';
  if (/(trimmer|shaver|hair dryer|grooming|razor)/.test(t)) return 'Grooming & Trimmers';
  if (/(mouse|keyboard|gamepad|controller|laptop|webcam|monitor|ssd|router|wifi|projector)/.test(t)) {
    return 'Computers & Peripherals';
  }
  if (/(kettle|coffee|toaster|blender|chopper|faucet|dryer|humidifier|massager|iron|scale|dispenser)/.test(t)) {
    return 'Home & Kitchen Appliances';
  }
  if (/(badminton|racket|shuttle|yoga|dumbbell|fitness)/.test(t)) return 'Sports & Fitness';
  if (/(cream|serum|oil|soap|perfume|beauty|skincare)/.test(t)) return 'Beauty & Personal Care';
  return 'Tech & Lifestyle Deals';
}

export function mapCsvCategoryToStoreCategory(
  csvCategory: string,
  title: string,
  originStore: PartnerStoreOrigin = 'Shopz BD'
): ActiveProductCategory {
  if (originStore === 'Clothxtra') return 'Clothxtra Kids & Baby';
  if (originStore === 'Fabrilife') return 'Fabrilife Winterwear';
  const cat = csvCategory.toLowerCase();
  const name = title.toLowerCase();

  if (
    cat.includes('earbud') ||
    cat.includes('headset') ||
    cat.includes('headphone') ||
    cat.includes('speaker') ||
    cat.includes('microphone') ||
    name.includes('earbud') ||
    name.includes('earphone') ||
    name.includes('headphone') ||
    name.includes('microphone') ||
    name.includes('speaker')
  ) {
    return 'Audio & Headphones';
  }

  if (
    cat.includes('watch') ||
    name.includes('smartwatch') ||
    name.includes('smart watch') ||
    name.includes('casio f-91') ||
    name.includes('casio a') ||
    name.includes('skmei') ||
    name.includes('curren') ||
    name.includes('naviforce') ||
    name.includes('olevs') ||
    name.includes('zeblaze') ||
    name.includes('colmi')
  ) {
    return 'Wearables & Smartwatches';
  }

  if (
    cat.includes('laptop stand') ||
    cat.includes('calculator') ||
    cat.includes('table lamp') ||
    cat.includes('tripod') ||
    cat.includes('photographic lighting') ||
    cat.includes('stand mixer') ||
    name.includes('tripod') ||
    name.includes('laptop stand') ||
    name.includes('desk lamp') ||
    name.includes('clip lamp')
  ) {
    return 'Office & Workspace';
  }

  if (
    cat.includes('light bulb') ||
    cat.includes('flashlight') ||
    cat.includes('fan') ||
    cat.includes('insect') ||
    name.includes('power bank') ||
    name.includes('flashlight') ||
    name.includes('fan') ||
    name.includes('bulb')
  ) {
    return 'Smart Home & Power';
  }

  if (
    cat.includes('shaver') ||
    cat.includes('trimmer') ||
    cat.includes('cooler') ||
    cat.includes('lens') ||
    cat.includes('tv box') ||
    cat.includes('mobiles') ||
    cat.includes('hand tool')
  ) {
    return 'Electronics & Gadgets';
  }

  if (originStore === 'Shopz BD') return 'Shopz BD Tech Deals';
  if (originStore === 'Shop in Shop') return 'Shop in Shop Picks';
  if (originStore === 'TechDeal BD') return 'TechDeal BD Hardware';
  return mapProductCategoryForStore(csvCategory, title, csvCategory, originStore);
}

export function mapProductCategoryForStore(
  rawCategory: unknown,
  title: string,
  department: unknown,
  originStore: PartnerStoreOrigin
): ActiveProductCategory {
  if (
    typeof rawCategory === 'string' &&
    VALID_PRODUCT_CATEGORIES.has(rawCategory as ActiveProductCategory)
  ) {
    return rawCategory as ActiveProductCategory;
  }
  if (originStore === 'AliExpress') return 'AliExpress Global Picks';
  if (originStore === 'Releva BD') return 'Releva BD Picks';
  if (originStore === 'Clothxtra') return 'Clothxtra Kids & Baby';
  if (originStore === 'Fabrilife') return 'Fabrilife Winterwear';

  const haystack = `${title} ${typeof department === 'string' ? department : ''} ${
    typeof rawCategory === 'string' ? rawCategory : ''
  }`.toLowerCase();

  if (originStore === 'Amazon') {
    const fashionDef = PRODUCT_CATEGORY_DEFINITIONS.find(
      (d) => d.category === 'Amazon Fashion & Jewelry'
    );
    if (fashionDef && matchesDefinitionKeywords(haystack, fashionDef.keywords)) {
      return 'Amazon Fashion & Jewelry';
    }
  }

  for (const cat of [
    'Wearables & Smartwatches',
    'Audio & Headphones',
    'Office & Workspace',
    'Computers & Accessories',
    'Smart Home & Power'
  ] as const) {
    const def = PRODUCT_CATEGORY_DEFINITIONS.find((d) => d.category === cat);
    if (def && matchesDefinitionKeywords(haystack, def.keywords)) {
      return def.category;
    }
  }

  if (originStore === 'Shopz BD') return 'Shopz BD Tech Deals';
  if (originStore === 'Star Tech') return 'Star Tech BD Gadgets';
  if (originStore === 'TechDeal BD') return 'TechDeal BD Hardware';
  if (originStore === 'Illin BD') return 'Illin BD Home & Tech';
  if (originStore === 'Shop in Shop') return 'Shop in Shop Picks';
  return 'Electronics & Gadgets';
}

export function enrichProductCategoryMetadata(input: {
  rawCategory?: unknown;
  title: string;
  department?: unknown;
  originStore: PartnerStoreOrigin;
}): { category: ActiveProductCategory; department: string } {
  const category = mapProductCategoryForStore(
    input.rawCategory,
    input.title,
    input.department,
    input.originStore
  );
  const def = PRODUCT_CATEGORY_DEFINITIONS.find((d) => d.category === category);
  const rawDept = typeof input.department === 'string' ? input.department.trim() : '';
  return {
    category,
    department: rawDept || def?.departmentLabel || category
  };
}

export interface MergeableProductFields {
  id: string;
  title: string;
  brand?: string;
  category?: string;
  department?: string;
  originStore?: PartnerStoreOrigin;
  mainImage?: string;
  fallbackImage?: string;
  galleryImages?: string[];
  imageIsIllustrative?: boolean;
  csvCategory?: string;
  sourceType?: 'linked-shop' | 'uploaded-csv';
  nativePrice?: number;
  nativeCurrency?: 'USD' | 'BDT';
  priceStatus?: 'reference' | 'live-at-partner';
  urlKind?: 'product' | 'portal' | 'category';
  highlights?: string[];
  specs?: { label: string; value: string }[];
  tags?: string[];
}

export interface PriceBadgeOverrideInput {
  price?: number;
  originalPrice?: number;
  badge?: string;
}

const GENERIC_PLACEHOLDER_BRANDS = new Set([
  'camellia pick',
  'amazon partner',
  'partner store',
  'unknown',
  ''
]);

function resolvePreferredBrand(overrideBrand?: string, baseBrand?: string): string {
  const cleanOverride = typeof overrideBrand === 'string' ? overrideBrand.trim() : '';
  const cleanBase = typeof baseBrand === 'string' ? baseBrand.trim() : '';
  const overrideIsGeneric = GENERIC_PLACEHOLDER_BRANDS.has(cleanOverride.toLowerCase());
  const baseIsGeneric = GENERIC_PLACEHOLDER_BRANDS.has(cleanBase.toLowerCase());

  if (cleanOverride && !overrideIsGeneric) return cleanOverride;
  if (cleanBase && !baseIsGeneric) return cleanBase;
  return cleanOverride || cleanBase || 'Camellia Pick';
}

export function mergeProductWithOverride<TBase extends MergeableProductFields>(
  base: TBase,
  override: Partial<TBase>,
  defaultFallbackImage = ''
): TBase {
  const overrideMain = sanitizeImageUrl(override.mainImage) || '';
  const baseMain = sanitizeImageUrl(base.mainImage) || '';
  const overrideFallback = sanitizeImageUrl(override.fallbackImage) || '';
  const baseFallback = sanitizeImageUrl(base.fallbackImage) || '';

  const overrideGallery = Array.isArray(override.galleryImages)
    ? override.galleryImages.map((img) => sanitizeImageUrl(img)).filter((img): img is string => Boolean(img))
    : [];
  const baseGallery = Array.isArray(base.galleryImages)
    ? base.galleryImages.map((img) => sanitizeImageUrl(img)).filter((img): img is string => Boolean(img))
    : [];

  const resolvedImages = resolveProductImages({
    primaryImage: overrideMain || baseMain,
    fallbackImage: overrideFallback || baseFallback,
    defaultFallback: defaultFallbackImage,
    galleryImages:
      overrideGallery.length > 0
        ? overrideGallery
        : overrideMain && overrideMain !== baseMain
        ? [overrideMain]
        : baseGallery
  });

  const resolvedOriginStore = override.originStore || base.originStore;
  const resolvedTitle =
    typeof override.title === 'string' && override.title.trim()
      ? override.title.trim()
      : base.title;
  const enrichedCategory = resolvedOriginStore
    ? enrichProductCategoryMetadata({
        rawCategory: override.category || base.category,
        title: resolvedTitle,
        department: override.department || base.department,
        originStore: resolvedOriginStore
      })
    : undefined;

  return {
    ...base,
    ...override,
    title: resolvedTitle,
    ...(enrichedCategory
      ? {
          category: enrichedCategory.category,
          department: enrichedCategory.department
        }
      : {}),
    brand: resolvePreferredBrand(override.brand, base.brand),
    mainImage: resolvedImages.mainImage,
    fallbackImage: resolvedImages.fallbackImage,
    galleryImages: resolvedImages.galleryImages,
    imageIsIllustrative:
      typeof override.imageIsIllustrative === 'boolean'
        ? override.imageIsIllustrative
        : base.imageIsIllustrative,
    csvCategory: override.csvCategory || base.csvCategory,
    sourceType: override.sourceType || base.sourceType,
    nativePrice: override.nativePrice ?? base.nativePrice,
    nativeCurrency: override.nativeCurrency || base.nativeCurrency,
    priceStatus: override.priceStatus || base.priceStatus,
    urlKind: override.urlKind || base.urlKind,
    highlights:
      Array.isArray(override.highlights) && override.highlights.length > 0
        ? override.highlights
        : base.highlights,
    specs:
      Array.isArray(override.specs) && override.specs.length > 0 ? override.specs : base.specs,
    tags: Array.isArray(override.tags) && override.tags.length > 0 ? override.tags : base.tags
  };
}

const MAX_PRICE_OVERRIDE_AMOUNT = 1_000_000;
const MAX_BADGE_LENGTH = 48;
const MAX_PRICE_OVERRIDES = 2000;
const FORBIDDEN_OVERRIDE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeOverrideProductId(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 128) return undefined;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return undefined;
  if (FORBIDDEN_OVERRIDE_KEYS.has(trimmed)) return undefined;
  return trimmed;
}

function sanitizeOverrideBadge(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const stripped = raw
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001f\u007f<>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_BADGE_LENGTH)
    .trim();
  return stripped || undefined;
}

export function sanitizePriceBadgeOverride(raw: unknown): PriceBadgeOverrideInput | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const candidate = raw as {
    price?: unknown;
    originalPrice?: unknown;
    badge?: unknown;
  };
  const clean: PriceBadgeOverrideInput = {};

  if (
    typeof candidate.price === 'number' &&
    Number.isFinite(candidate.price) &&
    candidate.price >= 0 &&
    candidate.price <= MAX_PRICE_OVERRIDE_AMOUNT
  ) {
    clean.price = Number(candidate.price.toFixed(2));
  }
  if (
    typeof candidate.originalPrice === 'number' &&
    Number.isFinite(candidate.originalPrice) &&
    candidate.originalPrice > 0 &&
    candidate.originalPrice <= MAX_PRICE_OVERRIDE_AMOUNT
  ) {
    const roundedOrig = Number(candidate.originalPrice.toFixed(2));
    if (clean.price === undefined || roundedOrig > clean.price) {
      clean.originalPrice = roundedOrig;
    }
  }
  const cleanBadge = sanitizeOverrideBadge(candidate.badge);
  if (cleanBadge) {
    clean.badge = cleanBadge;
  }

  if (clean.price === undefined && clean.originalPrice === undefined && clean.badge === undefined) {
    return undefined;
  }
  return clean;
}

export function normalizePriceOverrideMap(
  raw: unknown
): Record<string, PriceBadgeOverrideInput> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result = Object.create(null) as Record<string, PriceBadgeOverrideInput>;
  let count = 0;
  for (const key of Object.keys(raw as Record<string, unknown>)) {
    if (count >= MAX_PRICE_OVERRIDES) break;
    const cleanId = sanitizeOverrideProductId(key);
    if (!cleanId) continue;
    const cleanOv = sanitizePriceBadgeOverride((raw as Record<string, unknown>)[key]);
    if (cleanOv) {
      result[cleanId] = cleanOv;
      count++;
    }
  }
  return { ...result };
}

export function mergePriceOverridePatches(
  currentMap: Record<string, PriceBadgeOverrideInput>,
  patches: Array<{
    productId?: unknown;
    price?: unknown;
    originalPrice?: unknown;
    badge?: unknown;
  }>
): Record<string, PriceBadgeOverrideInput> {
  const next = normalizePriceOverrideMap(currentMap);
  if (!Array.isArray(patches)) return next;

  for (const patch of patches) {
    const id = sanitizeOverrideProductId(patch?.productId);
    if (!id) continue;
    if (!(id in next) && Object.keys(next).length >= MAX_PRICE_OVERRIDES) continue;
    const cleanOv = sanitizePriceBadgeOverride(patch);
    if (!cleanOv) continue;
    const combined = sanitizePriceBadgeOverride({
      ...(Object.hasOwn(next, id) ? next[id] : undefined),
      ...cleanOv
    });
    if (combined) {
      next[id] = combined;
    }
  }
  return next;
}

export function applyPriceAndBadgeOverride<
  T extends { price: number; originalPrice?: number; badge?: string }
>(item: T, override?: PriceBadgeOverrideInput | null): T {
  const cleanOverride = sanitizePriceBadgeOverride(override);
  if (!cleanOverride) return item;

  const nextPrice = cleanOverride.price !== undefined ? cleanOverride.price : item.price;
  const candidateOrig =
    cleanOverride.originalPrice !== undefined ? cleanOverride.originalPrice : item.originalPrice;
  const nextOrig =
    typeof candidateOrig === 'number' && Number.isFinite(candidateOrig) && candidateOrig > nextPrice
      ? candidateOrig
      : undefined;

  return {
    ...item,
    price: nextPrice,
    originalPrice: nextOrig,
    badge: cleanOverride.badge || item.badge
  };
}
