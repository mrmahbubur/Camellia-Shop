import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingBag,
  ShoppingCart,
  Eye,
  ExternalLink,
  Package,
  ShieldCheck,
  Layers,
  Check,
  X,
  RotateCcw
} from 'lucide-react';
import { EcomProduct, ProductCategory } from '../data/unifiedProductsData';
import { getContextualSponsors } from '../data/sponsorsData';
import { useProducts, shouldHandleSpaClick } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import type { PartnerStoreOrigin } from '../utils/regionProfile';
import { getStoreBadgeClasses, getStoreCtaClasses } from '../utils/partnerStyles';
import { DEFAULT_EXCHANGE_RATES } from '../utils/priceFormat';
import { dispatchCamelliaEvent } from '../utils/analytics';
import {
  STORE_CATEGORIES,
  SearchScope,
  PriceStatusFilter,
  CatalogSortBy,
  scoreProductSearchMatch,
  buildSearchSuggestions,
  mixProductsAcrossCategories,
  loadRecentSearches,
  saveRecentSearch,
  removeRecentSearch,
  clearRecentSearches
} from '../utils/catalogSearch';
import { ModernProductModal } from './ModernProductModal';
import { ProductCompareDock } from './ProductCompareDock';
import { ResilientImage } from './ResilientImage';
import { AliExpressEventBanner } from './AliExpressEventBanner';
import {
  buildProductImageAlt,
  getProductSlug,
  getCategorySeoEntry,
  getStoreSeoEntry,
  slugifySeo
} from '../data/seoCatalogData';
import { buildAppRouteHref } from '../utils/seoSchema';
import { RouteHeaderBanner } from './RouteHeaderBanner';
import {
  StoreControlWorkbench,
  type PartnerStoreLinkConfig
} from './StoreControlWorkbench';

export const StoreSection: React.FC = () => {
  const { formatPrice, addToCart, toUsdAmount, cart } = useCart();
  const {
    products,
    sponsors,
    storefrontCopy,
    activeRoute,
    selectedCategory,
    setSelectedCategory,
    selectedStoreFilter: storeFilter,
    setSelectedStoreFilter: setStoreFilter,
    selectedBrand,
    setSelectedBrand,
    currentPage,
    setCurrentPage,
    setHasCatalogFilterModifier,
    navigateToRoute,
    searchQuery,
    setSearchQuery,
    visitorRegion,
    setVisitorRegion,
    regionProfile,
    highlightedProductId,
    setHighlightedProductId,
    getAffiliateBuyUrl,
    getShopzSearchAffiliateUrl,
    getShopInShopSearchUrl,
    getClothxtraSearchUrl,
    getRelevaSearchUrl,
    getTechDealSearchUrl,
    getFabrilifeSearchUrl,
    recordAffiliateClick,
    aliexpressStoreUrl,
    shopzStoreUrl,
    relevaStoreUrl,
    illinStoreUrl,
    startechStoreUrl,
    techdealStoreUrl,
    shopInShopStoreUrl,
    clothxtraStoreUrl,
    fabrilifeStoreUrl
  } = useProducts();

  // Complete Search & Filter Options State
  const [searchScope, setSearchScope] = useState<SearchScope>('all');
  const [priceStatusFilter, setPriceStatusFilter] = useState<PriceStatusFilter>('all');
  const [minPriceUsd, setMinPriceUsd] = useState<number>(0);
  const [maxPriceUsd, setMaxPriceUsd] = useState<number>(1000);
  const [sortBy, setSortBy] = useState<CatalogSortBy>('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [pageSize, setPageSize] = useState<number>(48);

  // Recent search terms state
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());

  // Direct external partner search target
  const [targetPlatform, setTargetPlatform] = useState<PartnerStoreOrigin>('Shopz BD');

  const { t } = useLanguage();
  const [activeQuickViewProduct, setActiveQuickViewProduct] = useState<EcomProduct | null>(null);
  const COMPARE_STORAGE_KEY = 'camellia_compare_ids_v1';
  const [comparedProductIds, setComparedProductIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COMPARE_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string').slice(0, 3)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(comparedProductIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [comparedProductIds]);

  const comparedProducts = useMemo(() => {
    if (comparedProductIds.length === 0) return [];
    const byId = new Map(products.map((p) => [p.id, p]));
    return comparedProductIds
      .map((id) => byId.get(id))
      .filter((item): item is EcomProduct => Boolean(item));
  }, [comparedProductIds, products]);

  const savedIds = useMemo(() => new Set(cart.map((c) => c.product.id)), [cart]);

  const hasSubfilterModifier = Boolean(
    searchScope !== 'all' ||
      priceStatusFilter !== 'all' ||
      minPriceUsd > 0 ||
      maxPriceUsd < 1000 ||
      sortBy !== 'relevance'
  );

  useEffect(() => {
    setHasCatalogFilterModifier(hasSubfilterModifier);
  }, [hasSubfilterModifier, setHasCatalogFilterModifier]);

  const handleChangeSearchScope = (scope: SearchScope) => {
    setSearchScope(scope);
    setCurrentPage(1);
    dispatchCamelliaEvent('filter_products', { filter_type: 'search_scope', filter_value: scope });
  };

  const handleChangePriceStatusFilter = (status: PriceStatusFilter) => {
    setPriceStatusFilter(status);
    setCurrentPage(1);
    dispatchCamelliaEvent('filter_products', { filter_type: 'price_status', filter_value: status });
  };

  const handleChangeMinPriceUsd = (val: number) => {
    setMinPriceUsd(val);
    setCurrentPage(1);
  };

  const handleChangeMaxPriceUsd = (val: number) => {
    setMaxPriceUsd(val);
    setCurrentPage(1);
  };

  const handleChangeSortBy = (nextSort: CatalogSortBy) => {
    setSortBy(nextSort);
    setCurrentPage(1);
    dispatchCamelliaEvent('sort_products', { sort_by: nextSort });
  };

  const handleChangePageSize = (nextSize: number) => {
    setPageSize(nextSize);
    setCurrentPage(1);
  };

  const categories = STORE_CATEGORIES;

  const storeCounts = useMemo(() => {
    const counts: Record<'all' | PartnerStoreOrigin, number> = {
      all: products.length,
      AliExpress: 0,
      'Shopz BD': 0,
      'Releva BD': 0,
      'Illin BD': 0,
      'Star Tech': 0,
      'TechDeal BD': 0,
      'Shop in Shop': 0,
      Clothxtra: 0,
      Fabrilife: 0
    };
    for (const item of products) {
      if (item.originStore in counts) {
        counts[item.originStore] += 1;
      }
    }
    return counts;
  }, [products]);

  const partnerLinks: PartnerStoreLinkConfig[] = useMemo(
    () => [
      {
        store: 'AliExpress',
        href: aliexpressStoreUrl,
        trackingKey: 'store-header-aliexpress',
        accentTextClass: 'text-red-600 dark:text-red-400'
      },
      {
        store: 'Shopz BD',
        href: shopzStoreUrl,
        trackingKey: 'store-header-shopz',
        accentTextClass: 'text-emerald-600 dark:text-emerald-400'
      },
      {
        store: 'Releva BD',
        href: relevaStoreUrl,
        trackingKey: 'store-header-releva',
        accentTextClass: 'text-teal-600 dark:text-teal-400'
      },
      {
        store: 'Illin BD',
        href: illinStoreUrl,
        trackingKey: 'store-header-illin',
        accentTextClass: 'text-cyan-600 dark:text-cyan-400'
      },
      {
        store: 'Star Tech',
        href: startechStoreUrl,
        trackingKey: 'store-header-startech',
        accentTextClass: 'text-orange-600 dark:text-orange-400'
      },
      {
        store: 'TechDeal BD',
        href: techdealStoreUrl,
        trackingKey: 'store-header-techdeal',
        accentTextClass: 'text-sky-600 dark:text-sky-400'
      },
      {
        store: 'Shop in Shop',
        href: shopInShopStoreUrl,
        trackingKey: 'store-header-shopinshop',
        accentTextClass: 'text-violet-600 dark:text-violet-400'
      },
      {
        store: 'Clothxtra',
        href: clothxtraStoreUrl,
        trackingKey: 'store-header-clothxtra',
        accentTextClass: 'text-indigo-600 dark:text-indigo-400'
      },
      {
        store: 'Fabrilife',
        href: fabrilifeStoreUrl,
        trackingKey: 'store-header-fabrilife',
        accentTextClass: 'text-rose-600 dark:text-rose-400'
      }
    ],
    [
      aliexpressStoreUrl,
      shopzStoreUrl,
      relevaStoreUrl,
      illinStoreUrl,
      startechStoreUrl,
      techdealStoreUrl,
      shopInShopStoreUrl,
      clothxtraStoreUrl,
      fabrilifeStoreUrl
    ]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'All Departments (Mega Store)': products.length
    };
    categories.forEach((cat) => {
      if (cat !== 'All Departments (Mega Store)') {
        counts[cat] = products.filter((p) => p.category === cat || p.department === cat).length;
      }
    });
    return counts;
  }, [products, categories]);

  const availableBrands = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of products) {
      const matchCat =
        selectedCategory === 'All Departments (Mega Store)' ||
        item.category === selectedCategory ||
        item.department === selectedCategory;
      const matchStore = storeFilter === 'all' || item.originStore === storeFilter;
      if (!matchCat || !matchStore) continue;
      const cleanBrand = item.brand?.trim();
      if (cleanBrand) {
        map.set(cleanBrand, (map.get(cleanBrand) || 0) + 1);
      }
    }
    return Array.from(map.entries())
      .map(([brand, count]) => ({ brand, count }))
      .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));
  }, [products, selectedCategory, storeFilter]);

  useEffect(() => {
    if (selectedBrand !== 'all' && !availableBrands.some((b) => b.brand === selectedBrand)) {
      setSelectedBrand('all');
    }
  }, [availableBrands, selectedBrand]);

  const searchSuggestions = useMemo(
    () =>
      buildSearchSuggestions({
        query: searchQuery,
        products,
        recentSearches,
        scope: searchScope,
        limitProducts: 6
      }),
    [searchQuery, products, recentSearches, searchScope]
  );

  const filteredProducts = useMemo(() => {
    const cleanQuery = searchQuery.trim();
    const minActive = minPriceUsd > 0;
    const maxActive = maxPriceUsd < 1000;

    const scored = products
      .map((item) => {
        const matchCategory =
          selectedCategory === 'All Departments (Mega Store)'
            ? true
            : item.category === selectedCategory || item.department === selectedCategory;
        if (!matchCategory) return null;

        const matchStore = storeFilter === 'all' || item.originStore === storeFilter;
        if (!matchStore) return null;

        const matchBrand =
          selectedBrand === 'all' ||
          item.brand.trim().toLowerCase() === selectedBrand.trim().toLowerCase();
        if (!matchBrand) return null;

        const normalizedUsd = toUsdAmount(item.price, item.nativePrice, item.nativeCurrency);
        const knownPrice = normalizedUsd > 0;

        if (priceStatusFilter === 'priced' && !knownPrice) return null;
        if (priceStatusFilter === 'live-at-partner' && knownPrice) return null;

        // Strict numeric bounds: when a min or max price cap is active, unknown prices do not match.
        if (minActive && (!knownPrice || normalizedUsd < minPriceUsd)) return null;
        if (maxActive && (!knownPrice || normalizedUsd > maxPriceUsd)) return null;

        const searchResult = scoreProductSearchMatch(item, cleanQuery, searchScope);
        if (!searchResult.matched) return null;

        return {
          item,
          score: searchResult.score,
          normalizedUsd
        };
      })
      .filter((entry): entry is { item: EcomProduct; score: number; normalizedUsd: number } =>
        entry !== null
      );

    const useMixedAllCategories =
      selectedCategory === 'All Departments (Mega Store)' &&
      ((sortBy === 'relevance' && cleanQuery.length === 0) || sortBy === 'featured');

    const ordered = useMixedAllCategories
      ? (() => {
          const entryById = new Map(scored.map((entry) => [entry.item.id, entry]));
          return mixProductsAcrossCategories(scored.map((entry) => entry.item))
            .map((item) => entryById.get(item.id))
            .filter(
              (entry): entry is { item: EcomProduct; score: number; normalizedUsd: number } =>
                entry !== undefined
            );
        })()
      : scored;

    ordered.sort((a, b) => {
      if (a.item.id === highlightedProductId) return -1;
      if (b.item.id === highlightedProductId) return 1;

      if (sortBy === 'relevance' && cleanQuery.length > 0 && b.score !== a.score) {
        return b.score - a.score;
      }

      if (sortBy === 'price-asc') {
        if (a.normalizedUsd <= 0 && b.normalizedUsd <= 0) return 0;
        if (a.normalizedUsd <= 0) return 1;
        if (b.normalizedUsd <= 0) return -1;
        return a.normalizedUsd - b.normalizedUsd;
      }

      if (sortBy === 'price-desc') {
        if (a.normalizedUsd <= 0 && b.normalizedUsd <= 0) return 0;
        if (a.normalizedUsd <= 0) return 1;
        if (b.normalizedUsd <= 0) return -1;
        return b.normalizedUsd - a.normalizedUsd;
      }

      if (sortBy === 'title-asc') {
        return a.item.title.localeCompare(b.item.title);
      }

      if (sortBy === 'title-desc') {
        return b.item.title.localeCompare(a.item.title);
      }

      return 0;
    });

    return ordered.map((entry) => entry.item);
  }, [
    products,
    selectedCategory,
    storeFilter,
    selectedBrand,
    priceStatusFilter,
    minPriceUsd,
    maxPriceUsd,
    searchQuery,
    searchScope,
    sortBy,
    highlightedProductId,
    toUsdAmount
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const visibleProducts = useMemo(
    () => filteredProducts.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredProducts, safePage, pageSize]
  );

  const paginationRoutePath = useMemo(() => {
    if (activeRoute.kind === 'category') return `category/${activeRoute.slug}`;
    if (activeRoute.kind === 'store') return `store/${activeRoute.slug}`;
    if (activeRoute.kind === 'brand') return `brand/${activeRoute.slug}`;
    if (activeRoute.kind === 'collection') return `collection/${activeRoute.slug}`;
    if (selectedCategory !== 'All Departments (Mega Store)' && storeFilter === 'all' && selectedBrand === 'all') {
      const catSeo = getCategorySeoEntry(selectedCategory);
      if (catSeo) return `category/${catSeo.slug}`;
    }
    if (storeFilter !== 'all' && selectedCategory === 'All Departments (Mega Store)' && selectedBrand === 'all') {
      const storeSeo = getStoreSeoEntry(storeFilter);
      if (storeSeo) return `store/${storeSeo.slug}`;
    }
    if (selectedBrand !== 'all' && selectedCategory === 'All Departments (Mega Store)' && storeFilter === 'all') {
      return `brand/${slugifySeo(selectedBrand)}`;
    }
    return '';
  }, [activeRoute, selectedCategory, storeFilter, selectedBrand]);

  const pageWindow = useMemo(() => {
    if (totalPages <= 1) return [];
    const pages = new Set<number>([1, totalPages]);
    for (let p = Math.max(1, safePage - 2); p <= Math.min(totalPages, safePage + 2); p += 1) {
      pages.add(p);
    }
    return Array.from(pages).sort((a, b) => a - b);
  }, [totalPages, safePage]);

  const hasActiveFilter =
    selectedCategory !== 'All Departments (Mega Store)' ||
    storeFilter !== 'all' ||
    selectedBrand !== 'all' ||
    searchQuery.trim() !== '' ||
    searchScope !== 'all' ||
    priceStatusFilter !== 'all' ||
    minPriceUsd > 0 ||
    maxPriceUsd < 1000;

  const activeFilterCount = [
    selectedCategory !== 'All Departments (Mega Store)',
    storeFilter !== 'all',
    selectedBrand !== 'all',
    searchQuery.trim() !== '',
    searchScope !== 'all',
    priceStatusFilter !== 'all',
    minPriceUsd > 0 || maxPriceUsd < 1000
  ].filter(Boolean).length;

  const handleToggleCompare = (product: EcomProduct) => {
    setComparedProductIds((prev) => {
      const exists = prev.includes(product.id);
      if (exists) {
        dispatchCamelliaEvent('remove_from_compare', {
          product_id: product.id,
          item_name: product.title,
          merchant: product.originStore
        });
        return prev.filter((id) => id !== product.id);
      }
      dispatchCamelliaEvent('add_to_compare', {
        product_id: product.id,
        item_name: product.title,
        merchant: product.originStore,
        compare_count: Math.min(3, prev.length + 1)
      });
      if (prev.length >= 3) {
        return [...prev.slice(1), product.id];
      }
      return [...prev, product.id];
    });
  };

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length >= 2 && filteredProducts.length === 0) {
      const timer = setTimeout(() => {
        dispatchCamelliaEvent('no_result_search', {
          search_term: trimmed.slice(0, 80),
          store_filter: storeFilter,
          category_filter: selectedCategory
        });
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [searchQuery, filteredProducts.length, storeFilter, selectedCategory]);

  useEffect(() => {
    if (visibleProducts.length === 0) return;
    dispatchCamelliaEvent('view_item_list', {
      item_list_name:
        storeFilter !== 'all'
          ? `store_${storeFilter}`
          : selectedCategory !== 'All Departments (Mega Store)'
          ? `category_${selectedCategory}`
          : 'catalog_all',
      result_count: filteredProducts.length,
      page_number: safePage
    });
  }, [storeFilter, selectedCategory, selectedBrand, safePage, filteredProducts.length, visibleProducts.length]);

  const handleClearFilters = () => {
    setSelectedCategory('All Departments (Mega Store)');
    setStoreFilter('all');
    setSelectedBrand('all');
    setSearchQuery('');
    setSearchScope('all');
    setPriceStatusFilter('all');
    setMinPriceUsd(0);
    setMaxPriceUsd(1000);
    setSortBy('relevance');
    setCurrentPage(1);
  };

  const handleCommitSearch = (term: string) => {
    const clean = term.trim();
    setSearchQuery(term);
    if (clean.length >= 2) {
      setRecentSearches(saveRecentSearch(clean));
    }
  };

  const handleSelectSuggestionCategory = (cat: ProductCategory) => {
    setSelectedCategory(cat);
    setSearchQuery('');
  };

  const handleSelectSuggestionBrand = (brand: string) => {
    setSelectedBrand(brand);
    setSearchQuery('');
    setRecentSearches(saveRecentSearch(brand));
  };

  const handleSelectSuggestionStore = (store: PartnerStoreOrigin) => {
    setStoreFilter(store);
    setSelectedCategory('All Departments (Mega Store)');
  };

  const handleSelectSuggestionProduct = (product: EcomProduct) => {
    setHighlightedProductId(product.id);
    setRecentSearches(saveRecentSearch(product.title));
    setActiveQuickViewProduct(product);
  };

  const handleSaveProduct = (product: EcomProduct, affiliateUrl: string) => {
    addToCart(
      {
        id: product.id,
        asin: product.asin,
        title: product.title,
        brand: product.brand,
        category: product.category,
        price: product.price,
        originalPrice: product.originalPrice,
        nativeOriginalPrice: product.nativeOriginalPrice,
        badge: product.badge,
        description: product.description,
        highlights: product.highlights,
        specs: product.specs,
        image: product.mainImage,
        fallbackImage: product.fallbackImage,
        nativePrice: product.nativePrice,
        nativeCurrency: product.nativeCurrency,
        priceStatus: product.priceStatus,
        imageIsIllustrative: product.imageIsIllustrative,
        urlKind: product.urlKind,
        csvCategory: product.csvCategory,
        sourceType: product.sourceType,
        originStore: product.originStore,
        affiliateUrl
      },
      1
    );
  };

  const livePartnerSearchHref =
    targetPlatform === 'AliExpress'
      ? aliexpressStoreUrl
      : targetPlatform === 'Illin BD'
      ? illinStoreUrl
      : targetPlatform === 'Star Tech'
      ? startechStoreUrl
      : targetPlatform === 'TechDeal BD'
      ? getTechDealSearchUrl(searchQuery)
      : targetPlatform === 'Shop in Shop'
      ? getShopInShopSearchUrl(searchQuery)
      : targetPlatform === 'Clothxtra'
      ? getClothxtraSearchUrl(searchQuery)
      : targetPlatform === 'Fabrilife'
      ? getFabrilifeSearchUrl(searchQuery)
      : targetPlatform === 'Releva BD'
      ? getRelevaSearchUrl(searchQuery)
      : getShopzSearchAffiliateUrl(searchQuery);

  const getStoreCtaLabel = (product: EcomProduct) => {
    if (product.urlKind === 'portal') return `${t.checkPrice} · ${product.originStore}`;
    return `${t.viewDeal} · ${product.originStore}`;
  };

  const hasKnownPrice = (product: EcomProduct) =>
    product.nativeCurrency === 'BDT'
      ? typeof product.nativePrice === 'number' && product.nativePrice > 0
      : product.price > 0;

  return (
    <section
      id="store"
      className="pt-6 sm:pt-8 pb-12 sm:pb-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 scroll-mt-14 sm:scroll-mt-16 transition-colors"
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
        <RouteHeaderBanner matchingCount={filteredProducts.length} />

        {/* Unified Partner Stores, Categories & Customizable Search Workbench */}
        <StoreControlWorkbench
          totalCatalogCount={products.length}
          storeCounts={storeCounts}
          partnerLinks={partnerLinks}
          storeFilter={storeFilter}
          onSelectStoreFilter={setStoreFilter}
          categories={categories}
          categoryCounts={categoryCounts}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          availableBrands={availableBrands}
          selectedBrand={selectedBrand}
          onSelectBrand={setSelectedBrand}
          priceStatusFilter={priceStatusFilter}
          onChangePriceStatusFilter={handleChangePriceStatusFilter}
          minPriceUsd={minPriceUsd}
          maxPriceUsd={maxPriceUsd}
          onChangeMinPriceUsd={handleChangeMinPriceUsd}
          onChangeMaxPriceUsd={handleChangeMaxPriceUsd}
          visitorRegion={visitorRegion}
          onChangeVisitorRegion={setVisitorRegion}
          sortBy={sortBy}
          onChangeSortBy={handleChangeSortBy}
          pageSize={pageSize}
          onChangePageSize={handleChangePageSize}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          searchQuery={searchQuery}
          onChangeSearchQuery={setSearchQuery}
          onCommitSearch={handleCommitSearch}
          searchScope={searchScope}
          onChangeSearchScope={handleChangeSearchScope}
          searchSuggestions={searchSuggestions}
          onRemoveRecentSearch={(term) => setRecentSearches(removeRecentSearch(term))}
          onClearRecentSearches={() => setRecentSearches(clearRecentSearches())}
          onSelectSuggestionCategory={handleSelectSuggestionCategory}
          onSelectSuggestionBrand={handleSelectSuggestionBrand}
          onSelectSuggestionStore={handleSelectSuggestionStore}
          onSelectSuggestionProduct={handleSelectSuggestionProduct}
          activeFilterCount={activeFilterCount}
          hasActiveFilter={hasActiveFilter}
          onResetFilters={handleClearFilters}
          targetPlatform={targetPlatform}
          onChangeTargetPlatform={setTargetPlatform}
          livePartnerSearchHref={livePartnerSearchHref}
          livePartnerCtaClasses={getStoreCtaClasses(targetPlatform)}
          onRecordAffiliateClick={recordAffiliateClick}
        />

        {/* Active Filter Summary & Removable Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Showing{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                {visibleProducts.length}
              </strong>{' '}
              of{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                {filteredProducts.length}
              </strong>{' '}
              matching products
            </span>

            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 font-semibold cursor-pointer"
              >
                <span>Query: &quot;{searchQuery.trim()}&quot;</span>
                <X className="w-3 h-3" />
              </button>
            )}

            {storeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setStoreFilter('all')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-500/20 text-sky-900 dark:text-sky-300 font-semibold cursor-pointer"
              >
                <span>Store: {storeFilter}</span>
                <X className="w-3 h-3" />
              </button>
            )}

            {selectedCategory !== 'All Departments (Mega Store)' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('All Departments (Mega Store)')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 font-semibold cursor-pointer"
              >
                <span>Category: {selectedCategory}</span>
                <X className="w-3 h-3" />
              </button>
            )}

            {selectedBrand !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedBrand('all')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
              >
                <span>Brand: {selectedBrand}</span>
                <X className="w-3 h-3" />
              </button>
            )}

            {priceStatusFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setPriceStatusFilter('all')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold cursor-pointer"
              >
                <span>
                  {priceStatusFilter === 'priced' ? 'With Listed Price' : 'Live Price on Partner'}
                </span>
                <X className="w-3 h-3" />
              </button>
            )}

            {(minPriceUsd > 0 || maxPriceUsd < 1000) && (
              <button
                type="button"
                onClick={() => {
                  setMinPriceUsd(0);
                  setMaxPriceUsd(1000);
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold font-mono cursor-pointer"
              >
                <span>
                  ${minPriceUsd} – {maxPriceUsd >= 1000 ? 'Any' : `$${maxPriceUsd}`}
                </span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 underline underline-offset-4 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset all filters</span>
            </button>
          )}
        </div>

        {/* Concise Affiliate Disclosure near Product Grid */}
        <p className="mb-4 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t.affiliateDisclosureTitle}:</span>
          </span>
          <span>{t.affiliateDisclosureShort}</span>
          <a
            href={buildAppRouteHref('affiliate-disclosure')}
            onClick={(e) => {
              if (!shouldHandleSpaClick(e)) return;
              e.preventDefault();
              navigateToRoute('affiliate-disclosure');
            }}
            className="font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-2 whitespace-nowrap"
          >
            {t.affiliateDisclosureReadMore}
          </a>
        </p>

        {/* RESULTS */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-14 sm:py-16 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 sm:p-8">
            <Package className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">
              {t.noMatchingProducts}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-5">
              Try clearing one of your active filters, changing the search scope, or searching directly on a partner store.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleClearFilters}
                className="px-4 min-h-[44px] py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {t.clearAllFilters}
              </button>
              {searchQuery.trim() && (
                <>
                  <a
                    href={getShopzSearchAffiliateUrl(searchQuery)}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => recordAffiliateClick('empty-search-shopz', 'Shopz BD')}
                    className="px-4 min-h-[44px] py-2 bg-emerald-500 text-slate-950 rounded-xl text-xs font-extrabold hover:bg-emerald-400 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Search &quot;{searchQuery}&quot; on Shopz BD</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={getShopInShopSearchUrl(searchQuery)}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => recordAffiliateClick('empty-search-shopinshop', 'Shop in Shop')}
                    className="px-4 min-h-[44px] py-2 bg-violet-600 text-white rounded-xl text-xs font-extrabold hover:bg-violet-500 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Search &quot;{searchQuery}&quot; on Shop in Shop</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={getClothxtraSearchUrl(searchQuery)}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => recordAffiliateClick('empty-search-clothxtra', 'Clothxtra')}
                    className="px-4 min-h-[44px] py-2 bg-indigo-600 text-white rounded-xl text-xs font-extrabold hover:bg-indigo-500 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Search &quot;{searchQuery}&quot; on Clothxtra</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={getFabrilifeSearchUrl(searchQuery)}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => recordAffiliateClick('empty-search-fabrilife', 'Fabrilife')}
                    className="px-4 min-h-[44px] py-2 bg-rose-600 text-white rounded-xl text-xs font-extrabold hover:bg-rose-500 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Search &quot;{searchQuery}&quot; on Fabrilife</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={getTechDealSearchUrl(searchQuery)}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => recordAffiliateClick('empty-search-techdeal', 'TechDeal BD')}
                    className="px-4 min-h-[44px] py-2 bg-sky-600 text-white rounded-xl text-xs font-extrabold hover:bg-sky-500 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Search &quot;{searchQuery}&quot; on TechDeal BD</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={getRelevaSearchUrl(searchQuery)}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => recordAffiliateClick('empty-search-releva', 'Releva BD')}
                    className="px-4 min-h-[44px] py-2 bg-teal-500 text-slate-950 rounded-xl text-xs font-extrabold hover:bg-teal-400 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>Search &quot;{searchQuery}&quot; on Releva BD</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              )}
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 min-[1440px]:grid-cols-6 gap-2.5 sm:gap-4 lg:gap-5 xl:gap-6 items-stretch mb-8">
            {visibleProducts.map((product, idx) => {
              const isCompared = comparedProducts.some((p) => p.id === product.id);
              const affiliateUrl = getAffiliateBuyUrl(product);
              const isHighlighted = product.id === highlightedProductId;
              const knownPrice = hasKnownPrice(product);
              const productRoute = `product/${getProductSlug(product)}`;
              const nativeOrigBdt =
                product.nativeCurrency === 'BDT' && typeof product.originalPrice === 'number'
                  ? product.nativeOriginalPrice ?? Math.round(product.originalPrice * DEFAULT_EXCHANGE_RATES.BDT)
                  : undefined;
              const hasDiscount =
                knownPrice &&
                typeof product.originalPrice === 'number' &&
                product.originalPrice > product.price &&
                (product.nativeCurrency !== 'BDT' ||
                  (typeof product.nativePrice === 'number' &&
                    typeof nativeOrigBdt === 'number' &&
                    nativeOrigBdt > product.nativePrice));

              return (
                <article
                  id={`product-${product.id}`}
                  key={product.id}
                  onClick={() => {
                    dispatchCamelliaEvent('select_item', {
                      product_id: product.id,
                      item_name: product.title,
                      item_category: product.category,
                      merchant: product.originStore,
                      index: idx
                    });
                    setActiveQuickViewProduct(product);
                  }}
                  className={`h-full min-w-0 responsive-card group bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border flex flex-col justify-between overflow-hidden cursor-pointer relative ${
                    isHighlighted
                      ? 'ring-2 ring-amber-500 shadow-xl border-amber-400'
                      : 'border-slate-200/90 dark:border-slate-800'
                  }`}
                >
                  {/* Visual Stage (Clean unblocked aspect-ratio container) */}
                  <div className="relative w-full aspect-[4/3] bg-white p-2 sm:p-3 overflow-hidden flex items-center justify-center border-b border-slate-100 dark:border-slate-800 shrink-0">
                    <ResilientImage
                      src={product.mainImage}
                      fallbackSrc={product.fallbackImage}
                      alt={buildProductImageAlt(product)}
                      width={400}
                      height={300}
                      priority={idx === 0 && safePage === 1}
                      className="max-w-full max-h-full w-auto h-auto object-contain responsive-card-media"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Body Metadata & Details */}
                  <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-3 min-w-0">
                    <div className="min-w-0">
                      {/* Non-overlapping Badge & Origin Metadata Bar */}
                      <div className="flex items-center justify-between gap-1 sm:gap-2 mb-1 sm:mb-2 min-w-0">
                        <span
                          className={`font-extrabold text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded uppercase tracking-wider truncate max-w-[65%] ${getStoreBadgeClasses(
                            product.originStore
                          )}`}
                        >
                          {product.badge || product.originStore}
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate min-w-0">
                          {product.brand}
                        </span>
                      </div>

                      <div className="text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500 truncate mb-0.5 sm:mb-1">
                        {product.csvCategory || product.category}
                      </div>

                      <h3 className="text-xs sm:text-sm md:text-base font-bold text-slate-900 dark:text-white mb-1 sm:mb-1.5 leading-snug line-clamp-2 min-h-[2.125rem] sm:min-h-[2.6rem] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                        <a
                          href={buildAppRouteHref(productRoute)}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!shouldHandleSpaClick(e)) return;
                            e.preventDefault();
                            navigateToRoute(productRoute);
                          }}
                          className="hover:underline"
                        >
                          {product.title}
                        </a>
                      </h3>

                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-snug sm:leading-relaxed min-h-[1.875rem] sm:min-h-[2.4rem]">
                        {product.description}
                      </p>
                      {product.imageIsIllustrative && (
                        <p className="mt-1 text-[10px] font-medium text-amber-700 dark:text-amber-400 truncate">
                          Representative preview — live photo on partner
                        </p>
                      )}
                    </div>

                    {/* Pricing & Actions */}
                    <div className="pt-2 sm:pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 sm:space-y-2.5 min-w-0">
                      <div className="flex items-baseline justify-between gap-1.5 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
                          <span
                            className={
                              knownPrice
                                ? 'text-sm sm:text-base md:text-lg font-extrabold text-slate-900 dark:text-white font-mono tabular-nums truncate max-w-full'
                                : 'text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300 leading-tight truncate max-w-full'
                            }
                          >
                            {knownPrice
                              ? formatPrice(product.price, product.nativePrice, product.nativeCurrency)
                              : 'See Price on Partner'}
                          </span>
                          {hasDiscount && (
                            <span className="text-[10px] sm:text-xs font-mono text-slate-400 line-through tabular-nums">
                              {formatPrice(product.originalPrice!, nativeOrigBdt, product.nativeCurrency)}
                            </span>
                          )}
                          {knownPrice && (
                            <span className="hidden sm:inline text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                              {product.nativeCurrency === 'BDT'
                                ? 'BDT · as listed by partner'
                                : 'as listed by partner store'}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-[9px] sm:text-[10px] bg-slate-50 dark:bg-slate-800/80 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-md sm:rounded-lg border border-slate-200/70 dark:border-slate-700 font-semibold flex items-center justify-between gap-1.5 min-w-0">
                        <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 truncate min-w-0">
                          <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="truncate">{product.deliveryEstimate}</span>
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5 min-w-0">
                        <a
                          href={affiliateUrl}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          onClick={(e) => {
                            e.stopPropagation();
                            recordAffiliateClick(product.id, product.originStore, product.category);
                          }}
                          className={`w-full min-w-0 min-h-[38px] sm:min-h-[42px] py-1.5 sm:py-2 px-2 sm:px-2.5 font-extrabold rounded-lg sm:rounded-xl text-[11px] sm:text-xs flex items-center justify-center gap-1 sm:gap-1.5 transition-colors cursor-pointer shadow-xs ${getStoreCtaClasses(
                            product.originStore
                          )}`}
                        >
                          <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                          <span className="truncate">{getStoreCtaLabel(product)}</span>
                          <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                        </a>

                        <div className="grid grid-cols-3 gap-1 sm:gap-1.5 min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveQuickViewProduct(product);
                            }}
                            title={`Quick look ${product.title}`}
                            aria-label={`Quick look ${product.title}`}
                            className="min-h-[36px] sm:min-h-[40px] p-1.5 sm:p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg sm:rounded-xl transition-colors cursor-pointer flex items-center justify-center"
                          >
                            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCompare(product);
                            }}
                            title={isCompared ? 'Remove from comparison' : 'Compare product'}
                            aria-label={isCompared ? `Remove ${product.title} from comparison` : `Compare ${product.title}`}
                            className={`min-h-[36px] sm:min-h-[40px] p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-colors cursor-pointer flex items-center justify-center ${
                              isCompared
                                ? 'bg-amber-400 text-slate-950 font-bold'
                                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSaveProduct(product, affiliateUrl);
                            }}
                            className={`min-h-[36px] sm:min-h-[40px] p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-colors cursor-pointer flex items-center justify-center ${
                              savedIds.has(product.id)
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : 'bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white'
                            }`}
                            title={savedIds.has(product.id) ? 'Saved in list' : 'Save to List'}
                            aria-label={`Save ${product.title} to List`}
                          >
                            {savedIds.has(product.id) ? (
                              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            ) : (
                              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* RESULTS: List View Mode */
          <div className="space-y-4 mb-8">
            {visibleProducts.map((product, idx) => {
              const affiliateUrl = getAffiliateBuyUrl(product);
              const isCompared = comparedProducts.some((p) => p.id === product.id);
              const knownPrice = hasKnownPrice(product);
              const productRoute = `product/${getProductSlug(product)}`;
              const nativeOrigBdt =
                product.nativeCurrency === 'BDT' && typeof product.originalPrice === 'number'
                  ? product.nativeOriginalPrice ?? Math.round(product.originalPrice * DEFAULT_EXCHANGE_RATES.BDT)
                  : undefined;
              const hasDiscount =
                knownPrice &&
                typeof product.originalPrice === 'number' &&
                product.originalPrice > product.price &&
                (product.nativeCurrency !== 'BDT' ||
                  (typeof product.nativePrice === 'number' &&
                    typeof nativeOrigBdt === 'number' &&
                    nativeOrigBdt > product.nativePrice));

              return (
                <article
                  id={`product-${product.id}`}
                  key={product.id}
                  onClick={() => setActiveQuickViewProduct(product)}
                  className="responsive-card group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 cursor-pointer relative"
                >
                  <div className="w-full sm:w-52 md:w-56 aspect-[4/3] rounded-xl overflow-hidden bg-white p-2.5 border border-slate-100 dark:border-slate-800 shrink-0 relative flex items-center justify-center">
                    <ResilientImage
                      src={product.mainImage}
                      fallbackSrc={product.fallbackImage}
                      alt={buildProductImageAlt(product)}
                      width={400}
                      height={300}
                      priority={idx === 0 && safePage === 1}
                      className="max-w-full max-h-full w-auto h-auto object-contain responsive-card-media"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 w-full min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
                      {product.badge && (
                        <span
                          className={`font-bold text-[10px] px-2 py-0.5 rounded uppercase tracking-wider ${getStoreBadgeClasses(
                            product.originStore
                          )}`}
                        >
                          {product.badge}
                        </span>
                      )}
                      <span className="uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500 text-[11px]">
                        {product.csvCategory ? `${product.category} · ${product.csvCategory}` : product.category}
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">
                        {product.originStore}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 leading-snug group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      <a
                        href={buildAppRouteHref(productRoute)}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!shouldHandleSpaClick(e)) return;
                          e.preventDefault();
                          navigateToRoute(productRoute);
                        }}
                        className="hover:underline"
                      >
                        {product.title}
                      </a>
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3">
                      {product.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="min-h-[44px] text-[11px] text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1.5 font-medium">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{product.deliveryEstimate}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleCompare(product);
                        }}
                        className={`min-h-[44px] flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                          isCompared
                            ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-300 font-bold'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>{isCompared ? 'Compared' : 'Compare'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="w-full md:w-60 shrink-0 flex flex-col justify-between items-start md:items-end border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-6 space-y-3">
                    <div className="text-left md:text-right w-full">
                      <div className="flex items-baseline md:justify-end gap-2">
                        <div className="text-xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                          {knownPrice
                            ? formatPrice(product.price, product.nativePrice, product.nativeCurrency)
                            : 'See Price on Partner'}
                        </div>
                        {hasDiscount && (
                          <span className="text-xs font-mono text-slate-400 line-through tabular-nums">
                            {formatPrice(product.originalPrice!, nativeOrigBdt, product.nativeCurrency)}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {knownPrice
                          ? product.nativeCurrency === 'BDT'
                            ? 'BDT · as listed by partner'
                            : 'as listed by partner store'
                          : `Check price on ${product.originStore}`}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full">
                      <a
                        href={affiliateUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          recordAffiliateClick(product.id, product.originStore, product.category);
                        }}
                        className={`flex-1 min-h-[44px] py-2.5 px-3 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap ${getStoreCtaClasses(
                          product.originStore
                        )}`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                        <span>{getStoreCtaLabel(product)}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSaveProduct(product, affiliateUrl);
                        }}
                        className={`min-h-[44px] min-w-[44px] p-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                          savedIds.has(product.id)
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white'
                        }`}
                        title={savedIds.has(product.id) ? 'Saved in list' : 'Save to List'}
                        aria-label={`Save ${product.title} to List`}
                      >
                        {savedIds.has(product.id) ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <ShoppingBag className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Crawlable Pagination Controls */}
        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="flex flex-wrap items-center justify-center gap-2 mb-8"
          >
            {safePage > 1 && (
              <a
                href={buildAppRouteHref(paginationRoutePath, {
                  page: safePage - 1,
                  query: searchQuery
                })}
                onClick={(e) => {
                  if (!shouldHandleSpaClick(e)) return;
                  e.preventDefault();
                  navigateToRoute(paginationRoutePath, {
                    page: safePage - 1,
                    query: searchQuery,
                    category: selectedCategory,
                    store: storeFilter,
                    brand: selectedBrand,
                    scrollToId: 'store'
                  });
                }}
                className="px-3.5 min-h-[44px] py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs rounded-xl transition-colors inline-flex items-center"
              >
                Previous
              </a>
            )}

            {pageWindow.map((pageNum, index) => {
              const prevNum = index > 0 ? pageWindow[index - 1] : null;
              const isCurrent = pageNum === safePage;
              return (
                <React.Fragment key={pageNum}>
                  {prevNum !== null && pageNum - prevNum > 1 && (
                    <span className="px-1.5 text-xs text-slate-400" aria-hidden="true">
                      ...
                    </span>
                  )}
                  <a
                    href={buildAppRouteHref(paginationRoutePath, {
                      page: pageNum,
                      query: searchQuery
                    })}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(e) => {
                      if (!shouldHandleSpaClick(e)) return;
                      e.preventDefault();
                      navigateToRoute(paginationRoutePath, {
                        page: pageNum,
                        query: searchQuery,
                        category: selectedCategory,
                        store: storeFilter,
                        brand: selectedBrand,
                        scrollToId: 'store'
                      });
                    }}
                    className={`min-w-[44px] min-h-[44px] px-3 py-2 font-mono text-xs font-bold rounded-xl border transition-colors inline-flex items-center justify-center ${
                      isCurrent
                        ? 'bg-slate-900 dark:bg-amber-400 border-slate-900 dark:border-amber-400 text-white dark:text-slate-950 shadow-xs'
                        : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {pageNum}
                  </a>
                </React.Fragment>
              );
            })}

            {safePage < totalPages && (
              <a
                href={buildAppRouteHref(paginationRoutePath, {
                  page: safePage + 1,
                  query: searchQuery
                })}
                onClick={(e) => {
                  if (!shouldHandleSpaClick(e)) return;
                  e.preventDefault();
                  navigateToRoute(paginationRoutePath, {
                    page: safePage + 1,
                    query: searchQuery,
                    category: selectedCategory,
                    store: storeFilter,
                    brand: selectedBrand,
                    scrollToId: 'store'
                  });
                }}
                className="px-3.5 min-h-[44px] py-2 bg-slate-900 dark:bg-amber-400 hover:bg-slate-800 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs rounded-xl transition-colors inline-flex items-center shadow-xs"
              >
                Next
              </a>
            )}
          </nav>
        )}

        {/* Clear Near-Catalog Affiliate Disclosure & Checkout Notice */}
        <div className="mb-8 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex flex-col gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Affiliate Disclosure:</strong> Some links are affiliate links. We may earn a commission at no extra cost to you. Prices and availability are set by partner stores.{' '}
              <a
                href={buildAppRouteHref('affiliate-disclosure')}
                onClick={(e) => {
                  if (!shouldHandleSpaClick(e)) return;
                  e.preventDefault();
                  navigateToRoute('affiliate-disclosure');
                }}
                className="font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-2 hover:text-amber-600"
              >
                Affiliate Disclosure
              </a>
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 sm:pl-6">
            {storefrontCopy.checkoutNotice}
          </p>
        </div>

        <div className="mb-8">
          <AliExpressEventBanner variant="responsive-strip" />
        </div>

        {/* Storefront Catalog Intro Header (Bottom, before Featured Partner Spotlights) */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="min-w-0 w-full max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-amber-600 dark:text-amber-400 font-bold inline-flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 shrink-0" />
                <span>Product Catalog &amp; Categories</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                {products.length} Products
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400">
                {regionProfile.label}
              </span>
            </div>
            {activeRoute.kind === 'home' ? (
              <h1 className="text-[clamp(1.3125rem,1.05rem+1.5vw,2.25rem)] font-extrabold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] leading-[1.15] break-words">
                {storefrontCopy.storeTitle}
              </h1>
            ) : (
              <h2 className="text-[clamp(1.3125rem,1.05rem+1.5vw,2.25rem)] font-extrabold tracking-tight text-slate-900 dark:text-white [text-wrap:balance] leading-[1.15] break-words">
                {storefrontCopy.storeTitle}
              </h2>
            )}
            <p className="text-[clamp(1rem,0.95rem+0.2vw,1.125rem)] text-slate-600 dark:text-slate-400 mt-2 max-w-[70ch] leading-relaxed [text-wrap:pretty]">
              {storefrontCopy.storeSubtitle}
            </p>
          </div>
        </div>

        {sponsors.length > 0 && (
          <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span className="text-amber-700 dark:text-amber-400">Sponsored</span>
                <span aria-hidden="true">·</span>
                <span>Featured Partner Spotlights</span>
              </div>
              <a
                href="#sponsors"
                className="min-h-[44px] inline-flex items-center text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                View all {sponsors.length} partner offers
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {getContextualSponsors(sponsors, selectedCategory, 2).map((sp) => (
                <a
                  key={sp.id}
                  href={sp.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() => recordAffiliateClick(sp.id)}
                  className="responsive-card group bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 flex items-center justify-between gap-4 transition-all duration-200"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <span className="text-amber-700 dark:text-amber-400">Sponsored</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{sp.category}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {sp.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                      {sp.subtitle}
                    </p>
                  </div>
                  <span className="px-3 min-h-[44px] py-2 bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 text-xs font-bold rounded-lg inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                    <span>{sp.ctaLabel}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        <ProductCompareDock
          comparedProducts={comparedProducts}
          onRemove={(id) => {
            setComparedProductIds((prev) => prev.filter((itemId) => itemId !== id));
            dispatchCamelliaEvent('remove_from_compare', { product_id: id });
          }}
          onClear={() => setComparedProductIds([])}
        />

        <ModernProductModal
          product={activeQuickViewProduct}
          onClose={() => setActiveQuickViewProduct(null)}
          onToggleCompare={handleToggleCompare}
          isCompared={comparedProducts.some((p) => p.id === activeQuickViewProduct?.id)}
        />
      </div>
    </section>
  );
};
