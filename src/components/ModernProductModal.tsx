import React, { useState, useEffect } from 'react';
import { X, Check, ShoppingCart, ShoppingBag, ShieldCheck, Truck, ExternalLink, Layers, Award, Copy, Share2, ZoomIn, ZoomOut } from 'lucide-react';
import { EcomProduct } from '../data/unifiedProductsData';
import { getContextualSponsors } from '../data/sponsorsData';
import { useCart } from '../context/CartContext';
import { useProducts, shouldHandleSpaClick } from '../context/ProductsContext';
import { useLanguage } from '../context/LanguageContext';
import { buildProductImageAlt, getProductSlug } from '../data/seoCatalogData';
import { buildAppRouteHref } from '../utils/seoSchema';
import { getStoreBadgeClasses, getStoreCtaClasses, isStoreCtaDarkText } from '../utils/partnerStyles';
import { DEFAULT_EXCHANGE_RATES } from '../utils/priceFormat';
import { copyTextToClipboard, shareProductLink } from '../utils/clipboard';
import { dispatchCamelliaEvent } from '../utils/analytics';
import { ResilientImage } from './ResilientImage';

interface ModernProductModalProps {
  product: EcomProduct | null;
  onClose: () => void;
  onToggleCompare?: (product: EcomProduct) => void;
  isCompared?: boolean;
}

export const ModernProductModal: React.FC<ModernProductModalProps> = ({
  product,
  onClose,
  onToggleCompare,
  isCompared = false
}) => {
  const { addToCart, formatPrice, ratesDisclaimer, cart } = useCart();
  const { sponsors, getAffiliateBuyUrl, recordAffiliateClick, navigateToRoute } = useProducts();
  const { t } = useLanguage();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'highlights' | 'specs' | 'guarantee'>('highlights');
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [isZoomed, setIsZoomed] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const feedbackTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setActiveImageIndex(0);
    setActiveTab('highlights');
    setQuantity(1);
    setCopiedLink(false);
    setShareFeedback('idle');
    setIsZoomed(false);
    if (product) {
      dispatchCamelliaEvent('view_item', {
        product_id: product.id,
        item_name: product.title,
        item_category: product.category,
        merchant: product.originStore,
        currency: product.nativeCurrency || 'USD',
        value:
          product.nativeCurrency === 'BDT'
            ? product.nativePrice
            : product.price > 0
            ? product.price
            : undefined,
        view_surface: 'quick_view_modal'
      });
    }
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const currentImage = product.galleryImages[activeImageIndex] || product.mainImage;
  const hasKnownPrice =
    product.nativeCurrency === 'BDT'
      ? typeof product.nativePrice === 'number' && product.nativePrice > 0
      : product.price > 0;

  const savedCount = cart.find((item) => item.product.id === product.id)?.quantity || 0;
  const buyUrl = getAffiliateBuyUrl(product);

  const handleDirectAdd = () => {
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
        affiliateUrl: buyUrl
      },
      quantity
    );
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(buyUrl);
    if (ok) {
      setCopiedLink(true);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleShare = async () => {
    const productPageUrl =
      typeof window !== 'undefined'
        ? new URL(buildAppRouteHref(`product/${getProductSlug(product)}`), window.location.origin).toString()
        : buildAppRouteHref(`product/${getProductSlug(product)}`);
    const result = await shareProductLink({
      title: product.title,
      url: productPageUrl,
      text: `${product.title} — ${product.originStore}`
    });
    if (result === 'shared' || result === 'copied') {
      dispatchCamelliaEvent('share_product', {
        product_id: product.id,
        item_name: product.title,
        merchant: product.originStore,
        share_method: result
      });
    }
    if (result === 'copied' || result === 'failed') {
      setShareFeedback(result);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => setShareFeedback('idle'), 2000);
    }
  };

  const isAliExpress = product.originStore === 'AliExpress';
  const usesDarkTextOnCta = isStoreCtaDarkText(product.originStore);
  const nativeOrigBdt =
    product.nativeCurrency === 'BDT' && typeof product.originalPrice === 'number'
      ? product.nativeOriginalPrice ?? Math.round(product.originalPrice * DEFAULT_EXCHANGE_RATES.BDT)
      : undefined;
  const hasDiscount =
    hasKnownPrice &&
    typeof product.originalPrice === 'number' &&
    product.originalPrice > product.price &&
    (product.nativeCurrency !== 'BDT' ||
      (typeof product.nativePrice === 'number' &&
        typeof nativeOrigBdt === 'number' &&
        nativeOrigBdt > product.nativePrice));
  const discountPercent = hasDiscount
    ? product.nativeCurrency === 'BDT' && nativeOrigBdt && product.nativePrice
      ? Math.round(((nativeOrigBdt - product.nativePrice) / nativeOrigBdt) * 100)
      : Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;
  const badgeClasses = getStoreBadgeClasses(product.originStore);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.title}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[92dvh] overflow-y-auto overscroll-contain shadow-2xl border border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]"
      >
        {/* Floating Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="sticky sm:absolute top-3 right-3 sm:top-4 sm:right-4 float-right sm:float-none z-20 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white/95 dark:bg-slate-800/95 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors shadow-sm cursor-pointer m-2 sm:m-0"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 clear-both sm:clear-none">
          {/* Left Column: Image Showcase */}
          <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/50 p-4 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                    {product.brand}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider shrink-0 ${badgeClasses}`}
                  >
                    {product.badge || product.originStore}
                  </span>
                  {discountPercent > 0 && (
                    <span className="bg-rose-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider shrink-0">
                      Save {discountPercent}%
                    </span>
                  )}
                </div>

                {product.asin && product.asin.trim() && (
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-300 bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 shrink-0">
                    ID: {product.asin}
                  </span>
                )}
              </div>

              <div
                onClick={() => setIsZoomed((prev) => !prev)}
                onTouchStart={(e) => setTouchStartX(e.changedTouches[0]?.clientX ?? null)}
                onTouchEnd={(e) => {
                  if (touchStartX === null || product.galleryImages.length <= 1) return;
                  const delta = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
                  if (Math.abs(delta) > 40) {
                    setActiveImageIndex((prev) =>
                      delta < 0
                        ? (prev + 1) % product.galleryImages.length
                        : (prev - 1 + product.galleryImages.length) % product.galleryImages.length
                    );
                  }
                  setTouchStartX(null);
                }}
                title={isZoomed ? 'Click to reset zoom' : 'Click to inspect closer'}
                className={`relative w-full aspect-[4/3] max-h-[46dvh] sm:max-h-[50dvh] lg:max-h-none rounded-xl bg-white p-2 sm:p-3 border border-slate-200/80 dark:border-slate-700 shadow-xs mb-4 flex items-center justify-center ${
                  isZoomed ? 'overflow-auto cursor-zoom-out' : 'overflow-hidden cursor-zoom-in'
                }`}
              >
                <ResilientImage
                  src={currentImage}
                  fallbackSrc={product.fallbackImage}
                  alt={buildProductImageAlt(product)}
                  width={400}
                  height={300}
                  priority
                  className={`transition-transform duration-300 object-contain ${
                    isZoomed ? 'scale-150 sm:scale-165 cursor-zoom-out' : 'max-w-full max-h-full w-auto h-auto'
                  }`}
                  referrerPolicy="no-referrer"
                />

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomed((prev) => !prev);
                  }}
                  aria-label={isZoomed ? 'Zoom out product image' : 'Zoom in product image'}
                  className="absolute bottom-2.5 right-2.5 min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-lg bg-slate-900/85 hover:bg-slate-900 text-white shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-1 text-[11px] font-semibold"
                >
                  {isZoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{isZoomed ? 'Reset' : 'Zoom'}</span>
                </button>
              </div>

              {product.galleryImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {product.galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setActiveImageIndex(idx);
                        setIsZoomed(false);
                      }}
                      className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-white p-1 border-2 transition-all cursor-pointer shrink-0 ${
                        activeImageIndex === idx
                          ? 'border-slate-900 dark:border-amber-400 shadow-xs scale-103'
                          : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <ResilientImage src={img} fallbackSrc={product.fallbackImage} alt={`${product.title} view ${idx + 1}`} width={64} height={64} className="w-full h-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{product.deliveryEstimate}</span>
              </div>
              {product.imageIsIllustrative && (
                <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                  Representative preview image — view the exact product photo on {product.originStore}.
                </p>
              )}
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Stock, full specifications, shipping, and return options are finalized directly on {product.originStore}.
              </p>
            </div>
          </div>

          {/* Right Column: Purchase Module & Tabs */}
          <div className="lg:col-span-7 p-4 sm:p-6 lg:p-8 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2 lg:pr-10">
                <span className="font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider text-[11px]">
                  {product.csvCategory ? `${product.category} · ${product.csvCategory}` : product.category}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider ${badgeClasses}`}
                  >
                    {product.originStore}
                  </span>
                  {product.primeEligible && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 uppercase tracking-wider">
                      Fast Ship
                    </span>
                  )}
                </div>
              </div>

              <h2 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug mb-3 [text-wrap:balance]">
                {product.title}
              </h2>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl border border-slate-200/80 dark:border-slate-700 mb-4 space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                    <span className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums tracking-tight">
                      {hasKnownPrice
                        ? formatPrice(product.price, product.nativePrice, product.nativeCurrency)
                        : `Check live price on ${product.originStore}`}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm font-mono text-slate-400 line-through tabular-nums">
                        {formatPrice(product.originalPrice!, nativeOrigBdt, product.nativeCurrency)}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {hasKnownPrice
                      ? product.nativeCurrency === 'BDT'
                        ? 'BDT · as listed by partner store'
                        : 'as listed by the partner store'
                      : 'Check price on partner'}
                  </span>
                </div>
                {hasKnownPrice && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {product.nativeCurrency === 'BDT'
                      ? 'Displayed in Bangladeshi Taka (BDT) from partner listing. Partner determines final live checkout price.'
                      : ratesDisclaimer}
                  </p>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
                {product.description}
              </p>

              {/* Tab Navigation */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg mb-4 text-xs font-medium overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onClick={() => setActiveTab('highlights')}
                  className={`px-3.5 min-h-[44px] py-2 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'highlights'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Key Details
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('specs')}
                  className={`px-3.5 min-h-[44px] py-2 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'specs'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Specifications
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('guarantee')}
                  className={`px-3.5 min-h-[44px] py-2 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'guarantee'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Shipping &amp; Checkout
                </button>
              </div>

              {activeTab === 'highlights' && (
                <ul className="space-y-2 mb-6 text-xs text-slate-600 dark:text-slate-300">
                  {product.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === 'specs' && (
                <div className="space-y-2 mb-6 text-xs">
                  {product.specs.map((s, i) => (
                    <div key={i} className="flex justify-between gap-3 py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-slate-500 dark:text-slate-400">{s.label}</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{s.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'guarantee' && (
                <div className="p-4 bg-amber-50/70 dark:bg-amber-500/15 rounded-xl border border-amber-200/80 dark:border-amber-500/30 mb-6 text-xs text-amber-950 dark:text-amber-200 space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-300">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Direct {product.originStore} Checkout</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {isAliExpress
                      ? 'Camellia Shop is a curated affiliate storefront. All live promotional pricing, currency conversion, international shipping estimates, AliExpress buyer protection, returns, and order checkout complete directly on AliExpress.'
                      : `Camellia Shop is a curated affiliate storefront. All checkout, payment, live pricing, stock availability, shipping speed, returns, and customer support occur directly on ${product.originStore}.`}
                  </p>
                </div>
              )}
            </div>

            {/* DUAL PURCHASE ACTIONS */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <a
                  href={buyUrl}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() => recordAffiliateClick(product.id, product.originStore, product.category)}
                  className={`flex-1 min-h-[46px] py-3 px-4 font-extrabold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-lg whitespace-nowrap ${getStoreCtaClasses(
                    product.originStore
                  )}`}
                >
                  <ShoppingCart className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {product.urlKind === 'portal'
                      ? `${t.checkPrice} · ${product.originStore}`
                      : `${t.viewDeal} · ${product.originStore}`}
                  </span>
                  <ExternalLink className={`w-4 h-4 shrink-0 ${usesDarkTextOnCta ? 'text-slate-900' : 'text-white'}`} />
                </a>

                <button
                  type="button"
                  onClick={handleShare}
                  title={t.shareProduct}
                  aria-label={t.shareProduct}
                  className="min-h-[46px] py-3 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  {shareFeedback === 'copied' ? (
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">
                    {shareFeedback === 'copied'
                      ? t.linkCopied
                      : shareFeedback === 'failed'
                      ? t.shareFailed
                      : t.shareProduct}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  title={t.copyLink}
                  aria-label={t.copyLink}
                  className="min-h-[46px] py-3 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="hidden md:inline text-emerald-700 dark:text-emerald-300">{t.linkCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span className="hidden md:inline">{t.copyLink}</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.affiliateDisclosureShort}{' '}
                <a
                  href={buildAppRouteHref('affiliate-disclosure')}
                  onClick={(e) => {
                    if (!shouldHandleSpaClick(e)) return;
                    e.preventDefault();
                    onClose();
                    navigateToRoute('affiliate-disclosure');
                  }}
                  className="font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-2"
                >
                  {t.affiliateDisclosureReadMore}
                </a>
              </p>

              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="min-h-[42px] px-3 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-l-lg transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold font-mono tabular-nums text-slate-800 dark:text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="min-h-[42px] px-3 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-r-lg transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleDirectAdd}
                  className={`flex-1 min-h-[42px] py-2.5 px-4 rounded-lg text-xs font-semibold dark:font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap ${
                    savedCount > 0
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-slate-900 dark:bg-amber-400 hover:bg-slate-800 dark:hover:bg-amber-300 text-white dark:text-slate-950'
                  }`}
                >
                  {savedCount > 0 ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
                  <span>{savedCount > 0 ? `${t.savedInList} (${savedCount}) · +1` : t.saveToList}</span>
                </button>

                {onToggleCompare && (
                  <button
                    type="button"
                    onClick={() => onToggleCompare(product)}
                    className={`min-h-[42px] min-w-[42px] p-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center justify-center ${
                      isCompared
                        ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                    title={isCompared ? t.removeLabel : t.compare}
                    aria-label={isCompared ? t.removeLabel : t.compare}
                  >
                    <Layers className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <a
                  href={buildAppRouteHref(`product/${getProductSlug(product)}`)}
                  onClick={(e) => {
                    if (!shouldHandleSpaClick(e)) return;
                    e.preventDefault();
                    onClose();
                    navigateToRoute(`product/${getProductSlug(product)}`);
                  }}
                  className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1 min-h-[36px]"
                >
                  <span>{t.openFullProductPage}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.priceAsListed}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-500 dark:text-slate-400 text-center pt-2">
                <div className="flex flex-col items-center">
                  <Truck className="w-3.5 h-3.5 text-slate-400 mb-0.5" />
                  <span>Shipping on Partner</span>
                </div>
                <div className="flex flex-col items-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400 mb-0.5" />
                  <span>Partner Checkout</span>
                </div>
                <div className="flex flex-col items-center">
                  <Award className="w-3.5 h-3.5 text-slate-400 mb-0.5" />
                  <span>Partner Terms</span>
                </div>
              </div>

              {getContextualSponsors(sponsors, product.category, 1).map((sp) => (
                <a
                  key={sp.id}
                  href={sp.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  onClick={() => recordAffiliateClick(sp.id)}
                  className="mt-2 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  <span className="truncate">
                    <span className="font-semibold text-amber-700 dark:text-amber-400">Sponsored</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="font-medium">{sp.title}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold shrink-0 whitespace-nowrap">
                    <span>{sp.ctaLabel}</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
