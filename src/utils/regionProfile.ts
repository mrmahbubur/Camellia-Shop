export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'BDT' | 'INR';

export type VisitorRegionCode =
  | 'BD'
  | 'US'
  | 'GB'
  | 'EU'
  | 'IN'
  | 'APAC'
  | 'MENA'
  | 'GLOBAL';

export type PartnerStoreOrigin =
  | 'Shopz BD'
  | 'Releva BD'
  | 'Star Tech'
  | 'TechDeal BD'
  | 'Illin BD'
  | 'Shop in Shop'
  | 'Clothxtra'
  | 'Fabrilife';

export interface RegionProfile {
  code: VisitorRegionCode;
  label: string;
  shortLabel: string;
  defaultCurrency: CurrencyCode;
  storePriority: PartnerStoreOrigin[];
  preferredThemeId: string;
  prioritySummary: string;
  deliverySummary: string;
  availabilityNote: string;
}

export const REGION_PROFILES: Record<VisitorRegionCode, RegionProfile> = {
  BD: {
    code: 'BD',
    label: 'Bangladesh',
    shortLabel: 'BD · BDT',
    defaultCurrency: 'BDT',
    storePriority: [
      'Shopz BD',
      'Star Tech',
      'TechDeal BD',
      'Releva BD',
      'Illin BD',
      'Shop in Shop',
      'Clothxtra',
      'Fabrilife'
    ],
    preferredThemeId: 'student-home',
    prioritySummary: 'Shopz BD, Star Tech, TechDeal BD, Releva BD, Illin BD, Shop in Shop, Clothxtra & Fabrilife Prioritized for Bangladesh',
    deliverySummary: 'Local Bangladesh partners with direct merchant checkout',
    availabilityNote:
      'Shopz BD, Star Tech, TechDeal BD, Releva BD, Illin BD, Shop in Shop, Clothxtra, and Fabrilife fulfill locally within Bangladesh; verify shipping eligibility at partner checkout.'
  },
  US: {
    code: 'US',
    label: 'United States',
    shortLabel: 'US · USD',
    defaultCurrency: 'USD',
    storePriority: [
      'Shopz BD',
      'Star Tech',
      'TechDeal BD',
      'Releva BD',
      'Illin BD',
      'Shop in Shop',
      'Clothxtra',
      'Fabrilife'
    ],
    preferredThemeId: 'remote-desk',
    prioritySummary: 'USD Display with Curated Partner Stores',
    deliverySummary: 'Direct partner checkout; live shipping verified on retailer site',
    availabilityNote:
      'Displayed USD values are approximate conversions for reference only; Bangladesh retailers (Shopz BD, Star Tech, TechDeal BD, Releva BD, Illin BD, Shop in Shop, Clothxtra, Fabrilife) primarily deliver inside Bangladesh.'
  },
  GB: {
    code: 'GB',
    label: 'United Kingdom',
    shortLabel: 'UK · GBP',
    defaultCurrency: 'GBP',
    storePriority: [
      'Shopz BD',
      'Star Tech',
      'TechDeal BD',
      'Releva BD',
      'Illin BD',
      'Shop in Shop',
      'Clothxtra',
      'Fabrilife'
    ],
    preferredThemeId: 'remote-desk',
    prioritySummary: 'GBP Display with Curated Partner Stores',
    deliverySummary: 'Partner-set shipping, VAT & import terms at destination checkout',
    availabilityNote:
      'Displayed GBP values are approximate conversions for reference only; verify dispatch eligibility and final price on the partner checkout.'
  },
  EU: {
    code: 'EU',
    label: 'Europe',
    shortLabel: 'EU · EUR',
    defaultCurrency: 'EUR',
    storePriority: [
      'Shopz BD',
      'Star Tech',
      'TechDeal BD',
      'Releva BD',
      'Illin BD',
      'Shop in Shop',
      'Clothxtra',
      'Fabrilife'
    ],
    preferredThemeId: 'creator-studio',
    prioritySummary: 'EUR Display with Curated Partner Stores',
    deliverySummary: 'VAT, shipping rates & availability verified on partner store',
    availabilityNote:
      'Displayed EUR values are approximate conversions for reference only; verify regional availability and import terms on the retailer checkout.'
  },
  IN: {
    code: 'IN',
    label: 'India',
    shortLabel: 'IN · INR',
    defaultCurrency: 'INR',
    storePriority: [
      'Shopz BD',
      'Star Tech',
      'TechDeal BD',
      'Releva BD',
      'Illin BD',
      'Shop in Shop',
      'Clothxtra',
      'Fabrilife'
    ],
    preferredThemeId: 'remote-desk',
    prioritySummary: 'INR Currency Display with Curated Tech & Retail Partners',
    deliverySummary: 'Shipping & local availability checked on partner site',
    availabilityNote:
      'Displayed INR values are approximate conversions; verify delivery support and applicable duties directly on the partner checkout.'
  },
  APAC: {
    code: 'APAC',
    label: 'Asia-Pacific',
    shortLabel: 'APAC · USD',
    defaultCurrency: 'USD',
    storePriority: [
      'Shopz BD',
      'Star Tech',
      'TechDeal BD',
      'Releva BD',
      'Illin BD',
      'Shop in Shop',
      'Clothxtra',
      'Fabrilife'
    ],
    preferredThemeId: 'mobile-commuter',
    prioritySummary: 'Curated APAC Directory with USD Display',
    deliverySummary: 'Regional dispatch & currency confirmed at partner checkout',
    availabilityNote:
      'Partner stores set regional delivery coverage and shipping fees individually; local Bangladesh stores do not typically ship internationally.'
  },
  MENA: {
    code: 'MENA',
    label: 'Middle East & North Africa',
    shortLabel: 'MENA · USD',
    defaultCurrency: 'USD',
    storePriority: [
      'Shopz BD',
      'Star Tech',
      'TechDeal BD',
      'Releva BD',
      'Illin BD',
      'Shop in Shop',
      'Clothxtra',
      'Fabrilife'
    ],
    preferredThemeId: 'mobile-commuter',
    prioritySummary: 'Curated Partner Directory with USD Display',
    deliverySummary: 'Destination shipping & customs terms confirmed at partner checkout',
    availabilityNote:
      'Delivery eligibility varies by country and product; verify shipping before ordering on the partner site.'
  },
  GLOBAL: {
    code: 'GLOBAL',
    label: 'Global / Worldwide',
    shortLabel: 'Global · USD',
    defaultCurrency: 'USD',
    storePriority: [
      'Shopz BD',
      'Star Tech',
      'TechDeal BD',
      'Releva BD',
      'Illin BD',
      'Shop in Shop',
      'Clothxtra',
      'Fabrilife'
    ],
    preferredThemeId: 'mobile-commuter',
    prioritySummary: 'Balanced Partner Directory Across All Curated Stores',
    deliverySummary: 'Retailer sets live price, regional shipping, stock & returns',
    availabilityNote:
      'Not every partner delivers to every country. Check shipping coverage and currency terms on the destination retailer page.'
  }
};

export const REGION_ORDER: VisitorRegionCode[] = [
  'BD',
  'US',
  'GB',
  'EU',
  'IN',
  'APAC',
  'MENA',
  'GLOBAL'
];

const APAC_TIMEZONES = new Set([
  'Asia/Tokyo',
  'Asia/Singapore',
  'Asia/Seoul',
  'Asia/Bangkok',
  'Asia/Jakarta',
  'Asia/Kuala_Lumpur',
  'Asia/Manila',
  'Asia/Ho_Chi_Minh',
  'Asia/Hong_Kong',
  'Asia/Taipei',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Pacific/Auckland'
]);

const MENA_TIMEZONES = new Set([
  'Asia/Dubai',
  'Asia/Riyadh',
  'Asia/Qatar',
  'Asia/Kuwait',
  'Asia/Muscat',
  'Asia/Bahrain',
  'Africa/Cairo',
  'Africa/Casablanca',
  'Asia/Amman'
]);

export function detectBrowserRegionFallback(): VisitorRegionCode {
  if (typeof window === 'undefined') return 'GLOBAL';

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Dhaka' || tz === 'Asia/Dacca') return 'BD';
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'IN';
    if (tz === 'Europe/London') return 'GB';
    if (tz.startsWith('Europe/')) return 'EU';
    if (APAC_TIMEZONES.has(tz) || tz.startsWith('Australia/')) return 'APAC';
    if (MENA_TIMEZONES.has(tz)) return 'MENA';
    if (tz.startsWith('America/')) return 'US';

    const langs = (
      navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || '']
    ).map((l) => l.toLowerCase());

    if (langs.some((l) => l === 'bn-bd' || l.endsWith('-bd'))) return 'BD';
    if (langs.some((l) => l.endsWith('-in') || /^(hi|ta|te|kn|ml|mr|gu)\b/.test(l))) return 'IN';
    if (langs.some((l) => l === 'en-gb')) return 'GB';
    if (langs.some((l) => /^(de|fr|it|es|nl|pt|pl|sv|da|fi)/.test(l))) return 'EU';
    if (langs.some((l) => /-(au|sg|jp|kr|my|id|ph|th|vn|nz)$/.test(l))) return 'APAC';
    if (langs.some((l) => /-(ae|sa|eg|qa|kw|om|bh|ma|jo)$/.test(l) || /^ar\b/.test(l))) return 'MENA';
    if (langs.some((l) => l === 'en-us' || l === 'en-ca')) return 'US';
  } catch {
    // Default cleanly to GLOBAL
  }

  return 'GLOBAL';
}

export function getStorePriorityRank(
  store: PartnerStoreOrigin,
  regionCode: VisitorRegionCode
): number {
  const order =
    REGION_PROFILES[regionCode]?.storePriority || REGION_PROFILES.GLOBAL.storePriority;
  const idx = order.indexOf(store);
  return idx >= 0 ? idx : order.length;
}
