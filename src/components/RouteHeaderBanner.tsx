import React from 'react';
import { ChevronRight, Home, Layers } from 'lucide-react';
import { useProducts, shouldHandleSpaClick } from '../context/ProductsContext';
import {
  CATEGORY_SEO_ENTRIES,
  COLLECTION_SEO_ENTRIES,
  STORE_SEO_ENTRIES,
  getAllBrandSeoEntries
} from '../data/seoCatalogData';
import { buildAppRouteHref } from '../utils/seoSchema';

interface RouteHeaderBannerProps {
  matchingCount: number;
}

export const RouteHeaderBanner: React.FC<RouteHeaderBannerProps> = ({ matchingCount }) => {
  const { activeRoute, products, navigateToRoute } = useProducts();

  if (
    activeRoute.kind !== 'category' &&
    activeRoute.kind !== 'store' &&
    activeRoute.kind !== 'brand' &&
    activeRoute.kind !== 'collection'
  ) {
    return null;
  }

  let heading = '';
  let eyebrow = '';
  let intro = '';
  let quickLinks: Array<{ label: string; route: string }> = [];

  if (activeRoute.kind === 'category') {
    const entry = CATEGORY_SEO_ENTRIES.find((c) => c.slug === activeRoute.slug);
    eyebrow = 'Category Deals';
    heading = `${entry?.shortLabel || activeRoute.category} Deals`;
    intro =
      entry?.introParagraph ||
      `Compare ${matchingCount}+ ${activeRoute.category.toLowerCase()} online shopping deals across tech gadgets, smartwatches, skincare, jewelry, fashion, and Bangladesh shopping BDT prices.`;
    quickLinks = CATEGORY_SEO_ENTRIES.filter((c) => c.slug !== activeRoute.slug)
      .slice(0, 5)
      .map((c) => ({ label: c.shortLabel, route: `category/${c.slug}` }));
  } else if (activeRoute.kind === 'store') {
    const st = STORE_SEO_ENTRIES.find((s) => s.slug === activeRoute.slug);
    eyebrow = 'Partner Storefront';
    heading = `${activeRoute.store} Picks`;
    intro = `${st?.description || ''} Browse ${matchingCount.toLocaleString(
      'en-US'
    )}+ ${activeRoute.store} listings on Camellia Shop with transparent price comparison across USD, EUR, GBP, INR, and Bangladesh shopping BDT prices before completing checkout directly on ${activeRoute.store}.`;
    quickLinks = STORE_SEO_ENTRIES.filter((s) => s.slug !== activeRoute.slug)
      .slice(0, 5)
      .map((s) => ({ label: s.store, route: `store/${s.slug}` }));
  } else if (activeRoute.kind === 'brand') {
    eyebrow = 'Brand Catalog';
    heading = `${activeRoute.brand} Products & Deals`;
    intro = `Explore ${matchingCount.toLocaleString('en-US')} curated ${activeRoute.brand} listings compared side by side across partner retailers on Camellia Shop. Inspect specifications, review listed snapshot prices in USD or Bangladesh shopping BDT prices, and jump directly to partner store checkout pages.`;
    quickLinks = getAllBrandSeoEntries(products)
      .filter((b) => b.slug !== activeRoute.slug)
      .slice(0, 5)
      .map((b) => ({ label: `${b.brand} (${b.count})`, route: `brand/${b.slug}` }));
  } else if (activeRoute.kind === 'collection') {
    const col = COLLECTION_SEO_ENTRIES.find((c) => c.slug === activeRoute.slug);
    eyebrow = `Curated Collection · ${col?.label || ''}`;
    heading = col?.headline || 'Curated Product Collection';
    intro = `${col?.summary || ''} Compare online shopping deals across workspace hardware, tech gadgets, smartwatches, skincare, jewelry, fashion, and regional Bangladesh shopping BDT prices with direct partner store links.`;
    quickLinks = COLLECTION_SEO_ENTRIES.filter((c) => c.slug !== activeRoute.slug)
      .slice(0, 5)
      .map((c) => ({ label: c.label, route: `collection/${c.slug}` }));
  }

  return (
    <div className="mb-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-6 shadow-xs">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3">
        <a
          href={buildAppRouteHref('')}
          onClick={(e) => {
            if (!shouldHandleSpaClick(e)) return;
            e.preventDefault();
            navigateToRoute('');
          }}
          className="inline-flex items-center gap-1 font-semibold hover:text-amber-600 dark:hover:text-amber-400 min-h-[32px]"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        <span className="font-semibold text-slate-900 dark:text-white">{heading}</span>
      </nav>

      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1.5">
        <Layers className="w-3.5 h-3.5 shrink-0" />
        <span>{eyebrow}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
          {matchingCount.toLocaleString('en-US')} curated listings
        </span>
      </div>

      <h1 className="text-[clamp(1.375rem,2.4vw,2rem)] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance] mb-2">
        {heading}
      </h1>

      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
        {intro}
      </p>

      {quickLinks.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Explore related:
          </span>
          {quickLinks.map((ql) => (
            <a
              key={ql.route}
              href={buildAppRouteHref(ql.route)}
              onClick={(e) => {
                if (!shouldHandleSpaClick(e)) return;
                e.preventDefault();
                navigateToRoute(ql.route, { scrollToId: 'store' });
              }}
              className="px-2.5 py-1.5 min-h-[36px] inline-flex items-center rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-slate-700 dark:text-slate-200 font-semibold transition-colors"
            >
              {ql.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
