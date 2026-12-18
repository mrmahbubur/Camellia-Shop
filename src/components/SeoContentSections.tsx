import React from 'react';
import { ArrowRight, BookOpen, Globe2, HelpCircle, ShoppingBag } from 'lucide-react';
import { useProducts, shouldHandleSpaClick } from '../context/ProductsContext';
import {
  BUYING_GUIDE_ENTRIES,
  CATEGORY_SEO_ENTRIES,
  HOMEPAGE_FAQS,
  PARTNER_STORE_COUNT,
  getProductSlug
} from '../data/seoCatalogData';
import { buildAppRouteHref } from '../utils/seoSchema';

export const SeoContentSections: React.FC = () => {
  const { products, navigateToRoute, activeRoute } = useProducts();

  const bdtHighlightProducts = products
    .filter((p) => p.originStore === 'Shopz BD' || p.originStore === 'Releva BD' || p.originStore === 'Star Tech')
    .slice(0, 6);

  const countLabel = products.length.toLocaleString('en-US');

  return (
    <section
      id="guides-and-faq"
      className="py-10 sm:py-14 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors"
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] space-y-10 sm:space-y-12">
        {/* 1. Compact People-First Editorial Overview (Homepage) */}
        {activeRoute.kind === 'home' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>Multi-Store Catalog &amp; Price Reference</span>
            </div>
            <h2 className="text-[clamp(1.25rem,2.4vw,1.625rem)] font-extrabold tracking-tight text-slate-900 dark:text-white">
              Compare {countLabel}+ Curated Deals Across {PARTNER_STORE_COUNT} Partner Stores
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
              Camellia Shop brings together {countLabel}+ curated online shopping deals spanning everyday tech gadgets, Bluetooth calling smartwatches, skincare essentials, sterling silver jewelry, seasonal fashion, ergonomic workspace gear, and regional Bangladesh shopping with BDT prices across {PARTNER_STORE_COUNT} verified partner retailers. Compare specifications and listed snapshots in USD, EUR, GBP, BDT, or INR before completing your purchase directly on the official partner website.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              {CATEGORY_SEO_ENTRIES.slice(0, 6).map((cat) => (
                <a
                  key={cat.slug}
                  href={buildAppRouteHref(`category/${cat.slug}`)}
                  onClick={(e) => {
                    if (!shouldHandleSpaClick(e)) return;
                    e.preventDefault();
                    navigateToRoute(`category/${cat.slug}`, { scrollToId: 'store' });
                  }}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-400 font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1 transition-colors"
                >
                  <span>{cat.shortLabel}</span>
                  <ArrowRight className="w-3 h-3 opacity-70" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* 2. Visible Bangladesh / BDT Regional Highlight */}
        <div
          id="bangladesh-bdt"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-7 space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <Globe2 className="w-3.5 h-3.5 shrink-0" />
                <span>Bangladesh / BDT Regional Hub</span>
              </div>
              <h2 className="text-[clamp(1.25rem,2.4vw,1.625rem)] font-extrabold text-slate-900 dark:text-white">
                Bangladesh Shopping (BDT Prices) Across Shopz BD, Fabrilife, Releva BD &amp; Star Tech
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Explore verified local Bangladeshi electronics, smartwatches, networking hardware, home essentials, winterwear, and kids apparel listed in Bangladeshi Taka (BDT) from Shopz BD, Releva BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Shop in Shop, and Clothxtra.
              </p>
              <p lang="bn" className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium pt-0.5">
                বাংলাদেশের ক্রেতারা শপজ বিডি, রেলিভা বিডি ও স্টার টেকসহ পার্টনার স্টোরগুলোর নির্ধারিত টাকা (BDT) মূল্য যাচাই করে সরাসরি অফিশিয়াল স্টোর থেকে পণ্য কিনতে পারবেন।
              </p>
            </div>

            <a
              href={buildAppRouteHref('guide/bangladesh-bdt-shopping-guide')}
              onClick={(e) => {
                if (!shouldHandleSpaClick(e)) return;
                e.preventDefault();
                navigateToRoute('guide/bangladesh-bdt-shopping-guide');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5 self-start md:self-auto shrink-0 whitespace-nowrap"
            >
              <span>Bangladesh BDT Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { label: 'Shopz BD Store', route: 'store/shopz-bd' },
              { label: 'Releva BD Store', route: 'store/releva-bd' },
              { label: 'Star Tech BD Store', route: 'store/star-tech' },
              { label: 'TechDeal BD Store', route: 'store/techdeal-bd' },
              { label: 'Illin BD Store', route: 'store/illin-bd' },
              { label: 'Shop in Shop BD', route: 'store/shop-in-shop' },
              { label: 'Clothxtra Kids BD', route: 'store/clothxtra' },
              { label: 'Fabrilife Store', route: 'store/fabrilife' }
            ].map((st) => (
              <a
                key={st.route}
                href={buildAppRouteHref(st.route)}
                onClick={(e) => {
                  if (!shouldHandleSpaClick(e)) return;
                  e.preventDefault();
                  navigateToRoute(st.route, { scrollToId: 'store' });
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center"
              >
                {st.label}
              </a>
            ))}
          </div>

          {bdtHighlightProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1 text-xs">
              {bdtHighlightProducts.map((p) => {
                const prodRoute = `product/${getProductSlug(p)}`;
                return (
                  <a
                    key={p.id}
                    href={buildAppRouteHref(prodRoute)}
                    onClick={(e) => {
                      if (!shouldHandleSpaClick(e)) return;
                      e.preventDefault();
                      navigateToRoute(prodRoute);
                    }}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 hover:border-amber-400 flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white truncate">
                      {p.title}
                    </span>
                    <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 shrink-0 font-bold">
                      {p.originStore}
                    </span>
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Buying Guides Directory Strip */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Editorial Guides</span>
              </div>
              <h2 className="text-[clamp(1.25rem,2.4vw,1.625rem)] font-extrabold text-slate-900 dark:text-white">
                Shopping &amp; Tech Buying Guides
              </h2>
            </div>
            <a
              href={buildAppRouteHref('guides')}
              onClick={(e) => {
                if (!shouldHandleSpaClick(e)) return;
                e.preventDefault();
                navigateToRoute('guides');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-xs font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5"
            >
              <span>All Buying Guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {BUYING_GUIDE_ENTRIES.map((guide) => (
              <a
                key={guide.slug}
                href={buildAppRouteHref(`guide/${guide.slug}`)}
                onClick={(e) => {
                  if (!shouldHandleSpaClick(e)) return;
                  e.preventDefault();
                  navigateToRoute(`guide/${guide.slug}`);
                }}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 hover:border-amber-400 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Updated {guide.lastUpdated}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {guide.h1}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {guide.metaDescription}
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">
                  <span>Read Guide</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* 4. Homepage FAQ Section (Matches FAQPage JSON-LD) */}
        <div
          id="faq"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-7 space-y-5"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h2 className="text-[clamp(1.25rem,2.4vw,1.625rem)] font-extrabold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {HOMEPAGE_FAQS.map((faq, idx) => {
              const dynamicAnswer =
                idx === 0
                  ? `Camellia Shop is a curated product discovery and comparison catalog featuring ${countLabel}+ listings across ${PARTNER_STORE_COUNT} partner stores covering electronics, smartwatches, skincare, jewelry, fashion, kids apparel, and workspace gear.`
                  : idx === 3
                  ? `We currently list products from ${PARTNER_STORE_COUNT} partner retailers: Amazon, AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Shop in Shop, Clothxtra, and Releva BD.`
                  : faq.answer;

              return (
                <div
                  key={faq.question}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {faq.question}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {dynamicAnswer}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
