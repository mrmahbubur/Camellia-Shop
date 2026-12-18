import {
  ALIEXPRESS_AFFILIATE_URL,
  ALIEXPRESS_BEAUTY_URL,
  ALIEXPRESS_JEWELRY_URL,
  ALIEXPRESS_TOYS_URL,
  ALIEXPRESS_WOMENS_CLOTHING_URL,
  AMAZON_ASSOCIATE_TAG,
  AMAZON_LINK_ID,
  AMAZON_LINK_SHORT,
  AMAZON_STORE_URL,
  CLOTHXTRA_AFFILIATE_URL,
  CLOTHXTRA_TRACKING_PARAM,
  FABRILIFE_AFFILIATE_URL,
  FABRILIFE_TRACKING_PARAM,
  ILLIN_AFFILIATE_URL,
  RELEVA_HOME_URL,
  SHOPINSHOP_AFFILIATE_URL,
  SHOPINSHOP_SCA_REF,
  SHOPZ_REF_BASE,
  STARTECH_AFFILIATE_URL,
  STARTECH_TRACKING_PARAM,
  TECHDEAL_AFFILIATE_URL,
  TECHDEAL_TRACKING_PARAM,
  ensureClothxtraTrackingUrl,
  ensureFabrilifeTrackingUrl,
  ensureTechDealTrackingUrl,
  normalizeRelevaAffiliateUrl
} from '../data/catalogRecords.ts';
import {
  ALIEXPRESS_EVENT_PRIMARY_URL,
  ALIEXPRESS_EVENT_SQUARE_URL
} from './eventPromotionsCsv.ts';
import type { PartnerStoreOrigin } from './regionProfile.ts';

export interface AliExpressAffiliateCategories {
  jewelry: string;
  beauty: string;
  toys: string;
  womensClothing: string;
}

export interface AliExpressAffiliateConfig {
  partner: 'AliExpress';
  enabled: boolean;
  portalUrl: string;
  eventUrl: string;
  squareEventUrl: string;
  allowedHosts: string[];
  categories: AliExpressAffiliateCategories;
}

export interface AmazonAffiliateConfig {
  associateTag: string;
  linkId: string;
  storeUrl: string;
  shortUrl: string;
}

export interface StorefrontAffiliateConfig {
  aliexpress: AliExpressAffiliateConfig;
  amazon: AmazonAffiliateConfig;
}

export interface AliExpressAffiliateOverride {
  enabled?: boolean;
  portalUrl?: string;
  eventUrl?: string;
  squareEventUrl?: string;
  categories?: Partial<AliExpressAffiliateCategories>;
}

export interface StorefrontAffiliateOverride {
  aliexpress?: AliExpressAffiliateOverride;
  amazon?: Partial<AmazonAffiliateConfig>;
}

const ALLOWED_ALIEXPRESS_HOSTS = [
  's.click.aliexpress.com',
  'www.aliexpress.com',
  'aliexpress.com',
  'm.aliexpress.com',
  'www.aliexpress.us',
  'aliexpress.us'
];

const BLOCKED_AFFILIATE_FRAGMENTS = [
  'rzekl.com',
  'admitad.com',
  'alitems.com',
  'wextap.com',
  'profitableratecpmnetwork',
  'adsterra',
  'quge5',
  'blogspot.com'
];

export const DEFAULT_STOREFRONT_AFFILIATE_CONFIG: StorefrontAffiliateConfig = {
  aliexpress: {
    partner: 'AliExpress',
    enabled: true,
    portalUrl: ALIEXPRESS_AFFILIATE_URL || ALIEXPRESS_JEWELRY_URL,
    eventUrl: ALIEXPRESS_EVENT_PRIMARY_URL,
    squareEventUrl: ALIEXPRESS_EVENT_SQUARE_URL,
    allowedHosts: [...ALLOWED_ALIEXPRESS_HOSTS],
    categories: {
      jewelry: ALIEXPRESS_JEWELRY_URL,
      beauty: ALIEXPRESS_BEAUTY_URL,
      toys: ALIEXPRESS_TOYS_URL,
      womensClothing: ALIEXPRESS_WOMENS_CLOTHING_URL
    }
  },
  amazon: {
    associateTag: AMAZON_ASSOCIATE_TAG,
    linkId: AMAZON_LINK_ID,
    storeUrl: AMAZON_STORE_URL,
    shortUrl: AMAZON_LINK_SHORT
  }
};

export function isBlockedAffiliateUrl(rawUrl: string): boolean {
  const lower = rawUrl.trim().toLowerCase();
  return BLOCKED_AFFILIATE_FRAGMENTS.some((fragment) => lower.includes(fragment));
}

export function isApprovedAliExpressUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || !trimmed.startsWith('https://') || isBlockedAffiliateUrl(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_ALIEXPRESS_HOSTS.includes(host);
  } catch {
    return false;
  }
}

export function isApprovedAmazonUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || !trimmed.startsWith('https://') || isBlockedAffiliateUrl(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'amazon.com' ||
      host.endsWith('.amazon.com') ||
      host === 'link.amazon' ||
      host === 'amzn.to'
    );
  } catch {
    return false;
  }
}

function pickValidatedAliExpressUrl(candidate: unknown, fallback: string): string {
  return isApprovedAliExpressUrl(candidate) ? candidate.trim() : fallback;
}

export function resolveAliExpressAffiliateConfig(
  storefrontOverride?: AliExpressAffiliateOverride | null
): AliExpressAffiliateConfig {
  const defaults = DEFAULT_STOREFRONT_AFFILIATE_CONFIG.aliexpress;
  const overrideCats = storefrontOverride?.categories;

  return {
    partner: 'AliExpress',
    enabled:
      typeof storefrontOverride?.enabled === 'boolean'
        ? storefrontOverride.enabled
        : defaults.enabled,
    portalUrl: pickValidatedAliExpressUrl(storefrontOverride?.portalUrl, defaults.portalUrl),
    eventUrl: pickValidatedAliExpressUrl(storefrontOverride?.eventUrl, defaults.eventUrl),
    squareEventUrl: pickValidatedAliExpressUrl(
      storefrontOverride?.squareEventUrl,
      defaults.squareEventUrl
    ),
    allowedHosts: [...ALLOWED_ALIEXPRESS_HOSTS],
    categories: {
      jewelry: pickValidatedAliExpressUrl(overrideCats?.jewelry, defaults.categories.jewelry),
      beauty: pickValidatedAliExpressUrl(overrideCats?.beauty, defaults.categories.beauty),
      toys: pickValidatedAliExpressUrl(overrideCats?.toys, defaults.categories.toys),
      womensClothing: pickValidatedAliExpressUrl(
        overrideCats?.womensClothing,
        defaults.categories.womensClothing
      )
    }
  };
}

function isLegacyAmazonUrl(rawUrl?: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  return (
    trimmed.includes('link.amazon/B0io1BQfg') ||
    trimmed.includes('node=53629917011') ||
    trimmed.includes('link.amazon/B03AhRq7X')
  );
}

function hasCustomAmazonTenantOverride(amazonOverride?: Partial<AmazonAffiliateConfig> | null): boolean {
  if (!amazonOverride) return false;
  const customTag =
    typeof amazonOverride.associateTag === 'string' &&
    amazonOverride.associateTag.trim().length > 0 &&
    amazonOverride.associateTag.trim() !== AMAZON_ASSOCIATE_TAG;
  const customLinkId =
    typeof amazonOverride.linkId === 'string' &&
    amazonOverride.linkId.trim().length > 0 &&
    amazonOverride.linkId.trim() !== AMAZON_LINK_ID;
  const customStoreUrl =
    typeof amazonOverride.storeUrl === 'string' &&
    amazonOverride.storeUrl.trim().length > 0 &&
    amazonOverride.storeUrl.trim() !== AMAZON_STORE_URL &&
    !isLegacyAmazonUrl(amazonOverride.storeUrl);
  const customShortUrl =
    typeof amazonOverride.shortUrl === 'string' &&
    amazonOverride.shortUrl.trim().length > 0 &&
    amazonOverride.shortUrl.trim() !== AMAZON_LINK_SHORT &&
    !isLegacyAmazonUrl(amazonOverride.shortUrl);

  return customTag || customLinkId || customStoreUrl || customShortUrl;
}

export function resolveAmazonAffiliateConfig(
  storefrontOverride?: Partial<AmazonAffiliateConfig> | null
): AmazonAffiliateConfig {
  const defaults = DEFAULT_STOREFRONT_AFFILIATE_CONFIG.amazon;
  const associateTag =
    typeof storefrontOverride?.associateTag === 'string' &&
    /^[a-zA-Z0-9_-]{3,40}$/.test(storefrontOverride.associateTag.trim())
      ? storefrontOverride.associateTag.trim()
      : defaults.associateTag;
  const linkId =
    typeof storefrontOverride?.linkId === 'string' &&
    /^[a-zA-Z0-9_-]{8,64}$/.test(storefrontOverride.linkId.trim())
      ? storefrontOverride.linkId.trim()
      : defaults.linkId;
  const storeUrl =
    isApprovedAmazonUrl(storefrontOverride?.storeUrl) &&
    !isLegacyAmazonUrl(storefrontOverride?.storeUrl)
      ? storefrontOverride.storeUrl.trim()
      : defaults.storeUrl;
  const shortUrl =
    typeof storefrontOverride?.shortUrl === 'string' &&
    /^https:\/\/(link\.amazon|amzn\.to)\//.test(storefrontOverride.shortUrl.trim()) &&
    !isBlockedAffiliateUrl(storefrontOverride.shortUrl) &&
    !isLegacyAmazonUrl(storefrontOverride.shortUrl)
      ? storefrontOverride.shortUrl.trim()
      : defaults.shortUrl;

  return {
    associateTag,
    linkId,
    storeUrl,
    shortUrl
  };
}

export function resolveStorefrontAffiliateConfig(
  storefrontOverride?: StorefrontAffiliateOverride | null
): StorefrontAffiliateConfig {
  return {
    aliexpress: resolveAliExpressAffiliateConfig(storefrontOverride?.aliexpress),
    amazon: resolveAmazonAffiliateConfig(storefrontOverride?.amazon)
  };
}

export function resolveAliExpressCategoryKeyForId(
  productId?: string
): keyof AliExpressAffiliateCategories | undefined {
  switch (productId) {
    case 'aliexpress-jewelry-accessories':
      return 'jewelry';
    case 'aliexpress-beauty-health':
      return 'beauty';
    case 'aliexpress-toys-games':
      return 'toys';
    case 'aliexpress-womens-clothing':
      return 'womensClothing';
    default:
      return undefined;
  }
}

export function sanitizeAliExpressAffiliateUrl(
  rawUrl: string,
  fallbackCategory?: keyof AliExpressAffiliateCategories,
  storefrontOverride?: AliExpressAffiliateOverride | null
): string {
  const config = resolveAliExpressAffiliateConfig(storefrontOverride);
  const categoryFallback = fallbackCategory ? config.categories[fallbackCategory] : undefined;

  if (categoryFallback && fallbackCategory) {
    const defaultCategoryUrl = DEFAULT_STOREFRONT_AFFILIATE_CONFIG.aliexpress.categories[fallbackCategory];
    if (!rawUrl.trim() || rawUrl.trim() === defaultCategoryUrl || isBlockedAffiliateUrl(rawUrl)) {
      return categoryFallback;
    }
  }

  if (isApprovedAliExpressUrl(rawUrl)) {
    return rawUrl.trim();
  }
  return categoryFallback || config.portalUrl;
}

export function sanitizeAmazonAffiliateUrl(
  rawUrl: string,
  asin?: string,
  amazonOverride?: Partial<AmazonAffiliateConfig> | null
): string {
  const amazon = resolveAmazonAffiliateConfig(amazonOverride);
  const trimmed = rawUrl.trim();

  const hasCustomTagOrLinkId =
    (typeof amazonOverride?.associateTag === 'string' &&
      amazonOverride.associateTag.trim().length > 0 &&
      amazonOverride.associateTag.trim() !== AMAZON_ASSOCIATE_TAG) ||
    (typeof amazonOverride?.linkId === 'string' &&
      amazonOverride.linkId.trim().length > 0 &&
      amazonOverride.linkId.trim() !== AMAZON_LINK_ID);

  if (!hasCustomAmazonTenantOverride(amazonOverride) || !hasCustomTagOrLinkId) {
    return amazon.shortUrl;
  }

  if (!trimmed || isBlockedAffiliateUrl(trimmed) || isLegacyAmazonUrl(trimmed)) {
    if (asin && /^[A-Z0-9]{10}$/.test(asin.trim())) {
      return `https://www.amazon.com/dp/${asin.trim()}?tag=${encodeURIComponent(amazon.associateTag)}&linkCode=ll2&linkId=${encodeURIComponent(amazon.linkId)}`;
    }
    return amazon.storeUrl;
  }

  if (/^https:\/\/amzn\.to\//.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.includes('link.amazon')) {
    return amazon.shortUrl;
  }
  if (isApprovedAmazonUrl(trimmed)) {
    try {
      const url = new URL(trimmed);
      url.searchParams.set('tag', amazon.associateTag);
      url.searchParams.set('linkCode', 'll2');
      url.searchParams.set('linkId', amazon.linkId);
      return url.toString();
    } catch {
      const sep = trimmed.includes('?') ? '&' : '?';
      return `${trimmed}${sep}tag=${encodeURIComponent(amazon.associateTag)}&linkCode=ll2&linkId=${encodeURIComponent(amazon.linkId)}`;
    }
  }
  if (asin && /^[A-Z0-9]{10}$/.test(asin.trim())) {
    return `https://www.amazon.com/dp/${asin.trim()}?tag=${encodeURIComponent(amazon.associateTag)}&linkCode=ll2&linkId=${encodeURIComponent(amazon.linkId)}`;
  }
  return amazon.storeUrl;
}

export function buildAmazonSearchUrl(
  query: string,
  amazonOverride?: Partial<AmazonAffiliateConfig> | null
): string {
  const amazon = resolveAmazonAffiliateConfig(amazonOverride);
  const clean = query.trim();
  const hasCustomTagOrLinkId =
    (typeof amazonOverride?.associateTag === 'string' &&
      amazonOverride.associateTag.trim().length > 0 &&
      amazonOverride.associateTag.trim() !== AMAZON_ASSOCIATE_TAG) ||
    (typeof amazonOverride?.linkId === 'string' &&
      amazonOverride.linkId.trim().length > 0 &&
      amazonOverride.linkId.trim() !== AMAZON_LINK_ID);

  if (!clean || !hasCustomAmazonTenantOverride(amazonOverride) || !hasCustomTagOrLinkId) {
    return amazon.shortUrl;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(clean)}&tag=${encodeURIComponent(amazon.associateTag)}&linkCode=ll2&linkId=${encodeURIComponent(amazon.linkId)}`;
}

export function buildShopzSearchUrl(query: string): string {
  const clean = query.trim();
  if (!clean) return SHOPZ_REF_BASE;
  return `https://www.shopz.com.bd/?s=${encodeURIComponent(clean)}&post_type=product&ref=mahbubur-rahman-shahin`;
}

export function buildRelevaSearchUrl(query: string): string {
  const clean = query.trim();
  if (!clean) return RELEVA_HOME_URL;
  return `https://releva.com.bd/index.php?route=product/search&search=${encodeURIComponent(clean)}`;
}

export function buildShopInShopSearchUrl(query: string): string {
  const clean = query.trim();
  if (!clean) return SHOPINSHOP_AFFILIATE_URL;
  return `https://shopinshop.com.bd/search?q=${encodeURIComponent(clean)}&sca_ref=${SHOPINSHOP_SCA_REF}`;
}

export function buildClothxtraSearchUrl(query: string): string {
  const clean = query.trim();
  if (!clean) return CLOTHXTRA_AFFILIATE_URL;
  return `https://clothxtra.com/search?q=${encodeURIComponent(clean)}&bg_ref=${CLOTHXTRA_TRACKING_PARAM}`;
}

export function buildTechDealSearchUrl(query: string): string {
  const clean = query.trim();
  if (!clean) return TECHDEAL_AFFILIATE_URL;
  return `https://www.techdeal.com.bd/index.php?route=product/search&search=${encodeURIComponent(clean)}&tracking=${TECHDEAL_TRACKING_PARAM}`;
}

export function buildFabrilifeSearchUrl(query: string): string {
  const clean = query.trim();
  if (!clean) return FABRILIFE_AFFILIATE_URL;
  return `https://fabrilife.com/shop?search=${encodeURIComponent(clean)}&ref=${FABRILIFE_TRACKING_PARAM}`;
}

export interface ResolvePartnerProductUrlParams {
  rawUrl: string;
  originStore: PartnerStoreOrigin;
  asin?: string;
  productId?: string;
  urlKind?: 'product' | 'portal' | 'category';
  affiliateConfig?: StorefrontAffiliateOverride | null;
}

export function resolvePartnerProductUrl({
  rawUrl,
  originStore,
  asin,
  productId,
  urlKind,
  affiliateConfig
}: ResolvePartnerProductUrlParams): string {
  const resolvedAffiliate = resolveStorefrontAffiliateConfig(affiliateConfig);
  const trimmed = rawUrl.trim();
  const aliCategoryKey = resolveAliExpressCategoryKeyForId(productId);

  if (!trimmed || isBlockedAffiliateUrl(trimmed)) {
    if (originStore === 'AliExpress') {
      return (
        (aliCategoryKey && resolvedAffiliate.aliexpress.categories[aliCategoryKey]) ||
        resolvedAffiliate.aliexpress.portalUrl
      );
    }
    if (originStore === 'Illin BD') return ILLIN_AFFILIATE_URL;
    if (originStore === 'Star Tech') return STARTECH_AFFILIATE_URL;
    if (originStore === 'TechDeal BD') return TECHDEAL_AFFILIATE_URL;
    if (originStore === 'Shop in Shop') return SHOPINSHOP_AFFILIATE_URL;
    if (originStore === 'Clothxtra') return CLOTHXTRA_AFFILIATE_URL;
    if (originStore === 'Fabrilife') return FABRILIFE_AFFILIATE_URL;
    if (originStore === 'Releva BD') {
      return normalizeRelevaAffiliateUrl('', urlKind);
    }
    if (originStore === 'Shopz BD') return SHOPZ_REF_BASE;
    return sanitizeAmazonAffiliateUrl('', asin, resolvedAffiliate.amazon);
  }

  if (
    originStore === 'AliExpress' ||
    trimmed.includes('s.click.aliexpress.com') ||
    trimmed.includes('aliexpress.com')
  ) {
    return sanitizeAliExpressAffiliateUrl(trimmed, aliCategoryKey, resolvedAffiliate.aliexpress);
  }
  if (originStore === 'Star Tech' || trimmed.includes('startech.com.bd')) {
    if (!trimmed.toLowerCase().includes('startech.com.bd')) return STARTECH_AFFILIATE_URL;
    if (trimmed.endsWith(`?tracking=${STARTECH_TRACKING_PARAM}`) || trimmed.endsWith(`&tracking=${STARTECH_TRACKING_PARAM}`)) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      parsed.searchParams.delete('tracking');
      parsed.searchParams.set('tracking', STARTECH_TRACKING_PARAM);
      return parsed.toString();
    } catch {
      const cleaned = trimmed.replace(/([?&])tracking=[^&]*(&?)/gi, (_m, sep, tail) =>
        sep === '?' && tail ? '?' : tail ? '&' : ''
      );
      const sep = cleaned.includes('?') ? '&' : '?';
      return `${cleaned}${sep}tracking=${STARTECH_TRACKING_PARAM}`;
    }
  }
  if (
    originStore === 'Illin BD' ||
    trimmed.includes('illin.com.bd') ||
    trimmed.includes('sohojaffiliates.com')
  ) {
    if (trimmed.toLowerCase().includes('sohojaffiliates.com')) return ILLIN_AFFILIATE_URL;
    if (!trimmed.toLowerCase().includes('illin.com.bd')) return ILLIN_AFFILIATE_URL;
    return trimmed.includes('/40989') ? trimmed : ILLIN_AFFILIATE_URL;
  }
  if (originStore === 'Releva BD' || trimmed.includes('releva.com.bd')) {
    if (!trimmed.toLowerCase().includes('releva.com.bd')) return RELEVA_HOME_URL;
    return normalizeRelevaAffiliateUrl(trimmed, urlKind);
  }
  if (originStore === 'Shopz BD' || trimmed.includes('shopz.com.bd')) {
    if (!trimmed.toLowerCase().includes('shopz.com.bd')) return SHOPZ_REF_BASE;
    if (trimmed.includes('ref=mahbubur-rahman-shahin')) return trimmed;
    try {
      const parsed = new URL(trimmed);
      parsed.searchParams.set('ref', 'mahbubur-rahman-shahin');
      return parsed.toString();
    } catch {
      const cleaned = trimmed.replace(/([?&])ref=[^&]*(&?)/gi, (_m, sep, tail) =>
        sep === '?' && tail ? '?' : tail ? '&' : ''
      );
      const sep = cleaned.includes('?') ? '&' : '?';
      return `${cleaned}${sep}ref=mahbubur-rahman-shahin`;
    }
  }
  if (originStore === 'Shop in Shop' || trimmed.includes('shopinshop.com.bd')) {
    if (!trimmed.toLowerCase().includes('shopinshop.com.bd')) return SHOPINSHOP_AFFILIATE_URL;
    if (
      trimmed.endsWith(`?sca_ref=${SHOPINSHOP_SCA_REF}`) ||
      trimmed.endsWith(`&sca_ref=${SHOPINSHOP_SCA_REF}`)
    ) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      parsed.searchParams.delete('sca_ref');
      parsed.searchParams.set('sca_ref', SHOPINSHOP_SCA_REF);
      return parsed.toString();
    } catch {
      const cleaned = trimmed.replace(/([?&])sca_ref=[^&]*(&?)/gi, (_m, sep, tail) =>
        sep === '?' && tail ? '?' : tail ? '&' : ''
      );
      const sep = cleaned.includes('?') ? '&' : '?';
      return `${cleaned}${sep}sca_ref=${SHOPINSHOP_SCA_REF}`;
    }
  }
  if (originStore === 'Clothxtra' || trimmed.includes('clothxtra.com')) {
    return ensureClothxtraTrackingUrl(trimmed);
  }
  if (originStore === 'Fabrilife' || trimmed.includes('fabrilife.com')) {
    return ensureFabrilifeTrackingUrl(trimmed);
  }
  if (originStore === 'TechDeal BD' || trimmed.includes('techdeal.com.bd')) {
    return ensureTechDealTrackingUrl(trimmed);
  }
  if (
    originStore === 'Amazon' ||
    trimmed.includes('amazon.') ||
    trimmed.includes('link.amazon') ||
    trimmed.includes('amzn.to')
  ) {
    return sanitizeAmazonAffiliateUrl(trimmed, asin, resolvedAffiliate.amazon);
  }

  return trimmed;
}

export function inferPartnerStoreFromUrl(rawUrl?: string): PartnerStoreOrigin | undefined {
  if (typeof rawUrl !== 'string') return undefined;
  const lower = rawUrl.trim().toLowerCase();
  if (!lower) return undefined;
  if (lower.includes('amazon.') || lower.includes('link.amazon') || lower.includes('amzn.to')) {
    return 'Amazon';
  }
  if (lower.includes('s.click.aliexpress.com') || lower.includes('aliexpress.')) {
    return 'AliExpress';
  }
  if (lower.includes('shopz.com.bd')) return 'Shopz BD';
  if (lower.includes('startech.com.bd')) return 'Star Tech';
  if (lower.includes('techdeal.com.bd')) return 'TechDeal BD';
  if (lower.includes('releva.com.bd')) return 'Releva BD';
  if (lower.includes('illin.com.bd') || lower.includes('sohojaffiliates.com')) return 'Illin BD';
  if (lower.includes('shopinshop.com.bd')) return 'Shop in Shop';
  if (lower.includes('clothxtra.com')) return 'Clothxtra';
  if (lower.includes('fabrilife.com')) return 'Fabrilife';
  return undefined;
}

export function normalizePartnerStoreName(
  originStore?: string,
  fallbackUrl?: string
): PartnerStoreOrigin | undefined {
  const clean = typeof originStore === 'string' ? originStore.trim() : '';
  if (clean === 'Amazon') return 'Amazon';
  if (clean === 'AliExpress') return 'AliExpress';
  if (clean === 'Shopz BD') return 'Shopz BD';
  if (clean === 'Star Tech') return 'Star Tech';
  if (clean === 'TechDeal BD') return 'TechDeal BD';
  if (clean === 'Releva BD') return 'Releva BD';
  if (clean === 'Illin BD' || clean === 'Sohoj Affiliates') return 'Illin BD';
  if (clean === 'Shop in Shop') return 'Shop in Shop';
  if (clean === 'Clothxtra') return 'Clothxtra';
  if (clean === 'Fabrilife') return 'Fabrilife';
  return inferPartnerStoreFromUrl(fallbackUrl);
}

export function resolveStorePortalUrl(
  originStore: PartnerStoreOrigin,
  affiliateConfig?: StorefrontAffiliateOverride | null
): string {
  const resolvedAffiliate = resolveStorefrontAffiliateConfig(affiliateConfig);
  switch (originStore) {
    case 'Amazon':
      return resolvedAffiliate.amazon.shortUrl;
    case 'AliExpress':
      return resolvedAffiliate.aliexpress.portalUrl;
    case 'Shopz BD':
      return SHOPZ_REF_BASE;
    case 'Star Tech':
      return STARTECH_AFFILIATE_URL;
    case 'TechDeal BD':
      return TECHDEAL_AFFILIATE_URL;
    case 'Releva BD':
      return RELEVA_HOME_URL;
    case 'Illin BD':
      return ILLIN_AFFILIATE_URL;
    case 'Shop in Shop':
      return SHOPINSHOP_AFFILIATE_URL;
    case 'Clothxtra':
      return CLOTHXTRA_AFFILIATE_URL;
    case 'Fabrilife':
      return FABRILIFE_AFFILIATE_URL;
  }
}

export interface CartCatalogProductCandidate {
  id: string;
  originStore: PartnerStoreOrigin;
  affiliateUrl: string;
  asin?: string;
  urlKind?: 'product' | 'portal' | 'category';
}

export interface ResolveCartPartnerUrlParams {
  itemId: string;
  fallbackUrl?: string;
  originStore?: string;
  asin?: string;
  urlKind?: 'product' | 'portal' | 'category';
  catalogProducts?: CartCatalogProductCandidate[];
  affiliateConfig?: StorefrontAffiliateOverride | null;
}

export function resolveCartPartnerUrl({
  itemId,
  fallbackUrl,
  originStore,
  asin,
  urlKind,
  catalogProducts,
  affiliateConfig
}: ResolveCartPartnerUrlParams): string {
  const matched = catalogProducts?.find((p) => p.id === itemId);
  if (matched) {
    return resolvePartnerProductUrl({
      rawUrl: matched.affiliateUrl || fallbackUrl || '',
      originStore: matched.originStore,
      asin: matched.asin || asin,
      productId: matched.id,
      urlKind: matched.urlKind || urlKind,
      affiliateConfig
    });
  }

  const resolvedStore = normalizePartnerStoreName(originStore, fallbackUrl);
  if (resolvedStore) {
    const cleanFallback = typeof fallbackUrl === 'string' ? fallbackUrl.trim() : '';
    const storeUrl = resolvePartnerProductUrl({
      rawUrl: cleanFallback,
      originStore: resolvedStore,
      asin,
      productId: itemId,
      urlKind,
      affiliateConfig
    });
    if (storeUrl && storeUrl.startsWith('https://') && !isBlockedAffiliateUrl(storeUrl)) {
      return storeUrl;
    }
    return resolveStorePortalUrl(resolvedStore, affiliateConfig);
  }

  const trimmedFallback = typeof fallbackUrl === 'string' ? fallbackUrl.trim() : '';
  if (trimmedFallback.startsWith('https://') && !isBlockedAffiliateUrl(trimmedFallback)) {
    return trimmedFallback;
  }

  return '#store';
}

