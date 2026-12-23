/**
 * Privacy-safe analytics event dispatcher reusing the single existing GA4 / GTM tag
 * installed in index.html (GTM-5PCPW73S / G-WLB318J8WC).
 * Never installs a second measurement tag and never sends personal data (email, phone, etc.).
 * Note: An affiliate_click is a referral event, NOT a confirmed sale or commission.
 */

export type AnalyticsPrimitive = string | number | boolean | undefined;

export type CamelliaAnalyticsEventName =
  | 'page_view'
  | 'view_item_list'
  | 'select_item'
  | 'view_item'
  | 'search'
  | 'no_result_search'
  | 'filter_products'
  | 'sort_products'
  | 'add_to_compare'
  | 'remove_from_compare'
  | 'add_to_wishlist'
  | 'save_item'
  | 'share_product'
  | 'view_category'
  | 'view_store'
  | 'buying_guide_interaction'
  | 'affiliate_click';

const BLOCKED_PARAM_KEYS = new Set([
  'email',
  'phone',
  'password',
  'address',
  'ip',
  'user_email',
  'user_name',
  'full_name'
]);

export function sanitizeAnalyticsParams(
  params: Record<string, AnalyticsPrimitive>
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (BLOCKED_PARAM_KEYS.has(key.toLowerCase())) continue;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) continue;
      clean[key] = trimmed.slice(0, 180);
    } else if (typeof value === 'number') {
      if (!Number.isFinite(value)) continue;
      clean[key] = value;
    } else if (typeof value === 'boolean') {
      clean[key] = value;
    }
  }
  return clean;
}

export function buildAffiliateClickPayload(params: {
  productId?: string;
  productTitle?: string;
  category?: string;
  merchant?: string;
  linkUrl?: string;
  placement?: string;
  currency?: string;
  value?: number;
  pageLocation?: string;
}): Record<string, string | number | boolean> {
  const isSafeExternalUrl =
    typeof params.linkUrl === 'string' && /^https?:\/\//i.test(params.linkUrl.trim());
  return sanitizeAnalyticsParams({
    product_id: params.productId,
    item_name: params.productTitle,
    item_category: params.category,
    merchant: params.merchant,
    link_url: isSafeExternalUrl ? params.linkUrl : undefined,
    link_placement: params.placement,
    page_location: params.pageLocation,
    currency: params.currency,
    value: typeof params.value === 'number' && params.value > 0 ? Number(params.value.toFixed(2)) : undefined,
    transport_type: 'beacon'
  });
}

export function dispatchCamelliaEvent(
  eventName: CamelliaAnalyticsEventName,
  parameters: Record<string, AnalyticsPrimitive> = {}
): void {
  if (typeof window === 'undefined') return;
  const analyticsWindow = window as Window & {
    gtag?: (...args: unknown[]) => void;
  };
  if (typeof analyticsWindow.gtag !== 'function') return;
  const payload = sanitizeAnalyticsParams(parameters);
  analyticsWindow.gtag('event', eventName, payload);
}
