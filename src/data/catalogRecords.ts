import type { PartnerStoreOrigin } from '../utils/regionProfile.ts';
import {
  inferShopzSubCategory,
  mapCsvCategoryToStoreCategory
} from '../utils/categoryMapping.ts';
import { sanitizeImageUrl } from '../utils/imageFallback.ts';
import startechBulkCatalogRaw from './startechBulkCatalog.json' with { type: 'json' };
import startechAppliancesCatalogRaw from './startechAppliancesCatalog.json' with { type: 'json' };
import relevaCatalogRaw from './relevaCatalog.json' with { type: 'json' };
import shopzScrapedCatalogRaw from './shopzScrapedCatalog.json' with { type: 'json' };
import amazonCsvCatalogRaw from './amazonCsvCatalog.json' with { type: 'json' };
import shopInShopCatalogRaw from './shopInShopCatalog.json' with { type: 'json' };
import clothxtraCatalogRaw from './clothxtraCatalog.json' with { type: 'json' };
import techdealCatalogRaw from './techdealCatalog.json' with { type: 'json' };
import fabrilifeCatalogRaw from './fabrilifeCatalog.json' with { type: 'json' };
import productImageManifestRaw from './productImageManifest.json' with { type: 'json' };

const RECORD_IMAGE_MANIFEST = productImageManifestRaw as Record<string, string>;

export function withRecordFallbackImage(record: CatalogRecord): CatalogRecord {
  const existing = sanitizeImageUrl(record.fallbackImage);
  const manifestPath = sanitizeImageUrl(RECORD_IMAGE_MANIFEST[record.id]);
  const fallbackImage = existing || manifestPath;
  if (!fallbackImage || fallbackImage === record.fallbackImage) {
    return record;
  }
  return {
    ...record,
    fallbackImage
  };
}

export type ProductCategory =
  | 'All Departments (Mega Store)'
  | 'Electronics & Gadgets'
  | 'Computers & Accessories'
  | 'Audio & Headphones'
  | 'Smart Home & Power'
  | 'Wearables & Smartwatches'
  | 'Office & Workspace'
  | 'Amazon Fashion & Jewelry'
  | 'Shopz BD Tech Deals'
  | 'Releva BD Picks'
  | 'Illin BD Home & Tech'
  | 'Star Tech BD Gadgets'
  | 'TechDeal BD Hardware'
  | 'Shop in Shop Picks'
  | 'Clothxtra Kids & Baby'
  | 'Fabrilife Winterwear'
  | 'AliExpress Global Picks';

export type ImageKey =
  | 'mouse'
  | 'screenbar'
  | 'headphones'
  | 'magsafe'
  | 'monitorArm'
  | 'deskMat'
  | 'headphoneStand'
  | 'heroWorkspace'
  | 'growthBundle';

export interface CatalogRecord {
  id: string;
  asin?: string;
  title: string;
  brand: string;
  category: Exclude<ProductCategory, 'All Departments (Mega Store)'>;
  department: string;
  csvCategory?: string;
  sourceType: 'linked-shop' | 'uploaded-csv';
  nativePrice?: number;
  nativeCurrency?: 'USD' | 'BDT';
  price: number;
  priceStatus: 'reference' | 'live-at-partner';
  originalPrice?: number;
  nativeOriginalPrice?: number;
  badge?: string;
  primeEligible: boolean;
  deliveryEstimate: string;
  affiliateUrl: string;
  urlKind: 'product' | 'portal' | 'category';
  imageKey: ImageKey;
  secondaryImageKey: ImageKey;
  externalImageUrl?: string;
  fallbackImage?: string;
  imageIsIllustrative: boolean;
  description: string;
  highlights: string[];
  specs: { label: string; value: string }[];
  originStore: PartnerStoreOrigin;
  tags: string[];
}

export const AMAZON_ASSOCIATE_TAG = 'mrxshahin06-20';
export const AMAZON_LINK_ID = 'f69ce6631cea5fb5a49ce7ba4d3968b6';
export const AMAZON_AFFILIATE_URL = 'https://link.amazon/B08HHSrsG';
export const AMAZON_STORE_URL = AMAZON_AFFILIATE_URL;
export const AMAZON_LINK_SHORT = AMAZON_AFFILIATE_URL;
export const SHOPZ_REF_BASE = 'https://www.shopz.com.bd/?ref=mahbubur-rahman-shahin';
export const SHOPZ_PRODUCTS_REF_URL = 'https://www.shopz.com.bd/products?ref=mahbubur-rahman-shahin';
export const ILLIN_AFFILIATE_URL = 'https://www.illin.com.bd/40989';
export const STARTECH_TRACKING_PARAM = '6ad935b5df200';
export const STARTECH_AFFILIATE_URL = `https://www.startech.com.bd/?tracking=${STARTECH_TRACKING_PARAM}`;
export const TECHDEAL_TRACKING_PARAM = '3pKFuneOOho3N5ARAsBkJrFWrSOeslXIVxZaio04aaGlcNwjIOcpdGk8is8dhha9';
export const TECHDEAL_AFFILIATE_URL = `https://www.techdeal.com.bd/?tracking=${TECHDEAL_TRACKING_PARAM}`;
export const SHOPINSHOP_SCA_REF = '12884666.EPNTHAopxisE';
export const SHOPINSHOP_AFFILIATE_URL = `https://shopinshop.com.bd/?sca_ref=${SHOPINSHOP_SCA_REF}`;
export const CLOTHXTRA_TRACKING_PARAM = '2uWlVcQBQO';
export const CLOTHXTRA_AFFILIATE_URL = 'https://clothxtra.com/mrs';
export const FABRILIFE_TRACKING_PARAM = 'MRXSHAHIN1';
export const FABRILIFE_AFFILIATE_URL = 'https://fabrilife.com/r/MRXSHAHIN1';
export const ALIEXPRESS_JEWELRY_URL = 'https://s.click.aliexpress.com/e/_c4oqIjxj';
export const ALIEXPRESS_BEAUTY_URL = 'https://s.click.aliexpress.com/e/_c4W9fhKh';
export const ALIEXPRESS_TOYS_URL = 'https://s.click.aliexpress.com/e/_c3Nx9xUl';
export const ALIEXPRESS_WOMENS_CLOTHING_URL = 'https://s.click.aliexpress.com/e/_c3JF9Ep7';
export const ALIEXPRESS_AFFILIATE_URL = ALIEXPRESS_JEWELRY_URL;
export const RELEVA_HOME_URL = 'https://releva.com.bd/';
export const RELEVA_TRACKING_PARAM = 'J64O1CC92FJNsi3ogTGcx7H9139T4GCUmIqKFO6igVEE9EOWpPe6bYY053BwALrR';

export function buildAmazonAsinUrl(_asin?: string): string {
  return AMAZON_AFFILIATE_URL;
}

export function buildRelevaProductUrl(productId: number): string {
  return `https://releva.com.bd/index.php?route=product/product&product_id=${productId}&tracking=${RELEVA_TRACKING_PARAM}`;
}

export function isRelevaSpecificProductUrl(
  rawUrl: string,
  urlKind?: 'product' | 'portal' | 'category'
): boolean {
  if (urlKind === 'portal' || urlKind === 'category') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (!parsed.hostname.toLowerCase().includes('releva.com.bd')) return false;
    const route = (parsed.searchParams.get('route') || '').toLowerCase();
    if (route === 'product/product' || parsed.searchParams.has('product_id')) {
      return true;
    }
    if (
      route.startsWith('product/category') ||
      route.startsWith('product/search') ||
      route.startsWith('product/manufacturer') ||
      route.startsWith('common/home') ||
      parsed.searchParams.has('path') ||
      parsed.searchParams.has('search')
    ) {
      return false;
    }
    const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (!cleanPath || cleanPath === 'index.php') {
      return false;
    }
    if (
      cleanPath === 'shop' ||
      cleanPath === 'categories' ||
      cleanPath === 'category' ||
      cleanPath.startsWith('category/') ||
      cleanPath.startsWith('collection/') ||
      cleanPath.startsWith('collections/') ||
      cleanPath.startsWith('search')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function normalizeRelevaAffiliateUrl(
  rawUrl: string,
  urlKind?: 'product' | 'portal' | 'category'
): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return urlKind === 'portal' || urlKind === 'category'
      ? RELEVA_HOME_URL
      : buildRelevaProductUrl(130);
  }
  try {
    const parsed = new URL(trimmed);
    parsed.searchParams.delete('tracking');
    if (!isRelevaSpecificProductUrl(parsed.toString(), urlKind)) {
      return parsed.toString();
    }
    const base = parsed.toString();
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}tracking=${RELEVA_TRACKING_PARAM}`;
  } catch {
    const withoutTracking = trimmed.replace(/([?&])tracking=[^&]*(&?)/gi, (_m, sep, tail) =>
      sep === '?' && tail ? '?' : tail ? '&' : ''
    );
    if (urlKind === 'portal' || urlKind === 'category') {
      return withoutTracking;
    }
    const looksLikeProduct =
      withoutTracking.includes('route=product/product') ||
      withoutTracking.includes('product_id=');
    if (!looksLikeProduct) {
      return withoutTracking;
    }
    const sep = withoutTracking.includes('?') ? '&' : '?';
    return `${withoutTracking}${sep}tracking=${RELEVA_TRACKING_PARAM}`;
  }
}

const RAW_CURATED_CATALOG_RECORDS: CatalogRecord[] = [
  // --- 10 VERIFIED AMAZON ASIN PRODUCT PAGES ---
  {
    id: 'amz-mx-master-3s',
    asin: 'B09HM94VDS',
    title: 'Logitech MX Master 3S Wireless Performance Mouse',
    brand: 'Logitech',
    category: 'Computers & Accessories',
    department: 'Computers & Accessories',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B09HM94VDS'),
    urlKind: 'product',
    imageKey: 'mouse',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: true,
    description:
      'Ergonomic wireless mouse featuring an 8,000 DPI Darkfield sensor, Quiet Clicks switches, MagSpeed electromagnetic scrolling, and dual Bluetooth LE + Logi Bolt wireless.',
    highlights: [
      '200–8,000 DPI Darkfield sensor (tracks on glass) + MagSpeed scroll',
      'Up to 70-day rechargeable 500mAh Li-Po battery; Quiet Clicks tactile switches',
      'Connects up to 3 devices via Bluetooth Low Energy or Logi Bolt USB'
    ],
    specs: [
      { label: 'ASIN', value: 'B09HM94VDS' },
      { label: 'Sensor', value: '200–8,000 DPI Darkfield' },
      { label: 'Connectivity', value: 'Bluetooth LE & Logi Bolt USB' },
      { label: 'Battery', value: '500mAh Li-Po (up to 70 days)' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['workspace', 'mouse', 'ergonomic', 'productivity', 'computers']
  },
  {
    id: 'amz-benq-screenbar',
    asin: 'B08WT889V3',
    title: 'BenQ ScreenBar Halo LED Monitor Light Bar',
    brand: 'BenQ',
    category: 'Office & Workspace',
    department: 'Office & Workspace',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B08WT889V3'),
    urlKind: 'product',
    imageKey: 'screenbar',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: true,
    description:
      'Asymmetrical monitor light bar with front task illumination, rear ambient bias backlight, and a wireless desktop rotary controller (2700K–6500K).',
    highlights: [
      'Asymmetrical zero-glare optics + Front / Back / Dual lighting modes',
      'Wireless rotary dial (2700K–6500K); USB 5V/1.7A powered',
      'Fits flat and curved monitors cleanly with weighted clamp mount'
    ],
    specs: [
      { label: 'ASIN', value: 'B08WT889V3' },
      { label: 'Color Temp', value: '2700K–6500K Stepless Dial' },
      { label: 'Controller', value: 'Wireless RF Desktop Dial' },
      { label: 'Power', value: 'USB 5V / 1.7A' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['workspace', 'lighting', 'monitor', 'desk', 'ergonomic']
  },
  {
    id: 'amz-sony-wh1000xm5',
    asin: 'B09XS7JWHH',
    title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
    brand: 'Sony',
    category: 'Audio & Headphones',
    department: 'Audio & Headphones',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B09XS7JWHH'),
    urlKind: 'product',
    imageKey: 'headphones',
    secondaryImageKey: 'headphoneStand',
    imageIsIllustrative: true,
    description:
      'Over-ear ANC headphones powered by Integrated Processor V1 and HD QN1 with 8 microphones, 30mm drivers, Bluetooth 5.2 multipoint, and up to 30-hour battery.',
    highlights: [
      'Dual V1 + QN1 ANC processors managing 8 microphones + Auto NC Optimizer',
      '30mm custom drivers, Bluetooth 5.2 multipoint (SBC/AAC/LDAC), up to 30h ANC',
      'Crystal clear hands-free calling with Speak-to-Chat and collapsible case'
    ],
    specs: [
      { label: 'ASIN', value: 'B09XS7JWHH' },
      { label: 'Drivers & ANC', value: '30mm Drivers · 8-Mic V1 + QN1' },
      { label: 'Bluetooth', value: '5.2 Multipoint (SBC/AAC/LDAC)' },
      { label: 'Battery', value: 'Up to 30 hours with ANC' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['audio', 'headphones', 'anc', 'creator', 'commuter']
  },
  {
    id: 'amz-anker-magsafe-3in1',
    asin: 'B0CFPHZZYT',
    title: 'Anker MagGo Wireless Charging Station (3-in-1 Qi2)',
    brand: 'Anker',
    category: 'Smart Home & Power',
    department: 'Smart Home & Power',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B0CFPHZZYT'),
    urlKind: 'product',
    imageKey: 'magsafe',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: true,
    description:
      'Foldable Qi2-certified 15W magnetic 3-in-1 wireless charging station for iPhone, Apple Watch, and wireless earbuds, bundled with a 40W USB-C power adapter.',
    highlights: [
      'Qi2 certified 15W MagSafe-compatible fast wireless charging',
      'Foldable 3-in-1 desktop & travel form factor + 40W USB-C wall adapter',
      'Simultaneously powers iPhone, Apple Watch, and wireless earbuds'
    ],
    specs: [
      { label: 'ASIN', value: 'B0CFPHZZYT' },
      { label: 'Wireless Spec', value: 'Qi2 Certified 15W Max' },
      { label: 'Outputs', value: '3-in-1 (Phone + Watch + Earbuds)' },
      { label: 'Adapter', value: '40W USB-C PSU Included' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['power', 'charging', 'qi2', 'travel', 'wireless']
  },
  {
    id: 'amz-caldigit-ts4-dock',
    asin: 'B088F7SY6S',
    title: 'Anker 575 USB-C Docking Station (13-in-1)',
    brand: 'Anker',
    category: 'Computers & Accessories',
    department: 'Computers & Accessories',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B088F7SY6S'),
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: true,
    description:
      '13-in-1 powered USB-C docking station with 85W upstream laptop charging, 2x HDMI, 1x DisplayPort, 10Gbps USB-C, Gigabit Ethernet, SD/microSD, and 135W PSU.',
    highlights: [
      '13 ports: 2x HDMI, 1x DisplayPort, 10Gbps USB-C, 3x USB-A, GbE & SD/microSD',
      '85W upstream host Power Delivery + 18W front USB-C PD + 135W power supply',
      'Supports triple-display workstation expansion over a single USB-C cable'
    ],
    specs: [
      { label: 'ASIN', value: 'B088F7SY6S' },
      { label: 'Video Out', value: '2x HDMI + 1x DisplayPort' },
      { label: 'Power Delivery', value: '85W Host PD (135W Adapter)' },
      { label: 'Network & IO', value: 'GbE, SD/microSD, 10Gbps USB-C' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['workspace', 'computers', 'dock', 'usb-c', 'laptop']
  },
  {
    id: 'amz-huanuo-monitor-arm',
    asin: 'B08FB7WFCT',
    title: 'HUANUO Single Monitor Arm Gas Spring Desk Mount',
    brand: 'HUANUO',
    category: 'Office & Workspace',
    department: 'Office & Workspace',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B08FB7WFCT'),
    urlKind: 'product',
    imageKey: 'monitorArm',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: true,
    description:
      'Aluminum gas-spring VESA desk mount supporting 13" to 34" displays (4.4 to 19.8 lbs) with C-clamp/grommet installation, tilt, swivel, and 360-degree rotation.',
    highlights: [
      'Fits 13"–34" monitors (4.4–19.8 lbs) with 75x75 or 100x100mm VESA',
      '+85°/-30° tilt, 180° swivel, 360° rotation; C-clamp or grommet mount',
      'Integrated cable management channels for a clutter-free desk'
    ],
    specs: [
      { label: 'ASIN', value: 'B08FB7WFCT' },
      { label: 'Display Size', value: '13" to 34" (4.4–19.8 lbs)' },
      { label: 'VESA Mount', value: '75x75mm & 100x100mm' },
      { label: 'Mounting', value: 'C-Clamp (0.39"–3.54") / Grommet' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['workspace', 'monitor', 'ergonomic', 'office']
  },
  {
    id: 'amz-samsung-t7-shield-2tb',
    asin: 'B09VLHR4JC',
    title: 'Samsung T7 Shield 2TB Portable Solid State Drive',
    brand: 'Samsung',
    category: 'Computers & Accessories',
    department: 'Computers & Accessories',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B09VLHR4JC'),
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'mouse',
    imageIsIllustrative: true,
    description:
      'Rugged 2TB portable NVMe SSD with IP65 water/dust resistance, 3-meter drop rating, AES 256-bit hardware encryption, and USB 3.2 Gen 2 (up to 1,050 MB/s read).',
    highlights: [
      'USB 3.2 Gen 2 (10Gbps): up to 1,050 MB/s read / 1,000 MB/s write',
      'IP65 dust/water resistance, up to 3m drop protection, AES 256-bit encryption',
      'Rubberized grip enclosure for reliable outdoor and studio workflows'
    ],
    specs: [
      { label: 'ASIN', value: 'B09VLHR4JC' },
      { label: 'Capacity & Bus', value: '2TB · USB 3.2 Gen 2 (10Gbps)' },
      { label: 'Speed', value: 'Up to 1,050 MB/s Read / 1,000 Write' },
      { label: 'Protection', value: 'IP65 & 3m Drop · 98g' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['computers', 'storage', 'creator', 'ssd', 'backup']
  },
  {
    id: 'amz-logitech-desk-mat',
    asin: 'B09DV85M6Y',
    title: 'Logitech Desk Mat Studio Series',
    brand: 'Logitech',
    category: 'Office & Workspace',
    department: 'Office & Workspace',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B09DV85M6Y'),
    urlKind: 'product',
    imageKey: 'deskMat',
    secondaryImageKey: 'mouse',
    imageIsIllustrative: true,
    description:
      'Extended spill-repellent desk pad (27.6 x 11.8 in, 2mm thick) with recycled polyester cloth weave, flat anti-fray edges, and natural rubber anti-slip base.',
    highlights: [
      'Large 27.6" × 11.8" (70 × 30 cm) × 2mm surface with anti-fray stitching',
      'Spill-repellent recycled polyester fabric & natural rubber anti-slip base',
      'Smooth fine-weave surface engineered for effortless mouse glide'
    ],
    specs: [
      { label: 'ASIN', value: 'B09DV85M6Y' },
      { label: 'Dimensions', value: '70 × 30 cm (27.6" × 11.8" × 2mm)' },
      { label: 'Materials', value: 'Spill-Repellent Polyester & Rubber' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['workspace', 'desk', 'office', 'accessories']
  },
  {
    id: 'amz-anker-prime-250w',
    asin: 'B0BYP2F3SG',
    title: 'Anker Prime 27,650mAh Power Bank (250W)',
    brand: 'Anker',
    category: 'Smart Home & Power',
    department: 'Smart Home & Power',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B0BYP2F3SG'),
    urlKind: 'product',
    imageKey: 'magsafe',
    secondaryImageKey: 'growthBundle',
    imageIsIllustrative: true,
    description:
      'Airline-compliant 99.54Wh (27,650mAh) 3-port USB-C power bank delivering up to 250W total output with smart digital wattage display and app monitoring.',
    highlights: [
      '27,650mAh (99.54Wh) capacity · 250W total across 2x USB-C + 1x USB-A',
      'Rapid dual USB-C recharge + smart display & companion app monitoring',
      'Airline-safe capacity with high-speed laptop & phone delivery'
    ],
    specs: [
      { label: 'ASIN', value: 'B0BYP2F3SG' },
      { label: 'Capacity', value: '27,650mAh (99.54Wh)' },
      { label: 'Output & Ports', value: '250W Max (2x USB-C + 1x USB-A)' },
      { label: 'Display', value: 'Digital Wattage Display' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['power', 'travel', 'commuter', 'usb-c', 'laptop']
  },
  {
    id: 'amz-shure-mv7-mic',
    asin: 'B08G7RG9ML',
    title: 'Shure MV7 USB/XLR Podcast Microphone',
    brand: 'Shure',
    category: 'Audio & Headphones',
    department: 'Audio & Headphones',
    sourceType: 'linked-shop',
    price: 0,
    priceStatus: 'live-at-partner',
    badge: 'Amazon',
    primeEligible: false,
    deliveryEstimate: 'Check shipping & availability on Amazon',
    affiliateUrl: buildAmazonAsinUrl('B08G7RG9ML'),
    urlKind: 'product',
    imageKey: 'headphoneStand',
    secondaryImageKey: 'headphones',
    imageIsIllustrative: true,
    description:
      'Dynamic broadcast microphone with dual USB and XLR outputs, Voice Isolation directional capsule, built-in touch panel controls, and 3.5mm zero-latency monitoring.',
    highlights: [
      'Hybrid USB + XLR connectivity for laptops or studio audio interfaces',
      'Voice Isolation capsule, integrated touch controls & 3.5mm headphone jack',
      'All-metal yoke mount ideal for podcasting, streaming, and vocals'
    ],
    specs: [
      { label: 'ASIN', value: 'B08G7RG9ML' },
      { label: 'Transducer', value: 'Dynamic (Voice Isolation)' },
      { label: 'Outputs', value: 'USB + XLR + 3.5mm Monitor' },
      { label: 'Software', value: 'ShurePlus MOTIV Auto-Level & EQ' },
      { label: 'Price', value: 'Check live price on Amazon' }
    ],
    originStore: 'Amazon',
    tags: ['audio', 'creator', 'microphone', 'studio', 'podcast']
  },

  // --- 213 AMAZON FASHION, DRESSES, SWEATERS & JEWELRY ITEMS FROM CSV ---
  ...(amazonCsvCatalogRaw as CatalogRecord[]),

  // --- 48 RELEVA BD PRODUCTS IMPORTED FROM releva_products_tracked_373c44f5.csv ---
  ...(relevaCatalogRaw as CatalogRecord[]),

  // --- 5 ILLIN BD REAL LIVE HOME & GADGET PRODUCTS ---
  {
    id: 'illin-miyako-coffee-maker-cm327',
    title: 'Miyako Electric Coffee Maker CM-327 (1000W)',
    brand: 'Miyako',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 2950,
    nativeCurrency: 'BDT',
    price: 24.28,
    originalPrice: 32.51,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: ILLIN_AFFILIATE_URL,
    urlKind: 'portal',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      '1000W electric drip coffee maker brewing 12–15 cups with Auto Keep Warm warming plate, permanent filter, and overheat protection.',
    highlights: [
      '1000W rapid brewing system with 12–15 cup glass carafe capacity',
      'Reusable permanent mesh filter, Auto Keep Warm & overheat cutoff',
      'Ref. 2,950 BDT (regular 3,950 BDT) via Illin BD partner storefront'
    ],
    specs: [
      { label: 'Brand / Model', value: 'Miyako CM-327' },
      { label: 'Power', value: '1000W · Auto Keep Warm' },
      { label: 'Capacity', value: '12–15 Cups' },
      { label: 'Price', value: '2,950 BDT (Ref.)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['coffee maker', 'miyako', 'kitchen', 'appliance', 'illin', 'bangladesh']
  },
  {
    id: 'illin-bread-toaster-kt420fs',
    title: 'Electric Bread Toaster KT-420 FS Stainless Finish',
    brand: 'Illin Appliance',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 3650,
    nativeCurrency: 'BDT',
    price: 30.04,
    originalPrice: 39.92,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: ILLIN_AFFILIATE_URL,
    urlKind: 'portal',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Dual-slot electric bread toaster with variable browning control, quick-cancel button, and removable crumb tray for daily breakfast prep.',
    highlights: [
      'Wide dual slots with multi-level toast shade dial & auto pop-up',
      'Compact stainless-accent body with slide-out crumb tray',
      'Ref. 3,650 BDT (regular 4,850 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Model', value: 'KT-420 FS' },
      { label: 'Slots', value: '2-Slice Auto Pop-Up' },
      { label: 'Price', value: '3,650 BDT (Ref.)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['toaster', 'kitchen', 'appliance', 'illin', 'bangladesh']
  },
  {
    id: 'illin-mini-air-cooler',
    title: 'Original Mini Air Cooler — Portable USB Desk AC',
    brand: 'Illin Tech',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 1099,
    nativeCurrency: 'BDT',
    price: 9.05,
    originalPrice: 16.05,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: ILLIN_AFFILIATE_URL,
    urlKind: 'portal',
    imageKey: 'magsafe',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Compact USB evaporative mini air cooler designed for study desks, workspaces, and bedside cooling with 3-speed fan control.',
    highlights: [
      'Portable USB-powered personal evaporative air cooler for desk use',
      'Three fan speed levels with compact water reservoir & mist cooling',
      'Ref. 1,099 BDT (regular 1,950 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Type', value: 'Portable USB Evaporative Mini Air Cooler' },
      { label: 'Speed Modes', value: '3-Speed Adjustable Fan' },
      { label: 'Price', value: '1,099 BDT (Ref.)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['air cooler', 'fan', 'desk', 'cooling', 'illin', 'bangladesh']
  },
  {
    id: 'illin-miyako-espresso-cm2038',
    title: 'Miyako CM-2038 BT Espresso & Cappuccino Maker',
    brand: 'Miyako',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 8499,
    nativeCurrency: 'BDT',
    price: 69.95,
    originalPrice: 119.34,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: ILLIN_AFFILIATE_URL,
    urlKind: 'portal',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Countertop pressure espresso machine with integrated steam milk frother wand for espresso shots, cappuccino, and latte drinks.',
    highlights: [
      'High-pressure espresso extraction + adjustable stainless steam wand',
      'Removable drip tray and cup warmer top plate for office or home bars',
      'Ref. 8,499 BDT (regular 14,500 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Brand / Model', value: 'Miyako CM-2038 BT' },
      { label: 'Features', value: 'Espresso Extraction + Milk Frother Wand' },
      { label: 'Price', value: '8,499 BDT (Ref.)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['espresso', 'coffee', 'miyako', 'appliance', 'illin', 'bangladesh']
  },
  {
    id: 'illin-miyako-food-chopper',
    title: 'Miyako Food Chopper MC-065 Multi-Speed Grinder',
    brand: 'Miyako',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 2850,
    nativeCurrency: 'BDT',
    price: 23.46,
    originalPrice: 31.69,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: ILLIN_AFFILIATE_URL,
    urlKind: 'portal',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Heavy-duty kitchen food chopper with multi-blade stainless steel cutter and large-capacity bowl for vegetables, meats, and spices.',
    highlights: [
      'Dual-speed pulse motor & sharp stainless multi-blade assembly',
      'Easy-clean bowl and non-slip base for everyday home cooking',
      'Ref. 2,850 BDT (regular 3,850 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Brand / Model', value: 'Miyako MC-065' },
      { label: 'Blades', value: 'Stainless Steel Multi-Blade' },
      { label: 'Price', value: '2,850 BDT (Ref.)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['food chopper', 'kitchen', 'miyako', 'appliance', 'illin', 'bangladesh']
  },
  {
    id: 'illin-royal-purple-bedsheet',
    title: 'Royal Purple Floral Cotton Bedsheet Set',
    brand: 'Illin BD',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 949,
    nativeCurrency: 'BDT',
    price: 7.81,
    originalPrice: 9.87,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/royal-purple-floral-cotton-bedsheet-set/40989',
    urlKind: 'product',
    imageKey: 'deskMat',
    secondaryImageKey: 'growthBundle',
    imageIsIllustrative: false,
    description:
      'Breathable cotton double-size bedsheet set in a rich royal purple floral print with matching pillow covers for everyday bedroom comfort.',
    highlights: [
      'Soft breathable cotton weave with fade-resistant royal purple floral pattern',
      'Direct affiliate product listing on Illin BD with matching pillowcase set',
      'Ref. 949 BDT (regular 1,199 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Material', value: 'Soft Breathable Cotton' },
      { label: 'Colorway', value: 'Royal Purple Floral' },
      { label: 'Price', value: '949 BDT (Ref. · orig. 1,199 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['bedsheet', 'cotton', 'purple', 'floral', 'home', 'bedding', 'illin', 'bangladesh']
  },
  {
    id: 'illin-jennie-moon-soap',
    title: 'Jennie Moon 90X Power of Moonlight Brightening Soap (160g)',
    brand: 'Jennie Moon',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 499,
    nativeCurrency: 'BDT',
    price: 4.11,
    originalPrice: 7.4,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/jennie-moon-90x-power-of-moonlight-brightening-soap/40989',
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      '160g daily cleansing bar formulated to gently wash away dull surface buildup and leave skin feeling smooth, clean, and refreshed.',
    highlights: [
      '160g rich-lather brightening soap bar for face and body skincare routines',
      'Direct Illin BD affiliate link with nationwide cash-on-delivery checkout',
      'Ref. 499 BDT (regular 899 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Brand', value: 'Jennie Moon' },
      { label: 'Net Weight', value: '160g' },
      { label: 'Price', value: '499 BDT (Ref. · orig. 899 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['soap', 'jennie moon', 'brightening', 'skincare', 'beauty', 'illin', 'bangladesh']
  },
  {
    id: 'illin-sp6-whitening-toothpaste',
    title: 'SP-6 Probiotic Bright Whitening Toothpaste',
    brand: 'SP-6',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 449,
    nativeCurrency: 'BDT',
    price: 3.7,
    originalPrice: 6.17,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/sp-6-probiotic-bright-whitening-toothpaste/40989',
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Probiotic whitening toothpaste crafted to polish daily coffee and tea surface stains while supporting fresh breath and balanced oral care.',
    highlights: [
      'Probiotic oral-care formula for gentle everyday enamel brightening & fresh breath',
      'Direct Illin BD affiliate product page with verified partner pricing',
      'Ref. 449 BDT (regular 750 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Formula', value: 'SP-6 Probiotic Bright Whitening' },
      { label: 'Use', value: 'Daily Enamel Polish & Fresh Breath' },
      { label: 'Price', value: '449 BDT (Ref. · orig. 750 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['toothpaste', 'sp-6', 'probiotic', 'whitening', 'oral care', 'illin', 'bangladesh']
  },
  {
    id: 'illin-toenailplus-relief-oil',
    title: 'German ToenailPlus Anti Paronychia Relief Oil',
    brand: 'ToenailPlus',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 299,
    nativeCurrency: 'BDT',
    price: 2.46,
    originalPrice: 4.11,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/german-toenailplus-anti-paronychia-relief-oil/40989',
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Targeted dropper oil designed to soothe discomfort around the nail fold, soften thick edges, and support clean daily foot and nail care.',
    highlights: [
      'Precision dropper serum for soothing cuticles & supporting healthy nail beds',
      'Direct affiliate URL on Illin BD with doorstep delivery across Bangladesh',
      'Ref. 299 BDT (regular 499 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Type', value: 'Anti-Paronychia Nail Relief Oil' },
      { label: 'Application', value: 'Dropper Bottle for Nails & Cuticles' },
      { label: 'Price', value: '299 BDT (Ref. · orig. 499 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['oil', 'nail care', 'toenail', 'relief', 'personal care', 'illin', 'bangladesh']
  },
  {
    id: 'illin-poedagar-men-watch-1563',
    title: 'POEDAGAR Luxury Business Quartz Men’s Watch (Luminous Week Date)',
    brand: 'POEDAGAR',
    category: 'Wearables & Smartwatches',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 1499,
    nativeCurrency: 'BDT',
    price: 12.34,
    originalPrice: 20.99,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/poedagar-men-watch-1563/40989',
    urlKind: 'product',
    imageKey: 'magsafe',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Luxury stainless-steel men’s quartz business wristwatch featuring luminous hands, day/week & date calendar window, and daily water resistance.',
    highlights: [
      'Stainless steel bracelet, luminous dial hands & week/date calendar window',
      'Direct Illin BD affiliate product link with cash-on-delivery across Bangladesh',
      'Ref. 1,499 BDT (regular 2,550 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Brand', value: 'POEDAGAR' },
      { label: 'Movement', value: 'Business Quartz · Luminous Week/Date' },
      { label: 'Case & Strap', value: 'Stainless Steel · Waterproof' },
      { label: 'Price', value: '1,499 BDT (Ref. · orig. 2,550 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['watch', 'poedagar', 'mens watch', 'quartz', 'stainless steel', 'illin', 'bangladesh']
  },
  {
    id: 'illin-poedagar-watch-1565',
    title: 'POEDAGAR Waterproof Casual Fashion Watch (Stainless Steel)',
    brand: 'POEDAGAR',
    category: 'Wearables & Smartwatches',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 1599,
    nativeCurrency: 'BDT',
    price: 13.16,
    originalPrice: 20.99,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/poedagar-watch-1565/40989',
    urlKind: 'product',
    imageKey: 'magsafe',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Everyday casual and fashion wristwatch by POEDAGAR with water-resistant construction, stainless finish, and clean formal-casual dial.',
    highlights: [
      'Casual & business-ready waterproof wristwatch with durable clasp strap',
      'Direct Illin BD affiliate link with nationwide doorstep delivery',
      'Ref. 1,599 BDT (regular 2,550 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Brand', value: 'POEDAGAR' },
      { label: 'Style', value: 'Casual & Fashion Dress Watch' },
      { label: 'Resistance', value: 'Waterproof Daily Wear' },
      { label: 'Price', value: '1,599 BDT (Ref. · orig. 2,550 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['watch', 'poedagar', 'fashion watch', 'waterproof', 'illin', 'bangladesh']
  },
  {
    id: 'illin-poedagar-green-1645',
    title: 'POEDAGAR Emerald Green Luxury Men’s Calendar Watch (Luminous Steel)',
    brand: 'POEDAGAR',
    category: 'Wearables & Smartwatches',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 1499,
    nativeCurrency: 'BDT',
    price: 12.34,
    originalPrice: 26.75,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/poedagar-mens-watch-green-1645/40989',
    urlKind: 'product',
    imageKey: 'magsafe',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Emerald green dial POEDAGAR men’s business wristwatch built with a brushed steel band, luminous markers, calendar display, and waterproof seal.',
    highlights: [
      'Signature green textured dial with luminous hands & date calendar display',
      'Brushed stainless steel strap suited for office and evening wear',
      'Ref. 1,499 BDT (regular 3,250 BDT) via direct Illin BD link'
    ],
    specs: [
      { label: 'Brand', value: 'POEDAGAR' },
      { label: 'Dial', value: 'Emerald Green · Luminous Hands & Calendar' },
      { label: 'Band', value: 'Stainless Steel Waterproof' },
      { label: 'Price', value: '1,499 BDT (Ref. · orig. 3,250 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['watch', 'poedagar', 'green watch', 'mens watch', 'steel', 'illin', 'bangladesh']
  },
  {
    id: 'illin-poedagar-women-1727',
    title: 'POEDAGAR Rose Gold Women’s Fashion Business Quartz Watch (Week Date)',
    brand: 'POEDAGAR',
    category: 'Wearables & Smartwatches',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 1550,
    nativeCurrency: 'BDT',
    price: 12.76,
    originalPrice: 20.58,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/poedagar-womens-watch-1727/40989',
    urlKind: 'product',
    imageKey: 'magsafe',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Slim rose-gold stainless steel ladies quartz wristwatch featuring luminous week/date indicators, waterproof casing, and refined bracelet links.',
    highlights: [
      'Rose-gold stainless steel bracelet watch with luminous week/date dial',
      'Water-resistant business & gift-ready timepiece on Illin BD',
      'Ref. 1,550 BDT (regular 2,500 BDT) on Illin BD'
    ],
    specs: [
      { label: 'Brand', value: 'POEDAGAR' },
      { label: 'Finish', value: 'Rose Gold Stainless Steel' },
      { label: 'Features', value: 'Quartz · Luminous Week/Date · Waterproof' },
      { label: 'Price', value: '1,550 BDT (Ref. · orig. 2,500 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['watch', 'poedagar', 'womens watch', 'rose gold', 'ladies watch', 'illin', 'bangladesh']
  },
  {
    id: 'illin-air-cooler-3in1-fan',
    title: 'Air Cooling 3-in-1 USB Mini Portable Fan, Humidifier & LED Mist Cooler',
    brand: 'Illin Tech',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 1399,
    nativeCurrency: 'BDT',
    price: 11.51,
    originalPrice: 16.45,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/-air-cooling-3-in-1-usb-mini-portable-fan-aircond-humidifier-purifier-mist-cooler-with-led-light/40989',
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Compact 3-in-1 desktop air cooler combining cooling fan airflow, fine ultrasonic mist humidification, and ambient LED night light over USB power.',
    highlights: [
      '3-in-1 portable desk fan, mist humidifier & soothing LED ambient lamp',
      'USB-powered for study desks, laptops, power banks, or bedside cooling',
      'Ref. 1,399 BDT (regular 1,999 BDT) via direct Illin BD link'
    ],
    specs: [
      { label: 'Functions', value: 'Cooling Fan + Mist Humidifier + LED Light' },
      { label: 'Power', value: 'USB Portable Desktop Cooler' },
      { label: 'Price', value: '1,399 BDT (Ref. · orig. 1,999 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['fan', 'air cooler', 'mist cooler', 'humidifier', 'usb', 'led', 'illin', 'bangladesh']
  },
  {
    id: 'illin-folding-fan-lr2018',
    title: 'Rechargeable Folding Table Fan with LED Light (LR-2018)',
    brand: 'Illin Tech',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    nativePrice: 999,
    nativeCurrency: 'BDT',
    price: 8.22,
    originalPrice: 15.23,
    priceStatus: 'reference',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Home delivery across Bangladesh via Illin BD',
    affiliateUrl: 'https://illin.com.bd/folding-fan-with-led-light-lr-2018/40989',
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Space-saving rechargeable folding desk and emergency table fan featuring an integrated bright LED lamp for study tables, power outages, and travel.',
    highlights: [
      'Compact foldable body doubles as a portable desk fan & emergency LED light',
      'Built-in rechargeable battery convenient for load-shedding backup in BD',
      'Ref. 999 BDT (regular 1,850 BDT) via direct Illin BD affiliate link'
    ],
    specs: [
      { label: 'Model', value: 'LR-2018 Foldable Fan' },
      { label: 'Lighting', value: 'Integrated LED Lamp' },
      { label: 'Power', value: 'Rechargeable Cordless Battery' },
      { label: 'Price', value: '999 BDT (Ref. · orig. 1,850 BDT)' },
      { label: 'Retailer', value: 'Illin BD' }
    ],
    originStore: 'Illin BD',
    tags: ['folding fan', 'rechargeable fan', 'led light', 'lr-2018', 'emergency', 'illin', 'bangladesh']
  },

  // --- 2 STAR TECH BANGLADESH SMARTWATCH LISTINGS ---
  {
    id: 'startech-colmi-p71',
    title: 'COLMI P71 Bluetooth Calling Smart Watch',
    brand: 'COLMI',
    category: 'Wearables & Smartwatches',
    department: 'Star Tech BD Gadgets',
    sourceType: 'linked-shop',
    nativePrice: 1450,
    nativeCurrency: 'BDT',
    price: 11.93,
    originalPrice: 12.95,
    priceStatus: 'reference',
    badge: 'Star Tech',
    primeEligible: false,
    deliveryEstimate: 'Official Star Tech Bangladesh delivery & branch pickup',
    affiliateUrl: 'https://www.startech.com.bd/colmi-p71-bluetooth-calling-smart-watch?tracking=6ad935b5df200',
    urlKind: 'product',
    imageKey: 'magsafe',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: false,
    description:
      'Feature-packed Bluetooth calling smartwatch with a crisp 1.9-inch IPS HD display, SpO2 and heart-rate tracking, 104 sports modes, and IP68 water resistance.',
    highlights: [
      '1.9-inch IPS HD touch display with built-in Bluetooth calling mic & speaker',
      'SpO2 blood oxygen, 24/7 heart-rate monitoring & 104 workout sport modes',
      'IP68 waterproof rating · Ref. 1,450 BDT Cash Discount (1,550 BDT Online / 1,573 BDT Reg.)'
    ],
    specs: [
      { label: 'Display', value: '1.9" IPS HD (240x284)' },
      { label: 'Calling', value: 'Bluetooth Calling (Mic & Speaker)' },
      { label: 'Health & Fitness', value: 'SpO2, Heart Rate, 104 Sport Modes' },
      { label: 'Protection & Battery', value: 'IP68 Waterproof · 230mAh' },
      { label: 'Price', value: '1,450 BDT Cash Discount (Ref.)' },
      { label: 'Retailer', value: 'Star Tech BD' }
    ],
    originStore: 'Star Tech',
    tags: ['colmi', 'p71', 'smartwatch', 'bluetooth calling', 'startech', 'watch', 'bangladesh']
  },
  {
    id: 'startech-colmi-p81',
    title: 'COLMI P81 Bluetooth Calling Smart Watch',
    brand: 'COLMI',
    category: 'Wearables & Smartwatches',
    department: 'Star Tech BD Gadgets',
    sourceType: 'linked-shop',
    nativePrice: 1400,
    nativeCurrency: 'BDT',
    price: 11.52,
    originalPrice: 12.5,
    priceStatus: 'reference',
    badge: 'Star Tech',
    primeEligible: false,
    deliveryEstimate: 'Official Star Tech Bangladesh delivery & branch pickup',
    affiliateUrl: 'https://www.startech.com.bd/colmi-p81-bluetooth-calling-smart-watch?tracking=6ad935b5df200',
    urlKind: 'product',
    imageKey: 'magsafe',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: false,
    description:
      'Slim everyday Bluetooth calling smartwatch sporting a 1.9-inch HD display, 300mAh long-lasting battery, 100+ sports modes, and IP68 water resistance.',
    highlights: [
      '1.9-inch HD display with hands-free Bluetooth calling & voice assistant support',
      'Large 300mAh battery, 100+ fitness modes & IP68 dust/water protection',
      'Ref. 1,400 BDT Cash Discount (1,499 BDT Online / 1,519 BDT Reg.) on Star Tech'
    ],
    specs: [
      { label: 'Display', value: '1.9" HD Touch Display' },
      { label: 'Calling', value: 'Bluetooth Calling (Built-in Mic/Speaker)' },
      { label: 'Sports & Health', value: '100+ Sport Modes · Heart Rate & SpO2' },
      { label: 'Battery & Rating', value: '300mAh · IP68 Waterproof' },
      { label: 'Price', value: '1,400 BDT Cash Discount (Ref.)' },
      { label: 'Retailer', value: 'Star Tech BD' }
    ],
    originStore: 'Star Tech',
    tags: ['colmi', 'p81', 'smartwatch', 'bluetooth calling', 'startech', 'watch', 'bangladesh']
  },
  {
    id: 'startech-bnc-jack',
    title: 'BNC JACK Connector (50 Ohm Coaxial Plug)',
    brand: 'Star Tech',
    category: 'Electronics & Gadgets',
    department: 'Star Tech BD Gadgets',
    sourceType: 'linked-shop',
    nativePrice: 70,
    nativeCurrency: 'BDT',
    price: 0.58,
    originalPrice: 0.61,
    priceStatus: 'reference',
    badge: 'Star Tech',
    primeEligible: false,
    deliveryEstimate: 'Official Star Tech Bangladesh delivery & branch pickup',
    affiliateUrl: 'https://www.startech.com.bd/bnc-jack?tracking=6ad935b5df200',
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      '50 Ohm coaxial BNC plug connector with nickel-plated body, gold-plated center contact, bayonet locking collar, and cable clamp termination for CCTV and lab setups.',
    highlights: [
      '50 Ohm BNC coaxial connector with bayonet coupling & cable clamp',
      'Nickel-plated housing with gold-plated center pin for low-loss signal',
      'Ref. 70 BDT Cash Discount (74 BDT Reg.) on Star Tech BD'
    ],
    specs: [
      { label: 'Model', value: 'BNC JACK (50 Ohm)' },
      { label: 'Plating', value: 'Nickel Body · Gold Center Contact' },
      { label: 'Termination', value: 'Bayonet Coupling + Cable Clamp' },
      { label: 'Price', value: '70 BDT (Ref. · orig. 74 BDT)' },
      { label: 'Retailer', value: 'Star Tech BD' }
    ],
    originStore: 'Star Tech',
    tags: ['bnc', 'connector', 'cctv', 'cable', 'startech', 'electronics', 'bangladesh']
  },
  {
    id: 'startech-valuetop-aio',
    title: 'Value-Top L40B-AMD V2748 23.8" FHD All-in-One PC With Webcam',
    brand: 'Value-Top',
    category: 'Computers & Accessories',
    department: 'Star Tech BD Gadgets',
    sourceType: 'linked-shop',
    nativePrice: 84900,
    nativeCurrency: 'BDT',
    price: 698.77,
    originalPrice: 768.64,
    priceStatus: 'reference',
    badge: 'Star Tech',
    primeEligible: false,
    deliveryEstimate: 'Official Star Tech Bangladesh delivery & branch pickup',
    affiliateUrl: 'https://www.startech.com.bd/value-top-l40b-amd-v2748-all-in-one-pc?tracking=6ad935b5df200',
    urlKind: 'product',
    imageKey: 'heroWorkspace',
    secondaryImageKey: 'monitorArm',
    imageIsIllustrative: false,
    description:
      '23.8-inch IPS Full HD All-in-One desktop PC powered by AMD V2748 processor with Radeon RX Vega 7 graphics, 16GB DDR4-3200 RAM, 512GB NVMe SSD, 5MP webcam, and wireless keyboard/mouse kit.',
    highlights: [
      '23.8" IPS Full HD display · AMD V2748 + Radeon RX Vega 7 graphics',
      '16GB DDR4 3200MHz RAM + 512GB M.2 NVMe SSD + 5MP webcam + wireless KB/mouse',
      'Ref. 84,900 BDT Cash Discount (93,390 BDT Reg.) at Star Tech BD'
    ],
    specs: [
      { label: 'Processor & GPU', value: 'AMD V2748 · Radeon RX Vega 7' },
      { label: 'Memory & SSD', value: '16GB DDR4 3200MHz · 512GB M.2 NVMe' },
      { label: 'Display & Cam', value: '23.8" IPS FHD · Built-in 5MP Webcam' },
      { label: 'Accessories', value: 'Value-Top Wireless Keyboard & Mouse Kit' },
      { label: 'Price', value: '84,900 BDT (Ref. · reg. 93,390 BDT)' },
      { label: 'Retailer', value: 'Star Tech BD' }
    ],
    originStore: 'Star Tech',
    tags: ['all in one pc', 'desktop', 'valuetop', 'amd', 'startech', 'computers', 'bangladesh']
  },
  {
    id: 'startech-chuwi-herobook-pro',
    title: 'Chuwi HeroBook Pro Intel Celeron N4020 14.1" Full HD Laptop (Windows 11)',
    brand: 'Chuwi',
    category: 'Computers & Accessories',
    department: 'Star Tech BD Gadgets',
    sourceType: 'linked-shop',
    nativePrice: 38000,
    nativeCurrency: 'BDT',
    price: 312.76,
    originalPrice: 330.45,
    priceStatus: 'reference',
    badge: 'Star Tech',
    primeEligible: false,
    deliveryEstimate: 'Official Star Tech Bangladesh delivery & branch pickup',
    affiliateUrl: 'https://www.startech.com.bd/chuwi-herobook-pro-intel-celeron-laptop?tracking=6ad935b5df200',
    urlKind: 'product',
    imageKey: 'heroWorkspace',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Slim 14.1-inch Full HD IPS anti-glare Windows 11 notebook powered by Intel Celeron N4020 (up to 2.80 GHz), 8GB LPDDR4 RAM, and 256GB SSD for study and everyday productivity.',
    highlights: [
      '14.1" 1920x1080 IPS anti-glare display with genuine Windows 11',
      'Intel Celeron N4020 · 8GB LPDDR4 RAM · 256GB SSD storage',
      'Ref. 38,000 BDT Cash Discount (40,150 BDT Reg.) on Star Tech BD'
    ],
    specs: [
      { label: 'Processor', value: 'Intel Celeron N4020 (up to 2.80 GHz)' },
      { label: 'Memory & SSD', value: '8GB LPDDR4 RAM · 256GB SSD' },
      { label: 'Display & OS', value: '14.1" FHD (1920x1080) IPS · Windows 11' },
      { label: 'Price', value: '38,000 BDT (Ref. · reg. 40,150 BDT)' },
      { label: 'Retailer', value: 'Star Tech BD' }
    ],
    originStore: 'Star Tech',
    tags: ['laptop', 'chuwi', 'herobook pro', 'windows 11', 'startech', 'computers', 'bangladesh']
  },
  {
    id: 'startech-acer-aspire-3',
    title: 'Acer Aspire 3 A325-45 Celeron N4500 15.6" HD Laptop (12GB / 512GB)',
    brand: 'Acer',
    category: 'Computers & Accessories',
    department: 'Star Tech BD Gadgets',
    sourceType: 'linked-shop',
    nativePrice: 52000,
    nativeCurrency: 'BDT',
    price: 427.98,
    originalPrice: 452.67,
    priceStatus: 'reference',
    badge: 'Star Tech',
    primeEligible: false,
    deliveryEstimate: 'Official Star Tech Bangladesh delivery & branch pickup',
    affiliateUrl: 'https://www.startech.com.bd/acer-aspire-3-a325-45-n4500-laptop?tracking=6ad935b5df200',
    urlKind: 'product',
    imageKey: 'heroWorkspace',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      '15.6-inch Acer Aspire 3 notebook equipped with Intel Celeron N4500, 12GB DDR4 3200MHz memory, 512GB NVMe SSD, USB Type-C port, and dual stereo speakers.',
    highlights: [
      'Intel Celeron N4500 with 12GB DDR4 3200MHz RAM + 512GB SSD',
      '15.6" HD display (1366x768), USB Type-C port & dual stereo speakers',
      'Ref. 52,000 BDT Cash Discount (55,000 BDT Reg.) on Star Tech BD'
    ],
    specs: [
      { label: 'MPN / Model', value: 'Aspire 3 A325-45 (UN.344SI.01B)' },
      { label: 'Processor', value: 'Intel Celeron N4500 (up to 2.80 GHz)' },
      { label: 'Memory & SSD', value: '12GB DDR4 3200MHz · 512GB SSD' },
      { label: 'Display & I/O', value: '15.6" HD · USB Type-C · Stereo Speakers' },
      { label: 'Price', value: '52,000 BDT (Ref. · reg. 55,000 BDT)' },
      { label: 'Retailer', value: 'Star Tech BD' }
    ],
    originStore: 'Star Tech',
    tags: ['laptop', 'acer', 'aspire 3', 'n4500', '12gb', 'startech', 'computers', 'bangladesh']
  },
  {
    id: 'startech-flyx-ae8-pro-drone',
    title: 'FlyX AE8 Pro Dual Camera Foldable Drone (1080P)',
    brand: 'FlyX',
    category: 'Electronics & Gadgets',
    department: 'Star Tech BD Gadgets',
    sourceType: 'linked-shop',
    nativePrice: 3300,
    nativeCurrency: 'BDT',
    price: 27.16,
    originalPrice: 32.92,
    priceStatus: 'reference',
    badge: 'Star Tech',
    primeEligible: false,
    deliveryEstimate: 'Official Star Tech Bangladesh delivery & branch pickup',
    affiliateUrl: 'https://www.startech.com.bd/flyx-ae8-pro-foldable-drone?tracking=6ad935b5df200',
    urlKind: 'product',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Compact foldable quadcopter featuring a 1080P dual camera system, dual batteries for up to 20 minutes combined flight time, 200m forward range, and 100m altitude reach.',
    highlights: [
      '1080P dual-camera foldable quadcopter with up to 20 min dual-battery flight',
      'Up to 200m forward range & 100m vertical reach via Star Tech BD',
      'Ref. 3,300 BDT Cash Discount (4,000 BDT Reg.) at Star Tech BD'
    ],
    specs: [
      { label: 'Model', value: 'FlyX AE8 Pro' },
      { label: 'Camera', value: '1080P Dual Camera' },
      { label: 'Flight & Range', value: 'Up to 20 min (Dual Battery) · 200m / 100m' },
      { label: 'Price', value: '3,300 BDT (Ref. · reg. 4,000 BDT)' },
      { label: 'Retailer', value: 'Star Tech BD' }
    ],
    originStore: 'Star Tech',
    tags: ['drone', 'flyx', 'ae8 pro', 'foldable drone', 'camera drone', 'startech', 'bangladesh']
  },

  // --- 2 ILLIN BD PARTNER NETWORK PORTALS ---
  {
    id: 'sohoj-affiliate-program',
    title: 'Illin BD — Bangladesh Reseller & Affiliate Network',
    brand: 'Illin BD',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    price: 0,
    nativeCurrency: 'BDT',
    priceStatus: 'live-at-partner',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Free Bangladesh creator & reseller onboarding on Illin BD',
    affiliateUrl: ILLIN_AFFILIATE_URL,
    urlKind: 'portal',
    imageKey: 'growthBundle',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: false,
    description:
      'Bangladesh affiliate and reseller platform connected to 3,900+ Illin BD consumer products with bKash, Nagad, Rocket & bank payouts and a 100 Tk onboarding credit.',
    highlights: [
      'Free sign-up with 100 Tk shopping credit bonus via referral link 40989',
      'Promote 3,930+ local e-commerce products with bKash/Nagad/Rocket payouts',
      '10% lifetime referral tier & live dashboard analytics on Illin BD'
    ],
    specs: [
      { label: 'Partner', value: 'Illin BD' },
      { label: 'Catalog', value: '3,930+ Illin BD Products' },
      { label: 'Payouts', value: 'bKash · Nagad · Rocket · Bank (min 500 Tk)' },
      { label: 'Program', value: 'Open via Referral Portal' }
    ],
    originStore: 'Illin BD',
    tags: ['illin', 'affiliate', 'reseller', 'bangladesh', 'earning', 'partner']
  },
  {
    id: 'sohoj-affiliate-mobile',
    title: 'Illin BD — Mobile Dashboard & Link Builder',
    brand: 'Illin BD',
    category: 'Illin BD Home & Tech',
    department: 'Illin BD Home & Tech',
    sourceType: 'linked-shop',
    price: 0,
    nativeCurrency: 'BDT',
    priceStatus: 'live-at-partner',
    badge: 'Illin BD',
    primeEligible: false,
    deliveryEstimate: 'Instant registration & tracking dashboard via Illin BD',
    affiliateUrl: ILLIN_AFFILIATE_URL,
    urlKind: 'portal',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat',
    imageIsIllustrative: false,
    description:
      'Mobile-ready link tracking, real-time sales performance analytics, and guided affiliate onboarding connected with Illin BD & Jibonpata IT Limited (Dhaka).',
    highlights: [
      'Track clicks, conversions & bonus milestones in real time from mobile',
      'Invite creators to earn extra lifetime referral commission tiers',
      'Direct registration through referral ID 40989 on Illin BD'
    ],
    specs: [
      { label: 'Partner', value: 'Illin BD' },
      { label: 'Access', value: 'Web & Mobile Partner Dashboard' },
      { label: 'Support', value: 'Mirpur 10, Dhaka · Step-by-Step Guides' },
      { label: 'Registration', value: 'Free Creator & Marketer Sign-Up' }
    ],
    originStore: 'Illin BD',
    tags: ['illin', 'affiliate', 'mobile', 'dashboard', 'bangladesh', 'partner']
  },

  // --- 4 ALIEXPRESS AFFILIATE CATEGORY SHOWCASE LINKS ---
  {
    id: 'aliexpress-jewelry-accessories',
    title: 'AliExpress Jewelry, Watches & Fashion Accessories',
    brand: 'AliExpress',
    category: 'AliExpress Global Picks',
    department: 'AliExpress Global Picks',
    csvCategory: 'Jewelry & Accessories',
    sourceType: 'linked-shop',
    price: 0,
    nativeCurrency: 'USD',
    priceStatus: 'live-at-partner',
    badge: 'AliExpress',
    primeEligible: false,
    deliveryEstimate: 'Global shipping & Buyer Protection on AliExpress',
    affiliateUrl: ALIEXPRESS_JEWELRY_URL,
    urlKind: 'category',
    imageKey: 'growthBundle',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: false,
    description:
      'Browse layered necklaces, gemstone stud earrings, rings, minimalist wristwatches, sunglasses, and gift-ready jewelry sets curated on AliExpress.',
    highlights: [
      'Direct AliExpress Portals category link for Jewelry & Accessories',
      'Covers fine jewelry, stainless steel watches, bracelets, rings & travel jewelry boxes',
      'Live regional pricing, buyer photo reviews & Choice shipping terms shown on AliExpress'
    ],
    specs: [
      { label: 'Category', value: 'Jewelry & Accessories' },
      { label: 'Department', value: 'AliExpress Category Showcase' },
      { label: 'Price', value: 'Live price on AliExpress' },
      { label: 'Retailer', value: 'AliExpress' }
    ],
    originStore: 'AliExpress',
    tags: [
      'aliexpress',
      'jewelry',
      'accessories',
      'necklace',
      'earrings',
      'rings',
      'bracelet',
      'watches'
    ]
  },
  {
    id: 'aliexpress-beauty-health',
    title: 'AliExpress Beauty, Skincare Tools & Personal Care',
    brand: 'AliExpress',
    category: 'AliExpress Global Picks',
    department: 'AliExpress Global Picks',
    csvCategory: 'Beauty & Health',
    sourceType: 'linked-shop',
    price: 0,
    nativeCurrency: 'USD',
    priceStatus: 'live-at-partner',
    badge: 'AliExpress',
    primeEligible: false,
    deliveryEstimate: 'Global shipping & Buyer Protection on AliExpress',
    affiliateUrl: ALIEXPRESS_BEAUTY_URL,
    urlKind: 'category',
    imageKey: 'growthBundle',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: false,
    description:
      'Shop skincare serums, jade facial rollers, hair styling tools, makeup brushes, manicures, and daily wellness devices from AliExpress Beauty & Health.',
    highlights: [
      'Direct AliExpress Portals category link for Beauty & Health',
      'Includes facial care tools, hairdryers, makeup organizers, grooming kits & fragrances',
      'Live regional pricing, customer ratings & shipping speeds displayed on AliExpress'
    ],
    specs: [
      { label: 'Category', value: 'Beauty & Health' },
      { label: 'Department', value: 'AliExpress Category Showcase' },
      { label: 'Price', value: 'Live price on AliExpress' },
      { label: 'Retailer', value: 'AliExpress' }
    ],
    originStore: 'AliExpress',
    tags: [
      'aliexpress',
      'beauty',
      'health',
      'skincare',
      'serum',
      'jade roller',
      'makeup',
      'grooming'
    ]
  },
  {
    id: 'aliexpress-toys-games',
    title: 'AliExpress Toys, STEM Building Sets & Collectibles',
    brand: 'AliExpress',
    category: 'AliExpress Global Picks',
    department: 'AliExpress Global Picks',
    csvCategory: 'Toys & Games',
    sourceType: 'linked-shop',
    price: 0,
    nativeCurrency: 'USD',
    priceStatus: 'live-at-partner',
    badge: 'AliExpress',
    primeEligible: false,
    deliveryEstimate: 'Global shipping & Buyer Protection on AliExpress',
    affiliateUrl: ALIEXPRESS_TOYS_URL,
    urlKind: 'category',
    imageKey: 'growthBundle',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: false,
    description:
      'Discover wooden STEM mechanical puzzles, interlocking building brick sets, retro handheld consoles, RC vehicles, and designer collectible figures on AliExpress.',
    highlights: [
      'Direct AliExpress Portals category link for Toys & Games',
      'Features STEM building kits, puzzles, handheld gaming devices, RC toys & action figures',
      'Verify age ratings, live bundles & shipping timelines directly on AliExpress'
    ],
    specs: [
      { label: 'Category', value: 'Toys & Games' },
      { label: 'Department', value: 'AliExpress Category Showcase' },
      { label: 'Price', value: 'Live price on AliExpress' },
      { label: 'Retailer', value: 'AliExpress' }
    ],
    originStore: 'AliExpress',
    tags: [
      'aliexpress',
      'toys',
      'games',
      'stem',
      'puzzles',
      'handheld console',
      'collectibles',
      'bricks'
    ]
  },
  {
    id: 'aliexpress-womens-clothing',
    title: "AliExpress Women's Clothing, Outerwear & Knitwear",
    brand: 'AliExpress',
    category: 'AliExpress Global Picks',
    department: 'AliExpress Global Picks',
    csvCategory: "Women's Clothing",
    sourceType: 'linked-shop',
    price: 0,
    nativeCurrency: 'USD',
    priceStatus: 'live-at-partner',
    badge: 'AliExpress',
    primeEligible: false,
    deliveryEstimate: 'Global shipping & Buyer Protection on AliExpress',
    affiliateUrl: ALIEXPRESS_WOMENS_CLOTHING_URL,
    urlKind: 'category',
    imageKey: 'growthBundle',
    secondaryImageKey: 'heroWorkspace',
    imageIsIllustrative: false,
    description:
      "Explore trench coats, ribbed knit sweaters, everyday dresses, blouses, athleisure, and wardrobe essentials curated via AliExpress Women's Clothing.",
    highlights: [
      "Direct AliExpress Portals category link for Women's Clothing",
      'Includes seasonal outerwear, knitwear, blouses, dresses, skirts & loungewear',
      'Check exact size charts, buyer fit reviews & live Choice shipping on AliExpress'
    ],
    specs: [
      { label: 'Category', value: "Women's Clothing" },
      { label: 'Department', value: 'AliExpress Category Showcase' },
      { label: 'Price', value: 'Live price on AliExpress' },
      { label: 'Retailer', value: 'AliExpress' }
    ],
    originStore: 'AliExpress',
    tags: [
      'aliexpress',
      'womens clothing',
      'women apparel',
      'fashion',
      'outerwear',
      'knitwear',
      'dresses'
    ]
  },
  ...(startechBulkCatalogRaw as CatalogRecord[]),
  ...(startechAppliancesCatalogRaw as CatalogRecord[]),
  ...(shopzScrapedCatalogRaw as CatalogRecord[]),
  ...(shopInShopCatalogRaw as CatalogRecord[]),
  ...(clothxtraCatalogRaw as CatalogRecord[]),
  ...(techdealCatalogRaw as CatalogRecord[]),
  ...(fabrilifeCatalogRaw as CatalogRecord[])
];

export const CURATED_CATALOG_RECORDS: CatalogRecord[] = RAW_CURATED_CATALOG_RECORDS.map(
  withRecordFallbackImage
);

function parseCsvMatrix(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }

  return rows;
}

function pickImageKeys(csvCategory: string, title: string): { main: ImageKey; secondary: ImageKey } {
  const cat = csvCategory.toLowerCase();
  const name = title.toLowerCase();

  if (cat.includes('microphone') || name.includes('microphone')) {
    return { main: 'headphoneStand', secondary: 'headphones' };
  }
  if (
    cat.includes('earbud') ||
    cat.includes('headphone') ||
    cat.includes('headset') ||
    cat.includes('speaker') ||
    name.includes('earbud') ||
    name.includes('earphone') ||
    name.includes('speaker')
  ) {
    return { main: 'headphones', secondary: 'headphoneStand' };
  }
  if (cat.includes('laptop stand') || cat.includes('tripod') || name.includes('tripod')) {
    return { main: 'monitorArm', secondary: 'heroWorkspace' };
  }
  if (
    cat.includes('table lamp') ||
    cat.includes('photographic lighting') ||
    name.includes('lamp') ||
    name.includes('rgb')
  ) {
    return { main: 'screenbar', secondary: 'heroWorkspace' };
  }
  if (
    name.includes('power bank') ||
    cat.includes('flashlight') ||
    cat.includes('fan') ||
    cat.includes('light bulb') ||
    cat.includes('cooler')
  ) {
    return { main: 'magsafe', secondary: 'growthBundle' };
  }
  if (cat.includes('watch') || name.includes('watch')) {
    return { main: 'heroWorkspace', secondary: 'deskMat' };
  }
  if (
    cat.includes('trimmer') ||
    cat.includes('calculator') ||
    name.includes('mobile') ||
    name.includes('tv box')
  ) {
    return { main: 'mouse', secondary: 'growthBundle' };
  }
  return { main: 'growthBundle', secondary: 'deskMat' };
}

function extractBrand(title: string): string {
  const knownBrands = [
    'Smiling Shark',
    'SmilingShark',
    'DUX DUCIS',
    'DOCO LAB',
    'DocoLab',
    'DoCo Lab',
    'JY Super',
    'CMF by Nothing',
    'PreSonus',
    'Therabody',
    'Theragun',
    'Sennheiser',
    'SteelSeries',
    'Skullcandy',
    'SmartDevil',
    'HiFuture',
    'Marshall',
    'Logitech',
    'Samsung',
    'Panasonic',
    'Sunnylife',
    'UGREEN',
    'Anker',
    'Baseus',
    'WIWU',
    'Mcdodo',
    'Hoco',
    'Ulanzi',
    'Joyroom',
    'Borofone',
    'ACEFAST',
    'Ldnio',
    'Remax',
    'Awei',
    'HAVIT',
    'CUKTECH',
    'Hagibis',
    'Nillkin',
    'Ringke',
    'Pitaka',
    'Benks',
    'Momax',
    'X-Level',
    'XUNDD',
    'Blueo',
    'ESR',
    'Casio',
    'Fastrack',
    'Sonata',
    'Poedagar',
    'Timex',
    'Seiko',
    'Romanson',
    'SKMEI',
    'NAVIFORCE',
    'Curren',
    'OLEVS',
    'SAMS',
    'Xiaomi',
    'Redmi',
    'Haylou',
    'Oraimo',
    'Zeblaze',
    'Huawei',
    'Honor',
    'OnePlus',
    'COLMI',
    'Kemei',
    'Enchen',
    'VGR',
    'Philips',
    'Braun',
    'Yuwell',
    'DJI',
    'Insta360',
    'SJCAM',
    'Ausek',
    'Foscam',
    'HIVE',
    'FIFINE',
    'OZUKO',
    'BANGE',
    'Arctic Hunter',
    'Jmary',
    'Plokama',
    'NeePho',
    'TOKQI',
    'SeeAudio',
    'ZiiGaat',
    'TANCHJIM',
    'COZOY',
    'Beats',
    'Sony',
    'JBL',
    'Bose',
    'Nothing',
    'CMF',
    'Rapoo',
    'COUGAR',
    'ASUS',
    'Dell',
    'Deli',
    'YAGE',
    'QCY',
    'KZ',
    'QKZ',
    'UiiSii',
    'Wavefun',
    'Binge',
    'Ulex',
    'Lenovo',
    'BIOAQUA',
    'PLEXTONE',
    'Apexel',
    'Marsriva',
    'SAKO',
    'TQIU',
    'LG',
    'W-KING',
    'Valdus',
    'MEMO',
    'PIVA',
    'COTECi',
    'Foneng',
    'Luucco',
    'CARTEKK',
    'Charome',
    'DexGen',
    'ZAYAN',
    'Supermoon',
    'JYSUPER',
    'Q&Q',
    'SKE',
    'KFI',
    'XO'
  ];

  const lower = title.toLowerCase();
  const matched = knownBrands.find((b) => lower.startsWith(b.toLowerCase()));
  if (matched) return matched;
  if (lower.startsWith('for dji ')) return 'DJI';
  const firstWord = title.split(/\s+/)[0] || 'Shopz BD';
  return firstWord.replace(/[^a-zA-Z0-9&-]/g, '') || 'Shopz BD';
}

function buildCsvProductId(link: string, title: string, idx: number): string {
  try {
    const u = new URL(link);
    const seg = u.pathname.split('/').filter(Boolean).pop();
    if (seg) return `csv-${seg.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`;
  } catch {
    // Fallback to title slug
  }
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `csv-${slug || 'item'}-${idx}`;
}

export function ensureShopzReferralUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return SHOPZ_PRODUCTS_REF_URL;
  try {
    const u = new URL(trimmed);
    u.searchParams.delete('ref');
    u.searchParams.set('ref', 'mahbubur-rahman-shahin');
    return u.toString();
  } catch {
    if (trimmed.includes('ref=mahbubur-rahman-shahin')) return trimmed;
    const cleaned = trimmed.replace(/([?&])ref=[^&]*(&?)/gi, (_m, sep, tail) =>
      sep === '?' && tail ? '?' : tail ? '&' : ''
    );
    const sep = cleaned.includes('?') ? '&' : '?';
    return `${cleaned}${sep}ref=mahbubur-rahman-shahin`;
  }
}

export function parseShopzCsvRecords(csvText: string, defaultBdtRate = 121.5): CatalogRecord[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.toLowerCase());
  const prodIdx = header.findIndex((h) => h.includes('product'));
  const catIdx = header.findIndex((h) => h.includes('category'));
  const priceIdx = header.findIndex((h) => h.includes('price'));
  const linkIdx = header.findIndex((h) => h.includes('link'));

  if (prodIdx < 0 || linkIdx < 0) return [];

  const seenIds = new Set<string>();
  const safeRate = defaultBdtRate > 1 ? defaultBdtRate : 121.5;

  const records: CatalogRecord[] = [];
  for (let idx = 0; idx < matrix.length - 1; idx++) {
    const cols = matrix[idx + 1];
    const product = cols[prodIdx] || '';
    const csvCategory = catIdx >= 0 ? cols[catIdx] || 'Tech & Lifestyle' : 'Tech & Lifestyle';
    const rawPriceStr = priceIdx >= 0 ? cols[priceIdx] || '0' : '0';
    const rawLink = cols[linkIdx] || '';

    if (!product || !rawLink.startsWith('https://')) continue;
    // Enforce explicit instruction to skip any fabrilife links if encountered
    if (rawLink.toLowerCase().includes('fabrilife.com')) continue;

    let id = buildCsvProductId(rawLink, product, idx);
    while (seenIds.has(id)) {
      id = `${id}-${idx}`;
    }
    seenIds.add(id);

    const rawBdt = Number.parseFloat(rawPriceStr.replace(/[^0-9.]/g, '')) || 0;
    const usdPrice = rawBdt > 0 ? Number((rawBdt / safeRate).toFixed(2)) : 0;
    const category = mapCsvCategoryToStoreCategory(csvCategory, product, 'Shopz BD');
    const brand = extractBrand(product);
    const images = pickImageKeys(csvCategory, product);
    const affiliateUrl = ensureShopzReferralUrl(rawLink);
    const hasRefPrice = rawBdt > 0;

    records.push(
      withRecordFallbackImage({
        id,
        title: product,
        brand,
        category,
        department: 'Shopz BD Tech Deals',
        csvCategory,
        sourceType: 'uploaded-csv',
        nativePrice: rawBdt,
        nativeCurrency: 'BDT',
        price: usdPrice,
        priceStatus: hasRefPrice ? 'reference' : 'live-at-partner',
        badge: 'Shopz BD',
        primeEligible: false,
        deliveryEstimate: 'Check delivery & stock on Shopz BD',
        affiliateUrl,
        urlKind: 'product',
        imageKey: images.main,
        secondaryImageKey: images.secondary,
        imageIsIllustrative: true,
        description: hasRefPrice
          ? `${product} (${csvCategory}) available on Shopz BD. View live stock, specifications, and delivery options.`
          : `${product} (${csvCategory}) available on Shopz BD. Check current price, stock, and Bangladesh shipping on Shopz BD.`,
        highlights: [
          `Product: ${product}`,
          `Department: ${csvCategory}`,
          hasRefPrice
            ? `Listed Price: ${rawBdt.toLocaleString('en-US')} BDT`
            : 'Live pricing and availability appear directly on Shopz BD',
          'Direct checkout via Shopz BD'
        ],
        specs: [
          { label: 'Brand', value: brand },
          { label: 'Department', value: csvCategory },
          {
            label: 'Price',
            value: hasRefPrice ? `${rawBdt.toLocaleString('en-US')} BDT` : 'Check live price on Shopz BD'
          },
          { label: 'Retailer', value: 'Shopz BD' }
        ],
        originStore: 'Shopz BD',
        tags: [
          category.toLowerCase(),
          csvCategory.toLowerCase(),
          brand.toLowerCase(),
          'bangladesh',
          'shopz'
        ]
      })
    );
  }

  return records;
}

function parseCombinedBdtPricePair(rawText: string): { currentBdt: number; originalBdt: number } {
  const matches = rawText.match(/[\d,]+(?:\.\d+)?/g) || [];
  const parsed = matches
    .map((m) => Number.parseFloat(m.replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0);
  const currentBdt = parsed[0] || 0;
  const originalBdt = parsed[1] && parsed[1] > currentBdt ? parsed[1] : 0;
  return { currentBdt, originalBdt };
}

function buildShopzScrapedProductId(productUrl: string, title: string, idx: number, isDirectProduct: boolean): string {
  if (isDirectProduct) {
    try {
      const parsed = new URL(productUrl);
      const seg = parsed.pathname.split('/').filter(Boolean).pop();
      if (seg) {
        const cleanSlug = seg.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 96).replace(/-+$/, '');
        if (cleanSlug) return `shopz-${cleanSlug}`;
      }
    } catch {
      // Fallback to title slug
    }
  }
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 52) || `item-${idx}`;
  return isDirectProduct ? `shopz-${slug}` : `shopz-5-${slug}`;
}

export function parseShopzScraperCsvRecords(csvText: string, defaultBdtRate = 121.5): CatalogRecord[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.toLowerCase());
  const iUrl = header.indexOf('url');
  const iDirectTitle = header.indexOf('title');
  const iDirectBrand = header.indexOf('text 2');
  const iDirectExtra = header.indexOf('aspect square 2');
  const iDirectPrice = header.indexOf('text');
  const iImg = header.indexOf('image');

  const isPaginatedProductExport = iUrl >= 0 && iDirectTitle >= 0 && iDirectPrice >= 0;

  const iStart = header.indexOf('web_scraper_start_url');
  const iLegacyTitle = header.indexOf('data');
  const iLegacyBrand = header.indexOf('data2');
  const iLegacyPrice = header.indexOf('price');
  const iLegacyBadge = header.indexOf('data3');
  const iLegacyOrig = header.indexOf('price2');

  if (!isPaginatedProductExport && (iLegacyTitle < 0 || iLegacyPrice < 0)) return [];

  const safeRate = defaultBdtRate > 1 ? defaultBdtRate : 121.5;
  const seenIds = new Set<string>();
  const records: CatalogRecord[] = [];

  for (let idx = 0; idx < matrix.length - 1; idx++) {
    const cols = matrix[idx + 1];
    const title = (isPaginatedProductExport ? cols[iDirectTitle] : cols[iLegacyTitle] || '').trim();
    if (!title) continue;

    const rawUrl = isPaginatedProductExport
      ? (cols[iUrl] || '').trim()
      : iStart >= 0
      ? (cols[iStart] || SHOPZ_PRODUCTS_REF_URL).trim()
      : SHOPZ_PRODUCTS_REF_URL;

    if (!rawUrl.startsWith('https://')) continue;
    if (rawUrl.toLowerCase().includes('fabrilife.com')) continue;

    const affiliateUrl = ensureShopzReferralUrl(rawUrl);
    const isSpecificProductUrl = /^https:\/\/(?:www\.)?shopz\.com\.bd\/product\/[^/?#]+/i.test(affiliateUrl);
    const urlKind: 'product' | 'portal' = isSpecificProductUrl ? 'product' : 'portal';

    const rawBrandCandidate = isPaginatedProductExport
      ? iDirectBrand >= 0
        ? (cols[iDirectBrand] || '').trim()
        : ''
      : iLegacyBrand >= 0
      ? (cols[iLegacyBrand] || '').trim()
      : '';
    const brandLooksInvalid =
      !rawBrandCandidate ||
      /[৳$€£]|\bbdt\b|^[\d.,%\s+-]+$/i.test(rawBrandCandidate);
    const brand = brandLooksInvalid ? extractBrand(title) : rawBrandCandidate;

    let rawBdt = 0;
    let rawOrigBdt = 0;
    let extraTag = '';
    if (isPaginatedProductExport) {
      const priceSource = (cols[iDirectPrice] || '').trim() || (rawBrandCandidate.includes('৳') ? rawBrandCandidate : '');
      const parsedPrices = parseCombinedBdtPricePair(priceSource);
      rawBdt = parsedPrices.currentBdt;
      rawOrigBdt = parsedPrices.originalBdt;
      const rawExtra = iDirectExtra >= 0 ? (cols[iDirectExtra] || '').trim() : '';
      if (/^\d+$/.test(rawExtra)) {
        extraTag = `-${rawExtra}%`;
      } else if (/^featured$/i.test(rawExtra)) {
        extraTag = 'Featured';
      } else {
        extraTag = rawExtra;
      }
    } else {
      rawBdt = Number.parseFloat((cols[iLegacyPrice] || '').replace(/[^0-9.]/g, '')) || 0;
      rawOrigBdt = iLegacyOrig >= 0 ? Number.parseFloat((cols[iLegacyOrig] || '').replace(/[^0-9.]/g, '')) || 0 : 0;
      extraTag = iLegacyBadge >= 0 ? (cols[iLegacyBadge] || '').trim() : '';
    }

    const usdPrice = rawBdt > 0 ? Number((rawBdt / safeRate).toFixed(2)) : 0;
    const origUsd = rawOrigBdt > rawBdt ? Number((rawOrigBdt / safeRate).toFixed(2)) : undefined;
    const externalImageUrl = iImg >= 0 ? (cols[iImg] || '').trim() : '';

    const subCat = inferShopzSubCategory(title);
    const category = mapCsvCategoryToStoreCategory(subCat, title, 'Shopz BD');
    const images = pickImageKeys(subCat, title);

    const baseId = buildShopzScrapedProductId(affiliateUrl, title, idx, isSpecificProductUrl);
    let id = baseId;
    while (seenIds.has(id)) {
      id = `${baseId}-${idx}`;
    }
    seenIds.add(id);

    const isDiscount = /^-\d+%$/.test(extraTag);
    const isRating = /^\d+(\.\d+)?\(\d+\)$/.test(extraTag);
    const priceLine = origUsd
      ? `${rawBdt.toLocaleString('en-US')} BDT (reg. ${rawOrigBdt.toLocaleString('en-US')} BDT${isDiscount ? ` · ${extraTag.replace('-', '')} off` : ''})`
      : `${rawBdt.toLocaleString('en-US')} BDT`;

    const highlights = [
      `Brand: ${brand} · ${subCat}`,
      `Listed Price: ${priceLine} on Shopz BD`
    ];
    if (isRating) highlights.push(`Shopz Customer Rating: ${extraTag}`);
    else if (extraTag === 'Featured') highlights.push('Featured listing on Shopz BD');
    highlights.push('Direct checkout & nationwide Bangladesh delivery via Shopz BD');

    const specs = [
      { label: 'Brand', value: brand },
      { label: 'Category', value: subCat },
      { label: 'Price', value: priceLine }
    ];
    if (isRating) specs.push({ label: 'Customer Rating', value: extraTag });
    specs.push({ label: 'Retailer', value: 'Shopz BD' });

    records.push(
      withRecordFallbackImage({
        id,
        title,
        brand,
        category,
        department: 'Shopz BD Tech Deals',
        csvCategory: subCat,
        sourceType: 'uploaded-csv',
        nativePrice: rawBdt,
        nativeCurrency: 'BDT',
        price: usdPrice,
        priceStatus: rawBdt > 0 ? 'reference' : 'live-at-partner',
        ...(origUsd ? { originalPrice: origUsd, nativeOriginalPrice: rawOrigBdt } : {}),
        badge: 'Shopz BD',
        primeEligible: false,
        deliveryEstimate: 'Check delivery & stock on Shopz BD',
        affiliateUrl,
        urlKind,
        imageKey: images.main,
        secondaryImageKey: images.secondary,
        ...(externalImageUrl.startsWith('https://') ? { externalImageUrl } : {}),
        imageIsIllustrative: false,
        description: `${title} (${brand} · ${subCat}) listed at ৳${rawBdt.toLocaleString('en-US')}${origUsd ? ` (reg. ৳${rawOrigBdt.toLocaleString('en-US')})` : ''} on Shopz BD. View live stock and Bangladesh shipping on Shopz BD.`,
        highlights,
        specs,
        originStore: 'Shopz BD',
        tags: [
          category.toLowerCase(),
          subCat.toLowerCase(),
          brand.toLowerCase(),
          'bangladesh',
          'shopz'
        ]
      })
    );
  }

  return records;
}

export function ensureStartechTrackingUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return STARTECH_AFFILIATE_URL;
  try {
    const u = new URL(trimmed);
    if (!u.hostname.toLowerCase().includes('startech.com.bd')) {
      return STARTECH_AFFILIATE_URL;
    }
    u.searchParams.delete('tracking');
    u.searchParams.set('tracking', STARTECH_TRACKING_PARAM);
    return u.toString();
  } catch {
    if (!trimmed.toLowerCase().includes('startech.com.bd')) {
      return STARTECH_AFFILIATE_URL;
    }
    const cleaned = trimmed.replace(/([?&])tracking=[^&]*(&?)/gi, (_m, sep, tail) =>
      sep === '?' && tail ? '?' : tail ? '&' : ''
    );
    const sep = cleaned.includes('?') ? '&' : '?';
    return `${cleaned}${sep}tracking=${STARTECH_TRACKING_PARAM}`;
  }
}

const STARTECH_CANONICAL_BRANDS: ReadonlyArray<{ prefix: string; brand: string }> = [
  { prefix: 'bright star', brand: 'Bright Star' },
  { prefix: 'super general', brand: 'Super General' },
  { prefix: 'delonghi', brand: 'DeLonghi' },
  { prefix: 'panasonic', brand: 'Panasonic' },
  { prefix: 'whirlpool', brand: 'Whirlpool' },
  { prefix: 'kelvinator', brand: 'Kelvinator' },
  { prefix: 'atomberg', brand: 'Atomberg' },
  { prefix: 'shameem', brand: 'Shameem' },
  { prefix: 'samsung', brand: 'Samsung' },
  { prefix: 'hitachi', brand: 'Hitachi' },
  { prefix: 'hisense', brand: 'Hisense' },
  { prefix: 'kenwood', brand: 'Kenwood' },
  { prefix: 'philips', brand: 'Philips' },
  { prefix: 'vyvylabs', brand: 'Vyvylabs' },
  { prefix: 'jisulife', brand: 'Jisulife' },
  { prefix: 'luminous', brand: 'Luminous' },
  { prefix: 'realview', brand: 'Realview' },
  { prefix: 'xiaomi', brand: 'Xiaomi' },
  { prefix: 'singer', brand: 'Singer' },
  { prefix: 'oraimo', brand: 'Oraimo' },
  { prefix: 'pigeon', brand: 'Pigeon' },
  { prefix: 'orvibo', brand: 'Orvibo' },
  { prefix: 'pureit', brand: 'Pureit' },
  { prefix: 'miyako', brand: 'Miyako' },
  { prefix: 'ariston', brand: 'Ariston' },
  { prefix: 'pakhtun', brand: 'Pakhtun' },
  { prefix: 'saffron', brand: 'Saffron' },
  { prefix: 'baseus', brand: 'Baseus' },
  { prefix: 'geepas', brand: 'Geepas' },
  { prefix: 'saachi', brand: 'Saachi' },
  { prefix: 'warmac', brand: 'WARMAC' },
  { prefix: 'havells', brand: 'Havells' },
  { prefix: 'arctic', brand: 'Arctic' },
  { prefix: 'bosch', brand: 'Bosch' },
  { prefix: 'haier', brand: 'Haier' },
  { prefix: 'smart', brand: 'Smart' },
  { prefix: 'qulik', brand: 'Qulik' },
  { prefix: 'sharp', brand: 'Sharp' },
  { prefix: 'midea', brand: 'Midea' },
  { prefix: 'tefal', brand: 'Tefal' },
  { prefix: 'candy', brand: 'Candy' },
  { prefix: 'rangs', brand: 'Rangs' },
  { prefix: 'simex', brand: 'SIMEX' },
  { prefix: 'honor', brand: 'Honor' },
  { prefix: 'dyson', brand: 'Dyson' },
  { prefix: 'jusal', brand: 'Jusal' },
  { prefix: 'gree', brand: 'Gree' },
  { prefix: 'beko', brand: 'Beko' },
  { prefix: 'tesy', brand: 'Tesy' },
  { prefix: 'elba', brand: 'Elba' },
  { prefix: 'jack', brand: 'Jack' },
  { prefix: 'rowa', brand: 'ROWA' },
  { prefix: 'sony', brand: 'Sony' },
  { prefix: 'hoco', brand: 'Hoco' },
  { prefix: 'wiwu', brand: 'WiWU' },
  { prefix: 'yage', brand: 'YAGE' },
  { prefix: 'tcl', brand: 'TCL' },
  { prefix: 'lg', brand: 'LG' }
];

function extractStartechApplianceBrand(title: string): string {
  const lower = title.trim().toLowerCase();
  if (lower.startsWith('rechargeable ')) return 'Star Tech';
  const matched = STARTECH_CANONICAL_BRANDS.find(
    (entry) => lower === entry.prefix || lower.startsWith(`${entry.prefix} `)
  );
  if (matched) return matched.brand;
  const firstWord = title.split(/\s+/)[0] || 'Star Tech';
  return firstWord.replace(/[^a-zA-Z0-9&-]/g, '') || 'Star Tech';
}

function classifyStartechApplianceRecord(title: string): {
  category: Exclude<ProductCategory, 'All Departments (Mega Store)'>;
  subCategory: string;
  imageKey: ImageKey;
  secondaryImageKey: ImageKey;
} {
  const lower = title.toLowerCase();

  if (/\b(table lamp|clip lamp|reading.*lamp)\b/.test(lower)) {
    return {
      category: 'Office & Workspace',
      subCategory: 'Table & Desk Lamps',
      imageKey: 'screenbar',
      secondaryImageKey: 'heroWorkspace'
    };
  }
  if (/\b(fan|air cooler|purifier|humidifier|charger light|bulb|air fryer|airfryer|deep fryer)\b/.test(lower)) {
    return {
      category: 'Smart Home & Power',
      subCategory: /\bfan\b/.test(lower)
        ? 'Fans & Cooling'
        : /\b(air fryer|airfryer|deep fryer)\b/.test(lower)
        ? 'Air Fryers & Kitchen'
        : /\b(purifier|humidifier)\b/.test(lower)
        ? 'Air Purifiers & Comfort'
        : 'Emergency Lights & Power',
      imageKey: 'magsafe',
      secondaryImageKey: 'growthBundle'
    };
  }
  if (/\b(tv|television|google tv|android.*tv|qled|oled)\b/.test(lower)) {
    return {
      category: 'Electronics & Gadgets',
      subCategory: 'Smart TVs & Displays',
      imageKey: 'growthBundle',
      secondaryImageKey: 'heroWorkspace'
    };
  }
  if (/\b(ac|air conditioner|inverter ac)\b/.test(lower)) {
    return {
      category: 'Star Tech BD Gadgets',
      subCategory: 'Air Conditioners',
      imageKey: 'growthBundle',
      secondaryImageKey: 'deskMat'
    };
  }
  if (/\b(washing machine|washer|dryer)\b/.test(lower)) {
    return {
      category: 'Star Tech BD Gadgets',
      subCategory: 'Washing Machines',
      imageKey: 'growthBundle',
      secondaryImageKey: 'deskMat'
    };
  }
  if (/\b(refrigerator|fridge|freezer)\b/.test(lower)) {
    return {
      category: 'Star Tech BD Gadgets',
      subCategory: 'Refrigerators & Freezers',
      imageKey: 'growthBundle',
      secondaryImageKey: 'deskMat'
    };
  }
  if (/\b(geyser|water heater)\b/.test(lower)) {
    return {
      category: 'Star Tech BD Gadgets',
      subCategory: 'Water Heaters & Geysers',
      imageKey: 'growthBundle',
      secondaryImageKey: 'deskMat'
    };
  }
  if (/\b(microwave|oven|toaster|kettle|rice cooker|pressure cooker|blender|mixer|coffee|espresso|juicer|induction|cooker)\b/.test(lower)) {
    return {
      category: 'Star Tech BD Gadgets',
      subCategory: 'Kitchen Appliances',
      imageKey: 'growthBundle',
      secondaryImageKey: 'deskMat'
    };
  }
  if (/\b(iron|steamer)\b/.test(lower)) {
    return {
      category: 'Star Tech BD Gadgets',
      subCategory: 'Irons & Garment Care',
      imageKey: 'growthBundle',
      secondaryImageKey: 'deskMat'
    };
  }
  if (/\b(vacuum|sewing machine)\b/.test(lower)) {
    return {
      category: 'Star Tech BD Gadgets',
      subCategory: /\bsewing\b/.test(lower) ? 'Sewing Machines' : 'Vacuum Cleaners',
      imageKey: 'growthBundle',
      secondaryImageKey: 'deskMat'
    };
  }
  return {
    category: 'Star Tech BD Gadgets',
    subCategory: 'Home Appliances',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat'
  };
}

function buildStartechProductId(productUrl: string, title: string, idx: number): string {
  try {
    const parsed = new URL(productUrl);
    const seg = parsed.pathname.split('/').filter(Boolean).pop();
    if (seg) {
      const cleanSlug = seg
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 96)
        .replace(/-+$/, '');
      if (cleanSlug) return `startech-${cleanSlug}`;
    }
  } catch {
    // Fallback to title slug
  }
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 52) || `item-${idx}`;
  return `startech-${slug}`;
}

export function parseStartechAppliancesCsvRecords(csvText: string, defaultBdtRate = 121.5): CatalogRecord[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.toLowerCase());
  const iImg = header.indexOf('image');
  const iUrl = header.indexOf('url');
  const iSavings = header.indexOf('savings');
  const iTitle = header.indexOf('title');
  const iOrigPrice = header.indexOf('review count');
  const specIndices = ['text', 'text 2', 'text 3', 'text 4']
    .map((col) => header.indexOf(col))
    .filter((idx) => idx >= 0);
  const iPrice = header.indexOf('text 5');

  if (iUrl < 0 || iTitle < 0) return [];

  const safeRate = defaultBdtRate > 1 ? defaultBdtRate : 121.5;
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const records: CatalogRecord[] = [];

  for (let idx = 0; idx < matrix.length - 1; idx++) {
    const cols = matrix[idx + 1];
    const title = (cols[iTitle] || '').trim();
    const rawUrl = (cols[iUrl] || '').trim();
    if (!title || !rawUrl.startsWith('https://')) continue;
    if (!rawUrl.toLowerCase().includes('startech.com.bd')) continue;

    const canonicalBase = rawUrl.split('?')[0].replace(/\/+$/, '').toLowerCase();
    if (seenUrls.has(canonicalBase)) continue;
    seenUrls.add(canonicalBase);

    const affiliateUrl = ensureStartechTrackingUrl(rawUrl);

    const rawPriceStr = iPrice >= 0 ? (cols[iPrice] || '').trim() : '';
    const parsedPriceNum = Number.parseFloat(rawPriceStr.replace(/[^0-9.]/g, '')) || 0;
    const rawOrigStr = iOrigPrice >= 0 ? (cols[iOrigPrice] || '').trim() : '';
    const parsedOrigNum = Number.parseFloat(rawOrigStr.replace(/[^0-9.]/g, '')) || 0;
    const rawSavingsStr = iSavings >= 0 ? (cols[iSavings] || '').trim() : '';
    const parsedSavingsNum = Number.parseFloat(rawSavingsStr.replace(/[^0-9.]/g, '')) || 0;

    // Handle CSV shorthand thousands decimals (e.g. "1.15" -> 1150, "1.4" -> 1400, "1.65" -> 1650 BDT)
    let rawBdt = 0;
    if (parsedPriceNum > 0) {
      if (parsedSavingsNum === 0 && parsedOrigNum === 0 && parsedPriceNum < 50 && rawPriceStr.includes('.')) {
        rawBdt = Math.round(parsedPriceNum * 1000);
      } else {
        rawBdt = Math.round(parsedPriceNum);
      }
    }

    const rawOrigBdt =
      parsedOrigNum > rawBdt
        ? Math.round(parsedOrigNum)
        : parsedSavingsNum > 0 && rawBdt > 0
        ? rawBdt + Math.round(parsedSavingsNum)
        : 0;

    const usdPrice = rawBdt > 0 ? Number((rawBdt / safeRate).toFixed(2)) : 0;
    const origUsd = rawOrigBdt > rawBdt ? Number((rawOrigBdt / safeRate).toFixed(2)) : undefined;

    const rawImg = iImg >= 0 ? (cols[iImg] || '').trim() : '';
    const externalImageUrl = rawImg.startsWith('https://')
      ? rawImg.replace('-228x228.', '-500x500.')
      : '';

    const brand = extractStartechApplianceBrand(title);
    const { category, subCategory, imageKey, secondaryImageKey } = classifyStartechApplianceRecord(title);

    const baseId = buildStartechProductId(affiliateUrl, title, idx);
    let id = baseId;
    while (seenIds.has(id)) {
      id = `${baseId}-${idx}`;
    }
    seenIds.add(id);

    const specLines = specIndices
      .map((colIdx) => (cols[colIdx] || '').trim())
      .filter((line) => line.length > 0);

    const specs: { label: string; value: string }[] = [];
    for (let sIdx = 0; sIdx < specLines.length; sIdx++) {
      const line = specLines[sIdx];
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0 && colonIdx < 36) {
        specs.push({
          label: line.slice(0, colonIdx).trim(),
          value: line.slice(colonIdx + 1).trim()
        });
      } else {
        specs.push({
          label: `Feature ${sIdx + 1}`,
          value: line
        });
      }
    }

    const priceLine =
      rawBdt > 0
        ? rawOrigBdt > rawBdt
          ? `Ref. ${rawBdt.toLocaleString('en-US')} BDT (reg. ${rawOrigBdt.toLocaleString('en-US')} BDT) at Star Tech BD`
          : `Ref. ${rawBdt.toLocaleString('en-US')} BDT at Star Tech BD`
        : 'Check live price & availability at Star Tech BD';

    specs.push({
      label: 'Price',
      value: rawBdt > 0 ? `${rawBdt.toLocaleString('en-US')} BDT (Ref.)` : 'Check live price on Star Tech BD'
    });
    specs.push({ label: 'Retailer', value: 'Star Tech BD' });

    const highlights = [...specLines.slice(0, 3), priceLine];
    const description =
      specLines.length > 0
        ? `${title}. ${specLines.join(' · ')}. Available via Star Tech Bangladesh.`
        : `${title}. Available via Star Tech Bangladesh.`;

    const titleTags = title
      .toLowerCase()
      .split(/\s+/)
      .map((w) => w.replace(/[^a-z0-9-]+/g, ''))
      .filter((w) => w.length >= 2)
      .slice(0, 6);

    records.push(
      withRecordFallbackImage({
        id,
        title,
        brand,
        category,
        department: 'Star Tech BD Gadgets',
        csvCategory: subCategory,
        sourceType: 'uploaded-csv',
        ...(rawBdt > 0 ? { nativePrice: rawBdt } : {}),
        nativeCurrency: 'BDT',
        price: usdPrice,
        ...(origUsd ? { originalPrice: origUsd, nativeOriginalPrice: rawOrigBdt } : {}),
        priceStatus: rawBdt > 0 ? 'reference' : 'live-at-partner',
        badge: 'Star Tech',
        primeEligible: false,
        deliveryEstimate: 'Official Star Tech Bangladesh delivery & branch pickup',
        affiliateUrl,
        urlKind: 'product',
        imageKey,
        secondaryImageKey,
        ...(externalImageUrl ? { externalImageUrl } : {}),
        imageIsIllustrative: false,
        description,
        highlights,
        specs,
        originStore: 'Star Tech',
        tags: Array.from(
          new Set([
            brand.toLowerCase(),
            'startech',
            'bangladesh',
            subCategory.toLowerCase(),
            ...titleTags
          ])
        )
      })
    );
  }

  return records;
}

export function ensureShopInShopTrackingUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return SHOPINSHOP_AFFILIATE_URL;
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    if (!host.includes('shopinshop.com.bd')) {
      return SHOPINSHOP_AFFILIATE_URL;
    }
    u.searchParams.delete('sca_ref');
    u.searchParams.set('sca_ref', SHOPINSHOP_SCA_REF);
    return u.toString();
  } catch {
    if (!trimmed.toLowerCase().includes('shopinshop.com.bd')) {
      return SHOPINSHOP_AFFILIATE_URL;
    }
    const cleaned = trimmed.replace(/([?&])sca_ref=[^&]*(&?)/gi, (_m, sep, tail) =>
      sep === '?' && tail ? '?' : tail ? '&' : ''
    );
    const sep = cleaned.includes('?') ? '&' : '?';
    return `${cleaned}${sep}sca_ref=${SHOPINSHOP_SCA_REF}`;
  }
}

export function parseShopInShopCsvRecords(
  csvText: string,
  csvCollectionLabel = 'Shop in Shop Picks',
  defaultBdtRate = 121.5
): CatalogRecord[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.toLowerCase());
  const iUrl = header.indexOf('url');
  const iTitle = header.indexOf('title');
  const iPrice = header.indexOf('product price');
  const iOrig = header.indexOf('product price 2');
  const iNew = header.indexOf('new');

  if (iUrl < 0 || iTitle < 0 || iPrice < 0) return [];

  const safeRate = defaultBdtRate > 1 ? defaultBdtRate : 121.5;
  const seenUrls = new Set<string>();
  const seenIds = new Set<string>();
  const records: CatalogRecord[] = [];

  for (let idx = 0; idx < matrix.length - 1; idx++) {
    const cols = matrix[idx + 1];
    const title = (cols[iTitle] || '').trim();
    const rawUrl = (cols[iUrl] || '').trim();
    if (!title || !rawUrl.startsWith('https://')) continue;
    if (!rawUrl.toLowerCase().includes('shopinshop.com.bd')) continue;

    const canonicalBase = rawUrl.split('?')[0].replace(/\/+$/, '').toLowerCase();
    if (seenUrls.has(canonicalBase)) continue;
    seenUrls.add(canonicalBase);

    const affiliateUrl = ensureShopInShopTrackingUrl(rawUrl);
    const parseTk = (val: string) => {
      const m = val.replace(/,/g, '').match(/[\d]+(?:\.\d+)?/);
      return m ? Math.round(Number.parseFloat(m[0])) : 0;
    };
    const rawBdt = parseTk(cols[iPrice] || '');
    const rawOrigCandidate = iOrig >= 0 ? parseTk(cols[iOrig] || '') : 0;
    const rawOrigBdt = rawOrigCandidate > rawBdt ? rawOrigCandidate : 0;
    const usdPrice = rawBdt > 0 ? Number((rawBdt / safeRate).toFixed(2)) : 0;
    const origUsd = rawOrigBdt > rawBdt ? Number((rawOrigBdt / safeRate).toFixed(2)) : undefined;

    let slug = `item-${idx}`;
    try {
      const parsed = new URL(affiliateUrl);
      const seg = parsed.pathname.split('/').filter(Boolean).pop();
      if (seg) {
        slug = seg
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 80)
          .replace(/-+$/, '');
      }
    } catch {
      // Keep fallback slug
    }
    let id = `shopinshop-${slug || `item-${idx}`}`;
    let counter = 2;
    while (seenIds.has(id)) {
      id = `shopinshop-${slug.slice(0, 74)}-${counter++}`;
    }
    seenIds.add(id);

    const category = mapCsvCategoryToStoreCategory(csvCollectionLabel, title, 'Shop in Shop');
    const brand = title.split(/\s+/)[0] || 'Shop in Shop';
    const newFlag = iNew >= 0 ? (cols[iNew] || '').trim() : '';

    records.push(
      withRecordFallbackImage({
        id,
        title,
        brand,
        category,
        department: 'Shop in Shop Picks',
        csvCategory: csvCollectionLabel,
        sourceType: 'uploaded-csv',
        ...(rawBdt > 0 ? { nativePrice: rawBdt } : {}),
        nativeCurrency: 'BDT',
        price: usdPrice,
        ...(origUsd ? { originalPrice: origUsd, nativeOriginalPrice: rawOrigBdt } : {}),
        priceStatus: rawBdt > 0 ? 'reference' : 'live-at-partner',
        badge: 'Shop in Shop',
        primeEligible: false,
        deliveryEstimate: 'Official Shop in Shop Bangladesh nationwide delivery',
        affiliateUrl,
        urlKind: 'product',
        imageKey: 'growthBundle',
        secondaryImageKey: 'deskMat',
        imageIsIllustrative: false,
        description:
          rawBdt > 0
            ? `${title} (${brand} · ${csvCollectionLabel}) listed at ৳${rawBdt.toLocaleString('en-US')} on Shop in Shop Bangladesh.`
            : `${title} (${brand} · ${csvCollectionLabel}) available on Shop in Shop Bangladesh.`,
        highlights: [
          `Brand: ${brand} · ${csvCollectionLabel}`,
          rawBdt > 0
            ? `Listed Price: ${rawBdt.toLocaleString('en-US')} BDT on Shop in Shop`
            : 'Check live pricing on Shop in Shop',
          ...(newFlag ? [`Status: ${newFlag} Arrival`] : []),
          'Official Shop in Shop Bangladesh nationwide delivery'
        ],
        specs: [
          { label: 'Brand', value: brand },
          { label: 'Collection', value: csvCollectionLabel },
          {
            label: 'Price',
            value: rawBdt > 0 ? `${rawBdt.toLocaleString('en-US')} BDT` : 'Live at Shop in Shop'
          },
          { label: 'Retailer', value: 'Shop in Shop' }
        ],
        originStore: 'Shop in Shop',
        tags: Array.from(
          new Set([
            'shop in shop',
            'shopinshop',
            'bangladesh',
            brand.toLowerCase(),
            csvCollectionLabel.toLowerCase()
          ])
        )
      })
    );
  }

  return records;
}

export function ensureClothxtraTrackingUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return CLOTHXTRA_AFFILIATE_URL;
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    if (!host.includes('clothxtra.com')) {
      return CLOTHXTRA_AFFILIATE_URL;
    }
    const prodMatch = u.pathname.match(/\/products\/([^/?#]+)/i);
    if (prodMatch) {
      return `https://clothxtra.com/products/${prodMatch[1].toLowerCase()}?bg_ref=${CLOTHXTRA_TRACKING_PARAM}`;
    }
    if (u.pathname.replace(/\/+$/, '') === '/mrs') {
      return CLOTHXTRA_AFFILIATE_URL;
    }
    u.search = '';
    u.hash = '';
    u.searchParams.set('bg_ref', CLOTHXTRA_TRACKING_PARAM);
    return u.toString();
  } catch {
    if (!trimmed.toLowerCase().includes('clothxtra.com')) {
      return CLOTHXTRA_AFFILIATE_URL;
    }
    const prodMatch = trimmed.match(/\/products\/([^/?#]+)/i);
    if (prodMatch) {
      return `https://clothxtra.com/products/${prodMatch[1].toLowerCase()}?bg_ref=${CLOTHXTRA_TRACKING_PARAM}`;
    }
    const cleaned = trimmed.replace(/([?&])bg_ref=[^&]*(&?)/gi, (_m, sep, tail) =>
      sep === '?' && tail ? '?' : tail ? '&' : ''
    );
    const sep = cleaned.includes('?') ? '&' : '?';
    return `${cleaned}${sep}bg_ref=${CLOTHXTRA_TRACKING_PARAM}`;
  }
}

export function parseClothxtraCsvRecords(
  csvText: string,
  csvCollectionLabel = 'Clothxtra Kids & Baby',
  defaultBdtRate = 121.5
): CatalogRecord[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.trim().toLowerCase());
  const iImages = header.indexOf('images');
  const iUrlMedia = header.indexOf('url (media)');
  const iUrl = header.indexOf('url');
  const iTitle = header.indexOf('title');
  const iPrice = header.indexOf('price');
  const iBadge = header.indexOf('badge') >= 0 ? header.indexOf('badge') : header.indexOf('badges');
  const iDelivery = header.indexOf('delivery');

  if (iUrl < 0 || iTitle < 0) return [];

  const safeRate = defaultBdtRate > 1 ? defaultBdtRate : 121.5;
  const seenSlugs = new Set<string>();
  const seenIds = new Set<string>();
  const records: CatalogRecord[] = [];

  for (let idx = 0; idx < matrix.length - 1; idx++) {
    const cols = matrix[idx + 1];
    const title = (cols[iTitle] || '').trim();
    const rawUrl = ((iUrlMedia >= 0 ? cols[iUrlMedia] : '') || cols[iUrl] || '').trim();
    const fallbackUrl = (cols[iUrl] || '').trim();
    const effectiveUrl = rawUrl || fallbackUrl;
    const slugMatch = effectiveUrl.match(/\/products\/([^/?#]+)/i);
    if (!title || !slugMatch) continue;
    const slug = slugMatch[1].toLowerCase();
    if (seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);

    const affiliateUrl = ensureClothxtraTrackingUrl(effectiveUrl);
    const priceRaw = iPrice >= 0 ? (cols[iPrice] || '').trim() : '';
    const priceMatch = priceRaw.replace(/,/g, '').match(/[\d]+(?:\.\d+)?/);
    const rawBdt = priceMatch ? Math.round(Number.parseFloat(priceMatch[0])) : 0;
    const usdPrice = rawBdt > 0 ? Number((rawBdt / safeRate).toFixed(2)) : 0;

    let externalImageUrl = '';
    if (iImages >= 0 && cols[iImages]) {
      try {
        const parsedImgs = JSON.parse(cols[iImages]);
        if (Array.isArray(parsedImgs)) {
          const validImgs = parsedImgs.filter(
            (u): u is string => typeof u === 'string' && u.startsWith('https://') && !u.endsWith('.svg')
          );
          const nonChart = validImgs.filter((u) => !/size-chart/i.test(u));
          externalImageUrl = nonChart[0] || validImgs[0] || '';
        }
      } catch {
        // Ignore malformed image JSON
      }
    }

    const cleanSlug = slug
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 76)
      .replace(/-+$/, '');
    let id = `clothxtra-${cleanSlug || `item-${idx}`}`;
    let counter = 2;
    while (seenIds.has(id)) {
      id = `clothxtra-${cleanSlug.slice(0, 70)}-${counter++}`;
    }
    seenIds.add(id);

    const badgeRaw = iBadge >= 0 ? (cols[iBadge] || '').trim() : '';
    const deliveryRaw = iDelivery >= 0 ? (cols[iDelivery] || '').trim() : '';
    const hasFreeDelivery = /free\s*delivery/i.test(deliveryRaw) || /free\s*delivery/i.test(badgeRaw);
    const deliveryEstimate = hasFreeDelivery
      ? 'FREE nationwide delivery in Bangladesh via Clothxtra'
      : 'Nationwide Bangladesh delivery via Clothxtra';
    const brand = title.split(/\s+/)[0] || 'Clothxtra';

    records.push(
      withRecordFallbackImage({
        id,
        title,
        brand,
        category: 'Clothxtra Kids & Baby',
        department: 'Clothxtra Kids & Baby',
        csvCategory: csvCollectionLabel,
        sourceType: 'uploaded-csv',
        ...(rawBdt > 0 ? { nativePrice: rawBdt } : {}),
        nativeCurrency: 'BDT',
        price: usdPrice,
        priceStatus: rawBdt > 0 ? 'reference' : 'live-at-partner',
        badge: 'Clothxtra',
        primeEligible: false,
        deliveryEstimate,
        affiliateUrl,
        urlKind: 'product',
        imageKey: 'growthBundle',
        secondaryImageKey: 'deskMat',
        ...(externalImageUrl ? { externalImageUrl } : {}),
        imageIsIllustrative: false,
        description:
          rawBdt > 0
            ? `${title} (${csvCollectionLabel}) listed at ৳${rawBdt.toLocaleString('en-US')} on Clothxtra Bangladesh.`
            : `${title} (${csvCollectionLabel}) available on Clothxtra Bangladesh.`,
        highlights: [
          `Collection: ${csvCollectionLabel}`,
          rawBdt > 0
            ? `Listed Price: ${rawBdt.toLocaleString('en-US')} BDT on Clothxtra`
            : 'Check live sizing & price on Clothxtra',
          deliveryEstimate
        ],
        specs: [
          { label: 'Brand', value: brand },
          { label: 'Collection', value: csvCollectionLabel },
          {
            label: 'Price',
            value: rawBdt > 0 ? `${rawBdt.toLocaleString('en-US')} BDT` : 'Live at Clothxtra'
          },
          { label: 'Retailer', value: 'Clothxtra BD' }
        ],
        originStore: 'Clothxtra',
        tags: ['clothxtra', 'kids', 'toddler', 'baby', 'bangladesh', csvCollectionLabel.toLowerCase()]
      })
    );
  }

  return records;
}

export function ensureTechDealTrackingUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return TECHDEAL_AFFILIATE_URL;
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    if (!host.includes('techdeal.com.bd')) {
      return TECHDEAL_AFFILIATE_URL;
    }
    u.protocol = 'https:';
    u.hostname = 'www.techdeal.com.bd';
    u.hash = '';
    u.searchParams.delete('limit');
    u.searchParams.delete('tracking');
    u.searchParams.set('tracking', TECHDEAL_TRACKING_PARAM);
    return u.toString();
  } catch {
    if (!trimmed.toLowerCase().includes('techdeal.com.bd')) {
      return TECHDEAL_AFFILIATE_URL;
    }
    const withoutParams = trimmed
      .replace(/([?&])(limit|tracking)=[^&]*(&?)/gi, (_m, sep, _k, tail) =>
        sep === '?' && tail ? '?' : tail ? '&' : ''
      )
      .replace(/\?$/, '');
    const sep = withoutParams.includes('?') ? '&' : '?';
    return `${withoutParams}${sep}tracking=${TECHDEAL_TRACKING_PARAM}`;
  }
}

const TECHDEAL_BRAND_PREFIXES: ReadonlyArray<{ prefix: string; brand: string }> = [
  { prefix: 'tp-link', brand: 'TP-Link' },
  { prefix: 'd-link', brand: 'D-Link' },
  { prefix: 't-wolf', brand: 'T-WOLF' },
  { prefix: 'pc power', brand: 'PC Power' },
  { prefix: 'prolink', brand: 'Prolink' },
  { prefix: 'logitech', brand: 'Logitech' },
  { prefix: 'mikrotik', brand: 'MikroTik' },
  { prefix: 'grandstream', brand: 'Grandstream' },
  { prefix: 'cambium', brand: 'Cambium' },
  { prefix: 'ruijie', brand: 'Ruijie' },
  { prefix: 'reyee', brand: 'Reyee' },
  { prefix: 'ubiquiti', brand: 'Ubiquiti' },
  { prefix: 'netgear', brand: 'NETGEAR' },
  { prefix: 'linksys', brand: 'Linksys' },
  { prefix: 'synology', brand: 'Synology' },
  { prefix: 'hp ', brand: 'HP' },
  { prefix: 'canon', brand: 'Canon' },
  { prefix: 'epson', brand: 'Epson' },
  { prefix: 'brother', brand: 'Brother' },
  { prefix: 'dell', brand: 'Dell' },
  { prefix: 'lenovo', brand: 'Lenovo' },
  { prefix: 'asus', brand: 'ASUS' },
  { prefix: 'acer', brand: 'Acer' },
  { prefix: 'rapoo', brand: 'Rapoo' },
  { prefix: 'havit', brand: 'HAVIT' },
  { prefix: 'a4tech', brand: 'A4Tech' },
  { prefix: 'fantech', brand: 'Fantech' },
  { prefix: 'redragon', brand: 'Redragon' },
  { prefix: 'corsair', brand: 'Corsair' },
  { prefix: 'razer', brand: 'Razer' },
  { prefix: 'steelseries', brand: 'SteelSeries' },
  { prefix: 'ugreen', brand: 'UGREEN' },
  { prefix: 'baseus', brand: 'Baseus' },
  { prefix: 'orico', brand: 'ORICO' },
  { prefix: 'xiaomi', brand: 'Xiaomi' },
  { prefix: 'tenda', brand: 'Tenda' },
  { prefix: 'totolink', brand: 'TOTOLINK' },
  { prefix: 'mercusys', brand: 'Mercusys' },
  { prefix: 'cudy', brand: 'Cudy' },
  { prefix: 'cisco', brand: 'Cisco' },
  { prefix: 'aruba', brand: 'Aruba' },
  { prefix: 'dahu', brand: 'Dahua' },
  { prefix: 'dahua', brand: 'Dahua' },
  { prefix: 'hikvision', brand: 'Hikvision' },
  { prefix: 'zkteco', brand: 'ZKTeco' },
  { prefix: 'sunmi', brand: 'SUNMI' },
  { prefix: 'rongta', brand: 'Rongta' },
  { prefix: 'xprinter', brand: 'Xprinter' },
  { prefix: 'honeywell', brand: 'Honeywell' },
  { prefix: 'zebra', brand: 'Zebra' },
  { prefix: 'remax', brand: 'Remax' },
  { prefix: 'hoco', brand: 'Hoco' },
  { prefix: 'anker', brand: 'Anker' },
  { prefix: 'joyroom', brand: 'Joyroom' },
  { prefix: 'wiwu', brand: 'WiWU' },
  { prefix: 'sony', brand: 'Sony' },
  { prefix: 'jbl', brand: 'JBL' },
  { prefix: 'boya', brand: 'BOYA' },
  { prefix: 'fifine', brand: 'FIFINE' },
  { prefix: 'maono', brand: 'Maono' },
  { prefix: 'edifier', brand: 'Edifier' },
  { prefix: 'microlab', brand: 'Microlab' },
  { prefix: 'deluxe', brand: 'Deluxe' },
  { prefix: 'delux', brand: 'Delux' },
  { prefix: 'meetion', brand: 'Meetion' },
  { prefix: 'marvo', brand: 'Marvo' },
  { prefix: 'imice', brand: 'iMice' },
  { prefix: 'jd', brand: 'JD' },
  { prefix: 'porodo', brand: 'Porodo' },
  { prefix: 'green', brand: 'Green' },
  { prefix: 'sandisk', brand: 'SanDisk' },
  { prefix: 'transcend', brand: 'Transcend' },
  { prefix: 'kingston', brand: 'Kingston' },
  { prefix: 'samsung', brand: 'Samsung' },
  { prefix: 'wd', brand: 'WD' },
  { prefix: 'seagate', brand: 'Seagate' },
  { prefix: 'apor', brand: 'Aspor' },
  { prefix: 'aspor', brand: 'Aspor' },
  { prefix: 'ldnio', brand: 'LDNIO' },
  { prefix: 'moxom', brand: 'Moxom' },
  { prefix: 'foneng', brand: 'Foneng' }
];

function extractTechDealBrand(title: string): string {
  const lower = title.trim().toLowerCase();
  const matched = TECHDEAL_BRAND_PREFIXES.find(
    (entry) => lower === entry.prefix || lower.startsWith(`${entry.prefix} `) || lower.startsWith(entry.prefix)
  );
  if (matched) return matched.brand;
  const firstWord = title.split(/\s+/)[0] || 'TechDeal BD';
  return firstWord.replace(/[^a-zA-Z0-9&-]/g, '') || 'TechDeal BD';
}

function classifyTechDealRecord(
  title: string,
  csvCollectionLabel: string
): {
  category: Exclude<ProductCategory, 'All Departments (Mega Store)'>;
  imageKey: ImageKey;
  secondaryImageKey: ImageKey;
} {
  const lower = title.toLowerCase();

  if (
    /\b(speaker|headphone|headset|earphone|earbud|microphone|mic\b|soundbar|subwoofer|tws)\b/.test(
      lower
    )
  ) {
    return {
      category: 'Audio & Headphones',
      imageKey: lower.includes('mic') ? 'headphoneStand' : 'headphones',
      secondaryImageKey: 'headphoneStand'
    };
  }
  if (/\b(smartwatch|smart watch|watch|band)\b/.test(lower)) {
    return {
      category: 'Wearables & Smartwatches',
      imageKey: 'heroWorkspace',
      secondaryImageKey: 'deskMat'
    };
  }
  if (
    /\b(printer|scanner|toner|cartridge|laminat|binding|projector|presenter|cash drawer|pos|barcode|shredder|conference)\b/.test(
      lower
    ) ||
    csvCollectionLabel === 'Office Equipment'
  ) {
    return {
      category: 'Office & Workspace',
      imageKey: 'monitorArm',
      secondaryImageKey: 'heroWorkspace'
    };
  }
  if (
    /\b(power bank|powerbank|charger|ups|battery|extension|socket|surge|bulb|lamp)\b/.test(lower)
  ) {
    return {
      category: 'Smart Home & Power',
      imageKey: 'magsafe',
      secondaryImageKey: 'growthBundle'
    };
  }
  if (
    /\b(mouse|keyboard|webcam|router|switch|access point|repeater|extender|adapter|usb|hub|dongle|ssd|hdd|pen drive|pendrive|mouse pad|mousepad|card reader|cable|lan|ethernet|rj45|sfp|onu|olt|nas)\b/.test(
      lower
    ) ||
    csvCollectionLabel === 'Computer Peripherals' ||
    csvCollectionLabel === 'Networking Components'
  ) {
    return {
      category: 'Computers & Accessories',
      imageKey: lower.includes('mouse') ? 'mouse' : 'deskMat',
      secondaryImageKey: 'heroWorkspace'
    };
  }
  return {
    category: 'TechDeal BD Hardware',
    imageKey: 'growthBundle',
    secondaryImageKey: 'deskMat'
  };
}

function parseTechDealDigits(val: string): number {
  const digits = val.replace(/[^0-9]/g, '');
  if (!digits) return 0;
  return Number.parseInt(digits, 10) || 0;
}

export function parseTechDealCsvRecords(
  csvText: string,
  csvCollectionLabel = 'TechDeal BD Hardware',
  defaultBdtRate = 121.5
): CatalogRecord[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.trim().toLowerCase());
  const iImg = header.indexOf('image');
  const iUrl = header.indexOf('url');
  const iTitle = header.indexOf('title');
  const iLabels = header.indexOf('product labels');
  const iPrice = header.indexOf('price');
  const iReviewCount = header.indexOf('review count');

  if (iUrl < 0 || iTitle < 0 || iPrice < 0) return [];

  const isSixCol = iLabels >= 0 && iReviewCount >= 0;
  const safeRate = defaultBdtRate > 1 ? defaultBdtRate : 121.5;
  const seenUrls = new Set<string>();
  const seenIds = new Set<string>();
  const records: CatalogRecord[] = [];

  for (let idx = 0; idx < matrix.length - 1; idx++) {
    const cols = matrix[idx + 1];
    const title = (cols[iTitle] || '').trim();
    const rawUrl = (cols[iUrl] || '').trim();
    if (!title || !rawUrl.startsWith('http')) continue;
    if (!rawUrl.toLowerCase().includes('techdeal.com.bd')) continue;

    const canonicalBase = rawUrl.split('?')[0].replace(/\/+$/, '').toLowerCase();
    if (seenUrls.has(canonicalBase)) continue;
    seenUrls.add(canonicalBase);

    const affiliateUrl = ensureTechDealTrackingUrl(rawUrl);

    let currentBdt = 0;
    let origBdt = 0;

    if (isSixCol) {
      const labelsVal = (cols[iLabels] || '').trim();
      const priceStr = (cols[iPrice] || '').trim();
      const rcStr = (cols[iReviewCount] || '').trim();
      const pDigits = priceStr.replace(/[^0-9]/g, '');
      const rcDigits = rcStr.replace(/[^0-9]/g, '');

      if (!labelsVal) {
        // Scraper split last digit of the regular price into Review Count
        const reconstructed = pDigits + rcDigits;
        currentBdt = reconstructed ? Number.parseInt(reconstructed, 10) || 0 : 0;
      } else {
        const valA = pDigits ? Number.parseInt(pDigits, 10) || 0 : 0;
        const valB = rcDigits ? Number.parseInt(rcDigits, 10) || 0 : 0;
        if (valA > 0 && valB > 0) {
          currentBdt = Math.min(valA, valB);
          const candidateOrig = Math.max(valA, valB);
          if (candidateOrig > currentBdt) {
            origBdt = candidateOrig;
          }
        } else {
          currentBdt = valA || valB;
        }
      }
    } else {
      currentBdt = parseTechDealDigits(cols[iPrice] || '');
    }

    const usdPrice = currentBdt > 0 ? Number((currentBdt / safeRate).toFixed(2)) : 0;
    const origUsd = origBdt > currentBdt ? Number((origBdt / safeRate).toFixed(2)) : undefined;

    let slug = `item-${idx}`;
    try {
      const parsed = new URL(affiliateUrl);
      const seg = parsed.pathname.split('/').filter(Boolean).pop();
      if (seg) {
        slug = seg
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 76)
          .replace(/-+$/, '');
      }
    } catch {
      // Keep fallback slug
    }
    let id = `techdeal-${slug || `item-${idx}`}`;
    let counter = 2;
    while (seenIds.has(id)) {
      id = `techdeal-${slug.slice(0, 70)}-${counter++}`;
    }
    seenIds.add(id);

    const externalImageUrl = iImg >= 0 ? (cols[iImg] || '').trim() : '';
    const brand = extractTechDealBrand(title);
    const { category, imageKey, secondaryImageKey } = classifyTechDealRecord(title, csvCollectionLabel);
    const discountPct =
      origBdt > currentBdt && currentBdt > 0
        ? Math.round(((origBdt - currentBdt) / origBdt) * 100)
        : 0;

    const priceHighlight =
      currentBdt > 0
        ? origBdt > currentBdt
          ? `Price: ${currentBdt.toLocaleString('en-US')} BDT (reg. ${origBdt.toLocaleString('en-US')} BDT${discountPct > 0 ? ` · ${discountPct}% off` : ''})`
          : `Listed Price: ${currentBdt.toLocaleString('en-US')} BDT on TechDeal BD`
        : 'Check live pricing and stock on TechDeal BD';

    records.push(
      withRecordFallbackImage({
        id,
        title,
        brand,
        category,
        department: 'TechDeal BD Hardware',
        csvCategory: csvCollectionLabel,
        sourceType: 'uploaded-csv',
        ...(currentBdt > 0 ? { nativePrice: currentBdt } : {}),
        nativeCurrency: 'BDT',
        price: usdPrice,
        ...(origUsd ? { originalPrice: origUsd, nativeOriginalPrice: origBdt } : {}),
        priceStatus: currentBdt > 0 ? 'reference' : 'live-at-partner',
        badge: 'TechDeal BD',
        primeEligible: false,
        deliveryEstimate: 'Official TechDeal Bangladesh nationwide delivery',
        affiliateUrl,
        urlKind: 'product',
        imageKey,
        secondaryImageKey,
        ...(externalImageUrl.startsWith('https://') ? { externalImageUrl } : {}),
        imageIsIllustrative: false,
        description:
          currentBdt > 0
            ? `${title} (${brand} · ${csvCollectionLabel}) listed at ৳${currentBdt.toLocaleString('en-US')}${origBdt > currentBdt ? ` (reg. ৳${origBdt.toLocaleString('en-US')})` : ''} on TechDeal BD.`
            : `${title} (${brand} · ${csvCollectionLabel}) available on TechDeal BD.`,
        highlights: [
          `Brand: ${brand} · ${csvCollectionLabel}`,
          priceHighlight,
          'Nationwide Bangladesh delivery & direct checkout via TechDeal BD'
        ],
        specs: [
          { label: 'Brand', value: brand },
          { label: 'Collection', value: csvCollectionLabel },
          {
            label: 'Price',
            value: currentBdt > 0 ? `${currentBdt.toLocaleString('en-US')} BDT` : 'Live at TechDeal BD'
          },
          { label: 'Retailer', value: 'TechDeal BD' }
        ],
        originStore: 'TechDeal BD',
        tags: Array.from(
          new Set([
            'techdeal',
            'techdeal bd',
            'bangladesh',
            brand.toLowerCase(),
            csvCollectionLabel.toLowerCase(),
            category.toLowerCase()
          ])
        )
      })
    );
  }

  return records;
}

export function ensureFabrilifeTrackingUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return FABRILIFE_AFFILIATE_URL;
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    if (!host.includes('fabrilife.com')) {
      return FABRILIFE_AFFILIATE_URL;
    }
    u.protocol = 'https:';
    u.hostname = 'fabrilife.com';
    u.hash = '';
    const cleanPath = u.pathname.replace(/\/+$/, '') || '/';
    if (cleanPath === `/r/${FABRILIFE_TRACKING_PARAM.toLowerCase()}` || cleanPath.toLowerCase() === '/r/mrxshahin1') {
      return FABRILIFE_AFFILIATE_URL;
    }
    u.pathname = cleanPath;
    u.search = '';
    u.searchParams.set('ref', FABRILIFE_TRACKING_PARAM);
    return u.toString();
  } catch {
    if (!trimmed.toLowerCase().includes('fabrilife.com')) {
      return FABRILIFE_AFFILIATE_URL;
    }
    const base = trimmed.split('#')[0].split('?')[0].replace(/\/+$/, '');
    if (/\/r\/MRXSHAHIN1$/i.test(base)) {
      return FABRILIFE_AFFILIATE_URL;
    }
    return `${base}?ref=${FABRILIFE_TRACKING_PARAM}`;
  }
}

function inferFabrilifeCollectionLabel(title: string, url: string): string {
  const hay = `${title} ${url}`.toLowerCase();
  if (/\b(kid|kids|kid's|boy|boys|girl|girls|baby|toddler|years)\b/.test(hay)) {
    return 'Kids Winterwear';
  }
  if (/\b(women|womens|women's|kurti|salwar|kameez|tunic|palazzo|leggings|co-ord)\b/.test(hay)) {
    return 'Womens Winter & Ethnic';
  }
  if (/\b(men|mens|men's)\b/.test(hay)) {
    return 'Mens Winterwear';
  }
  return 'Fabrilife Winterwear';
}

function inferFabrilifeApparelType(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes('hoodie')) return 'Hoodie';
  if (lower.includes('sweatshirt')) return 'Sweatshirt';
  if (lower.includes('windbreaker') || lower.includes('jacket')) return 'Jacket';
  if (lower.includes('full sleeve') || lower.includes('t-shirt')) return 'Full Sleeve T-Shirt';
  if (lower.includes('kurti') || lower.includes('salwar') || lower.includes('tunic')) return 'Kurti & Ethnic';
  if (lower.includes('palazzo') || lower.includes('pant') || lower.includes('leggings') || lower.includes('jogger')) {
    return 'Pants & Palazzo';
  }
  if (lower.includes('co-ord') || lower.includes('pajama')) return 'Co-ords & Lounge';
  return 'Winterwear';
}

export function parseFabrilifeCsvRecords(
  csvText: string,
  csvCollectionLabel = 'Fabrilife Winterwear',
  defaultBdtRate = 121.5
): CatalogRecord[] {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.trim().toLowerCase());
  const iImg = header.indexOf('image');
  const iUrl = header.indexOf('url');
  const iPid = header.indexOf('product id');
  const iTitle = header.indexOf('title');
  const iSavings = header.indexOf('savings');
  const iPrice = header.indexOf('product price');
  const iOrigPrice = header.indexOf('review count (product price)');

  if (iUrl < 0 || iTitle < 0) return [];

  const safeRate = defaultBdtRate > 1 ? defaultBdtRate : 121.5;
  const deduped = new Map<
    string,
    {
      rawUrl: string;
      pid: string;
      title: string;
      price: number;
      orig: number;
      img: string;
    }
  >();

  for (let idx = 0; idx < matrix.length - 1; idx++) {
    const cols = matrix[idx + 1];
    const title = (cols[iTitle] || '').trim();
    const rawUrl = (cols[iUrl] || '').trim();
    if (!title || !rawUrl.toLowerCase().includes('fabrilife.com/product/')) continue;

    const canonical = rawUrl.split('?')[0].replace(/\/+$/, '').toLowerCase();
    const price = iPrice >= 0 ? parseTechDealDigits(cols[iPrice] || '') : 0;
    const origParsed = iOrigPrice >= 0 ? parseTechDealDigits(cols[iOrigPrice] || '') : 0;
    const savings = iSavings >= 0 ? parseTechDealDigits(cols[iSavings] || '') : 0;
    const orig =
      origParsed > price ? origParsed : price > 0 && savings > 0 ? price + savings : 0;
    const img = iImg >= 0 ? (cols[iImg] || '').trim() : '';
    const pid = iPid >= 0 ? (cols[iPid] || '').trim() : '';

    const prev = deduped.get(canonical);
    if (!prev || (prev.price === 0 && price > 0)) {
      deduped.set(canonical, { rawUrl, pid, title, price, orig, img });
    }
  }

  const seenIds = new Set<string>();
  const records: CatalogRecord[] = [];
  let idx = 0;

  for (const entry of deduped.values()) {
    const affiliateUrl = ensureFabrilifeTrackingUrl(entry.rawUrl);
    let slug = `item-${idx}`;
    try {
      const seg = new URL(affiliateUrl).pathname.split('/').filter(Boolean).pop();
      if (seg) {
        slug = seg
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 76)
          .replace(/-+$/, '');
      }
    } catch {
      // Keep fallback slug
    }
    let id = `fabrilife-${slug || `item-${idx}`}`;
    let counter = 2;
    while (seenIds.has(id)) {
      id = `fabrilife-${slug.slice(0, 70)}-${counter++}`;
    }
    seenIds.add(id);

    const currentBdt = entry.price;
    const origBdt = entry.orig > currentBdt && currentBdt > 0 ? entry.orig : 0;
    const usdPrice = currentBdt > 0 ? Number((currentBdt / safeRate).toFixed(2)) : 0;
    const origUsd = origBdt > currentBdt ? Number((origBdt / safeRate).toFixed(2)) : undefined;
    const collectionLabel =
      csvCollectionLabel && csvCollectionLabel !== 'Fabrilife Winterwear'
        ? csvCollectionLabel
        : inferFabrilifeCollectionLabel(entry.title, affiliateUrl);
    const apparelType = inferFabrilifeApparelType(entry.title);
    const discountPct =
      origBdt > currentBdt && currentBdt > 0
        ? Math.round(((origBdt - currentBdt) / origBdt) * 100)
        : 0;

    records.push(
      withRecordFallbackImage({
        id,
        title: entry.title,
        brand: 'Fabrilife',
        category: 'Fabrilife Winterwear',
        department: 'Fabrilife Winterwear',
        csvCategory: collectionLabel,
        sourceType: 'uploaded-csv',
        ...(currentBdt > 0 ? { nativePrice: currentBdt } : {}),
        nativeCurrency: 'BDT',
        price: usdPrice,
        ...(origUsd ? { originalPrice: origUsd, nativeOriginalPrice: origBdt } : {}),
        priceStatus: currentBdt > 0 ? 'reference' : 'live-at-partner',
        badge: 'Fabrilife',
        primeEligible: false,
        deliveryEstimate: 'Nationwide Bangladesh delivery via Fabrilife',
        affiliateUrl,
        urlKind: 'product',
        imageKey: 'growthBundle',
        secondaryImageKey: 'deskMat',
        ...(entry.img.startsWith('https://') ? { externalImageUrl: entry.img } : {}),
        imageIsIllustrative: false,
        description:
          currentBdt > 0
            ? `${entry.title} (${collectionLabel} · ${apparelType}) listed at ৳${currentBdt.toLocaleString('en-US')}${origBdt > currentBdt ? ` (reg. ৳${origBdt.toLocaleString('en-US')})` : ''} on Fabrilife Bangladesh.`
            : `${entry.title} (${collectionLabel} · ${apparelType}) available on Fabrilife Bangladesh.`,
        highlights: [
          `Collection: ${collectionLabel} · ${apparelType}`,
          currentBdt > 0
            ? origBdt > currentBdt
              ? `Listed Price: ${currentBdt.toLocaleString('en-US')} BDT (reg. ${origBdt.toLocaleString('en-US')} BDT${discountPct > 0 ? ` · ${discountPct}% off` : ''})`
              : `Listed Price: ${currentBdt.toLocaleString('en-US')} BDT on Fabrilife`
            : 'Check live pricing and sizing on Fabrilife',
          'Official Fabrilife Bangladesh nationwide delivery'
        ],
        specs: [
          { label: 'Brand', value: 'Fabrilife' },
          { label: 'Collection', value: collectionLabel },
          { label: 'Apparel Type', value: apparelType },
          ...(entry.pid ? [{ label: 'Product ID', value: entry.pid }] : []),
          {
            label: 'Price',
            value: currentBdt > 0 ? `${currentBdt.toLocaleString('en-US')} BDT` : 'Live at Fabrilife'
          },
          { label: 'Retailer', value: 'Fabrilife BD' }
        ],
        originStore: 'Fabrilife',
        tags: Array.from(
          new Set([
            'fabrilife',
            'winterwear',
            'apparel',
            'bangladesh',
            apparelType.toLowerCase(),
            collectionLabel.toLowerCase()
          ])
        )
      })
    );
    idx += 1;
  }

  return records;
}



