import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  EcomProduct,
  IMAGE_ASSET_MAP,
  ProductCategory,
  UNIFIED_PRODUCTS,
  SHOPZ_REF_BASE,
  ILLIN_AFFILIATE_URL,
  STARTECH_AFFILIATE_URL,
  RELEVA_HOME_URL,
  SHOPINSHOP_AFFILIATE_URL,
  CLOTHXTRA_AFFILIATE_URL,
  TECHDEAL_AFFILIATE_URL,
  FABRILIFE_AFFILIATE_URL
} from '../data/unifiedProductsData';
import {
  buildClothxtraSearchUrl,
  buildFabrilifeSearchUrl,
  buildRelevaSearchUrl,
  buildShopInShopSearchUrl,
  buildShopzSearchUrl,
  buildTechDealSearchUrl,
  resolveCartPartnerUrl,
  resolveStorefrontAffiliateConfig,
  type StorefrontAffiliateConfig
} from '../utils/affiliateConfig';
import {
  applyPriceAndBadgeOverride,
  enrichProductCategoryMetadata,
  mergeProductWithOverride,
  type PriceBadgeOverrideInput
} from '../utils/categoryMapping';
import { sanitizeImageUrl } from '../utils/imageFallback';
import { DEFAULT_SPONSORS, SponsorPlacement } from '../data/sponsorsData';
import {
  parseAffiliateCsv,
  UPLOADED_AFFILIATE_CSV_PATH,
  UPLOADED_AFFILIATE_CSV_FETCH_PATHS
} from '../utils/affiliateCsv';
import {
  DEFAULT_ALIEXPRESS_EVENT_PROMOS,
  EVENT_PROMOTION_CSV_FETCH_PATHS,
  parseEventPromotionCsv,
  type EventPromoCreative
} from '../utils/eventPromotionsCsv';
import {
  REGION_PROFILES,
  RegionProfile,
  VisitorRegionCode,
  PartnerStoreOrigin,
  detectBrowserRegionFallback,
  getStorePriorityRank
} from '../utils/regionProfile';
import {
  computeRecommendations,
  type BuyingNeed,
  type InteractionSignals,
  type RecommendedItem
} from '../utils/recommendations';
import {
  isStaticHostedWithoutApi,
  resolveActiveTenantId,
  resolveApiUrl,
  resolveTenantApiUrl,
  resolveTenantFetchInit
} from '../utils/apiClient';
import {
  CATEGORY_SEO_ENTRIES,
  STORE_SEO_ENTRIES,
  COLLECTION_SEO_ENTRIES,
  BUYING_GUIDE_ENTRIES,
  TRUST_PAGE_ENTRIES,
  HOMEPAGE_FAQS,
  CATALOG_PRODUCT_COUNT,
  PARTNER_STORE_COUNT,
  getCategorySeoEntry,
  getStoreSeoEntry,
  getProductSlug
} from '../data/seoCatalogData';
import {
  DEFAULT_SEO_TITLE,
  DEFAULT_SEO_DESCRIPTION,
  ParsedAppRoute,
  applyDynamicSeoMetadata,
  buildAppRouteHref,
  buildBrandSeoMeta,
  buildBreadcrumbListSchema,
  buildCategorySeoMeta,
  buildFaqPageSchema,
  buildItemListSchema,
  buildProductSchema,
  buildProductSeoMeta,
  buildStoreSeoMeta,
  parseRouteFromLocation,
  readSearchQueryFromLocation,
  resolveRuntimeBasePath,
  syncUrlSearchParam
} from '../utils/seoSchema';
import { useCart } from './CartContext';
import {
  buildAffiliateClickPayload,
  dispatchCamelliaEvent,
  type CamelliaAnalyticsEventName
} from '../utils/analytics';

export function shouldHandleSpaClick(event: React.MouseEvent<HTMLAnchorElement>): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export interface StorefrontCopyConfig {
  siteName: string;
  announcementText: string;
  heroTitle: string;
  heroSubtitle: string;
  storeTitle: string;
  storeSubtitle: string;
  checkoutNotice: string;
  seoDescription: string;
}

interface StorefrontResponse extends Partial<StorefrontCopyConfig> {
  tenantId?: string;
  hiddenProductIds?: string[];
  featuredProductIds?: string[];
  priceOverrides?: Record<string, PriceBadgeOverrideInput>;
  customProducts?: EcomProduct[];
  sponsors?: Array<Omit<SponsorPlacement, 'image'> & { image?: string }>;
  affiliateConfig?: {
    aliexpress?: {
      name?: string;
      enabled?: boolean;
      portalUrl?: string;
      eventUrl?: string;
      squareEventUrl?: string;
      categories?: {
        jewelry?: string;
        beauty?: string;
        toys?: string;
        womensClothing?: string;
      };
    };
  };
  partnerStores?: {
    aliexpress?: {
      name?: string;
      enabled?: boolean;
      portalUrl?: string;
      eventUrl?: string;
      squareEventUrl?: string;
    };
  };
}

const DEFAULT_STOREFRONT_COPY: StorefrontCopyConfig = {
  siteName: 'Camellia Shop',
  announcementText:
    'Camellia Shop · Curated Tech, Networking, Watches, Skincare, Jewelry, Winterwear, Kids Apparel & Partner Stores incl. AliExpress, Shopz BD, Star Tech & Fabrilife',
  heroTitle: 'Curated Tech, Peripherals, Watches, Skincare, Winterwear, Kids & Partner Stores.',
  heroSubtitle:
    'Shop workspace electronics, routers & office gear, COLMI smartwatches, skincare, home essentials, winterwear, fashion, jewelry, kids apparel, and grooming across AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Releva BD, Illin BD, Shop in Shop, and Clothxtra.',
  storeTitle: 'Shop Workspace Gear, Smartwatches, Skincare, Winterwear & Jewelry',
  storeSubtitle:
    'Explore electronics, peripherals, networking hardware, Bluetooth calling smartwatches, authentic skincare, grooming, perfumes, makeup, winterwear, fashion, jewelry, kids & baby clothing, toys, and home appliances across AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Releva BD, Illin BD, Shop in Shop, and Clothxtra.',
  checkoutNotice:
    'All checkout, live pricing, shipping coverage, buyer protection, and returns complete directly on AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Releva BD, Shop in Shop, or Clothxtra.',
  seoDescription: DEFAULT_SEO_DESCRIPTION
};

export type StoreFilterOption = 'all' | PartnerStoreOrigin;

const EMPTY_INTERACTIONS: InteractionSignals = {
  categoryCounts: {},
  storeCounts: {},
  recentProductIds: []
};

function getOrCreateAnonymousSessionId(): string {
  try {
    const existing = localStorage.getItem('mrs_anon_session');
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const rand = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const created = `cam_${rand.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24)}`;
    localStorage.setItem('mrs_anon_session', created);
    return created;
  } catch {
    return 'cam_ephemeral_session';
  }
}

/** Send anonymous commerce events through the GA4 tag already installed in index.html. */
function sendCamelliaAnalyticsEvent(
  eventName: CamelliaAnalyticsEventName,
  parameters: Record<string, string | number | boolean | undefined>
): void {
  dispatchCamelliaEvent(eventName, parameters);
}

interface ProductsContextType {
  products: EcomProduct[];
  csvProductsCount: number;
  linkedShopCount: number;
  uploadedCsvPath: string;
  sponsors: SponsorPlacement[];
  storefrontCopy: StorefrontCopyConfig;
  selectedCategory: ProductCategory | string;
  setSelectedCategory: (cat: string) => void;
  selectedStoreFilter: StoreFilterOption;
  setSelectedStoreFilter: (store: StoreFilterOption) => void;
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  activeRoute: ParsedAppRoute;
  hasCatalogFilterModifier: boolean;
  setHasCatalogFilterModifier: (modified: boolean) => void;
  navigateToRoute: (
    routePath: string,
    options?: {
      page?: number;
      query?: string;
      category?: string;
      store?: StoreFilterOption;
      brand?: string;
      scrollToId?: string;
      replace?: boolean;
    }
  ) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  visitorRegion: VisitorRegionCode;
  setVisitorRegion: (region: VisitorRegionCode) => void;
  regionDetectionSource: string;
  regionProfile: RegionProfile;
  highlightedProductId: string | null;
  setHighlightedProductId: (id: string | null) => void;
  // Buying Guide & Recommendations
  buyingNeed: BuyingNeed;
  setBuyingNeed: (need: BuyingNeed) => void;
  buyingBudgetUsd: number | null;
  setBuyingBudgetUsd: (budget: number | null) => void;
  buyingPreferredStore: PartnerStoreOrigin | 'all';
  setBuyingPreferredStore: (store: PartnerStoreOrigin | 'all') => void;
  recommendations: RecommendedItem<EcomProduct>[];
  // Privacy & Anonymized Interaction Controls
  personalizationEnabled: boolean;
  setPersonalizationEnabled: (enabled: boolean) => void;
  interactions: InteractionSignals;
  trackInteraction: (params: {
    eventType: 'view_category' | 'view_store' | 'save_item' | 'outbound_click' | 'buying_guide';
    category?: string;
    store?: PartnerStoreOrigin;
    productId?: string;
  }) => void;
  resetPersonalization: () => Promise<void>;
  // Affiliate links & helpers
  getAffiliateBuyUrl: (product: EcomProduct) => string;
  getShopzSearchAffiliateUrl: (query: string) => string;
  getRelevaSearchUrl: (query: string) => string;
  getShopInShopSearchUrl: (query: string) => string;
  getClothxtraSearchUrl: (query: string) => string;
  getTechDealSearchUrl: (query: string) => string;
  getFabrilifeSearchUrl: (query: string) => string;
  affiliateConfig: StorefrontAffiliateConfig;
  aliexpressEnabled: boolean;
  aliexpressStoreUrl: string;
  aliexpressEventUrl: string;
  tenantId: string;
  eventPromos: EventPromoCreative[];
  shopzStoreUrl: string;
  relevaStoreUrl: string;
  illinStoreUrl: string;
  startechStoreUrl: string;
  techdealStoreUrl: string;
  shopInShopStoreUrl: string;
  clothxtraStoreUrl: string;
  fabrilifeStoreUrl: string;
  recordAffiliateClick: (productId?: string, store?: PartnerStoreOrigin, category?: string) => void;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

function deriveFiltersFromRoute(route: ParsedAppRoute): {
  category: string;
  store: StoreFilterOption;
  brand: string;
  page: number;
} {
  if (route.kind === 'category') {
    return { category: route.category, store: 'all', brand: 'all', page: route.page };
  }
  if (route.kind === 'store') {
    return {
      category: 'All Departments (Mega Store)',
      store: route.store,
      brand: 'all',
      page: route.page
    };
  }
  if (route.kind === 'brand') {
    return {
      category: 'All Departments (Mega Store)',
      store: 'all',
      brand: route.brand,
      page: route.page
    };
  }
  if (route.kind === 'collection') {
    const col = COLLECTION_SEO_ENTRIES.find((c) => c.slug === route.slug);
    return {
      category: col?.targetCategory || 'All Departments (Mega Store)',
      store: col?.targetStore || 'all',
      brand: 'all',
      page: 1
    };
  }
  return {
    category: 'All Departments (Mega Store)',
    store: 'all',
    brand: 'all',
    page: route.kind === 'home' ? route.page : 1
  };
}

export const ProductsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setCurrency, exchangeRates, showNotification } = useCart();
  const [activeRoute, setActiveRoute] = useState<ParsedAppRoute>(() =>
    typeof window !== 'undefined'
      ? parseRouteFromLocation(window.location.pathname, window.location.search)
      : { kind: 'home', page: 1 }
  );
  const initialRouteFilters = deriveFiltersFromRoute(activeRoute);
  const [selectedCategory, setSelectedCategoryState] = useState<string>(initialRouteFilters.category);
  const [selectedStoreFilter, setSelectedStoreFilterState] = useState<StoreFilterOption>(
    initialRouteFilters.store
  );
  const [selectedBrand, setSelectedBrandState] = useState<string>(initialRouteFilters.brand);
  const [currentPage, setCurrentPageState] = useState<number>(initialRouteFilters.page);
  const [hasCatalogFilterModifier, setHasCatalogFilterModifier] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>(() =>
    typeof window !== 'undefined' ? readSearchQueryFromLocation(window.location.search) : ''
  );
  const [regionDetectionSource, setRegionDetectionSource] = useState<string>('browser');
  const [visitorRegion, setVisitorRegionState] = useState<VisitorRegionCode>(() => {
    try {
      const saved = localStorage.getItem('mrs_region') as VisitorRegionCode | null;
      if (saved && REGION_PROFILES[saved]) return saved;
    } catch {
      // Storage unavailable
    }
    return detectBrowserRegionFallback();
  });
  const [highlightedProductId, setHighlightedProductId] = useState<string | null>(null);
  const [clientTenantId, setClientTenantId] = useState<string>(() => resolveActiveTenantId());
  const [storefrontData, setStorefrontData] = useState<StorefrontResponse | null>(null);
  const [csvProducts, setCsvProducts] = useState<EcomProduct[]>([]);
  const [eventPromos, setEventPromos] = useState<EventPromoCreative[]>(DEFAULT_ALIEXPRESS_EVENT_PROMOS);

  // Buying Guide state
  const [buyingNeed, setBuyingNeedState] = useState<BuyingNeed>('balanced');
  const [buyingBudgetUsd, setBuyingBudgetUsd] = useState<number | null>(null);
  const [buyingPreferredStore, setBuyingPreferredStore] = useState<PartnerStoreOrigin | 'all'>('all');

  // Privacy & consent state
  const [personalizationEnabled, setPersonalizationEnabledState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('mrs_personalization_consent');
      if (saved === 'false') return false;
    } catch {
      // Storage unavailable
    }
    return true;
  });

  const [interactions, setInteractions] = useState<InteractionSignals>(() => {
    try {
      const saved = localStorage.getItem('mrs_interactions');
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<InteractionSignals>;
        return {
          categoryCounts: parsed.categoryCounts || {},
          storeCounts: parsed.storeCounts || {},
          recentProductIds: Array.isArray(parsed.recentProductIds) ? parsed.recentProductIds : []
        };
      }
    } catch {
      // Ignore parse failures
    }
    return EMPTY_INTERACTIONS;
  });

  const regionProfile = REGION_PROFILES[visitorRegion] || REGION_PROFILES.GLOBAL;

  const setVisitorRegion = (region: VisitorRegionCode) => {
    setVisitorRegionState(region);
    setRegionDetectionSource('manual');
    const nextProfile = REGION_PROFILES[region];
    if (nextProfile) {
      setCurrency(nextProfile.defaultCurrency);
    }
    try {
      localStorage.setItem('mrs_region', region);
    } catch {
      // Storage unavailable
    }
  };

  const trackInteraction = useCallback(
    (params: {
      eventType: 'view_category' | 'view_store' | 'save_item' | 'outbound_click' | 'buying_guide';
      category?: string;
      store?: PartnerStoreOrigin;
      productId?: string;
    }) => {
      // GA4 commerce measurement is separate from the optional on-device personalization profile.
      // Reuse the existing GA4 tag; do not install a second measurement tag.
      const analyticsEventName: CamelliaAnalyticsEventName = {
        view_category: 'view_category',
        view_store: 'view_store',
        save_item: 'add_to_wishlist',
        outbound_click: 'affiliate_click',
        buying_guide: 'buying_guide_interaction'
      }[params.eventType] as CamelliaAnalyticsEventName;
      if (params.eventType === 'outbound_click') {
        sendCamelliaAnalyticsEvent(
          'affiliate_click',
          buildAffiliateClickPayload({
            productId: params.productId,
            category: params.category,
            merchant: params.store,
            pageLocation: typeof window !== 'undefined' ? window.location.pathname : undefined
          })
        );
      } else {
        sendCamelliaAnalyticsEvent(analyticsEventName, {
          product_id: params.productId,
          item_category: params.category,
          merchant: params.store,
          interaction_type: params.eventType
        });
      }

      if (!personalizationEnabled) return;

      setInteractions((prev) => {
        const next: InteractionSignals = {
          categoryCounts: { ...prev.categoryCounts },
          storeCounts: { ...prev.storeCounts },
          recentProductIds: [...prev.recentProductIds]
        };

        if (params.category && params.category !== 'All Departments (Mega Store)') {
          next.categoryCounts[params.category] = (next.categoryCounts[params.category] || 0) + 1;
        }
        if (params.store) {
          next.storeCounts[params.store] = (next.storeCounts[params.store] || 0) + 1;
        }
        if (params.productId) {
          next.recentProductIds = [
            params.productId,
            ...next.recentProductIds.filter((id) => id !== params.productId)
          ].slice(0, 20);
        }

        try {
          localStorage.setItem('mrs_interactions', JSON.stringify(next));
        } catch {
          // Storage unavailable
        }
        return next;
      });

      if (!isStaticHostedWithoutApi()) {
        const sessionId = getOrCreateAnonymousSessionId();
        fetch(
          resolveTenantApiUrl('/api/events', clientTenantId),
          resolveTenantFetchInit(clientTenantId, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sessionId,
              eventType: params.eventType,
              category: params.category,
              store: params.store,
              productId: params.productId
            })
          })
        ).catch(() => {
          // Non-blocking anonymous telemetry
        });
      }
    },
    [personalizationEnabled, clientTenantId]
  );

  const setPersonalizationEnabled = (enabled: boolean) => {
    setPersonalizationEnabledState(enabled);
    try {
      localStorage.setItem('mrs_personalization_consent', enabled ? 'true' : 'false');
    } catch {
      // Storage unavailable
    }
    showNotification(
      enabled ? 'Anonymous personalization enabled' : 'Anonymous personalization paused'
    );
  };

  const resetPersonalization = async () => {
    setInteractions(EMPTY_INTERACTIONS);
    setBuyingNeedState('balanced');
    setBuyingBudgetUsd(null);
    setBuyingPreferredStore('all');
    try {
      localStorage.removeItem('mrs_interactions');
    } catch {
      // Storage unavailable
    }

    if (!isStaticHostedWithoutApi()) {
      try {
        const sessionId = localStorage.getItem('mrs_anon_session') || '';
        if (sessionId) {
          await fetch(
            resolveTenantApiUrl(
              `/api/profile?sessionId=${encodeURIComponent(sessionId)}`,
              clientTenantId
            ),
            resolveTenantFetchInit(clientTenantId, { method: 'DELETE' })
          );
        }
      } catch {
        // Non-blocking server reset
      }
    }

    showNotification('Personalization profile cleared (saved items unchanged)');
  };

  const pushRouteUrl = useCallback((nextHref: string, replace = false) => {
    if (typeof window === 'undefined' || typeof window.history?.pushState !== 'function') return;
    try {
      const currentRelative = `${window.location.pathname}${window.location.search}`;
      if (currentRelative === nextHref) return;
      if (replace) {
        window.history.replaceState(null, '', nextHref);
      } else {
        window.history.pushState(null, '', nextHref);
      }
    } catch {
      // Ignore history API restrictions
    }
  }, []);

  const navigateToRoute = useCallback(
    (
      routePath: string,
      options: {
        page?: number;
        query?: string;
        category?: string;
        store?: StoreFilterOption;
        brand?: string;
        scrollToId?: string;
        replace?: boolean;
      } = {}
    ) => {
      const cleanPath = routePath.replace(/^\/+/, '');
      const nextHref = buildAppRouteHref(cleanPath, {
        page: options.page,
        query: options.query
      });
      pushRouteUrl(nextHref, Boolean(options.replace));

      const qIndex = nextHref.indexOf('?');
      const nextPathname = qIndex >= 0 ? nextHref.slice(0, qIndex) : nextHref;
      const nextSearch = qIndex >= 0 ? nextHref.slice(qIndex) : '';
      const parsed = parseRouteFromLocation(nextPathname, nextSearch);
      const derived = deriveFiltersFromRoute(parsed);

      setActiveRoute(parsed);
      setSelectedCategoryState(options.category ?? derived.category);
      setSelectedStoreFilterState(options.store ?? derived.store);
      setSelectedBrandState(options.brand ?? derived.brand);
      setCurrentPageState(options.page ?? derived.page);
      setHasCatalogFilterModifier(false);

      if (options.query !== undefined) {
        setSearchQuery(options.query);
      } else if (parsed.kind !== 'home') {
        setSearchQuery('');
      }

      if (parsed.kind === 'category') {
        trackInteraction({ eventType: 'view_category', category: parsed.category });
      } else if (parsed.kind === 'store') {
        trackInteraction({ eventType: 'view_store', store: parsed.store });
      }

      if (typeof window !== 'undefined') {
        requestAnimationFrame(() => {
          if (options.scrollToId) {
            const target = document.getElementById(options.scrollToId);
            if (target) {
              target.scrollIntoView({ behavior: 'smooth' });
              return;
            }
          }
          if (parsed.kind !== 'home' || (options.page && options.page > 1)) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
    },
    [pushRouteUrl, trackInteraction]
  );

  const setSelectedCategory = (cat: string) => {
    setSelectedCategoryState(cat);
    setCurrentPageState(1);
    if (cat && cat !== 'All Departments (Mega Store)') {
      trackInteraction({ eventType: 'view_category', category: cat });
      if (selectedStoreFilter === 'all' && selectedBrand === 'all') {
        const entry = getCategorySeoEntry(cat);
        if (entry) {
          const href = buildAppRouteHref(`category/${entry.slug}`, { query: searchQuery });
          pushRouteUrl(href);
          setActiveRoute({ kind: 'category', slug: entry.slug, category: entry.category, page: 1 });
        }
      }
    } else if (selectedStoreFilter === 'all' && selectedBrand === 'all') {
      const href = buildAppRouteHref('', { query: searchQuery });
      pushRouteUrl(href);
      setActiveRoute({ kind: 'home', page: 1 });
    }
  };

  const setSelectedStoreFilter = (store: StoreFilterOption) => {
    setSelectedStoreFilterState(store);
    setCurrentPageState(1);
    if (store !== 'all') {
      trackInteraction({ eventType: 'view_store', store });
      if (selectedCategory === 'All Departments (Mega Store)' && selectedBrand === 'all') {
        const entry = getStoreSeoEntry(store);
        if (entry) {
          const href = buildAppRouteHref(`store/${entry.slug}`, { query: searchQuery });
          pushRouteUrl(href);
          setActiveRoute({ kind: 'store', slug: entry.slug, store: entry.store, page: 1 });
        }
      }
    } else if (selectedCategory === 'All Departments (Mega Store)' && selectedBrand === 'all') {
      const href = buildAppRouteHref('', { query: searchQuery });
      pushRouteUrl(href);
      setActiveRoute({ kind: 'home', page: 1 });
    }
  };

  const setSelectedBrand = (brand: string) => {
    setSelectedBrandState(brand);
    setCurrentPageState(1);
  };

  const setCurrentPage = (page: number) => {
    const safePage = Math.max(1, page);
    setCurrentPageState(safePage);
  };

  const setBuyingNeed = (need: BuyingNeed) => {
    setBuyingNeedState(need);
    if (need !== 'balanced') {
      trackInteraction({ eventType: 'buying_guide' });
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadUploadedCsv = async () => {
      for (const candidatePath of UPLOADED_AFFILIATE_CSV_FETCH_PATHS) {
        try {
          const res = await fetch(candidatePath);
          if (!res.ok) continue;
          const text = await res.text();
          if (!text || !text.toLowerCase().includes('http')) continue;
          const parsed = parseAffiliateCsv(text);
          if (!cancelled && parsed.length > 0) {
            setCsvProducts(parsed);
            return;
          }
        } catch {
          // Try next relative/absolute asset path
        }
      }
    };

    loadUploadedCsv();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadEventPromosCsv = async () => {
      for (const candidatePath of EVENT_PROMOTION_CSV_FETCH_PATHS) {
        try {
          const res = await fetch(candidatePath);
          if (!res.ok) continue;
          const text = await res.text();
          if (!text || !text.toLowerCase().includes('s.click.aliexpress.com')) continue;
          const parsed = parseEventPromotionCsv(text);
          if (!cancelled && parsed.length > 0) {
            setEventPromos(parsed);
            return;
          }
        } catch {
          // Try next local path
        }
      }
    };

    if (!isStaticHostedWithoutApi()) {
      fetch(
        resolveTenantApiUrl('/api/promotions', clientTenantId),
        resolveTenantFetchInit(clientTenantId)
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { items?: EventPromoCreative[] } | null) => {
          if (!cancelled && Array.isArray(data?.items) && data.items.length > 0) {
            setEventPromos(data.items);
          } else {
            void loadEventPromosCsv();
          }
        })
        .catch(() => {
          void loadEventPromosCsv();
        });
    } else {
      void loadEventPromosCsv();
    }

    return () => {
      cancelled = true;
    };
  }, [clientTenantId]);

  useEffect(() => {
    const hasManualRegion = (() => {
      try {
        const saved = localStorage.getItem('mrs_region') as VisitorRegionCode | null;
        return Boolean(saved && REGION_PROFILES[saved]);
      } catch {
        return false;
      }
    })();

    const hasManualCurrency = (() => {
      try {
        return Boolean(localStorage.getItem('mrs_currency'));
      } catch {
        return false;
      }
    })();

    const applyDetectedRegion = (code: VisitorRegionCode, sourceLabel: string) => {
      setVisitorRegionState(code);
      setRegionDetectionSource(sourceLabel);
      if (!hasManualCurrency) {
        setCurrency(REGION_PROFILES[code].defaultCurrency);
      }
    };

    if (hasManualRegion) {
      setRegionDetectionSource('manual');
    }

    if (isStaticHostedWithoutApi()) {
      if (!hasManualRegion) {
        applyDetectedRegion(detectBrowserRegionFallback(), 'browser-locale');
      } else if (!hasManualCurrency) {
        setCurrency(REGION_PROFILES[visitorRegion].defaultCurrency);
      }
      return;
    }

    fetch(resolveApiUrl('/api/region'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { regionCode?: VisitorRegionCode; source?: string } | null) => {
        if (!hasManualRegion && data?.regionCode && REGION_PROFILES[data.regionCode]) {
          const resolved =
            data.source === 'network' || data.source === 'geoip' || data.source === 'locale'
              ? data.regionCode
              : detectBrowserRegionFallback();
          applyDetectedRegion(resolved, data.source || 'network');
        } else if (!hasManualCurrency) {
          setCurrency(REGION_PROFILES[visitorRegion].defaultCurrency);
        }
      })
      .catch(() => {
        if (!hasManualRegion) {
          applyDetectedRegion(detectBrowserRegionFallback(), 'browser-locale');
        } else if (!hasManualCurrency) {
          setCurrency(REGION_PROFILES[visitorRegion].defaultCurrency);
        }
      });

  }, []);

  useEffect(() => {
    if (isStaticHostedWithoutApi()) return;
    let cancelled = false;
    fetch(
      resolveTenantApiUrl('/api/storefront', clientTenantId),
      resolveTenantFetchInit(clientTenantId)
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: StorefrontResponse | null) => {
        if (!cancelled && data && typeof data === 'object') {
          setStorefrontData(data);
        }
      })
      .catch(() => {
        // Keep static defaults
      });
    return () => {
      cancelled = true;
    };
  }, [clientTenantId]);

  const activeStorefrontData = useMemo(() => {
    if (!storefrontData) return null;
    if (storefrontData.tenantId && storefrontData.tenantId !== clientTenantId) {
      return null;
    }
    return storefrontData;
  }, [storefrontData, clientTenantId]);

  const storefrontCopy = useMemo<StorefrontCopyConfig>(
    () => ({
      siteName: activeStorefrontData?.siteName || DEFAULT_STOREFRONT_COPY.siteName,
      announcementText: activeStorefrontData?.announcementText || DEFAULT_STOREFRONT_COPY.announcementText,
      heroTitle: activeStorefrontData?.heroTitle || DEFAULT_STOREFRONT_COPY.heroTitle,
      heroSubtitle: activeStorefrontData?.heroSubtitle || DEFAULT_STOREFRONT_COPY.heroSubtitle,
      storeTitle: activeStorefrontData?.storeTitle || DEFAULT_STOREFRONT_COPY.storeTitle,
      storeSubtitle: activeStorefrontData?.storeSubtitle || DEFAULT_STOREFRONT_COPY.storeSubtitle,
      checkoutNotice: activeStorefrontData?.checkoutNotice || DEFAULT_STOREFRONT_COPY.checkoutNotice,
      seoDescription: activeStorefrontData?.seoDescription || DEFAULT_STOREFRONT_COPY.seoDescription
    }),
    [activeStorefrontData]
  );

  const products = useMemo<EcomProduct[]>(() => {
    const customList = Array.isArray(activeStorefrontData?.customProducts) ? activeStorefrontData.customProducts : [];
    const customMap = new Map(customList.map((p) => [p.id, p]));

    const baseCatalog: EcomProduct[] = UNIFIED_PRODUCTS.map((p) => ({
      ...p,
      sourceType: p.sourceType || 'linked-shop'
    }));

    const existingLinks = new Set(baseCatalog.map((p) => p.affiliateUrl.toLowerCase()));
    const dedupedCsv = csvProducts.filter((p) => !existingLinks.has(p.affiliateUrl.toLowerCase()));

    const allKnown = [...baseCatalog, ...dedupedCsv];
    const knownIds = new Set(allKnown.map((p) => p.id));

    const mergedBase = allKnown.map((p) => {
      const override = customMap.get(p.id);
      if (!override) return p;
      return mergeProductWithOverride(p, override, IMAGE_ASSET_MAP.heroWorkspace);
    });
    const extraCustom = customList
      .filter((p) => !knownIds.has(p.id))
      .map((p) => {
        const enrichedMeta = enrichProductCategoryMetadata({
          rawCategory: p.category,
          title: p.title,
          department: p.department,
          originStore: p.originStore
        });
        return mergeProductWithOverride(
          {
            ...p,
            category: enrichedMeta.category,
            department: enrichedMeta.department,
            sourceType: p.sourceType || ('linked-shop' as const)
          },
          p,
          IMAGE_ASSET_MAP.heroWorkspace
        );
      });

    const hiddenSet = new Set(Array.isArray(activeStorefrontData?.hiddenProductIds) ? activeStorefrontData.hiddenProductIds : []);
    const overrides = activeStorefrontData?.priceOverrides || {};

    const combined = [...extraCustom, ...mergedBase]
      .filter((p) => !hiddenSet.has(p.id))
      .map((p) => applyPriceAndBadgeOverride(p, overrides[p.id]));

    const featured = Array.isArray(activeStorefrontData?.featuredProductIds) ? activeStorefrontData.featuredProductIds : [];
    const rank = new Map(featured.map((id, idx) => [id, idx]));

    return [...combined].sort((a, b) => {
      const ra = rank.has(a.id) ? (rank.get(a.id) as number) : Number.MAX_SAFE_INTEGER;
      const rb = rank.has(b.id) ? (rank.get(b.id) as number) : Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;

      const storeRankA = getStorePriorityRank(a.originStore, visitorRegion);
      const storeRankB = getStorePriorityRank(b.originStore, visitorRegion);
      return storeRankA - storeRankB;
    });
  }, [activeStorefrontData, csvProducts, visitorRegion]);

  const recommendations = useMemo<RecommendedItem<EcomProduct>[]>(() => {
    return computeRecommendations({
      catalog: products,
      region: visitorRegion,
      buyingGuide: {
        need: buyingNeed,
        budgetUsd: buyingBudgetUsd,
        preferredStore: buyingPreferredStore
      },
      interactions: personalizationEnabled ? interactions : EMPTY_INTERACTIONS,
      rates: exchangeRates,
      limit: 6
    });
  }, [
    products,
    visitorRegion,
    buyingNeed,
    buyingBudgetUsd,
    buyingPreferredStore,
    personalizationEnabled,
    interactions,
    exchangeRates
  ]);

  const csvProductsCount = useMemo(
    () => products.filter((p) => p.sourceType === 'uploaded-csv').length,
    [products]
  );

  const linkedShopCount = useMemo(
    () => products.filter((p) => p.sourceType !== 'uploaded-csv').length,
    [products]
  );

  const sponsors = useMemo<SponsorPlacement[]>(() => {
    const incoming = Array.isArray(activeStorefrontData?.sponsors) ? activeStorefrontData.sponsors : null;
    const defaultById = new Map(DEFAULT_SPONSORS.map((s) => [s.id, s]));
    const fallbackImg = DEFAULT_SPONSORS[0].image;
    const baseList: SponsorPlacement[] =
      incoming && incoming.length > 0
        ? incoming
            .filter((s) => s && typeof s.url === 'string' && s.url.startsWith('https://'))
            .map((s) => ({
              ...s,
              disclosure: s.disclosure || 'Sponsored external partner redirect',
              image:
                sanitizeImageUrl(s.image) ||
                sanitizeImageUrl(defaultById.get(s.id)?.image) ||
                fallbackImg
            }))
        : DEFAULT_SPONSORS;

    return baseList;
  }, [activeStorefrontData]);

  const recordAffiliateClick = (
    productId?: string,
    store?: PartnerStoreOrigin,
    category?: string
  ) => {
    if (productId || store || category) {
      trackInteraction({
        eventType: 'outbound_click',
        productId,
        store,
        category
      });
    }
    if (isStaticHostedWithoutApi()) return;

    fetch(
      resolveTenantApiUrl('/api/clicks', clientTenantId),
      resolveTenantFetchInit(clientTenantId, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId: productId || 'outbound' })
      })
    ).catch(() => {
      // Non-blocking
    });
  };

  useEffect(() => {
    if (highlightedProductId) {
      const timer = setTimeout(() => {
        setHighlightedProductId(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [highlightedProductId]);

  useEffect(() => {
    const syncFromLocation = () => {
      const nextRoute = parseRouteFromLocation(window.location.pathname, window.location.search);
      const derived = deriveFiltersFromRoute(nextRoute);
      setActiveRoute(nextRoute);
      setSelectedCategoryState(derived.category);
      setSelectedStoreFilterState(derived.store);
      setSelectedBrandState(derived.brand);
      setCurrentPageState(derived.page);
      setHasCatalogFilterModifier(false);
      setSearchQuery(readSearchQueryFromLocation(window.location.search));
      setClientTenantId(resolveActiveTenantId(window.location.href));
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    syncUrlSearchParam(searchQuery);
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://mrmahbubur.github.io';
    const runtimeBase =
      typeof window !== 'undefined'
        ? resolveRuntimeBasePath(window.location.pathname)
        : '/Camellia-Shop/';
    const canonicalOriginBase = `${origin}${runtimeBase}`;
    const makeAbsUrl = (relPath: string, pageNum?: number) => {
      const cleanRel = relPath.replace(/^\/+/, '');
      const basePath = cleanRel
        ? `${canonicalOriginBase}${cleanRel.endsWith('/') ? cleanRel : `${cleanRel}/`}`
        : canonicalOriginBase;
      return pageNum && pageNum > 1 ? `${basePath}?page=${pageNum}` : basePath;
    };

    const siteName = activeStorefrontData?.siteName || 'Camellia Shop';
    const isCombinedSubfilter =
      (activeRoute.kind === 'category' &&
        (selectedStoreFilter !== 'all' || selectedBrand !== 'all')) ||
      (activeRoute.kind === 'store' &&
        (selectedCategory !== 'All Departments (Mega Store)' || selectedBrand !== 'all')) ||
      (activeRoute.kind === 'brand' &&
        (selectedCategory !== 'All Departments (Mega Store)' || selectedStoreFilter !== 'all')) ||
      (activeRoute.kind === 'home' &&
        (selectedCategory !== 'All Departments (Mega Store)' ||
          selectedStoreFilter !== 'all' ||
          selectedBrand !== 'all'));

    const isNoIndex = Boolean(
      searchQuery.trim() ||
        hasCatalogFilterModifier ||
        isCombinedSubfilter ||
        activeRoute.kind === 'not-found'
    );

    if (activeRoute.kind === 'category') {
      const matching = products.filter(
        (p) => p.category === activeRoute.category || p.department === activeRoute.category
      );
      const meta = buildCategorySeoMeta(activeRoute.category, matching.length);
      const routeCanonical = makeAbsUrl(`category/${activeRoute.slug}`, currentPage);
      const parentCanonical = makeAbsUrl(`category/${activeRoute.slug}`);
      applyDynamicSeoMetadata({
        siteName,
        title: meta.title,
        description: meta.description,
        canonicalUrl: isNoIndex ? parentCanonical : routeCanonical,
        searchQuery,
        noindex: isNoIndex,
        page: currentPage,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalOriginBase },
              { name: activeRoute.category, url: parentCanonical }
            ])
          },
          {
            id: 'camellia-itemlist-schema',
            data: buildItemListSchema({
              name: `${activeRoute.category} Deals`,
              url: parentCanonical,
              items: matching.slice(0, 24).map((p) => ({
                name: p.title,
                url: makeAbsUrl(`product/${getProductSlug(p)}`),
                image: p.mainImage.startsWith('http') ? p.mainImage : undefined
              }))
            })
          }
        ]
      });
      return;
    }

    if (activeRoute.kind === 'store') {
      const matching = products.filter((p) => p.originStore === activeRoute.store);
      const meta = buildStoreSeoMeta(activeRoute.store, matching.length);
      const routeCanonical = makeAbsUrl(`store/${activeRoute.slug}`, currentPage);
      const parentCanonical = makeAbsUrl(`store/${activeRoute.slug}`);
      applyDynamicSeoMetadata({
        siteName,
        title: meta.title,
        description: meta.description,
        canonicalUrl: isNoIndex ? parentCanonical : routeCanonical,
        searchQuery,
        noindex: isNoIndex,
        page: currentPage,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalOriginBase },
              { name: activeRoute.store, url: parentCanonical }
            ])
          },
          {
            id: 'camellia-itemlist-schema',
            data: buildItemListSchema({
              name: `${activeRoute.store} Partner Catalog`,
              url: parentCanonical,
              items: matching.slice(0, 24).map((p) => ({
                name: p.title,
                url: makeAbsUrl(`product/${getProductSlug(p)}`),
                image: p.mainImage.startsWith('http') ? p.mainImage : undefined
              }))
            })
          }
        ]
      });
      return;
    }

    if (activeRoute.kind === 'brand') {
      const matching = products.filter(
        (p) => p.brand.trim().toLowerCase() === activeRoute.brand.toLowerCase()
      );
      const meta = buildBrandSeoMeta(activeRoute.brand, matching.length);
      const routeCanonical = makeAbsUrl(`brand/${activeRoute.slug}`, currentPage);
      const parentCanonical = makeAbsUrl(`brand/${activeRoute.slug}`);
      applyDynamicSeoMetadata({
        siteName,
        title: meta.title,
        description: meta.description,
        canonicalUrl: isNoIndex ? parentCanonical : routeCanonical,
        searchQuery,
        noindex: isNoIndex,
        page: currentPage,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalOriginBase },
              { name: activeRoute.brand, url: parentCanonical }
            ])
          },
          {
            id: 'camellia-itemlist-schema',
            data: buildItemListSchema({
              name: `${activeRoute.brand} Products`,
              url: parentCanonical,
              items: matching.slice(0, 24).map((p) => ({
                name: p.title,
                url: makeAbsUrl(`product/${getProductSlug(p)}`),
                image: p.mainImage.startsWith('http') ? p.mainImage : undefined
              }))
            })
          }
        ]
      });
      return;
    }

    if (activeRoute.kind === 'collection') {
      const col = COLLECTION_SEO_ENTRIES.find((c) => c.slug === activeRoute.slug);
      const colCanonical = makeAbsUrl(`collection/${activeRoute.slug}`);
      applyDynamicSeoMetadata({
        siteName,
        title: col?.seoTitle || DEFAULT_SEO_TITLE,
        description: col?.metaDescription || storefrontCopy.seoDescription,
        canonicalUrl: colCanonical,
        searchQuery,
        noindex: isNoIndex,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalOriginBase },
              { name: col?.label || 'Collection', url: colCanonical }
            ])
          }
        ]
      });
      return;
    }

    if (activeRoute.kind === 'guide') {
      const guide = BUYING_GUIDE_ENTRIES.find((g) => g.slug === activeRoute.slug);
      const guideCanonical = makeAbsUrl(`guide/${activeRoute.slug}`);
      applyDynamicSeoMetadata({
        siteName,
        title: guide?.seoTitle || DEFAULT_SEO_TITLE,
        description: guide?.metaDescription || storefrontCopy.seoDescription,
        canonicalUrl: guideCanonical,
        ogType: 'article',
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalOriginBase },
              { name: 'Buying Guides', url: makeAbsUrl('guides') },
              { name: guide?.h1 || 'Guide', url: guideCanonical }
            ])
          }
        ]
      });
      return;
    }

    if (activeRoute.kind === 'guides-index') {
      const guidesCanonical = makeAbsUrl('guides');
      applyDynamicSeoMetadata({
        siteName,
        title: 'Buying Guides & Product Comparisons | Camellia Shop',
        description: `Browse practical buying guides for smartwatches, home offices, Bangladesh shopping in BDT, fashion, jewelry & skincare.`,
        canonicalUrl: guidesCanonical,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalOriginBase },
              { name: 'Buying Guides', url: guidesCanonical }
            ])
          }
        ]
      });
      return;
    }

    if (activeRoute.kind === 'trust') {
      const trust = TRUST_PAGE_ENTRIES[activeRoute.slug];
      if (!trust) {
        applyDynamicSeoMetadata({
          siteName,
          title: 'Page Not Found | Camellia Shop',
          description: storefrontCopy.seoDescription,
          canonicalUrl: canonicalOriginBase,
          noindex: true
        });
        return;
      }
      const trustCanonical = makeAbsUrl(activeRoute.slug);
      const dynamicSubtitle = trust.seoTitle;
      const dynamicDesc =
        activeRoute.slug === 'about'
          ? `Learn how Camellia Shop curates ${products.length.toLocaleString('en-US')}+ products across ${PARTNER_STORE_COUNT} partner stores with multi-currency comparison.`
          : trust.metaDescription;
      applyDynamicSeoMetadata({
        siteName,
        title: dynamicSubtitle,
        description: dynamicDesc.slice(0, 155),
        canonicalUrl: trustCanonical,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalOriginBase },
              { name: trust.h1, url: trustCanonical }
            ])
          }
        ]
      });
      return;
    }

    if (activeRoute.kind === 'product') {
      const targetProduct = products.find(
        (p) => p.id.toLowerCase() === activeRoute.productId.toLowerCase() || getProductSlug(p) === activeRoute.slug
      );
      if (!targetProduct) {
        applyDynamicSeoMetadata({
          siteName,
          title: 'Product Not Found | Camellia Shop',
          description: storefrontCopy.seoDescription,
          canonicalUrl: canonicalOriginBase,
          noindex: true
        });
        return;
      }
      const prodSlug = getProductSlug(targetProduct);
      const prodCanonical = makeAbsUrl(`product/${prodSlug}`);
      if (targetProduct) {
        const meta = buildProductSeoMeta(targetProduct);
        const catEntry = getCategorySeoEntry(targetProduct.category);
        const stEntry = getStoreSeoEntry(targetProduct.originStore);
        const crumbs = [{ name: 'Home', url: canonicalOriginBase }];
        if (catEntry) {
          crumbs.push({ name: catEntry.shortLabel, url: makeAbsUrl(`category/${catEntry.slug}`) });
        } else if (stEntry) {
          crumbs.push({ name: stEntry.store, url: makeAbsUrl(`store/${stEntry.slug}`) });
        }
        crumbs.push({ name: targetProduct.title, url: prodCanonical });
        const absImg =
          targetProduct.mainImage.startsWith('http')
            ? targetProduct.mainImage
            : targetProduct.mainImage.startsWith('./')
            ? `${canonicalOriginBase}${targetProduct.mainImage.slice(2)}`
            : targetProduct.mainImage.startsWith('/')
            ? `${origin}${targetProduct.mainImage}`
            : undefined;
        applyDynamicSeoMetadata({
          siteName,
          title: meta.title,
          description: meta.description,
          canonicalUrl: prodCanonical,
          ogType: 'product',
          ogImage: absImg,
          ogImageAlt: `${targetProduct.brand ? `${targetProduct.brand} ` : ''}${targetProduct.title}`,
          extraSchemas: [
            {
              id: 'camellia-breadcrumb-schema',
              data: buildBreadcrumbListSchema(crumbs)
            },
            {
              id: 'camellia-product-schema',
              data: buildProductSchema({
                title: targetProduct.title,
                description: meta.description,
                brand: targetProduct.brand,
                image: absImg,
                pageUrl: prodCanonical,
                affiliateUrl: getAffiliateBuyUrl(targetProduct),
                price: targetProduct.price,
                nativePrice: targetProduct.nativePrice,
                nativeCurrency: targetProduct.nativeCurrency
              })
            }
          ]
        });
        return;
      }
    }

    if (activeRoute.kind === 'not-found') {
      applyDynamicSeoMetadata({
        siteName,
        title: 'Page Not Found | Camellia Shop',
        description: storefrontCopy.seoDescription,
        canonicalUrl: canonicalOriginBase,
        noindex: true
      });
      return;
    }

    // Default Homepage (or filtered homepage -> parent canonical + noindex)
    const homeCanonical = isNoIndex
      ? canonicalOriginBase
      : makeAbsUrl('', currentPage);
    const liveDescription =
      products.length !== CATALOG_PRODUCT_COUNT
        ? `Browse ${products.length.toLocaleString('en-US')}+ tech, watch, skincare, jewelry & fashion products from AliExpress, Shopz BD, Star Tech, Fabrilife and more.`.slice(
            0,
            155
          )
        : storefrontCopy.seoDescription;

    applyDynamicSeoMetadata({
      siteName,
      title: DEFAULT_SEO_TITLE,
      description: liveDescription,
      canonicalUrl: homeCanonical,
      searchQuery,
      noindex: isNoIndex,
      page: currentPage,
      extraSchemas: [
        {
          id: 'camellia-faq-schema',
          data: buildFaqPageSchema(HOMEPAGE_FAQS)
        }
      ]
    });
  }, [
    activeRoute,
    currentPage,
    hasCatalogFilterModifier,
    searchQuery,
    selectedCategory,
    selectedStoreFilter,
    selectedBrand,
    products,
    activeStorefrontData?.siteName,
    storefrontCopy.seoDescription
  ]);

  const resolvedAffiliateConfig = useMemo(
    () =>
      resolveStorefrontAffiliateConfig({
        aliexpress:
          activeStorefrontData?.affiliateConfig?.aliexpress ||
          activeStorefrontData?.partnerStores?.aliexpress
      }),
    [activeStorefrontData]
  );

  const activeAliExpressPortalUrl = resolvedAffiliateConfig.aliexpress.portalUrl;
  const activeAliExpressEventUrl = resolvedAffiliateConfig.aliexpress.eventUrl;

  const getAffiliateBuyUrl = (product: EcomProduct): string => {
    return resolveCartPartnerUrl({
      itemId: product.id,
      fallbackUrl: product.affiliateUrl || '',
      originStore: product.originStore,
      asin: product.asin,
      urlKind: product.urlKind,
      affiliateConfig: resolvedAffiliateConfig
    });
  };

  const activeTenantId = activeStorefrontData?.tenantId || clientTenantId;

  const getShopzSearchAffiliateUrl = (query: string): string => {
    return buildShopzSearchUrl(query);
  };

  const getRelevaSearchUrl = (query: string): string => {
    return buildRelevaSearchUrl(query);
  };

  const getShopInShopSearchUrl = (query: string): string => {
    return buildShopInShopSearchUrl(query);
  };

  const getClothxtraSearchUrl = (query: string): string => {
    return buildClothxtraSearchUrl(query);
  };

  const getTechDealSearchUrl = (query: string): string => {
    return buildTechDealSearchUrl(query);
  };

  const getFabrilifeSearchUrl = (query: string): string => {
    return buildFabrilifeSearchUrl(query);
  };

  return (
    <ProductsContext.Provider
      value={{
        products,
        csvProductsCount,
        linkedShopCount,
        uploadedCsvPath: UPLOADED_AFFILIATE_CSV_PATH,
        sponsors,
        storefrontCopy,
        selectedCategory,
        setSelectedCategory,
        selectedStoreFilter,
        setSelectedStoreFilter,
        selectedBrand,
        setSelectedBrand,
        currentPage,
        setCurrentPage,
        activeRoute,
        hasCatalogFilterModifier,
        setHasCatalogFilterModifier,
        navigateToRoute,
        searchQuery,
        setSearchQuery,
        visitorRegion,
        setVisitorRegion,
        regionDetectionSource,
        regionProfile,
        highlightedProductId,
        setHighlightedProductId,
        buyingNeed,
        setBuyingNeed,
        buyingBudgetUsd,
        setBuyingBudgetUsd,
        buyingPreferredStore,
        setBuyingPreferredStore,
        recommendations,
        personalizationEnabled,
        setPersonalizationEnabled,
        interactions,
        trackInteraction,
        resetPersonalization,
        getAffiliateBuyUrl,
        getShopzSearchAffiliateUrl,
        getRelevaSearchUrl,
        getShopInShopSearchUrl,
        getClothxtraSearchUrl,
        getTechDealSearchUrl,
        getFabrilifeSearchUrl,
        affiliateConfig: resolvedAffiliateConfig,
        aliexpressEnabled: resolvedAffiliateConfig.aliexpress.enabled,
        aliexpressStoreUrl: activeAliExpressPortalUrl,
        aliexpressEventUrl: activeAliExpressEventUrl,
        tenantId: activeTenantId,
        eventPromos,
        shopzStoreUrl: SHOPZ_REF_BASE,
        relevaStoreUrl: RELEVA_HOME_URL,
        illinStoreUrl: ILLIN_AFFILIATE_URL,
        startechStoreUrl: STARTECH_AFFILIATE_URL,
        techdealStoreUrl: TECHDEAL_AFFILIATE_URL,
        shopInShopStoreUrl: SHOPINSHOP_AFFILIATE_URL,
        clothxtraStoreUrl: CLOTHXTRA_AFFILIATE_URL,
        fabrilifeStoreUrl: FABRILIFE_AFFILIATE_URL,
        recordAffiliateClick
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
};
