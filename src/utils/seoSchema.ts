import {
  ACTIVE_CATEGORIES,
  BUNDLED_CATALOG_RECORDS,
  BUYING_GUIDE_ENTRIES,
  CATALOG_PRODUCT_COUNT,
  CATEGORY_SEO_ENTRIES,
  COLLECTION_SEO_ENTRIES,
  HOMEPAGE_FAQS,
  LAST_UPDATED_ISO,
  PARTNER_STORE_COUNT,
  STORE_SEO_ENTRIES,
  TRUST_PAGE_ENTRIES,
  extractProductIdFromSlug,
  getAllBrandSeoEntries,
  getCategorySeoEntry,
  getProductSlug,
  getStoreSeoEntry,
  type FaqItem,
  type TrustPageSlug
} from '../data/seoCatalogData';
import type { PartnerStoreOrigin } from './regionProfile';
import type { ProductCategory } from '../data/catalogRecords';

export const GITHUB_PAGES_ORIGIN = 'https://mrmahbubur.github.io';
export const GITHUB_PAGES_BASE_PATH = '/Camellia-Shop/';
export const GITHUB_PAGES_CANONICAL_BASE = 'https://mrmahbubur.github.io/Camellia-Shop/';

export const ORGANIZATION_SAME_AS: string[] = [
  'https://gravatar.com/mrxshahin',
  'https://github.com/mrmahbubur/Camellia-Shop'
];

export const DEFAULT_SEO_TITLE = 'Camellia Shop | Curated Deals from Top Partner Stores';

export const DEFAULT_SEO_DESCRIPTION = `Browse ${CATALOG_PRODUCT_COUNT.toLocaleString(
  'en-US'
)}+ tech, watches, skincare, winterwear, jewelry & fashion across Shopz BD, Star Tech, TechDeal BD, Fabrilife and 4 more partner stores.`;

export const DEFAULT_OG_IMAGE_PATH = 'og-image.jpg';
export const DEFAULT_OG_IMAGE_WIDTH = '1200';
export const DEFAULT_OG_IMAGE_HEIGHT = '630';

export const DEFAULT_OG_IMAGE_ALT =
  'Camellia Shop curated deals across tech, smartwatches, skincare, jewelry, and fashion from top partner stores';

export interface OnlineStoreSchemaOptions {
  baseUrl?: string;
  name?: string;
  description?: string;
}

export interface RequestHeaderMap {
  [key: string]: string | string[] | undefined;
}

export interface ResolveOriginOptions {
  encrypted?: boolean;
  expressProtocol?: string;
  appUrl?: string;
}

export type ParsedAppRoute =
  | { kind: 'home'; page: number }
  | { kind: 'category'; slug: string; category: Exclude<ProductCategory, 'All Departments (Mega Store)'>; page: number }
  | { kind: 'store'; slug: string; store: PartnerStoreOrigin; page: number }
  | { kind: 'brand'; slug: string; brand: string; page: number }
  | { kind: 'collection'; slug: string }
  | { kind: 'guide'; slug: string }
  | { kind: 'guides-index' }
  | { kind: 'product'; slug: string; productId: string }
  | { kind: 'trust'; slug: TrustPageSlug }
  | { kind: 'not-found'; rawPath: string };

function normalizeBaseUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  return trimmed.replace(/#.*$/, '').replace(/\?.*$/, '');
}

function firstHeaderValue(raw?: string | string[]): string {
  if (Array.isArray(raw)) {
    return firstHeaderValue(raw[0]);
  }
  if (typeof raw !== 'string') return '';
  const commaIndex = raw.indexOf(',');
  const segment = commaIndex === -1 ? raw : raw.slice(0, commaIndex);
  return segment.trim();
}

export function parseForwardedHeader(rawHeader?: string | string[]): {
  proto?: string;
  host?: string;
} {
  const firstHop = firstHeaderValue(rawHeader);
  if (!firstHop) return {};

  const result: { proto?: string; host?: string } = {};
  const parts = firstHop.split(';');
  for (const part of parts) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim().toLowerCase();
    let value = part.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1).trim();
    }
    if (key === 'proto' && !result.proto) result.proto = value;
    if (key === 'host' && !result.host) result.host = value;
  }
  return result;
}

function isValidPort(portStr: string): boolean {
  if (!/^\d{1,5}$/.test(portStr)) return false;
  const n = Number(portStr);
  return Number.isInteger(n) && n >= 1 && n <= 65535;
}

const DNS_HOSTNAME_RE =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
const IPV6_BRACKET_RE = /^\[([0-9a-fA-F:]+)\](?::(\d{1,5}))?$/;

export function sanitizeHeaderHost(raw?: string | string[]): {
  host: string;
  hostname: string;
  port: string;
} | null {
  let candidate = firstHeaderValue(raw);
  if (!candidate || candidate.length > 253) return null;

  if (
    (candidate.startsWith('"') && candidate.endsWith('"')) ||
    (candidate.startsWith("'") && candidate.endsWith("'"))
  ) {
    candidate = candidate.slice(1, -1).trim();
  }
  if (!candidate || /[\s@/\\?#\u0000-\u001f]/.test(candidate)) return null;

  const ipv6Match = candidate.match(IPV6_BRACKET_RE);
  if (ipv6Match) {
    const inner = ipv6Match[1];
    const port = ipv6Match[2] || '';
    if (!inner.includes(':')) return null;
    if (port && !isValidPort(port)) return null;
    const normalizedHostname = `[${inner.toLowerCase()}]`;
    return {
      host: port ? `${normalizedHostname}:${port}` : normalizedHostname,
      hostname: normalizedHostname,
      port
    };
  }

  const colonCount = (candidate.match(/:/g) || []).length;
  if (colonCount > 1) return null;

  let hostname = candidate;
  let port = '';
  if (colonCount === 1) {
    const idx = candidate.lastIndexOf(':');
    hostname = candidate.slice(0, idx);
    port = candidate.slice(idx + 1);
    if (!port || !isValidPort(port)) return null;
  }

  hostname = hostname.replace(/\.+$/, '').toLowerCase();
  if (!hostname || hostname.length > 253 || !DNS_HOSTNAME_RE.test(hostname)) {
    return null;
  }

  return {
    host: port ? `${hostname}:${port}` : hostname,
    hostname,
    port
  };
}

export function isLoopbackHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower === '127.0.0.1' ||
    lower === '0.0.0.0' ||
    lower === '[::1]' ||
    lower === '::1'
  );
}

function getHeaderCaseInsensitive(headers: RequestHeaderMap, name: string): string | string[] | undefined {
  const target = name.toLowerCase();
  if (headers[target] !== undefined) return headers[target];
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === target) {
      return headers[key];
    }
  }
  return undefined;
}

function parseOriginFromAppUrl(rawAppUrl?: string): string {
  const trimmed = (rawAppUrl || '').trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    const pathname = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname.replace(/\/+$/, '/') : '/';
    return `${parsed.origin}${pathname}`;
  } catch {
    return '';
  }
}

export function resolveRequestOrigin(
  headers: RequestHeaderMap,
  options: ResolveOriginOptions = {}
): string {
  const forwarded = parseForwardedHeader(getHeaderCaseInsensitive(headers, 'forwarded'));
  const hostInfo =
    sanitizeHeaderHost(forwarded.host) ||
    sanitizeHeaderHost(getHeaderCaseInsensitive(headers, 'x-forwarded-host')) ||
    sanitizeHeaderHost(getHeaderCaseInsensitive(headers, 'host'));

  const envOrigin = parseOriginFromAppUrl(options.appUrl);

  if (!hostInfo) {
    return envOrigin;
  }

  let protoCandidate = '';
  const protoSources = [
    forwarded.proto,
    firstHeaderValue(getHeaderCaseInsensitive(headers, 'x-forwarded-proto')),
    firstHeaderValue(getHeaderCaseInsensitive(headers, 'x-forwarded-scheme'))
  ];

  for (const src of protoSources) {
    const lower = (src || '').trim().toLowerCase();
    if (lower === 'http' || lower === 'https') {
      protoCandidate = lower;
      break;
    }
  }

  if (!protoCandidate) {
    const cfVisitor = firstHeaderValue(getHeaderCaseInsensitive(headers, 'cf-visitor'));
    if (cfVisitor && cfVisitor.startsWith('{')) {
      try {
        const parsedVisitor = JSON.parse(cfVisitor) as { scheme?: unknown };
        const scheme = typeof parsedVisitor.scheme === 'string' ? parsedVisitor.scheme.toLowerCase() : '';
        if (scheme === 'http' || scheme === 'https') {
          protoCandidate = scheme;
        }
      } catch {
        // Ignore malformed cf-visitor JSON
      }
    }
  }

  if (!protoCandidate) {
    const xfSsl = firstHeaderValue(getHeaderCaseInsensitive(headers, 'x-forwarded-ssl')).toLowerCase();
    if (xfSsl === 'on' || xfSsl === '1' || xfSsl === 'true') {
      protoCandidate = 'https';
    }
  }

  const loopback = isLoopbackHostname(hostInfo.hostname);

  if (!protoCandidate) {
    if (options.encrypted) {
      protoCandidate = 'https';
    } else if (options.expressProtocol === 'http' || options.expressProtocol === 'https') {
      protoCandidate = options.expressProtocol;
    } else {
      protoCandidate = loopback ? 'http' : 'https';
    }
  }

  const xfPortRaw = firstHeaderValue(getHeaderCaseInsensitive(headers, 'x-forwarded-port'));
  const effectivePort = hostInfo.port || (isValidPort(xfPortRaw) ? xfPortRaw : '');

  const isDefaultPort =
    !effectivePort ||
    (protoCandidate === 'http' && effectivePort === '80') ||
    (protoCandidate === 'https' && effectivePort === '443');

  const normalizedAuthority = isDefaultPort
    ? hostInfo.hostname
    : `${hostInfo.hostname}:${effectivePort}`;

  const requestOrigin = `${protoCandidate}://${normalizedAuthority}/`;

  if (loopback && envOrigin) {
    return envOrigin;
  }

  return requestOrigin;
}

export function resolveRuntimeBasePath(pathname?: string): string {
  const pathToCheck =
    pathname ??
    (typeof window !== 'undefined' ? window.location.pathname : '');
  if (/^\/Camellia-Shop(\/|$)/i.test(pathToCheck)) {
    return GITHUB_PAGES_BASE_PATH;
  }
  const viteBase =
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.BASE_URL;
  if (viteBase && viteBase.startsWith('/') && viteBase !== './') {
    return viteBase.endsWith('/') ? viteBase : `${viteBase}/`;
  }
  return '/';
}

export function buildAppRouteHref(
  routePath: string,
  options: { basePath?: string; page?: number; query?: string } = {}
): string {
  const basePath = options.basePath ?? resolveRuntimeBasePath();
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  const cleanRoute = routePath.replace(/^\/+/, '');
  const fullPath = cleanRoute
    ? `${normalizedBase}${cleanRoute.endsWith('/') ? cleanRoute : `${cleanRoute}/`}`
    : normalizedBase;

  const params = new URLSearchParams();
  if (options.page && options.page > 1) {
    params.set('page', String(options.page));
  }
  if (options.query && options.query.trim()) {
    params.set('q', options.query.trim());
  }
  const qs = params.toString();
  return qs ? `${fullPath}?${qs}` : fullPath;
}

export function buildPublicAssetHref(assetPath: string, basePath?: string): string {
  const base = basePath ?? resolveRuntimeBasePath();
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${assetPath.replace(/^\.?\//, '')}`;
}

export function stripBasePath(pathname: string, explicitBase?: string): string {
  const clean = pathname || '/';
  const candidateBases = [explicitBase, GITHUB_PAGES_BASE_PATH, '/Camellia-Shop']
    .filter((b): b is string => Boolean(b && b !== '/'))
    .map((b) => b.replace(/\/+$/, ''));

  for (const base of candidateBases) {
    if (clean.toLowerCase() === base.toLowerCase()) {
      return '/';
    }
    if (clean.toLowerCase().startsWith(`${base.toLowerCase()}/`)) {
      return clean.slice(base.length) || '/';
    }
  }
  return clean.startsWith('/') ? clean : `/${clean}`;
}

const BRAND_BY_SLUG_CACHE = (() => {
  const map = new Map<string, string>();
  for (const entry of getAllBrandSeoEntries()) {
    map.set(entry.slug, entry.brand);
  }
  return map;
})();

const KNOWN_RECORD_IDS = new Set(BUNDLED_CATALOG_RECORDS.map((r) => r.id.toLowerCase()));

export function parsePageNumberFromSearch(search: string): number {
  if (!search) return 1;
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    const raw = Number(params.get('page'));
    if (Number.isInteger(raw) && raw >= 1 && raw <= 500) {
      return raw;
    }
  } catch {
    // Ignore invalid query strings
  }
  return 1;
}

export function parseRouteFromLocation(
  pathname: string,
  search = '',
  explicitBase?: string
): ParsedAppRoute {
  const stripped = stripBasePath(pathname, explicitBase)
    .replace(/\/index\.html$/i, '')
    .replace(/^\/+|\/+$/g, '');
  const pageMatch = stripped.match(/^(.*?)\/page\/(\d+)$/i);
  const pathWithoutPage = pageMatch ? pageMatch[1] : stripped;
  const pageFromPath = pageMatch ? Math.max(1, Number(pageMatch[2]) || 1) : 1;
  const page = Math.max(pageFromPath, parsePageNumberFromSearch(search));

  if (!pathWithoutPage) {
    return { kind: 'home', page };
  }

  const segments = pathWithoutPage.split('/').filter(Boolean);
  if (segments.length === 1) {
    const single = segments[0].toLowerCase();
    if (single === 'page' && /^\d+$/.test(segments[1] || '')) {
      return { kind: 'home', page };
    }
    if (
      single === 'about' ||
      single === 'contact' ||
      single === 'privacy' ||
      single === 'terms' ||
      single === 'affiliate-disclosure'
    ) {
      return { kind: 'trust', slug: single as TrustPageSlug };
    }
    if (single === 'guides') {
      return { kind: 'guides-index' };
    }
    if (single === '404' || single === '404.html') {
      return { kind: 'not-found', rawPath: pathname };
    }
  }

  if (segments.length >= 2) {
    const [prefix, slugRaw] = segments;
    const slug = slugRaw.toLowerCase();

    if (prefix === 'category') {
      const cat = getCategorySeoEntry(slug);
      if (cat) {
        return { kind: 'category', slug: cat.slug, category: cat.category, page };
      }
    }

    if (prefix === 'store') {
      const st = getStoreSeoEntry(slug);
      if (st) {
        return { kind: 'store', slug: st.slug, store: st.store, page };
      }
    }

    if (prefix === 'brand') {
      const brand = BRAND_BY_SLUG_CACHE.get(slug);
      if (brand) {
        return { kind: 'brand', slug, brand, page };
      }
    }

    if (prefix === 'collection') {
      const col = COLLECTION_SEO_ENTRIES.find((c) => c.slug === slug);
      if (col) {
        return { kind: 'collection', slug: col.slug };
      }
    }

    if (prefix === 'guide') {
      const guide = BUYING_GUIDE_ENTRIES.find((g) => g.slug === slug);
      if (guide) {
        return { kind: 'guide', slug: guide.slug };
      }
    }

    if (prefix === 'product') {
      const extractedId = extractProductIdFromSlug(slug);
      if (KNOWN_RECORD_IDS.has(extractedId)) {
        return { kind: 'product', slug, productId: extractedId };
      }
      const exactMatch = BUNDLED_CATALOG_RECORDS.find(
        (r) => getProductSlug(r) === slug || r.id.toLowerCase() === slug
      );
      if (exactMatch) {
        return { kind: 'product', slug: getProductSlug(exactMatch), productId: exactMatch.id };
      }
      return { kind: 'not-found', rawPath: pathname };
    }
  }

  return { kind: 'not-found', rawPath: pathname };
}

export function restoreGitHubPagesRedirectPath(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    const redirectParam = url.searchParams.get('p');
    if (redirectParam && redirectParam.startsWith('/')) {
      window.history.replaceState(null, '', redirectParam);
      return;
    }
    const stored = window.sessionStorage?.getItem('camellia_gh_redirect');
    if (stored && stored.startsWith('/')) {
      window.sessionStorage.removeItem('camellia_gh_redirect');
      window.history.replaceState(null, '', stored);
    }
  } catch {
    // Ignore history/storage access restrictions
  }
}

function resolveImageUrlForBase(baseUrl: string, imagePath = DEFAULT_OG_IMAGE_PATH): string {
  if (!baseUrl) return `./${imagePath}`;
  try {
    return new URL(imagePath, baseUrl).toString();
  } catch {
    return `${baseUrl.replace(/\/+$/, '')}/${imagePath}`;
  }
}

export function buildOnlineStoreSchema(options: OnlineStoreSchemaOptions = {}) {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const name = (options.name || 'Camellia Shop').trim() || 'Camellia Shop';
  const description = (options.description || DEFAULT_SEO_DESCRIPTION).trim() || DEFAULT_SEO_DESCRIPTION;
  const searchTemplate = baseUrl ? `${baseUrl}?q={search_term_string}` : '?q={search_term_string}';
  const imageUrl = resolveImageUrlForBase(baseUrl);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    name,
    alternateName: `${name} Partner Catalog`,
    description,
    image: imageUrl,
    currenciesAccepted: 'USD, BDT, EUR, GBP, INR',
    areaServed: ['BD', 'US', 'GB', 'EU', 'IN', 'AE', 'SG', 'AU'],
    knowsAbout: [
      'Workspace Electronics',
      'Computer Hardware',
      'Smartwatches',
      'Audio Gear',
      'Skincare',
      'Jewelry & Fashion',
      'Kids & Baby Apparel',
      'Home Appliances'
    ],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: searchTemplate
      },
      'query-input': 'required name=search_term_string'
    }
  };

  if (baseUrl) {
    schema['@id'] = `${baseUrl}#onlinestore`;
    schema.url = baseUrl;
  }

  return schema;
}

export function buildWebSiteSchema(canonicalBaseUrl = GITHUB_PAGES_CANONICAL_BASE, name = 'Camellia Shop') {
  const baseUrl = normalizeBaseUrl(canonicalBaseUrl) || GITHUB_PAGES_CANONICAL_BASE;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}#website`,
    name,
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}?q={search_term_string}`
      },
      'query-input': 'required name=search_term_string'
    }
  };
}

export function buildOrganizationSchema(
  canonicalBaseUrl = GITHUB_PAGES_CANONICAL_BASE,
  name = 'Camellia Shop'
) {
  const baseUrl = normalizeBaseUrl(canonicalBaseUrl) || GITHUB_PAGES_CANONICAL_BASE;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${baseUrl}#organization`,
    name,
    url: baseUrl,
    logo: resolveImageUrlForBase(baseUrl, 'icon-192x192.png'),
    sameAs: ORGANIZATION_SAME_AS
  };
}

export function buildBreadcrumbListSchema(
  crumbs: Array<{ name: string; url: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url
    }))
  };
}

export function buildItemListSchema(options: {
  name: string;
  url: string;
  items: Array<{ name: string; url: string; image?: string }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: options.name,
    url: options.url,
    numberOfItems: options.items.length,
    itemListElement: options.items.slice(0, 24).map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      url: entry.url,
      ...(entry.image ? { image: entry.image } : {})
    }))
  };
}

export function buildFaqPageSchema(faqs: FaqItem[] = HOMEPAGE_FAQS) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
      }
    }))
  };
}

export function buildProductSchema(options: {
  title: string;
  description?: string;
  brand?: string;
  image?: string;
  pageUrl: string;
  affiliateUrl?: string;
  price?: number;
  nativePrice?: number;
  nativeCurrency?: string;
}) {
  const cleanDescription = (options.description || '').trim();
  const cleanBrand = (options.brand || '').trim();
  const cleanImage = (options.image || '').trim();
  const hasBdt = options.nativeCurrency === 'BDT' && typeof options.nativePrice === 'number' && options.nativePrice > 0;
  const hasUsd = typeof options.price === 'number' && options.price > 0;
  const offerPrice = hasBdt ? options.nativePrice : hasUsd ? options.price : undefined;
  const offerCurrency = hasBdt ? 'BDT' : hasUsd ? 'USD' : undefined;

  const productSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: options.title,
    url: options.pageUrl
  };

  if (cleanImage) {
    productSchema.image = cleanImage;
  }
  if (cleanDescription) {
    productSchema.description = cleanDescription;
  }
  if (cleanBrand) {
    productSchema.brand = {
      '@type': 'Brand',
      name: cleanBrand
    };
  }

  // Only include Offer fields backed by real catalog data; never fabricate availability, aggregateRating or reviews
  if (offerPrice !== undefined && offerCurrency) {
    productSchema.offers = {
      '@type': 'Offer',
      url: options.affiliateUrl || options.pageUrl,
      price: Number(offerPrice.toFixed(2)),
      priceCurrency: offerCurrency
    };
  } else if (options.affiliateUrl) {
    productSchema.offers = {
      '@type': 'Offer',
      url: options.affiliateUrl
    };
  }

  return productSchema;
}

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function upsertHeadMeta(
  html: string,
  attrKey: 'name' | 'property',
  attrValue: string,
  contentValue: string
): string {
  const tag = `<meta ${attrKey}="${attrValue}" content="${escapeHtmlAttr(contentValue)}" />`;
  const pattern = new RegExp(`<meta\\b[^>]*\\b${attrKey}=["']${attrValue}["'][^>]*>`, 'i');
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function upsertHeadLink(
  html: string,
  relValue: string,
  hrefValue: string,
  hreflangValue?: string
): string {
  const attrs = hreflangValue
    ? `rel="${relValue}" hreflang="${escapeHtmlAttr(hreflangValue)}" href="${escapeHtmlAttr(hrefValue)}"`
    : `rel="${relValue}" href="${escapeHtmlAttr(hrefValue)}"`;
  const tag = `<link ${attrs} />`;
  const pattern = hreflangValue
    ? new RegExp(
        `<link\\b[^>]*\\brel=["']${relValue}["'][^>]*\\bhreflang=["']${hreflangValue}["'][^>]*>`,
        'i'
      )
    : new RegExp(`<link\\b[^>]*\\brel=["']${relValue}["'][^>]*>`, 'i');
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function upsertHeadJsonLd(html: string, scriptId: string, schemaObject: unknown): string {
  const schemaJson = JSON.stringify(schemaObject, null, 2)
    .split('\n')
    .map((line, index) => (index === 0 ? line : `      ${line}`))
    .join('\n');
  const scriptPattern = new RegExp(
    `<script[^>]+id=["']${scriptId}["'][^>]*>[\\s\\S]*?<\\/script>`,
    'i'
  );
  const scriptTag = `<script id="${scriptId}" type="application/ld+json">\n      ${schemaJson}\n    </script>`;
  if (scriptPattern.test(html)) {
    return html.replace(scriptPattern, scriptTag);
  }
  return html.replace('</head>', `    ${scriptTag}\n  </head>`);
}

export function resolveGooglebotContent(robotsContent: string): string {
  const normalized = (robotsContent || '').trim();
  if (!normalized) {
    return 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
  }
  if (/\bnoindex\b/i.test(normalized) || /\bnofollow\b/i.test(normalized)) {
    return normalized;
  }
  return 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
}

export function injectSeoMetadataIntoHtml(
  html: string,
  canonicalBaseUrl: string,
  options: Omit<OnlineStoreSchemaOptions, 'baseUrl'> & {
    title?: string;
    robots?: string;
    siteRootUrl?: string;
    ogImage?: string;
    clearDynamicSchemas?: boolean;
    extraSchemas?: Array<{ id: string; data: unknown }>;
  } = {}
): string {
  const baseUrl = normalizeBaseUrl(canonicalBaseUrl);
  if (!baseUrl) return html;
  const siteRoot = normalizeBaseUrl(options.siteRootUrl) || baseUrl;

  const title = (options.title || DEFAULT_SEO_TITLE).trim() || DEFAULT_SEO_TITLE;
  const absoluteImageUrl = (options.ogImage || '').trim() || resolveImageUrlForBase(siteRoot);
  const metaDescription = (options.description || DEFAULT_SEO_DESCRIPTION).trim() || DEFAULT_SEO_DESCRIPTION;
  const robots = options.robots || 'index, follow, max-image-preview:large, max-snippet:-1';

  let updated = html;

  if (/<title>[\s\S]*?<\/title>/i.test(updated)) {
    updated = updated.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(title)}</title>`);
  }

  updated = upsertHeadLink(updated, 'canonical', baseUrl);
  updated = upsertHeadLink(updated, 'alternate', baseUrl, 'en');
  updated = upsertHeadLink(updated, 'alternate', baseUrl, 'x-default');

  const googlebotContent = resolveGooglebotContent(robots);

  updated = upsertHeadMeta(updated, 'name', 'robots', robots);
  updated = upsertHeadMeta(updated, 'name', 'googlebot', googlebotContent);
  updated = upsertHeadMeta(updated, 'name', 'description', metaDescription);
  updated = upsertHeadMeta(updated, 'property', 'og:title', title);
  updated = upsertHeadMeta(updated, 'property', 'og:description', metaDescription);
  updated = upsertHeadMeta(updated, 'name', 'twitter:title', title);
  updated = upsertHeadMeta(updated, 'name', 'twitter:description', metaDescription);
  updated = upsertHeadMeta(updated, 'property', 'og:url', baseUrl);
  updated = upsertHeadMeta(updated, 'property', 'og:image', absoluteImageUrl);
  if (absoluteImageUrl.startsWith('https://')) {
    updated = upsertHeadMeta(updated, 'property', 'og:image:secure_url', absoluteImageUrl);
  }
  const lowerImg = absoluteImageUrl.toLowerCase().split('?')[0];
  const detectedImageType = lowerImg.endsWith('.webp')
    ? 'image/webp'
    : lowerImg.endsWith('.png')
    ? 'image/png'
    : lowerImg.endsWith('.gif')
    ? 'image/gif'
    : 'image/jpeg';
  const isDefaultOgImage = !options.ogImage || lowerImg.endsWith(`/${DEFAULT_OG_IMAGE_PATH}`);

  updated = upsertHeadMeta(updated, 'property', 'og:image:type', detectedImageType);
  if (isDefaultOgImage) {
    updated = upsertHeadMeta(updated, 'property', 'og:image:width', DEFAULT_OG_IMAGE_WIDTH);
    updated = upsertHeadMeta(updated, 'property', 'og:image:height', DEFAULT_OG_IMAGE_HEIGHT);
  }
  updated = upsertHeadMeta(updated, 'property', 'og:image:alt', DEFAULT_OG_IMAGE_ALT);
  updated = upsertHeadMeta(updated, 'name', 'twitter:image', absoluteImageUrl);
  updated = upsertHeadMeta(updated, 'name', 'twitter:image:alt', DEFAULT_OG_IMAGE_ALT);

  updated = upsertHeadJsonLd(
    updated,
    'camellia-onlinestore-schema',
    buildOnlineStoreSchema({
      baseUrl: siteRoot,
      name: options.name,
      description: options.siteRootUrl ? DEFAULT_SEO_DESCRIPTION : metaDescription
    })
  );
  updated = upsertHeadJsonLd(
    updated,
    'camellia-website-schema',
    buildWebSiteSchema(siteRoot, options.name || 'Camellia Shop')
  );
  updated = upsertHeadJsonLd(
    updated,
    'camellia-organization-schema',
    buildOrganizationSchema(siteRoot, options.name || 'Camellia Shop')
  );

  if (options.clearDynamicSchemas) {
    const providedIds = new Set((options.extraSchemas || []).map((s) => s.id));
    for (const dynId of [
      'camellia-breadcrumb-schema',
      'camellia-itemlist-schema',
      'camellia-product-schema',
      'camellia-faq-schema'
    ]) {
      if (!providedIds.has(dynId)) {
        updated = updated.replace(
          new RegExp(`\\s*<script[^>]+id=["']${dynId}["'][^>]*>[\\s\\S]*?<\\/script>`, 'gi'),
          ''
        );
      }
    }
  }

  if (options.extraSchemas) {
    for (const extra of options.extraSchemas) {
      updated = upsertHeadJsonLd(updated, extra.id, extra.data);
    }
  }

  return updated;
}

export function buildRobotsTxt(canonicalBaseUrl = GITHUB_PAGES_CANONICAL_BASE): string {
  const baseUrl = normalizeBaseUrl(canonicalBaseUrl);
  const lines = ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /api/internal/'];
  if (baseUrl) {
    try {
      const sitemapUrl = new URL('sitemap.xml', baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`).toString();
      lines.push(`Sitemap: ${sitemapUrl}`);
    } catch {
      // Omit invalid sitemap URL
    }
  }
  return `${lines.join('\n')}\n`;
}

export interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export function buildAllSitemapEntries(
  canonicalBaseUrl = GITHUB_PAGES_CANONICAL_BASE
): SitemapUrlEntry[] {
  const base = normalizeBaseUrl(canonicalBaseUrl) || GITHUB_PAGES_CANONICAL_BASE;
  const root = base.endsWith('/') ? base : `${base}/`;
  const seen = new Set<string>();
  const entries: SitemapUrlEntry[] = [];

  const add = (
    relativePath: string,
    changefreq: SitemapUrlEntry['changefreq'],
    priority: string
  ) => {
    const cleanRel = relativePath.replace(/^\/+/, '');
    const fullLoc = cleanRel
      ? `${root}${cleanRel.endsWith('/') ? cleanRel : `${cleanRel}/`}`
      : root;
    if (seen.has(fullLoc)) return;
    seen.add(fullLoc);
    entries.push({
      loc: fullLoc,
      lastmod: LAST_UPDATED_ISO,
      changefreq,
      priority
    });
  };

  // Homepage
  add('', 'daily', '1.0');

  // Category pages
  for (const cat of CATEGORY_SEO_ENTRIES) {
    add(`category/${cat.slug}`, 'daily', '0.9');
  }

  // Partner store pages
  for (const st of STORE_SEO_ENTRIES) {
    add(`store/${st.slug}`, 'daily', '0.9');
  }

  // Collections & Guides
  for (const col of COLLECTION_SEO_ENTRIES) {
    add(`collection/${col.slug}`, 'weekly', '0.8');
  }
  add('guides', 'weekly', '0.8');
  for (const guide of BUYING_GUIDE_ENTRIES) {
    add(`guide/${guide.slug}`, 'weekly', '0.8');
  }

  // Brand pages
  for (const br of getAllBrandSeoEntries()) {
    add(`brand/${br.slug}`, 'weekly', '0.7');
  }

  // Product detail pages (all real products in catalog; excludes search/filter/sort URLs)
  for (const record of BUNDLED_CATALOG_RECORDS) {
    add(`product/${getProductSlug(record)}`, 'weekly', '0.6');
  }

  // Trust & disclosure pages
  for (const trustSlug of Object.keys(TRUST_PAGE_ENTRIES) as TrustPageSlug[]) {
    add(trustSlug, 'monthly', '0.5');
  }

  return entries;
}

export function buildSitemapXml(canonicalBaseUrl = GITHUB_PAGES_CANONICAL_BASE): string {
  const entries = buildAllSitemapEntries(canonicalBaseUrl);
  const urlXml = entries
    .map((entry) =>
      [
        '  <url>',
        `    <loc>${escapeHtmlAttr(entry.loc)}</loc>`,
        `    <lastmod>${entry.lastmod}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        '  </url>'
      ].join('\n')
    )
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlXml,
    '</urlset>',
    ''
  ].join('\n');
}

export function readSearchQueryFromLocation(search: string): string {
  if (!search) return '';
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    const raw = params.get('q') ?? params.get('search') ?? params.get('s') ?? '';
    return raw.trim().slice(0, 160);
  } catch {
    return '';
  }
}

export function syncUrlSearchParam(query: string): void {
  if (typeof window === 'undefined' || typeof window.history?.replaceState !== 'function') return;
  try {
    const url = new URL(window.location.href);
    const trimmed = query.trim();
    const currentQ = url.searchParams.get('q') ?? '';
    const hasLegacy = url.searchParams.has('search') || url.searchParams.has('s');

    if (trimmed) {
      if (currentQ === trimmed && !hasLegacy) return;
      url.searchParams.set('q', trimmed);
    } else {
      if (!url.searchParams.has('q') && !hasLegacy) return;
      url.searchParams.delete('q');
    }

    url.searchParams.delete('search');
    url.searchParams.delete('s');
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore history API restrictions in embedded frames
  }
}

export interface RouteSeoMetadataOptions {
  siteName?: string;
  title?: string;
  description?: string;
  canonicalUrl?: string;
  searchQuery?: string;
  noindex?: boolean;
  page?: number;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  extraSchemas?: Array<{ id: string; data: unknown }>;
}

function upsertClientMeta(attrKey: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrKey}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrKey, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertClientLink(relValue: string, hrefValue: string, hreflangValue?: string) {
  const selector = hreflangValue
    ? `link[rel="${relValue}"][hreflang="${hreflangValue}"]`
    : `link[rel="${relValue}"]:not([hreflang])`;
  let el = document.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', relValue);
    if (hreflangValue) el.setAttribute('hreflang', hreflangValue);
    document.head.appendChild(el);
  }
  el.setAttribute('href', hrefValue);
}

function upsertClientJsonLd(scriptId: string, schemaObject: unknown | null) {
  const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!schemaObject) {
    if (existing) existing.remove();
    return;
  }
  const serialized = JSON.stringify(schemaObject);
  if (existing) {
    if (existing.textContent !== serialized) {
      existing.textContent = serialized;
    }
    return;
  }
  const el = document.createElement('script');
  el.id = scriptId;
  el.type = 'application/ld+json';
  el.textContent = serialized;
  document.head.appendChild(el);
}

export function buildCategorySeoMeta(category: string, count: number): {
  title: string;
  description: string;
} {
  const entry = getCategorySeoEntry(category);
  const label = entry?.shortLabel || category;
  const titleCandidate = `${label} Deals | Camellia Shop`;
  const title = titleCandidate.length <= 60 ? titleCandidate : `${label.slice(0, 42).trim()} | Camellia Shop`;
  const description = `Compare ${count}+ ${label.toLowerCase()} products from top partner stores. Prices in USD, EUR, GBP, BDT & INR.`;
  return { title, description: description.slice(0, 155) };
}

export function buildBrandSeoMeta(brand: string, count: number): {
  title: string;
  description: string;
} {
  const titleCandidate = `${brand} Products & Deals | Camellia Shop`;
  const title = titleCandidate.length <= 60 ? titleCandidate : `${brand.slice(0, 34).trim()} Deals | Camellia Shop`;
  const description = `Browse ${count}+ curated ${brand} products across partner stores. Compare specs and prices in USD, EUR, GBP, BDT & INR.`;
  return { title, description: description.slice(0, 155) };
}

export function buildStoreSeoMeta(store: PartnerStoreOrigin, count: number): {
  title: string;
  description: string;
} {
  const title = `${store} Picks | Camellia Shop`;
  const description = `Compare ${count}+ curated ${store} deals and specs on Camellia Shop. Direct official ${store} partner checkout.`;
  return { title: title.slice(0, 60), description: description.slice(0, 155) };
}

export function buildProductSeoMeta(product: {
  title: string;
  brand?: string;
  originStore: PartnerStoreOrigin;
  category: string;
}): { title: string; description: string } {
  const rawTitle = `${product.title} | Camellia Shop`;
  const title =
    rawTitle.length <= 60
      ? rawTitle
      : `${product.title.slice(0, 42).trim()} | Camellia Shop`;
  const brandPrefix = product.brand ? `${product.brand} ` : '';
  const description = `Compare ${brandPrefix}${product.title} specs in ${product.category} with direct checkout on ${product.originStore}.`.slice(
    0,
    155
  );
  return { title, description };
}

export function applyDynamicSeoMetadata(options: RouteSeoMetadataOptions): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const basePath = resolveRuntimeBasePath(window.location.pathname);
  const rootUrl = `${window.location.origin}${basePath}`;
  const pathUrl = `${window.location.origin}${window.location.pathname}`;
  const page = options.page && options.page > 1 ? options.page : 1;
  const canonicalUrl =
    options.canonicalUrl ||
    (page > 1 ? `${pathUrl}?page=${page}` : pathUrl);

  const siteName = (options.siteName || 'Camellia Shop').trim() || 'Camellia Shop';
  const description = (options.description || DEFAULT_SEO_DESCRIPTION).trim() || DEFAULT_SEO_DESCRIPTION;
  const activeSearch = (options.searchQuery || '').trim();
  const nextTitle = activeSearch
    ? `Search: ${activeSearch} | ${siteName}`.slice(0, 60)
    : options.title || DEFAULT_SEO_TITLE;

  const absoluteImageUrl = options.ogImage || resolveImageUrlForBase(rootUrl);
  const robotsContent =
    options.noindex || activeSearch
      ? 'noindex, follow, max-image-preview:large'
      : 'index, follow, max-image-preview:large, max-snippet:-1';

  document.title = nextTitle;

  upsertClientLink('canonical', canonicalUrl);
  upsertClientLink('alternate', canonicalUrl, 'en');
  upsertClientLink('alternate', canonicalUrl, 'x-default');

  const googlebotContent = resolveGooglebotContent(robotsContent);

  upsertClientMeta('name', 'robots', robotsContent);
  upsertClientMeta('name', 'googlebot', googlebotContent);
  upsertClientMeta('name', 'description', description);
  upsertClientMeta('property', 'og:type', options.ogType || 'website');
  upsertClientMeta('property', 'og:url', canonicalUrl);
  upsertClientMeta('property', 'og:title', nextTitle);
  upsertClientMeta('property', 'og:description', description);
  upsertClientMeta('property', 'og:image', absoluteImageUrl);
  upsertClientMeta('property', 'og:image:width', DEFAULT_OG_IMAGE_WIDTH);
  upsertClientMeta('property', 'og:image:height', DEFAULT_OG_IMAGE_HEIGHT);
  upsertClientMeta('property', 'og:image:alt', options.ogImageAlt || DEFAULT_OG_IMAGE_ALT);
  upsertClientMeta('name', 'twitter:title', nextTitle);
  upsertClientMeta('name', 'twitter:description', description);
  upsertClientMeta('name', 'twitter:image', absoluteImageUrl);
  upsertClientMeta('name', 'twitter:image:alt', options.ogImageAlt || DEFAULT_OG_IMAGE_ALT);

  upsertClientJsonLd(
    'camellia-onlinestore-schema',
    buildOnlineStoreSchema({
      baseUrl: rootUrl,
      name: siteName,
      description: DEFAULT_SEO_DESCRIPTION
    })
  );
  upsertClientJsonLd('camellia-website-schema', buildWebSiteSchema(rootUrl, siteName));
  upsertClientJsonLd('camellia-organization-schema', buildOrganizationSchema(rootUrl, siteName));

  const dynamicIds = [
    'camellia-breadcrumb-schema',
    'camellia-itemlist-schema',
    'camellia-product-schema',
    'camellia-faq-schema'
  ];
  const providedIds = new Set((options.extraSchemas || []).map((s) => s.id));
  for (const dynId of dynamicIds) {
    if (!providedIds.has(dynId)) {
      upsertClientJsonLd(dynId, null);
    }
  }
  if (options.extraSchemas) {
    for (const extra of options.extraSchemas) {
      upsertClientJsonLd(extra.id, extra.data);
    }
  }
}

export const SEO_META_CONSTANTS = {
  catalogProductCount: CATALOG_PRODUCT_COUNT,
  partnerStoreCount: PARTNER_STORE_COUNT,
  activeCategoryCount: ACTIVE_CATEGORIES.length
};
