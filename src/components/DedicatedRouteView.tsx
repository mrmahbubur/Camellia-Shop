import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  ExternalLink,
  FileText,
  Home,
  Mail,
  Share2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart
} from 'lucide-react';
import { useProducts, shouldHandleSpaClick } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import {
  BUYING_GUIDE_ENTRIES,
  CATEGORY_SEO_ENTRIES,
  PARTNER_STORE_COUNT,
  TRUST_PAGE_ENTRIES,
  buildProductImageAlt,
  getCategorySeoEntry,
  getProductSlug,
  getStoreSeoEntry,
  slugifySeo
} from '../data/seoCatalogData';
import type { EcomProduct } from '../data/unifiedProductsData';
import { buildAppRouteHref } from '../utils/seoSchema';
import { shareProductLink } from '../utils/clipboard';
import { dispatchCamelliaEvent } from '../utils/analytics';
import { ResilientImage } from './ResilientImage';

function buildUniqueProductSummary(product: EcomProduct): string {
  const brandLabel = product.brand?.trim() ? `${product.brand.trim()} ` : '';
  const leadFeature =
    product.highlights?.[0]?.trim() ||
    product.specs?.find((s) => s.label && s.value && !/^(price|retailer)$/i.test(s.label))?.value ||
    product.category;
  return `${brandLabel}${product.title} pairs ${leadFeature.toLowerCase()} in ${
    product.category
  }, ready to compare and purchase directly through ${product.originStore}.`.replace(/\s+/g, ' ');
}

const DedicatedRouteView: React.FC = () => {
  const {
    activeRoute,
    products,
    navigateToRoute,
    getAffiliateBuyUrl,
    recordAffiliateClick,
    storefrontCopy
  } = useProducts();
  const { addToCart, formatPrice, cart } = useCart();
  const { t } = useLanguage();
  const [shareStatus, setShareStatus] = React.useState<'idle' | 'copied' | 'failed'>('idle');
  const shareTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedIds = new Set(cart.map((c) => c.product.id));

  React.useEffect(() => {
    return () => {
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    };
  }, []);

  const currentProductForAnalytics =
    activeRoute.kind === 'product'
      ? products.find(
          (p) =>
            p.id.toLowerCase() === activeRoute.productId.toLowerCase() ||
            getProductSlug(p) === activeRoute.slug
        )
      : undefined;

  React.useEffect(() => {
    if (!currentProductForAnalytics) return;
    dispatchCamelliaEvent('view_item', {
      product_id: currentProductForAnalytics.id,
      item_name: currentProductForAnalytics.title,
      item_category: currentProductForAnalytics.category,
      merchant: currentProductForAnalytics.originStore,
      currency: currentProductForAnalytics.nativeCurrency || 'USD',
      value:
        currentProductForAnalytics.nativeCurrency === 'BDT'
          ? currentProductForAnalytics.nativePrice
          : currentProductForAnalytics.price > 0
          ? currentProductForAnalytics.price
          : undefined,
      view_surface: 'product_detail_page'
    });
  }, [currentProductForAnalytics?.id]);

  const renderBreadcrumb = (items: Array<{ label: string; route?: string }>) => (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-5"
    >
      <a
        href={buildAppRouteHref('')}
        onClick={(e) => {
          if (!shouldHandleSpaClick(e)) return;
          e.preventDefault();
          navigateToRoute('');
        }}
        className="inline-flex items-center gap-1 font-semibold hover:text-amber-600 dark:hover:text-amber-400 min-h-[36px]"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Home</span>
      </a>
      {items.map((item, idx) => (
        <React.Fragment key={`${item.label}-${idx}`}>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          {item.route ? (
            <a
              href={buildAppRouteHref(item.route)}
              onClick={(e) => {
                if (!shouldHandleSpaClick(e)) return;
                e.preventDefault();
                navigateToRoute(item.route!);
              }}
              className="font-semibold hover:text-amber-600 dark:hover:text-amber-400 min-h-[36px] inline-flex items-center"
            >
              {item.label}
            </a>
          ) : (
            <span className="font-semibold text-slate-900 dark:text-white line-clamp-1">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );

  // 1. PRODUCT DETAIL PAGE
  if (activeRoute.kind === 'product') {
    const product = products.find(
      (p) =>
        p.id.toLowerCase() === activeRoute.productId.toLowerCase() ||
        getProductSlug(p) === activeRoute.slug
    );

    if (!product) {
      return (
        <section className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Product Listing Not Found
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              That product link may have been updated in our live partner catalog. Return to the main catalog or browse a top department below.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <a
                href={buildAppRouteHref('')}
                onClick={(e) => {
                  if (!shouldHandleSpaClick(e)) return;
                  e.preventDefault();
                  navigateToRoute('');
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Homepage</span>
              </a>
            </div>
          </div>
        </section>
      );
    }

    const catEntry = getCategorySeoEntry(product.category);
    const storeEntry = getStoreSeoEntry(product.originStore);
    const affiliateUrl = getAffiliateBuyUrl(product);
    const isSaved = savedIds.has(product.id);
    const hasPrice =
      product.nativeCurrency === 'BDT'
        ? typeof product.nativePrice === 'number' && product.nativePrice > 0
        : product.price > 0;
    const relatedProducts = products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 6);

    return (
      <section className="py-8 sm:py-12 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8">
          {renderBreadcrumb([
            ...(catEntry
              ? [{ label: catEntry.shortLabel, route: `category/${catEntry.slug}` }]
              : []),
            ...(storeEntry
              ? [{ label: storeEntry.store, route: `store/${storeEntry.slug}` }]
              : []),
            { label: product.title }
          ])}

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 bg-slate-50/70 dark:bg-slate-950/60 p-5 sm:p-8 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
              <div className="w-full aspect-[4/3] rounded-xl bg-white p-4 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center">
                <ResilientImage
                  src={product.mainImage}
                  fallbackSrc={product.fallbackImage}
                  alt={buildProductImageAlt(product)}
                  width={400}
                  height={300}
                  priority
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-5 min-w-0">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {storeEntry ? (
                    <a
                      href={buildAppRouteHref(`store/${storeEntry.slug}`)}
                      onClick={(e) => {
                        if (!shouldHandleSpaClick(e)) return;
                        e.preventDefault();
                        navigateToRoute(`store/${storeEntry.slug}`);
                      }}
                      className="px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 font-extrabold uppercase tracking-wider text-[11px]"
                    >
                      {product.originStore}
                    </a>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 font-extrabold uppercase tracking-wider text-[11px]">
                      {product.originStore}
                    </span>
                  )}

                  {product.brand && (
                    <a
                      href={buildAppRouteHref(`brand/${slugifySeo(product.brand)}`)}
                      onClick={(e) => {
                        if (!shouldHandleSpaClick(e)) return;
                        e.preventDefault();
                        navigateToRoute(`brand/${slugifySeo(product.brand)}`);
                      }}
                      className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold hover:text-amber-600 dark:hover:text-amber-400"
                    >
                      Brand: {product.brand}
                    </a>
                  )}

                  {product.asin && (
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      ASIN: {product.asin}
                    </span>
                  )}
                </div>

                <h1 className="text-[clamp(1.375rem,2.5vw,2rem)] font-extrabold text-slate-900 dark:text-white leading-snug [text-wrap:balance]">
                  {product.title}
                </h1>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {buildUniqueProductSummary(product)}
                </p>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                      {hasPrice
                        ? formatPrice(product.price, product.nativePrice, product.nativeCurrency)
                        : `Check price on ${product.originStore}`}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Price as listed by the partner store
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {product.deliveryEstimate} · Live availability and promotions are confirmed directly on {product.originStore}.
                  </p>
                </div>

                {product.highlights.length > 0 && (
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                      Key Highlights
                    </h2>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {product.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {product.specs.length > 0 && (
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                      Specifications
                    </h2>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                      {product.specs.map((spec, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-4 px-3.5 py-2 bg-white dark:bg-slate-900">
                          <span className="text-slate-500 dark:text-slate-400">{spec.label}</span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100 text-right">
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <a
                    href={affiliateUrl}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    onClick={() => recordAffiliateClick(product.id, product.originStore, product.category)}
                    className="flex-1 min-h-[46px] px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <ShoppingCart className="w-4 h-4 shrink-0" />
                    <span>
                      {product.urlKind === 'portal'
                        ? `Open ${product.originStore}`
                        : `View on ${product.originStore}`}
                    </span>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      addToCart(
                        {
                          id: product.id,
                          asin: product.asin,
                          brand: product.brand,
                          title: product.title,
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
                      )
                    }
                    className={`min-h-[46px] px-5 py-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      isSaved
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800'
                    }`}
                  >
                    {isSaved ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                    <span>{isSaved ? t.savedInList : t.saveToList}</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const shareUrl =
                        typeof window !== 'undefined'
                          ? window.location.href
                          : buildAppRouteHref(`product/${getProductSlug(product)}`);
                      const res = await shareProductLink({
                        title: product.title,
                        url: shareUrl,
                        text: `${product.title} — ${product.originStore}`
                      });
                      if (res === 'shared' || res === 'copied') {
                        dispatchCamelliaEvent('share_product', {
                          product_id: product.id,
                          item_name: product.title,
                          merchant: product.originStore,
                          share_method: res
                        });
                      }
                      if (res === 'copied' || res === 'failed') {
                        setShareStatus(res);
                        if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
                        shareTimerRef.current = setTimeout(() => setShareStatus('idle'), 2000);
                      }
                    }}
                    aria-label={t.shareProduct}
                    className="min-h-[46px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {shareStatus === 'copied' ? (
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                    <span>
                      {shareStatus === 'copied'
                        ? t.linkCopied
                        : shareStatus === 'failed'
                        ? t.shareFailed
                        : t.shareProduct}
                    </span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t.affiliateDisclosureShort}{' '}
                  <a
                    href={buildAppRouteHref('affiliate-disclosure')}
                    onClick={(e) => {
                      if (!shouldHandleSpaClick(e)) return;
                      e.preventDefault();
                      navigateToRoute('affiliate-disclosure');
                    }}
                    className="font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-2"
                  >
                    {t.affiliateDisclosureReadMore}
                  </a>
                </p>
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <div className="mt-10">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-4">
                Related {product.category} Listings
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 items-stretch">
                {relatedProducts.map((rel) => {
                  const relSlug = `product/${getProductSlug(rel)}`;
                  const relPriced =
                    rel.nativeCurrency === 'BDT'
                      ? typeof rel.nativePrice === 'number' && rel.nativePrice > 0
                      : rel.price > 0;
                  return (
                    <a
                      key={rel.id}
                      href={buildAppRouteHref(relSlug)}
                      onClick={(e) => {
                        if (!shouldHandleSpaClick(e)) return;
                        e.preventDefault();
                        navigateToRoute(relSlug);
                      }}
                      className="h-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between gap-2 hover:border-amber-400 transition-colors"
                    >
                      <div className="aspect-[4/3] bg-white rounded-lg p-2 flex items-center justify-center border border-slate-100 dark:border-slate-800">
                        <ResilientImage
                          src={rel.mainImage}
                          fallbackSrc={rel.fallbackImage}
                          alt={buildProductImageAlt(rel)}
                          width={400}
                          height={300}
                          className="max-w-full max-h-full w-auto h-auto object-contain"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400 truncate">
                          {rel.originStore}
                        </div>
                        <h3 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                          {rel.title}
                        </h3>
                        <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                          {relPriced
                            ? formatPrice(rel.price, rel.nativePrice, rel.nativeCurrency)
                            : 'See Partner'}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // 2. GUIDES INDEX
  if (activeRoute.kind === 'guides-index') {
    return (
      <section className="py-8 sm:py-12 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
          {renderBreadcrumb([{ label: 'Buying Guides' }])}
          <header className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Shopping &amp; Tech Buying Guides
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Practical buying comparisons spanning smartwatches, ergonomic home offices, Bangladesh shopping BDT prices, jewelry, skincare, and seasonal fashion.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {BUYING_GUIDE_ENTRIES.map((guide) => (
              <a
                key={guide.slug}
                href={buildAppRouteHref(`guide/${guide.slug}`)}
                onClick={(e) => {
                  if (!shouldHandleSpaClick(e)) return;
                  e.preventDefault();
                  navigateToRoute(`guide/${guide.slug}`);
                }}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-amber-400 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Updated {guide.lastUpdated}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{guide.h1}</h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {guide.intro}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-amber-400">
                  <span>Read Full Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 3. INDIVIDUAL BUYING GUIDE
  if (activeRoute.kind === 'guide') {
    const guide =
      BUYING_GUIDE_ENTRIES.find((g) => g.slug === activeRoute.slug) || BUYING_GUIDE_ENTRIES[0];
    const featured = guide.featuredProductIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is EcomProduct => Boolean(p));

    return (
      <section className="py-8 sm:py-12 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 space-y-8">
          {renderBreadcrumb([
            { label: 'Buying Guides', route: 'guides' },
            { label: guide.h1 }
          ])}

          <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <Calendar className="w-3.5 h-3.5" />
                <span>Last updated: {guide.lastUpdated}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {guide.h1}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {guide.intro}
              </p>
            </div>

            <div className="space-y-6 pt-2">
              {guide.sections.map((sec) => (
                <div
                  key={sec.heading}
                  className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                >
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {sec.heading}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {sec.body}
                  </p>
                  <a
                    href={buildAppRouteHref(`category/${sec.categorySlug}`)}
                    onClick={(e) => {
                      if (!shouldHandleSpaClick(e)) return;
                      e.preventDefault();
                      navigateToRoute(`category/${sec.categorySlug}`);
                    }}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline"
                  >
                    <span>{sec.categoryLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>

            {featured.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Featured Products Referenced in This Guide
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {featured.map((prod) => {
                    const slugRoute = `product/${getProductSlug(prod)}`;
                    const affUrl = getAffiliateBuyUrl(prod);
                    return (
                      <div
                        key={prod.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center gap-3"
                      >
                        <div className="w-16 h-16 rounded-lg bg-white p-1.5 border border-slate-200 shrink-0 flex items-center justify-center">
                          <ResilientImage
                            src={prod.mainImage}
                            fallbackSrc={prod.fallbackImage}
                            alt={buildProductImageAlt(prod)}
                            width={64}
                            height={64}
                            className="max-w-full max-h-full w-auto h-auto object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <a
                            href={buildAppRouteHref(slugRoute)}
                            onClick={(e) => {
                              if (!shouldHandleSpaClick(e)) return;
                              e.preventDefault();
                              navigateToRoute(slugRoute);
                            }}
                            className="text-xs font-bold text-slate-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 line-clamp-2"
                          >
                            {prod.title}
                          </a>
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                              {prod.price > 0 || (prod.nativePrice && prod.nativePrice > 0)
                                ? formatPrice(prod.price, prod.nativePrice, prod.nativeCurrency)
                                : prod.originStore}
                            </span>
                            <a
                              href={affUrl}
                              target="_blank"
                              rel="sponsored nofollow noopener noreferrer"
                              onClick={() => recordAffiliateClick(prod.id, prod.originStore, prod.category)}
                              className="font-semibold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1 hover:underline"
                            >
                              <span>View on {prod.originStore}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </article>
        </div>
      </section>
    );
  }

  // 4. TRUST / INFO PAGES (about, contact, privacy, terms, affiliate-disclosure)
  if (activeRoute.kind === 'trust') {
    const entry = TRUST_PAGE_ENTRIES[activeRoute.slug];
    const totalCountLabel = products.length.toLocaleString('en-US');

    return (
      <section className="py-8 sm:py-12 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
          {renderBreadcrumb([{ label: entry.h1 }])}

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {activeRoute.slug === 'privacy' ? (
                  <Shield className="w-4 h-4" />
                ) : activeRoute.slug === 'contact' ? (
                  <Mail className="w-4 h-4" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                <span>Updated {entry.lastUpdated}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {entry.h1}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {activeRoute.slug === 'about'
                  ? `Curating ${totalCountLabel}+ verified listings across ${PARTNER_STORE_COUNT} partner stores.`
                  : entry.subtitle}
              </p>
            </div>

            <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeRoute.slug === 'about' && (
                <>
                  <p>
                    {storefrontCopy.siteName} is an affiliate product discovery storefront uniting {totalCountLabel}+ listings from {PARTNER_STORE_COUNT} partner retailers: AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Shop in Shop, Clothxtra, and Releva BD.
                  </p>
                  <p>
                    Shoppers can compare specifications side by side, browse across USD, EUR, GBP, BDT, and INR views, save shortlists locally, and complete purchases directly on the official partner retailer checkout page.
                  </p>
                </>
              )}

              {activeRoute.slug === 'contact' && (
                <>
                  <p>
                    To report outdated partner links, catalog metadata issues, privacy questions, or partnership feedback, contact the {storefrontCopy.siteName} maintainer directly:
                  </p>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2 text-xs sm:text-sm">
                    <div>
                      <strong>Owner:</strong> M R S
                    </div>
                    <div>
                      <strong>Email:</strong>{' '}
                      <a href="mailto:mr216873@gmail.com" className="text-amber-700 dark:text-amber-400 underline">
                        mr216873@gmail.com
                      </a>
                    </div>
                    <div>
                      <strong>Verified Profile:</strong>{' '}
                      <a
                        href="https://gravatar.com/mrxshahin"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-amber-700 dark:text-amber-400 underline inline-flex items-center gap-1"
                      >
                        <span>https://gravatar.com/mrxshahin</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </>
              )}

              {activeRoute.slug === 'privacy' && (
                <>
                  <p>
                    {storefrontCopy.siteName} does not require logins, user accounts, passwords, or payment information. Your saved shortlist, selected currency, theme preference (light/dark/auto), and recent searches remain stored strictly in your own browser storage.
                  </p>
                  <p>
                    Google Tag Manager (GTM-5PCPW73S) and Google Analytics 4 (G-WLB318J8WC) may measure aggregate page views. When you follow an outbound link to AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Shop in Shop, Clothxtra, or Releva BD, that retailer&apos;s own privacy policy applies.
                  </p>
                </>
              )}

              {activeRoute.slug === 'terms' && (
                <>
                  <p>
                    Listings on {storefrontCopy.siteName} link directly to third-party partner merchants. Reference numbers shown on product cards reflect prices as listed by the partner store at catalog sync time.
                  </p>
                  <p>
                    Live promotional pricing, stock status, warranty policies, shipping coverage, and returns are governed exclusively by each partner retailer during checkout.
                  </p>
                </>
              )}

              {activeRoute.slug === 'affiliate-disclosure' && (
                <>
                  <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Some links are affiliate links. We may earn a commission at no extra cost to you. Prices and availability are set by partner stores.
                    </p>
                  </div>
                  <p>
                    {storefrontCopy.siteName} participates in affiliate and referral programs with AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Shop in Shop, Clothxtra, and Releva BD. Clicking any outbound partner link preserves official merchant checkout and buyer protection without increasing the price you pay.
                  </p>
                  <p>
                    Displayed figures are strictly reference catalog snapshots labeled as listed by the partner store. Always verify final live pricing, BDT or foreign exchange totals, and stock availability on the merchant page before purchasing.
                  </p>
                </>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2 text-xs">
              {(['about', 'affiliate-disclosure', 'privacy', 'terms', 'contact'] as const).map((slug) => (
                <a
                  key={slug}
                  href={buildAppRouteHref(slug)}
                  onClick={(e) => {
                    if (!shouldHandleSpaClick(e)) return;
                    e.preventDefault();
                    navigateToRoute(slug);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg inline-flex items-center font-semibold border ${
                    activeRoute.slug === slug
                      ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 border-slate-900 dark:border-amber-400'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {TRUST_PAGE_ENTRIES[slug].h1}
                </a>
              ))}
              <a
                href={buildAppRouteHref('')}
                onClick={(e) => {
                  if (!shouldHandleSpaClick(e)) return;
                  e.preventDefault();
                  navigateToRoute('');
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 font-bold bg-amber-400 text-slate-950 ml-auto"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Browse Full Catalog</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 5. CUSTOM 404 VIEW
  return (
    <section className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold">
            404 · Page Not Found
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            Page Not Found
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
            The requested Camellia Shop page could not be located. Return to the main catalog or jump straight into our top product categories below.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          <a
            href={buildAppRouteHref('')}
            onClick={(e) => {
              if (!shouldHandleSpaClick(e)) return;
              e.preventDefault();
              navigateToRoute('');
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs inline-flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>Go to Homepage</span>
          </a>
          {CATEGORY_SEO_ENTRIES.slice(0, 5).map((cat) => (
            <a
              key={cat.slug}
              href={buildAppRouteHref(`category/${cat.slug}`)}
              onClick={(e) => {
                if (!shouldHandleSpaClick(e)) return;
                e.preventDefault();
                navigateToRoute(`category/${cat.slug}`);
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-slate-800 dark:text-slate-100 font-semibold text-xs inline-flex items-center"
            >
              {cat.shortLabel}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DedicatedRouteView;
