import type { Product, PartnerStoreName } from '../types/product.ts';
import productImageManifestRaw from '../data/productImageManifest.json' with { type: 'json' };
import {
  normalizePartnerStoreName,
  resolveCartPartnerUrl,
  type StorefrontAffiliateOverride
} from './affiliateConfig.ts';
import { enrichProductCategoryMetadata } from './categoryMapping.ts';
import { resolveSavedItemImagePair, sanitizeImageUrl } from './imageFallback.ts';
import { DEFAULT_EXCHANGE_RATES, toUsdPriceAmount } from './priceFormat.ts';

const CART_PRODUCT_IMAGE_MANIFEST = productImageManifestRaw as Record<string, string>;

export interface SavedCartItem {
  product: Product;
  quantity: number;
}

const BD_NATIVE_STORES = new Set<PartnerStoreName>([
  'Shopz BD',
  'Star Tech',
  'TechDeal BD',
  'Releva BD',
  'Illin BD',
  'Shop in Shop',
  'Clothxtra',
  'Fabrilife'
]);

const GENERIC_CART_BRANDS = new Set(['unknown', 'partner store', '']);

export function normalizeCartQuantity(rawQuantity: unknown): number {
  const numeric = typeof rawQuantity === 'number' ? rawQuantity : Number(rawQuantity);
  if (!Number.isFinite(numeric) || numeric < 1) return 1;
  return Math.min(99, Math.floor(numeric));
}

function sanitizePositiveNumber(raw: unknown): number | undefined {
  const numeric = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(numeric) || numeric <= 0) return undefined;
  return Number(numeric.toFixed(2));
}

function sanitizeNonNegativeNumber(raw: unknown): number {
  const numeric = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(numeric) || numeric < 0) return 0;
  return Number(numeric.toFixed(2));
}

export interface CatalogImageLookupCandidate {
  id: string;
  mainImage?: string;
  fallbackImage?: string;
}

export interface NormalizeSavedProductOptions {
  defaultFallbackImage?: string;
  bdtRate?: number;
  affiliateConfig?: StorefrontAffiliateOverride | null;
  liveCatalogProducts?: CatalogImageLookupCandidate[];
}

export function normalizeSavedProduct(
  raw: Product,
  options: NormalizeSavedProductOptions = {}
): Product {
  const bdtRate =
    typeof options.bdtRate === 'number' && options.bdtRate > 1
      ? options.bdtRate
      : DEFAULT_EXCHANGE_RATES.BDT;

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const matchedCatalog = id
    ? options.liveCatalogProducts?.find((entry) => entry.id === id)
    : undefined;
  const manifestFallback = id ? sanitizeImageUrl(CART_PRODUCT_IMAGE_MANIFEST[id]) : undefined;
  const title =
    typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Partner Store Item';
  const asin = typeof raw.asin === 'string' && raw.asin.trim() ? raw.asin.trim() : undefined;

  const originStore = normalizePartnerStoreName(raw.originStore, raw.affiliateUrl) || 'Shopz BD';

  const rawBrand = typeof raw.brand === 'string' ? raw.brand.trim() : '';
  const brand = rawBrand && !GENERIC_CART_BRANDS.has(rawBrand.toLowerCase()) ? rawBrand : undefined;

  const { category } = enrichProductCategoryMetadata({
    rawCategory: raw.category,
    title,
    department: raw.category,
    originStore
  });

  const nativePrice = sanitizePositiveNumber(raw.nativePrice);
  const nativeCurrency: 'USD' | 'BDT' | undefined =
    raw.nativeCurrency === 'BDT' || raw.nativeCurrency === 'USD'
      ? raw.nativeCurrency
      : nativePrice !== undefined && BD_NATIVE_STORES.has(originStore)
      ? 'BDT'
      : undefined;

  const rawPrice = sanitizeNonNegativeNumber(raw.price);
  const normalizedPrice = toUsdPriceAmount(rawPrice, nativePrice, nativeCurrency, bdtRate);
  const originalPrice = sanitizePositiveNumber(raw.originalPrice);
  const nativeOriginalPrice = sanitizePositiveNumber(raw.nativeOriginalPrice);

  const { image, fallbackImage } = resolveSavedItemImagePair({
    image: raw.image,
    fallbackImage: raw.fallbackImage,
    liveMainImage: matchedCatalog?.mainImage,
    liveFallbackImage: matchedCatalog?.fallbackImage || manifestFallback,
    defaultFallback: options.defaultFallbackImage
  });

  const affiliateUrl = resolveCartPartnerUrl({
    itemId: id || 'saved-item',
    fallbackUrl: raw.affiliateUrl,
    originStore,
    asin,
    urlKind: raw.urlKind,
    affiliateConfig: options.affiliateConfig
  });

  const highlights = Array.isArray(raw.highlights)
    ? raw.highlights
        .filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
        .map((h) => h.trim())
    : [];

  const specs = Array.isArray(raw.specs)
    ? raw.specs
        .filter(
          (s): s is { label: string; value: string } =>
            Boolean(s && typeof s.label === 'string' && typeof s.value === 'string')
        )
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
        .filter((s) => s.label.length > 0 && s.value.length > 0)
    : [];

  return {
    ...raw,
    id,
    asin,
    brand,
    title,
    category: typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : category,
    price: normalizedPrice,
    ...(originalPrice !== undefined ? { originalPrice } : { originalPrice: undefined }),
    ...(nativePrice !== undefined ? { nativePrice } : { nativePrice: undefined }),
    ...(nativeOriginalPrice !== undefined
      ? { nativeOriginalPrice }
      : { nativeOriginalPrice: undefined }),
    ...(nativeCurrency ? { nativeCurrency } : { nativeCurrency: undefined }),
    priceStatus: raw.priceStatus === 'reference' || raw.priceStatus === 'live-at-partner'
      ? raw.priceStatus
      : normalizedPrice > 0
      ? 'reference'
      : 'live-at-partner',
    badge: typeof raw.badge === 'string' && raw.badge.trim() ? raw.badge.trim() : undefined,
    description:
      typeof raw.description === 'string' && raw.description.trim()
        ? raw.description.trim()
        : title,
    highlights,
    specs,
    image,
    fallbackImage: fallbackImage || image,
    originStore,
    affiliateUrl
  };
}

export function normalizeSavedCartItems(
  rawList: unknown,
  options: NormalizeSavedProductOptions = {}
): SavedCartItem[] {
  if (!Array.isArray(rawList)) return [];

  const deduped = new Map<string, SavedCartItem>();

  for (const entry of rawList) {
    if (!entry || typeof entry !== 'object') continue;
    const candidate = entry as { product?: Product; quantity?: unknown };
    if (!candidate.product || typeof candidate.product !== 'object') continue;
    const rawId = typeof candidate.product.id === 'string' ? candidate.product.id.trim() : '';
    if (!rawId) continue;

    const normalizedProduct = normalizeSavedProduct(candidate.product, options);
    const normalizedQty = normalizeCartQuantity(candidate.quantity);

    const existing = deduped.get(normalizedProduct.id);
    if (existing) {
      deduped.set(normalizedProduct.id, {
        product: normalizedProduct,
        quantity: normalizeCartQuantity(existing.quantity + normalizedQty)
      });
    } else {
      deduped.set(normalizedProduct.id, {
        product: normalizedProduct,
        quantity: normalizedQty
      });
    }
  }

  return Array.from(deduped.values());
}
