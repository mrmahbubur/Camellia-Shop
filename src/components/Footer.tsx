import React, { useEffect, useState } from 'react';
import { ArrowUp, ShieldCheck, ExternalLink, Shield, FileText, Mail } from 'lucide-react';
import { useProducts, shouldHandleSpaClick } from '../context/ProductsContext';
import { useLanguage } from '../context/LanguageContext';
import { PARTNER_STORE_COUNT } from '../data/seoCatalogData';
import { buildAppRouteHref, buildPublicAssetHref } from '../utils/seoSchema';
import { isStaticHostedWithoutApi, resolveApiUrl } from '../utils/apiClient';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

interface OwnerCredit {
  displayName: string;
  email: string;
  gravatarUrl: string;
}

const DEFAULT_OWNER_CREDIT: OwnerCredit = {
  displayName: 'M R S',
  email: 'mr216873@gmail.com',
  gravatarUrl: 'https://gravatar.com/mrxshahin'
};

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { products, storefrontCopy, navigateToRoute } = useProducts();
  const { t } = useLanguage();
  const [owner, setOwner] = useState<OwnerCredit>(DEFAULT_OWNER_CREDIT);

  useEffect(() => {
    if (isStaticHostedWithoutApi()) return;

    fetch(resolveApiUrl('/api/owner'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.displayName) {
          setOwner({
            displayName: data.displayName,
            email: data.email || DEFAULT_OWNER_CREDIT.email,
            gravatarUrl: data.gravatarUrl || DEFAULT_OWNER_CREDIT.gravatarUrl
          });
        }
      })
      .catch(() => {
        // Keep verified fallback
      });
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSpaNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    routePath: string,
    scrollToId?: string
  ) => {
    if (!shouldHandleSpaClick(e)) return;
    e.preventDefault();
    navigateToRoute(routePath, scrollToId ? { scrollToId } : {});
  };

  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-400 text-xs border-t border-slate-800 transition-colors">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] py-10 sm:py-12 pb-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.5rem))]">
        {/* Concise 3-Step Affiliate Checkout Flow */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-8 mb-8 border-b border-slate-800/80">
          <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4 space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400">
              Step 1 · Compare &amp; Filter
            </div>
            <div className="text-sm font-bold text-white">Browse Curated Listings</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Filter by shopping region, partner store, category tabs, listed price range, or product specs.
            </p>
          </div>
          <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4 space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400">
              Step 2 · Save or Match
            </div>
            <div className="text-sm font-bold text-white">Use Buying Guide &amp; Saved List</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Match items by goal and budget, inspect specs side by side, and bookmark items locally.
            </p>
          </div>
          <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4 space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
              Step 3 · Partner Checkout
            </div>
            <div className="text-sm font-bold text-white">Complete Order on Partner Site</div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Verify live price, stock, shipping, and returns directly on AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Shop in Shop, Clothxtra, or Releva BD.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 pb-8 sm:pb-10 border-b border-slate-800/80">
          {/* Brand & Concise Owner Credit */}
          <div className="md:col-span-5 space-y-3">
            <a
              href={buildAppRouteHref('')}
              onClick={(e) => handleSpaNav(e, '', 'store')}
              aria-label={storefrontCopy.siteName}
              className="inline-flex items-center group"
            >
              <img
                src={buildPublicAssetHref('assets/aistudio/camellia-logo-horizontal-white_9799bfdd.png')}
                alt={storefrontCopy.siteName}
                width={156}
                height={50}
                loading="lazy"
                decoding="async"
                className="h-9 sm:h-10 w-auto object-contain transition-opacity group-hover:opacity-90"
              />
              <span className="sr-only">{storefrontCopy.siteName}</span>
            </a>
            <p className="text-slate-400 max-w-sm leading-relaxed">
              Curating {products.length.toLocaleString('en-US')}+ workspace electronics, smartwatches, skincare, grooming, makeup, winterwear, kids &amp; baby apparel, fashion, jewelry, toys, and home appliances across {PARTNER_STORE_COUNT} partner stores including AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Shop in Shop, Clothxtra, and Releva BD.
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-400 pt-1">
              <span>Owner: {owner.displayName}</span>
              <span aria-hidden="true">·</span>
              <a
                href={owner.gravatarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-amber-400 transition-colors inline-flex items-center gap-1"
              >
                <span>Profile</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span aria-hidden="true">·</span>
              <a href={`mailto:${owner.email}`} className="hover:text-slate-200 transition-colors break-all">
                {owner.email}
              </a>
            </div>
          </div>

          {/* Shop Departments */}
          <div className="md:col-span-3 space-y-2">
            <div className="font-semibold text-slate-200 text-xs uppercase tracking-wider mb-2">
              Shop Departments
            </div>
            <ul className="space-y-2">
              <li>
                <a
                  href={buildAppRouteHref('')}
                  onClick={(e) => handleSpaNav(e, '', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  All Store Listings
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('guides')}
                  onClick={(e) => handleSpaNav(e, 'guides')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Buying Guide &amp; Matchmaker
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('collection/remote-desk')}
                  onClick={(e) => handleSpaNav(e, 'collection/remote-desk', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Collections &amp; Store Directory
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/shopz-bd-tech-deals')}
                  onClick={(e) => handleSpaNav(e, 'category/shopz-bd-tech-deals', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Shopz BD Tech Deals
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/star-tech-bd-gadgets')}
                  onClick={(e) => handleSpaNav(e, 'category/star-tech-bd-gadgets', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Star Tech Smartwatches
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/techdeal-bd-hardware')}
                  onClick={(e) => handleSpaNav(e, 'category/techdeal-bd-hardware', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  TechDeal BD Hardware
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/illin-bd-home-and-tech')}
                  onClick={(e) => handleSpaNav(e, 'category/illin-bd-home-and-tech', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Illin BD Home &amp; Appliances
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('store/illin-bd')}
                  onClick={(e) => handleSpaNav(e, 'store/illin-bd', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Illin BD Partner &amp; Reseller Hub
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/releva-bd-picks')}
                  onClick={(e) => handleSpaNav(e, 'category/releva-bd-picks', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Releva BD Picks
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/shop-in-shop-picks')}
                  onClick={(e) => handleSpaNav(e, 'category/shop-in-shop-picks', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Shop in Shop Picks
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/clothxtra-kids-and-baby')}
                  onClick={(e) => handleSpaNav(e, 'category/clothxtra-kids-and-baby', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Clothxtra Kids &amp; Baby
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/fabrilife-winterwear')}
                  onClick={(e) => handleSpaNav(e, 'category/fabrilife-winterwear', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Fabrilife Winterwear
                </a>
              </li>
              <li>
                <a
                  href={buildAppRouteHref('category/aliexpress-global-picks')}
                  onClick={(e) => handleSpaNav(e, 'category/aliexpress-global-picks', 'store')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  AliExpress Global Picks
                </a>
              </li>
              <li>
                <a
                  href="#sponsors"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('sponsors');
                  }}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors cursor-pointer py-1.5"
                >
                  Sponsored Partners
                </a>
              </li>
            </ul>
          </div>

          {/* Partner Fulfillment & Disclosure */}
          <div className="sm:col-span-2 md:col-span-4 space-y-3">
              <div className="font-semibold text-slate-200 text-xs uppercase tracking-wider mb-2">
                {t.affiliateDisclosureTitle}
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {t.affiliateDisclosureShort}
              </p>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {storefrontCopy.checkoutNotice}
              </p>
            <div className="pt-1 flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Direct Retailer Checkout</span>
              </span>
              <span>AliExpress · Shopz BD · Star Tech · TechDeal BD · Fabrilife · Illin BD · Shop in Shop · Clothxtra · Releva BD</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 text-center sm:text-left">
          <div>
            © {new Date().getFullYear()} {storefrontCopy.siteName} · Owned by {owner.displayName}.
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            <a
              href={buildAppRouteHref('about')}
              onClick={(e) => handleSpaNav(e, 'about')}
              className="min-h-[44px] px-2 hover:text-slate-200 transition-colors cursor-pointer py-1.5 inline-flex items-center"
            >
              <span>{t.aboutLabel}</span>
            </a>
            <a
              href={buildAppRouteHref('affiliate-disclosure')}
              onClick={(e) => handleSpaNav(e, 'affiliate-disclosure')}
              className="min-h-[44px] px-2 hover:text-slate-200 transition-colors cursor-pointer py-1.5 inline-flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.disclosurePageLabel}</span>
            </a>
            <a
              href={buildAppRouteHref('privacy')}
              onClick={(e) => handleSpaNav(e, 'privacy')}
              className="min-h-[44px] px-2 hover:text-slate-200 transition-colors cursor-pointer py-1.5 inline-flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.privacyLabel}</span>
            </a>
            <a
              href={buildAppRouteHref('terms')}
              onClick={(e) => handleSpaNav(e, 'terms')}
              className="min-h-[44px] px-2 hover:text-slate-200 transition-colors cursor-pointer py-1.5 inline-flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.termsLabel}</span>
            </a>
            <a
              href={buildAppRouteHref('contact')}
              onClick={(e) => handleSpaNav(e, 'contact')}
              className="min-h-[44px] px-2 hover:text-slate-200 transition-colors cursor-pointer py-1.5 inline-flex items-center gap-1"
            >
              <Mail className="w-3.5 h-3.5 text-sky-400" />
              <span>{t.contactLabel}</span>
            </a>
            <a
              href={buildAppRouteHref('')}
              onClick={(e) => handleSpaNav(e, '', 'store')}
              className="min-h-[44px] px-2 hover:text-slate-300 transition-colors cursor-pointer py-1.5 inline-flex items-center"
            >
              {t.products}
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="min-h-[44px] px-2 flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer py-1.5"
            >
              <span>{t.backToTop}</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
