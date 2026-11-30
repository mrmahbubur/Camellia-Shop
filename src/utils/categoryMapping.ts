import type { ProductCategory } from '../data/catalogRecords.ts';
import type { PartnerStoreOrigin } from './regionProfile.ts';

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
    stores: ['Amazon', 'Shopz BD', 'Star Tech'],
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
    stores: ['Amazon', 'Shopz BD', 'Star Tech'],
    keywords: [
      'headphone',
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
    stores: ['Amazon', 'Shopz BD', 'Star Tech'],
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
      'air fryer'
    ],
    description: 'GaN chargers, MagSafe stands, power banks, power stations, smart lighting, and cooling fans.'
  },
  {
    category: 'Wearables & Smartwatches',
    departmentLabel: 'Wearables & Smartwatches',
    stores: ['Amazon', 'Shopz BD', 'Star Tech', 'Illin BD'],
    keywords: ['watch', 'smartwatch', 'wristwear', 'band', 'chronograph', 'poedagar', 'colmi'],
    description: 'Smartwatches, quartz/digital wristwatches, and fitness wearables.'
  },
  {
    category: 'Office & Workspace',
    departmentLabel: 'Office & Workspace',
    stores: ['Amazon', 'Shopz BD'],
    keywords: [
      'monitor arm',
      'desk mat',
      'desk lamp',
      'laptop stand',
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
    stores: ['Amazon', 'Shopz BD', 'Star Tech'],
    keywords: ['drone', 'trimmer', 'calculator', 'camera', 'gadget', 'flashlight', 'projector'],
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
    category: 'Releva BD Picks',
    departmentLabel: 'Releva BD Picks',
    stores: ['Releva BD'],
    keywords: ['releva'],
    description: 'Releva BD curated storefront products.'
  },
  {
    category: 'BanglaShoppers Beauty',
    departmentLabel: 'BanglaShoppers Beauty',
    stores: ['BanglaShoppers'],
    keywords: ['serum', 'toner', 'sunscreen', 'cleanser', 'skincare', 'cream', 'cosrx', 'beauty'],
    description: 'BanglaShoppers skincare serums, toners, cleansers, creams, and sunscreens.'
  },
  {
    category: 'Illin BD Home & Tech',
    departmentLabel: 'Illin BD Home & Tech',
    stores: ['Illin BD'],
    keywords: ['bedsheet', 'coffee maker', 'toaster', 'soap', 'toothpaste', 'illin', 'home'],
    description: 'Illin BD home essentials, appliances, fans, coffee makers, and watches.'
  },
  {
    category: 'Cloud Hosting & Domains',
    departmentLabel: 'Cloud Hosting & Domains',
    stores: ['ExonHost'],
    keywords: ['hosting', 'nvme', 'wordpress', 'domain', 'vps', 'cloud', 'exonhost'],
    description: 'ExonHost NVMe shared hosting, managed WordPress, VPS, and domain plans.'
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
  if (originStore === 'ExonHost') return 'Cloud Hosting & Domains';
  if (originStore === 'AliExpress') return 'AliExpress Global Picks';
  if (originStore === 'BanglaShoppers') return 'BanglaShoppers Beauty';
  if (originStore === 'Releva BD') return 'Releva BD Picks';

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
  if (originStore === 'Illin BD') return 'Illin BD Home & Tech';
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

const GENERIC_PLACEHOLDER_BRANDS = new Set(['camellia pick', 'amazon partner', 'partner store', 'unknown', '']);

function resolvePreferredBrand(overrideBrand?: string, baseBrand?: string): string {
  const cleanOverride = typeof overrideBrand === 'string' ? overrideBrand.trim() : '';
  const cleanBase = typeof baseBrand === 'string' ? baseBrand.trim() : '';
  const overrideIsGeneric = GENERIC_PLACEHOLDER_BRANDS.has(cleanOverride.toLowerCase());
  const baseIsGeneric = GENERIC_PLACEHOLDER_BRANDS.has(cleanBase.toLowerCase());

  if (cleanOverride && !overrideIsGeneric) return cleanOverride;
  if (cleanBase && !baseIsGeneric) return cleanBase;
  return cleanOverride || cleanBase || 'Camellia Pick';
}

function cleanImageCandidate(val?: string): string {
  return typeof val === 'string' ? val.trim() : '';
}

export function mergeProductWithOverride<TBase extends MergeableProductFields>(
  base: TBase,
  override: Partial<TBase>,
  defaultFallbackImage = ''
): TBase {
  const overrideMain = cleanImageCandidate(override.mainImage);
  const baseMain = cleanImageCandidate(base.mainImage);
  const overrideFallback = cleanImageCandidate(override.fallbackImage);
  const baseFallback = cleanImageCandidate(base.fallbackImage);

  const resolvedMainImage =
    overrideMain || baseMain || overrideFallback || baseFallback || defaultFallbackImage;
  const resolvedFallbackImage =
    overrideFallback || baseFallback || baseMain || overrideMain || defaultFallbackImage;

  const overrideGallery = Array.isArray(override.galleryImages)
    ? override.galleryImages.map((img) => img.trim()).filter(Boolean)
    : [];
  const baseGallery = Array.isArray(base.galleryImages)
    ? base.galleryImages.map((img) => img.trim()).filter(Boolean)
    : [];

  const resolvedGalleryImages =
    overrideGallery.length > 0
      ? overrideGallery
      : overrideMain && overrideMain !== baseMain
      ? [overrideMain]
      : baseGallery.length > 0
      ? baseGallery
      : resolvedMainImage
      ? [resolvedMainImage]
      : [];

  return {
    ...base,
    ...override,
    brand: resolvePreferredBrand(override.brand, base.brand),
    mainImage: resolvedMainImage,
    fallbackImage: resolvedFallbackImage,
    galleryImages: resolvedGalleryImages,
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
