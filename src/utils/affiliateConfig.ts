import {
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
import type { PartnerStoreOrigin } from './regionProfile.ts';

export interface StorefrontAffiliateConfig {}

export interface StorefrontAffiliateOverride {}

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

export const DEFAULT_STOREFRONT_AFFILIATE_CONFIG: StorefrontAffiliateConfig = {};

export function isBlockedAffiliateUrl(rawUrl: string): boolean {
  const lower = rawUrl.trim().toLowerCase();
  return BLOCKED_AFFILIATE_FRAGMENTS.some((fragment) => lower.includes(fragment));
}

export function resolveStorefrontAffiliateConfig(
  _storefrontOverride?: StorefrontAffiliateOverride | null
): StorefrontAffiliateConfig {
  return {};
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
  urlKind
}: ResolvePartnerProductUrlParams): string {
  const trimmed = rawUrl.trim();

  if (!trimmed || isBlockedAffiliateUrl(trimmed)) {
    if (originStore === 'Illin BD') return ILLIN_AFFILIATE_URL;
    if (originStore === 'Star Tech') return STARTECH_AFFILIATE_URL;
    if (originStore === 'TechDeal BD') return TECHDEAL_AFFILIATE_URL;
    if (originStore === 'Shop in Shop') return SHOPINSHOP_AFFILIATE_URL;
    if (originStore === 'Clothxtra') return CLOTHXTRA_AFFILIATE_URL;
    if (originStore === 'Fabrilife') return FABRILIFE_AFFILIATE_URL;
    if (originStore === 'Releva BD') {
      return normalizeRelevaAffiliateUrl('', urlKind);
    }
    return SHOPZ_REF_BASE;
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

  return trimmed;
}

export function inferPartnerStoreFromUrl(rawUrl?: string): PartnerStoreOrigin | undefined {
  if (typeof rawUrl !== 'string') return undefined;
  const lower = rawUrl.trim().toLowerCase();
  if (!lower) return undefined;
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
  _affiliateConfig?: StorefrontAffiliateOverride | null
): string {
  switch (originStore) {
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
