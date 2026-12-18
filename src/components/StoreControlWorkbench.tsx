import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  ExternalLink,
  Grid,
  Headphones,
  Laptop,
  Layers,
  List,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  Watch,
  X,
  Zap
} from 'lucide-react';
import type { EcomProduct, ProductCategory } from '../data/unifiedProductsData';
import type {
  CatalogSortBy,
  PriceStatusFilter,
  SearchScope,
  SearchSuggestionsResult
} from '../utils/catalogSearch';
import {
  REGION_ORDER,
  REGION_PROFILES,
  type PartnerStoreOrigin,
  type VisitorRegionCode
} from '../utils/regionProfile';
import { getCategorySeoEntry, getStoreSeoEntry } from '../data/seoCatalogData';
import { buildAppRouteHref } from '../utils/seoSchema';
import { shouldHandleSpaClick } from '../context/ProductsContext';
import { SearchSuggestionsDropdown } from './SearchSuggestionsDropdown';

export interface PartnerStoreLinkConfig {
  store: PartnerStoreOrigin;
  href: string;
  trackingKey: string;
  accentTextClass: string;
}

interface StoreControlWorkbenchProps {
  totalCatalogCount: number;
  storeCounts: Record<'all' | PartnerStoreOrigin, number>;
  partnerLinks: PartnerStoreLinkConfig[];
  storeFilter: 'all' | PartnerStoreOrigin;
  onSelectStoreFilter: (store: 'all' | PartnerStoreOrigin) => void;
  categories: ProductCategory[];
  categoryCounts: Record<string, number>;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  availableBrands: Array<{ brand: string; count: number }>;
  selectedBrand: string;
  onSelectBrand: (brand: string) => void;
  priceStatusFilter: PriceStatusFilter;
  onChangePriceStatusFilter: (status: PriceStatusFilter) => void;
  minPriceUsd: number;
  maxPriceUsd: number;
  onChangeMinPriceUsd: (val: number) => void;
  onChangeMaxPriceUsd: (val: number) => void;
  visitorRegion: VisitorRegionCode;
  onChangeVisitorRegion: (region: VisitorRegionCode) => void;
  sortBy: CatalogSortBy;
  onChangeSortBy: (sort: CatalogSortBy) => void;
  pageSize: number;
  onChangePageSize: (size: number) => void;
  viewMode: 'grid' | 'list';
  onChangeViewMode: (mode: 'grid' | 'list') => void;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  onCommitSearch: (term: string) => void;
  searchScope: SearchScope;
  onChangeSearchScope: (scope: SearchScope) => void;
  searchSuggestions: SearchSuggestionsResult<EcomProduct>;
  onRemoveRecentSearch: (term: string) => void;
  onClearRecentSearches: () => void;
  onSelectSuggestionCategory: (cat: ProductCategory) => void;
  onSelectSuggestionBrand: (brand: string) => void;
  onSelectSuggestionStore: (store: PartnerStoreOrigin) => void;
  onSelectSuggestionProduct: (product: EcomProduct) => void;
  activeFilterCount: number;
  hasActiveFilter: boolean;
  onResetFilters: () => void;
  targetPlatform: PartnerStoreOrigin;
  onChangeTargetPlatform: (plat: PartnerStoreOrigin) => void;
  livePartnerSearchHref: string;
  livePartnerCtaClasses: string;
  onRecordAffiliateClick: (
    itemId: string,
    originStore?: PartnerStoreOrigin,
    category?: string
  ) => void;
}

const DEFAULT_QUICK_FILTER_TERMS = [
  'Sweater Dress',
  'Necklace',
  'Smartwatch',
  'POEDAGAR Watch',
  'Hair Straightener',
  'Wireless Earbuds',
  'Portable Fan',
  'Laptop',
  'Coffee Maker',
  'USB-C Dock',
  'Power Station',
  'Monitor'
];

const CUSTOM_PINS_KEY = 'camellia_custom_quick_filters_v1';
const SHOW_QUICK_FILTERS_KEY = 'camellia_workbench_show_quick_filters_v1';
const SHOW_PARTNER_DIRECTORY_KEY = 'camellia_workbench_show_partner_rail_v1';

const PARTNER_PLATFORM_BUTTONS: ReadonlyArray<{
  name: PartnerStoreOrigin;
  activeClass: string;
}> = [
  { name: 'Amazon', activeClass: 'bg-amber-400 text-slate-950' },
  { name: 'AliExpress', activeClass: 'bg-red-600 text-white' },
  { name: 'Shopz BD', activeClass: 'bg-emerald-500 text-slate-950' },
  { name: 'Star Tech', activeClass: 'bg-orange-600 text-white' },
  { name: 'TechDeal BD', activeClass: 'bg-sky-600 text-white' },
  { name: 'Illin BD', activeClass: 'bg-cyan-400 text-slate-950' },
  { name: 'Shop in Shop', activeClass: 'bg-violet-600 text-white' },
  { name: 'Clothxtra', activeClass: 'bg-indigo-600 text-white' },
  { name: 'Fabrilife', activeClass: 'bg-rose-600 text-white' },
  { name: 'Releva BD', activeClass: 'bg-teal-400 text-slate-950' }
];

function renderStoreIcon(store: PartnerStoreOrigin, className: string) {
  switch (store) {
    case 'Amazon':
      return <Package className={className} />;
    case 'AliExpress':
      return <ShoppingBag className={className} />;
    case 'Shopz BD':
      return <Building2 className={className} />;
    case 'Releva BD':
      return <Layers className={className} />;
    case 'Illin BD':
      return <Zap className={className} />;
    case 'Star Tech':
      return <Laptop className={className} />;
    case 'TechDeal BD':
      return <Cpu className={className} />;
    case 'Shop in Shop':
      return <ShoppingBag className={className} />;
    case 'Clothxtra':
      return <ShoppingBag className={className} />;
    case 'Fabrilife':
      return <ShoppingBag className={className} />;
  }
}

function loadSavedQuickFilters(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_PINS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length >= 2)
      .slice(0, 6);
  } catch {
    return [];
  }
}

function loadBoolPreference(key: string, fallback: boolean): boolean {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return fallback;
  } catch {
    return fallback;
  }
}

export const StoreControlWorkbench: React.FC<StoreControlWorkbenchProps> = ({
  totalCatalogCount,
  storeCounts,
  partnerLinks,
  storeFilter,
  onSelectStoreFilter,
  categories,
  categoryCounts,
  selectedCategory,
  onSelectCategory,
  availableBrands,
  selectedBrand,
  onSelectBrand,
  priceStatusFilter,
  onChangePriceStatusFilter,
  minPriceUsd,
  maxPriceUsd,
  onChangeMinPriceUsd,
  onChangeMaxPriceUsd,
  visitorRegion,
  onChangeVisitorRegion,
  sortBy,
  onChangeSortBy,
  pageSize,
  onChangePageSize,
  viewMode,
  onChangeViewMode,
  searchQuery,
  onChangeSearchQuery,
  onCommitSearch,
  searchScope,
  onChangeSearchScope,
  searchSuggestions,
  onRemoveRecentSearch,
  onClearRecentSearches,
  onSelectSuggestionCategory,
  onSelectSuggestionBrand,
  onSelectSuggestionStore,
  onSelectSuggestionProduct,
  activeFilterCount,
  hasActiveFilter,
  onResetFilters,
  targetPlatform,
  onChangeTargetPlatform,
  livePartnerSearchHref,
  livePartnerCtaClasses,
  onRecordAffiliateClick
}) => {
  const [showAdvancedSearch, setShowAdvancedSearch] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [showPartnerSearchBar, setShowPartnerSearchBar] = useState<boolean>(false);
  const [isSuggestOpen, setIsSuggestOpen] = useState<boolean>(false);
  const [showQuickFilters, setShowQuickFilters] = useState<boolean>(() =>
    loadBoolPreference(SHOW_QUICK_FILTERS_KEY, true)
  );
  const [showPartnerRail, setShowPartnerRail] = useState<boolean>(() =>
    loadBoolPreference(SHOW_PARTNER_DIRECTORY_KEY, true)
  );
  const [customQuickFilters, setCustomQuickFilters] = useState<string[]>(() =>
    loadSavedQuickFilters()
  );

  const searchBoxWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchBoxWrapperRef.current &&
        !searchBoxWrapperRef.current.contains(event.target as Node)
      ) {
        setIsSuggestOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(CUSTOM_PINS_KEY, JSON.stringify(customQuickFilters));
    } catch {
      // Ignore storage errors
    }
  }, [customQuickFilters]);

  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(SHOW_QUICK_FILTERS_KEY, String(showQuickFilters));
    } catch {
      // Ignore storage errors
    }
  }, [showQuickFilters]);

  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(SHOW_PARTNER_DIRECTORY_KEY, String(showPartnerRail));
    } catch {
      // Ignore storage errors
    }
  }, [showPartnerRail]);

  const trimmedQuery = searchQuery.trim();
  const canPinCurrentQuery =
    trimmedQuery.length >= 2 &&
    !DEFAULT_QUICK_FILTER_TERMS.some((t) => t.toLowerCase() === trimmedQuery.toLowerCase()) &&
    !customQuickFilters.some((t) => t.toLowerCase() === trimmedQuery.toLowerCase());

  const handlePinQuery = () => {
    if (!canPinCurrentQuery) return;
    setCustomQuickFilters((prev) => [trimmedQuery, ...prev].slice(0, 6));
  };

  const handleRemoveCustomPin = (term: string) => {
    setCustomQuickFilters((prev) =>
      prev.filter((item) => item.toLowerCase() !== term.toLowerCase())
    );
  };

  const activePartnerLink =
    storeFilter === 'all'
      ? null
      : partnerLinks.find((entry) => entry.store === storeFilter) || null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs mb-6 transition-colors">
      {/* 1. Unified Partner Stores Hub (In-Place Catalog Filter + Direct Official Store Links) */}
      <div className="px-4 py-3 sm:px-5 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap">
              Official Partner Stores
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
              Click a store to filter products or open its site
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activePartnerLink && (
              <a
                href={activePartnerLink.href}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                onClick={() =>
                  onRecordAffiliateClick(activePartnerLink.trackingKey, activePartnerLink.store)
                }
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap hover:opacity-90 transition-opacity"
              >
                <span>Visit {activePartnerLink.store}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setShowPartnerRail((prev) => !prev)}
              aria-expanded={showPartnerRail}
              className="min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>{showPartnerRail ? 'Hide Stores' : `Show Stores (${partnerLinks.length})`}</span>
              {showPartnerRail ? (
                <ChevronUp className="w-3.5 h-3.5 opacity-70" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              )}
            </button>
          </div>
        </div>

        {showPartnerRail && (
          <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible sm:flex-wrap pb-0.5 sm:pb-0 scrollbar-none min-w-0">
            <a
              href={buildAppRouteHref('')}
              onClick={(e) => {
                if (!shouldHandleSpaClick(e)) return;
                e.preventDefault();
                onSelectStoreFilter('all');
              }}
              className={`px-3 min-h-[44px] sm:min-h-[38px] py-1.5 text-xs rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                storeFilter === 'all'
                  ? 'bg-slate-900 dark:bg-amber-400 border-slate-900 dark:border-amber-400 text-white dark:text-slate-950 font-bold shadow-2xs'
                  : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span>All Stores</span>
              <span
                className={`text-[11px] font-mono tabular-nums ${
                  storeFilter === 'all'
                    ? 'text-amber-300 dark:text-slate-800'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {totalCatalogCount}
              </span>
            </a>

            {partnerLinks.map((entry) => {
              const isActive = storeFilter === entry.store;
              const storeCount = storeCounts[entry.store] || 0;
              const storeSeo = getStoreSeoEntry(entry.store);
              return (
                <div
                  key={entry.store}
                  className={`inline-flex items-stretch rounded-xl border transition-colors shrink-0 overflow-hidden ${
                    isActive
                      ? 'bg-slate-900 dark:bg-amber-400 border-slate-900 dark:border-amber-400 text-white dark:text-slate-950 shadow-2xs'
                      : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <a
                    href={buildAppRouteHref(isActive || !storeSeo ? '' : `store/${storeSeo.slug}`)}
                    onClick={(e) => {
                      if (!shouldHandleSpaClick(e)) return;
                      e.preventDefault();
                      onSelectStoreFilter(isActive ? 'all' : entry.store);
                    }}
                    title={isActive ? `Clear ${entry.store} filter` : `Filter by ${entry.store}`}
                    className="pl-3 pr-2 min-h-[44px] sm:min-h-[38px] py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {renderStoreIcon(
                      entry.store,
                      `w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-amber-400 dark:text-slate-950' : entry.accentTextClass
                      }`
                    )}
                    <span className={isActive ? 'font-bold' : ''}>{entry.store}</span>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        isActive
                          ? 'text-amber-300 dark:text-slate-800'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {storeCount}
                    </span>
                  </a>

                  <a
                    href={entry.href}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    onClick={() => onRecordAffiliateClick(entry.trackingKey, entry.store)}
                    title={`Open ${entry.store} official website`}
                    aria-label={`Open ${entry.store} official website`}
                    className={`px-2 min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center border-l transition-colors ${
                      isActive
                        ? 'border-slate-700 dark:border-amber-500/50 text-slate-300 dark:text-slate-900 hover:text-white dark:hover:text-slate-950'
                        : 'border-slate-200/80 dark:border-slate-700/80 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Categories, Search, Custom Quick Filters & Advanced Controls */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Department & Category Switcher Row + View/Options Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-slate-100 dark:border-slate-800">
          <div
            role="tablist"
            aria-label="Product categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none max-w-full flex-1 min-w-0"
          >
            {categories.map((c) => {
              const count = categoryCounts[c] || 0;
              const isSelected = selectedCategory === c;
              const isAmazonFashionTab = c === 'Amazon Fashion & Jewelry';
              const isShopzTab = c === 'Shopz BD Tech Deals';
              const isStarTechTab = c === 'Star Tech BD Gadgets';
              const isTechDealTab = c === 'TechDeal BD Hardware';
              const isIllinTab = c === 'Illin BD Home & Tech';
              const isRelevaTab = c === 'Releva BD Picks';
              const isShopInShopTab = c === 'Shop in Shop Picks';
              const isClothxtraTab = c === 'Clothxtra Kids & Baby';
              const isFabrilifeTab = c === 'Fabrilife Winterwear';
              const isAliExpressTab = c === 'AliExpress Global Picks';
              const isMegaStoreTab = c === 'All Departments (Mega Store)';

              const iconColorClass = isSelected
                ? 'text-amber-400 dark:text-slate-950'
                : isAmazonFashionTab
                ? 'text-amber-600 dark:text-amber-400'
                : isShopzTab
                ? 'text-emerald-600 dark:text-emerald-400'
                : isStarTechTab
                ? 'text-orange-600 dark:text-orange-400'
                : isTechDealTab
                ? 'text-sky-600 dark:text-sky-400'
                : isIllinTab
                ? 'text-cyan-600 dark:text-cyan-400'
                : isShopInShopTab
                ? 'text-violet-600 dark:text-violet-400'
                : isClothxtraTab
                ? 'text-indigo-600 dark:text-indigo-400'
                : isFabrilifeTab
                ? 'text-rose-600 dark:text-rose-400'
                : isRelevaTab
                ? 'text-teal-600 dark:text-teal-400'
                : isAliExpressTab
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-500 dark:text-slate-400';

              const catSeo = getCategorySeoEntry(c);
              return (
                <a
                  key={c}
                  role="tab"
                  aria-selected={isSelected}
                  href={buildAppRouteHref(catSeo ? `category/${catSeo.slug}` : '')}
                  onClick={(e) => {
                    if (!shouldHandleSpaClick(e)) return;
                    e.preventDefault();
                    onSelectCategory(c);
                  }}
                  className={`px-3 min-h-[44px] sm:min-h-[40px] py-1.5 text-xs rounded-xl border transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-amber-400 border-slate-900 dark:border-amber-400 text-white dark:text-slate-950 font-bold shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {isMegaStoreTab && <Compass className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />}
                  {isAmazonFashionTab && <Tag className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />}
                  {(isAliExpressTab || isShopInShopTab || isClothxtraTab || isFabrilifeTab) && (
                    <ShoppingBag className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />
                  )}
                  {isStarTechTab && <Watch className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />}
                  {isTechDealTab && <Cpu className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />}
                  {(isShopzTab || isRelevaTab || isIllinTab) && (
                    <Building2 className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />
                  )}
                  {c.includes('Audio') && (
                    <Headphones className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />
                  )}
                  {c.includes('Computers') && (
                    <Laptop className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />
                  )}
                  {c.includes('Wearables') && (
                    <Watch className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />
                  )}
                  {c.includes('Smart Home') && (
                    <Zap className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />
                  )}
                  {c.includes('Electronics') && (
                    <Cpu className={`w-3.5 h-3.5 shrink-0 ${iconColorClass}`} />
                  )}

                  <span>{c}</span>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isSelected
                        ? 'text-amber-300 dark:text-slate-800'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </a>
              );
            })}
          </div>

          {/* View Mode Toggle + Customize / Search Options Toggle */}
          <div className="flex items-center gap-2 shrink-0 justify-between md:justify-end">
            <button
              type="button"
              onClick={() => setShowAdvancedSearch((prev) => !prev)}
              aria-expanded={showAdvancedSearch}
              className={`h-11 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors ${
                showAdvancedSearch
                  ? 'bg-slate-900 dark:bg-slate-800 border-slate-900 dark:border-slate-700 text-white dark:text-slate-100'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <SlidersHorizontal
                className={`w-3.5 h-3.5 shrink-0 ${
                  showAdvancedSearch ? 'text-amber-400' : 'text-amber-600 dark:text-amber-400'
                }`}
              />
              <span>Search &amp; Customize</span>
              {activeFilterCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] font-bold text-amber-500 dark:text-amber-400">
                  ({activeFilterCount})
                </span>
              )}
              {showAdvancedSearch ? (
                <ChevronUp className="w-3.5 h-3.5 opacity-70 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 opacity-70 shrink-0" />
              )}
            </button>

            <div className="inline-flex items-center h-11 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => onChangeViewMode('grid')}
                className={`h-9 w-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Grid View"
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode('list')}
                className={`h-9 w-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="List View"
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Primary Search Input with Live Search Suggestions & Search Scope */}
        <div className="flex flex-col lg:flex-row lg:items-stretch gap-2.5 text-xs">
          <div ref={searchBoxWrapperRef} className="relative flex-1 min-w-0">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                onCommitSearch(searchQuery);
              }}
              className="flex flex-col sm:flex-row items-stretch gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  id="catalog-search-input"
                  type="search"
                  name="q"
                  placeholder="Search all products, brands, specs, ASINs, categories, or partner stores..."
                  value={searchQuery}
                  onFocus={() => setIsSuggestOpen(true)}
                  onChange={(e) => {
                    onChangeSearchQuery(e.target.value);
                    setIsSuggestOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setIsSuggestOpen(false);
                    }
                  }}
                  aria-label="Search store catalog with suggestions"
                  aria-expanded={isSuggestOpen}
                  aria-autocomplete="list"
                  className={`w-full h-11 pl-10 ${
                    searchQuery ? 'pr-20' : 'pr-4'
                  } bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-400 focus:bg-white dark:focus:bg-slate-900 text-xs sm:text-sm transition-colors`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onChangeSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 dark:hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <select
                value={searchScope}
                onChange={(e) => onChangeSearchScope(e.target.value as SearchScope)}
                aria-label="Search field scope"
                className="h-11 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-3 text-xs font-semibold focus:ring-2 focus:ring-amber-400 focus:outline-hidden cursor-pointer shrink-0"
              >
                <option value="all">Search: All Fields</option>
                <option value="title-brand">Search: Title &amp; Brand</option>
                <option value="specs-tags">Search: Specs &amp; Details</option>
                <option value="category-store">Search: Category &amp; Store</option>
              </select>

              <button
                type="submit"
                className="h-11 px-5 bg-slate-900 dark:bg-amber-400 hover:bg-slate-800 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap shadow-xs"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>Search Catalog</span>
              </button>
            </form>

            <SearchSuggestionsDropdown
              isOpen={isSuggestOpen}
              query={searchQuery}
              suggestions={searchSuggestions}
              onSelectQuery={(term) => {
                onCommitSearch(term);
                setIsSuggestOpen(false);
              }}
              onRemoveRecent={onRemoveRecentSearch}
              onClearRecent={onClearRecentSearches}
              onSelectCategory={(cat) => {
                onSelectSuggestionCategory(cat);
                setIsSuggestOpen(false);
              }}
              onSelectBrand={(brand) => {
                onSelectSuggestionBrand(brand);
                setIsSuggestOpen(false);
              }}
              onSelectStore={(store) => {
                onSelectSuggestionStore(store);
                setIsSuggestOpen(false);
              }}
              onSelectProduct={(prod) => {
                onSelectSuggestionProduct(prod);
                setIsSuggestOpen(false);
              }}
              onClose={() => setIsSuggestOpen(false)}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowPartnerSearchBar((prev) => !prev)}
            aria-expanded={showPartnerSearchBar}
            className={`h-11 px-4 rounded-xl border font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 whitespace-nowrap transition-colors ${
              showPartnerSearchBar
                ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-950 dark:text-amber-300'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Live Partner Search</span>
            {showPartnerSearchBar ? (
              <ChevronUp className="w-3.5 h-3.5 opacity-70 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 opacity-70 shrink-0" />
            )}
          </button>
        </div>

        {/* Quick Filter Presets + Customizable Pinned Filters */}
        {showQuickFilters && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none text-xs">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 pr-1 shrink-0 whitespace-nowrap">
              Quick Filters:
            </span>

            {canPinCurrentQuery && (
              <button
                type="button"
                onClick={handlePinQuery}
                className="px-2.5 min-h-[40px] sm:min-h-[36px] py-1.5 rounded-lg border border-dashed border-amber-400 dark:border-amber-500/60 bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-500/20"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Pin &quot;{trimmedQuery}&quot;</span>
              </button>
            )}

            {customQuickFilters.map((term) => {
              const active = trimmedQuery.toLowerCase() === term.toLowerCase();
              return (
                <div
                  key={`custom-${term}`}
                  className={`inline-flex items-stretch rounded-lg border overflow-hidden shrink-0 ${
                    active
                      ? 'bg-slate-900 dark:bg-amber-400 border-slate-900 dark:border-amber-400 text-white dark:text-slate-950'
                      : 'bg-amber-50/70 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-950 dark:text-amber-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onCommitSearch(active ? '' : term)}
                    className="pl-2.5 pr-1.5 min-h-[40px] sm:min-h-[36px] py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {term}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomPin(term)}
                    aria-label={`Remove pinned filter ${term}`}
                    title={`Remove ${term}`}
                    className="px-1.5 min-h-[40px] sm:min-h-[36px] inline-flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {DEFAULT_QUICK_FILTER_TERMS.map((term) => {
              const active = trimmedQuery.toLowerCase() === term.toLowerCase();
              return (
                <button
                  key={term}
                  type="button"
                  onClick={() => onCommitSearch(active ? '' : term)}
                  className={`px-3 min-h-[40px] sm:min-h-[36px] py-1.5 rounded-lg border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 dark:bg-amber-400 border-slate-900 dark:border-amber-400 text-white dark:text-slate-950 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 font-medium hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {term}
                </button>
              );
            })}
          </div>
        )}

        {/* Collapsible Advanced Search & Customization Options */}
        {showAdvancedSearch && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 items-end">
              {/* Category Select */}
              <label className="flex flex-col gap-1.5 min-w-0">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                  Department / Category
                </span>
                <select
                  value={selectedCategory}
                  onChange={(e) => onSelectCategory(e.target.value)}
                  aria-label="Filter by category"
                  className="h-11 w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-2.5 text-xs font-medium focus:ring-2 focus:ring-amber-400 focus:outline-hidden cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} ({categoryCounts[cat] || 0})
                    </option>
                  ))}
                </select>
              </label>

              {/* Brand Filter */}
              <label className="flex flex-col gap-1.5 min-w-0">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                  Brand (<span className="font-mono tabular-nums">{availableBrands.length}</span>)
                </span>
                <select
                  value={selectedBrand}
                  onChange={(e) => onSelectBrand(e.target.value)}
                  aria-label="Filter by brand"
                  className="h-11 w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-2.5 text-xs font-medium focus:ring-2 focus:ring-amber-400 focus:outline-hidden cursor-pointer"
                >
                  <option value="all">All Brands</option>
                  {availableBrands.map((b) => (
                    <option key={b.brand} value={b.brand}>
                      {b.brand} ({b.count})
                    </option>
                  ))}
                </select>
              </label>

              {/* Pricing Status Filter */}
              <label className="flex flex-col gap-1.5 min-w-0">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                  Price Display
                </span>
                <select
                  value={priceStatusFilter}
                  onChange={(e) => onChangePriceStatusFilter(e.target.value as PriceStatusFilter)}
                  aria-label="Filter by price status"
                  className="h-11 w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-2.5 text-xs font-medium focus:ring-2 focus:ring-amber-400 focus:outline-hidden cursor-pointer"
                >
                  <option value="all">All Listings</option>
                  <option value="priced">With Listed Price Only</option>
                  <option value="live-at-partner">Live Price on Partner</option>
                </select>
              </label>

              {/* Price Range (Min - Max) */}
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span className="truncate">Price Range (USD)</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                    ${minPriceUsd} – {maxPriceUsd >= 1000 ? 'All' : `$${maxPriceUsd}`}
                  </span>
                </div>
                <div className="h-11 flex items-center gap-2 px-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={980}
                    step={5}
                    value={minPriceUsd}
                    onChange={(e) =>
                      onChangeMinPriceUsd(
                        Math.max(0, Math.min(Number(e.target.value) || 0, maxPriceUsd))
                      )
                    }
                    aria-label="Minimum USD price"
                    placeholder="Min"
                    className="w-14 py-1 px-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono tabular-nums text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-amber-400 shrink-0"
                  />
                  <input
                    type="range"
                    min={20}
                    max={1000}
                    step={20}
                    value={maxPriceUsd}
                    onChange={(e) => {
                      const nextMax = Number(e.target.value);
                      onChangeMaxPriceUsd(nextMax);
                      if (minPriceUsd > nextMax) onChangeMinPriceUsd(nextMax);
                    }}
                    aria-label="Maximum USD price cap"
                    className="flex-1 min-w-0 accent-slate-900 dark:accent-amber-400 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Region Priority */}
              <label className="flex flex-col gap-1.5 min-w-0">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                  <Compass className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">Shopping Region</span>
                </span>
                <select
                  value={visitorRegion}
                  onChange={(e) => onChangeVisitorRegion(e.target.value as VisitorRegionCode)}
                  aria-label="Shopping region"
                  className="h-11 w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-2.5 text-xs font-medium focus:ring-2 focus:ring-amber-400 focus:outline-hidden cursor-pointer"
                >
                  {REGION_ORDER.map((code) => (
                    <option key={code} value={code}>
                      {REGION_PROFILES[code].label}
                    </option>
                  ))}
                </select>
              </label>

              {/* Sort & Per-Page */}
              <div className="flex flex-col gap-1.5 min-w-0">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                  Sort &amp; Per Page
                </span>
                <div className="flex items-center gap-1.5">
                  <select
                    value={sortBy}
                    onChange={(e) => onChangeSortBy(e.target.value as CatalogSortBy)}
                    aria-label="Sort products"
                    className="flex-1 min-w-0 h-11 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-2.5 text-xs font-medium focus:ring-2 focus:ring-amber-400 focus:outline-hidden cursor-pointer"
                  >
                    <option value="relevance">Best Match</option>
                    <option value="featured">Featured Order</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="title-asc">Name: A–Z</option>
                    <option value="title-desc">Name: Z–A</option>
                  </select>
                  <select
                    value={pageSize}
                    onChange={(e) => onChangePageSize(Number(e.target.value))}
                    aria-label="Results per page"
                    className="w-[4.25rem] h-11 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl px-2 text-xs font-mono tabular-nums focus:ring-2 focus:ring-amber-400 focus:outline-hidden cursor-pointer shrink-0"
                  >
                    <option value={24}>24</option>
                    <option value={48}>48</option>
                    <option value={120}>120</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Workbench Customization Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowQuickFilters((prev) => !prev)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    showQuickFilters
                      ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white'
                      : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {showQuickFilters && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                  <span>Quick Filter Bar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPartnerRail((prev) => !prev)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    showPartnerRail
                      ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white'
                      : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {showPartnerRail && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                  <span>Partner Store Bar</span>
                </button>
              </div>

              {(hasActiveFilter || customQuickFilters.length > 0) && (
                <div className="flex items-center gap-3">
                  {customQuickFilters.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCustomQuickFilters([])}
                      className="min-h-[36px] text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      Clear Pinned ({customQuickFilters.length})
                    </button>
                  )}
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={onResetFilters}
                      className="min-h-[36px] inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3 shrink-0" />
                      <span>Reset Filters</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Expandable Direct Live Partner Search Strip */}
        {showPartnerSearchBar && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Direct Partner Site Search
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Select a partner store to launch live search results with your current query.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="flex flex-wrap bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 gap-1">
                  {PARTNER_PLATFORM_BUTTONS.map((plat) => (
                    <button
                      key={plat.name}
                      type="button"
                      onClick={() => onChangeTargetPlatform(plat.name)}
                      className={`px-2.5 min-h-[40px] sm:min-h-[36px] py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        targetPlatform === plat.name
                          ? `${plat.activeClass} shadow-2xs`
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {plat.name}
                    </button>
                  ))}
                </div>

                <a
                  href={livePartnerSearchHref}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() =>
                    onRecordAffiliateClick(
                      `partner-search-${targetPlatform.toLowerCase()}`,
                      targetPlatform
                    )
                  }
                  className={`px-4 h-11 font-bold text-xs rounded-xl transition-colors shadow-xs cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap ${livePartnerCtaClasses}`}
                >
                  <span>
                    {targetPlatform === 'Amazon' ||
                    targetPlatform === 'Shopz BD' ||
                    targetPlatform === 'TechDeal BD' ||
                    targetPlatform === 'Shop in Shop' ||
                    targetPlatform === 'Clothxtra' ||
                    targetPlatform === 'Fabrilife' ||
                    targetPlatform === 'Releva BD'
                      ? `Search ${targetPlatform}`
                      : `Open ${targetPlatform}`}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
