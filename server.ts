import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { serverConfig } from './server/config.ts';
import {
  affiliateConfigUpdateSchema,
  apiRateLimiter,
  catalogQuerySchema,
  clickInputSchema,
  createCorsMiddleware,
  createHelmetMiddleware,
  enforceHttpsInProduction,
  eventInputSchema,
  internalControlSchema,
  internalRateLimiter,
  isAuthorizedInternalRequest,
  isSafeOutboundGeoIpUrl,
  profileDeleteSchema,
  recommendationsInputSchema,
  sanitizedErrorHandler
} from './server/middleware/security.ts';
import {
  DEFAULT_STOREFRONT,
  type StorefrontConfig,
  sanitizeStorefrontConfig,
  executeBackendSiteControl
} from './server/siteController.ts';
import {
  resolveCartPartnerUrl,
  resolvePartnerProductUrl,
  resolveStorefrontAffiliateConfig,
  type StorefrontAffiliateOverride
} from './server/affiliateConfig.ts';
import {
  applyPriceAndBadgeOverride,
  enrichProductCategoryMetadata,
  mergeProductWithOverride
} from './src/utils/categoryMapping.ts';
import {
  CLOTHXTRA_AFFILIATE_URL,
  CURATED_CATALOG_RECORDS,
  FABRILIFE_AFFILIATE_URL,
  ILLIN_AFFILIATE_URL,
  RELEVA_HOME_URL,
  SHOPINSHOP_AFFILIATE_URL,
  SHOPZ_REF_BASE,
  STARTECH_AFFILIATE_URL,
  TECHDEAL_AFFILIATE_URL,
  parseShopzCsvRecords,
  type CatalogRecord
} from './src/data/catalogRecords.ts';
import {
  DEFAULT_ALIEXPRESS_EVENT_PROMOS,
  parseEventPromotionCsv,
  type EventPromoCreative
} from './src/utils/eventPromotionsCsv.ts';
import {
  REGION_ORDER,
  REGION_PROFILES,
  type CurrencyCode,
  type PartnerStoreOrigin,
  type VisitorRegionCode
} from './src/utils/regionProfile.ts';
import {
  BUYING_NEED_META,
  computeRecommendations,
  type BuyingNeed,
  type InteractionSignals
} from './src/utils/recommendations.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSeoMetadataIntoHtml,
  parseRouteFromLocation,
  resolveRequestOrigin
} from './src/utils/seoSchema.ts';
import { normalizeTenantId, resolveRequestTenantId } from './src/utils/apiClient.ts';

const PORT = serverConfig.port;
const IS_PROD = serverConfig.isProd;
const ROOT_DIR = process.cwd();
const WORKSPACE_DATA_DIR = path.join(ROOT_DIR, 'data');
const TMP_DATA_DIR = path.join(os.tmpdir(), 'camellia-shop-data');
const SHOPZ_CSV_FILE = path.join(
  ROOT_DIR,
  'public',
  'assets',
  'aistudio',
  'my-affiliate-links-mahbubur-rahman-shahin_937a8a27.csv'
);
const EVENT_PROMOS_CSV_FILE = path.join(
  ROOT_DIR,
  'public',
  'assets',
  'aistudio',
  'event_promotion_830ab32c.csv'
);

interface AnonymousProfileRecord extends InteractionSignals {
  updatedAt: string;
}

interface StoreDb {
  clicks: Record<string, number>;
  profiles: Record<string, AnonymousProfileRecord>;
  storefront: StorefrontConfig;
  tenants?: Record<string, StorefrontConfig>;
}

const DEFAULT_DB: StoreDb = {
  clicks: {},
  profiles: {},
  storefront: DEFAULT_STOREFRONT,
  tenants: {}
};

const MAX_STORED_PROFILES = 200;
const MAX_RECENT_PRODUCTS = 25;

let activeDbFile: string | null = null;
let memoryDb: StoreDb = {
  clicks: {},
  profiles: {},
  storefront: DEFAULT_STOREFRONT,
  tenants: {}
};
let dbWriteQueue: Promise<void> = Promise.resolve();

function sanitizeCounterMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = k.trim().slice(0, 64);
    if (cleanKey && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      out[cleanKey] = Math.min(10000, Math.floor(v));
    }
  }
  return out;
}

function sanitizeProfiles(raw: unknown): Record<string, AnonymousProfileRecord> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, AnonymousProfileRecord> = {};
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, MAX_STORED_PROFILES);
  for (const [sessionId, value] of entries) {
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(sessionId)) continue;
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    const obj = value as Partial<AnonymousProfileRecord>;
    out[sessionId] = {
      categoryCounts: sanitizeCounterMap(obj.categoryCounts),
      storeCounts: sanitizeCounterMap(obj.storeCounts),
      recentProductIds: Array.isArray(obj.recentProductIds)
        ? obj.recentProductIds
            .filter((id): id is string => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id))
            .slice(0, MAX_RECENT_PRODUCTS)
        : [],
      updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString()
    };
  }
  return out;
}

async function resolveWritableDbFile(): Promise<string | null> {
  if (activeDbFile) return activeDbFile;
  for (const dir of [WORKSPACE_DATA_DIR, TMP_DATA_DIR]) {
    try {
      await fs.mkdir(dir, { recursive: true });
      const candidate = path.join(dir, 'store.json');
      await fs.access(dir, fs.constants.W_OK);
      activeDbFile = candidate;
      return candidate;
    } catch {
      // Try next directory
    }
  }
  return null;
}

function sanitizeTenants(raw: unknown): Record<string, StorefrontConfig> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, StorefrontConfig> = {};
  for (const [tenantKey, value] of Object.entries(raw as Record<string, unknown>).slice(0, 50)) {
    const cleanTenant = normalizeTenantId(tenantKey);
    if (cleanTenant === 'default') continue;
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    out[cleanTenant] = sanitizeStorefrontConfig(value as Partial<StorefrontConfig>);
  }
  return out;
}

function resolveTenantId(req: Request): string {
  return resolveRequestTenantId({
    url: req.originalUrl || req.url,
    query: req.query as Record<string, unknown>,
    headers: req.headers
  });
}

function getTenantStorefront(db: StoreDb, tenantId: string): StorefrontConfig {
  if (tenantId !== 'default' && db.tenants?.[tenantId]) {
    return db.tenants[tenantId];
  }
  return db.storefront;
}

async function ensureDb(): Promise<StoreDb> {
  const dbFile = await resolveWritableDbFile();
  if (!dbFile) return memoryDb;

  try {
    const raw = await fs.readFile(dbFile, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreDb>;
    const normalizedStorefront = sanitizeStorefrontConfig(parsed.storefront);
    const loaded: StoreDb = {
      clicks: sanitizeCounterMap(parsed.clicks),
      profiles: sanitizeProfiles(parsed.profiles),
      storefront: normalizedStorefront,
      tenants: sanitizeTenants(parsed.tenants)
    };
    const needsUpgrade =
      !parsed.storefront ||
      !parsed.storefront.affiliateConfig ||
      !parsed.storefront.seoDescription ||
      !parsed.storefront.checkoutNotice;
    if (needsUpgrade) {
      await fs.writeFile(dbFile, JSON.stringify(loaded, null, 2), 'utf-8').catch(() => {});
    }
    memoryDb = loaded;
    return loaded;
  } catch {
    try {
      await fs.writeFile(dbFile, JSON.stringify(memoryDb, null, 2), 'utf-8');
    } catch {
      // Keep in-memory state if write fails
    }
    return memoryDb;
  }
}

function withDbLock<T>(fn: (db: StoreDb) => Promise<{ db: StoreDb; result: T }>): Promise<T> {
  const next = dbWriteQueue.then(async () => {
    const current = await ensureDb();
    const { db: updated, result } = await fn(current);
    memoryDb = updated;
    const dbFile = await resolveWritableDbFile();
    if (dbFile) {
      try {
        await fs.writeFile(dbFile, JSON.stringify(updated, null, 2), 'utf-8');
      } catch {
        // Keep in-memory state updated even if disk write fails
      }
    }
    return result;
  });
  dbWriteQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

// Security auth, constant-time token comparison, and rate limiters are imported from ./server/middleware/security.ts

// Live FX rates cache (1 hour TTL)
interface RatesCache {
  rates: Record<CurrencyCode, number>;
  updatedAt: string;
  fetchedAtMs: number;
}

const DEFAULT_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  BDT: 121.5,
  INR: 84.5
};

let ratesCache: RatesCache | null = null;
const RATES_TTL_MS = 60 * 60 * 1000;

async function getLiveUsdRates(): Promise<{
  rates: Record<CurrencyCode, number>;
  updatedAt: string;
  live: boolean;
  disclaimer: string;
}> {
  const disclaimer =
    'Converted amounts are approximate estimates. Partners set final live prices, currencies, shipping fees, and taxes.';
  const now = Date.now();
  if (ratesCache && now - ratesCache.fetchedAtMs < RATES_TTL_MS) {
    return {
      rates: ratesCache.rates,
      updatedAt: ratesCache.updatedAt,
      live: true,
      disclaimer
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    clearTimeout(timer);

    if (res.ok) {
      const payload = (await res.json()) as {
        result?: string;
        time_last_update_utc?: string;
        rates?: Record<string, number>;
      };
      if (payload.result === 'success' && payload.rates) {
        const filtered: Record<CurrencyCode, number> = {
          USD: 1,
          EUR: Number(payload.rates.EUR) || DEFAULT_RATES.EUR,
          GBP: Number(payload.rates.GBP) || DEFAULT_RATES.GBP,
          BDT: Number(payload.rates.BDT) || DEFAULT_RATES.BDT,
          INR: Number(payload.rates.INR) || DEFAULT_RATES.INR
        };
        const updatedAt = payload.time_last_update_utc || new Date().toISOString();
        ratesCache = { rates: filtered, updatedAt, fetchedAtMs: now };
        return { rates: filtered, updatedAt, live: true, disclaimer };
      }
    }
  } catch {
    // Fall back cleanly if upstream FX endpoint is unreachable
  }

  if (ratesCache) {
    return {
      rates: ratesCache.rates,
      updatedAt: ratesCache.updatedAt,
      live: true,
      disclaimer
    };
  }

  return {
    rates: DEFAULT_RATES,
    updatedAt: new Date().toISOString(),
    live: false,
    disclaimer
  };
}

// Live Gravatar owner credit cache (1 hour TTL)
interface OwnerCredit {
  displayName: string;
  email: string;
  gravatarUrl: string;
}

let ownerCache: { profile: OwnerCredit; fetchedAtMs: number } | null = null;

const DEFAULT_OWNER_CREDIT: OwnerCredit = {
  displayName: 'M R S',
  email: 'mr216873@gmail.com',
  gravatarUrl: 'https://gravatar.com/mrxshahin'
};

async function getLiveOwnerCredit(): Promise<OwnerCredit> {
  const now = Date.now();
  if (ownerCache && now - ownerCache.fetchedAtMs < RATES_TTL_MS) {
    return ownerCache.profile;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://gravatar.com/mrxshahin.json', {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        entry?: Array<{
          displayName?: string;
          profileUrl?: string;
          emails?: Array<{ value?: string; primary?: string }>;
        }>;
      };
      const entry = json.entry?.[0];
      if (entry) {
        const primaryEmail =
          entry.emails?.find((e) => e.primary === 'true')?.value ||
          entry.emails?.[0]?.value ||
          DEFAULT_OWNER_CREDIT.email;

        const profile: OwnerCredit = {
          displayName: entry.displayName || DEFAULT_OWNER_CREDIT.displayName,
          email: primaryEmail,
          gravatarUrl: entry.profileUrl || DEFAULT_OWNER_CREDIT.gravatarUrl
        };

        ownerCache = { profile, fetchedAtMs: now };
        return profile;
      }
    }
  } catch {
    // Fallback to verified owner snapshot
  }

  return DEFAULT_OWNER_CREDIT;
}

let cachedCsvRecords: CatalogRecord[] | null = null;
let cachedEventPromos: EventPromoCreative[] | null = null;

async function getFullCatalogRecords(bdtRate = 121.5): Promise<CatalogRecord[]> {
  if (!cachedCsvRecords) {
    try {
      const csvText = await fs.readFile(SHOPZ_CSV_FILE, 'utf-8');
      cachedCsvRecords = parseShopzCsvRecords(csvText, bdtRate);
    } catch {
      cachedCsvRecords = [];
    }
  }

  const existingUrls = new Set(CURATED_CATALOG_RECORDS.map((r) => r.affiliateUrl.toLowerCase()));
  const dedupedCsv = cachedCsvRecords.filter(
    (r) => !existingUrls.has(r.affiliateUrl.toLowerCase())
  );
  return [...CURATED_CATALOG_RECORDS, ...dedupedCsv];
}

async function getEventPromotions(): Promise<EventPromoCreative[]> {
  if (!cachedEventPromos) {
    try {
      const csvText = await fs.readFile(EVENT_PROMOS_CSV_FILE, 'utf-8');
      const parsed = parseEventPromotionCsv(csvText);
      cachedEventPromos = parsed.length > 0 ? parsed : DEFAULT_ALIEXPRESS_EVENT_PROMOS;
    } catch {
      cachedEventPromos = DEFAULT_ALIEXPRESS_EVENT_PROMOS;
    }
  }
  return cachedEventPromos;
}

const EU_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR',
  'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE', 'CH', 'NO', 'IS'
]);

const APAC_COUNTRIES = new Set([
  'SG', 'MY', 'ID', 'TH', 'PH', 'VN', 'JP', 'KR', 'AU', 'NZ', 'TW', 'HK',
  'LK', 'NP', 'PK', 'MV'
]);

const MENA_COUNTRIES = new Set([
  'AE', 'SA', 'QA', 'KW', 'OM', 'BH', 'EG', 'MA', 'JO', 'TN', 'DZ', 'LB', 'TR'
]);

function mapCountryToRegion(cc: string): {
  regionCode: VisitorRegionCode;
  recommendedCurrency: CurrencyCode;
} {
  if (cc === 'BD') return { regionCode: 'BD', recommendedCurrency: 'BDT' };
  if (cc === 'IN') return { regionCode: 'IN', recommendedCurrency: 'INR' };
  if (cc === 'GB' || cc === 'UK') return { regionCode: 'GB', recommendedCurrency: 'GBP' };
  if (EU_COUNTRIES.has(cc)) return { regionCode: 'EU', recommendedCurrency: 'EUR' };
  if (APAC_COUNTRIES.has(cc)) return { regionCode: 'APAC', recommendedCurrency: 'USD' };
  if (MENA_COUNTRIES.has(cc)) return { regionCode: 'MENA', recommendedCurrency: 'USD' };
  if (cc === 'US' || cc === 'CA') return { regionCode: 'US', recommendedCurrency: 'USD' };
  return { regionCode: 'GLOBAL', recommendedCurrency: 'USD' };
}

async function lookupGeoIpCountryIfConfigured(req: Request): Promise<string> {
  const template = serverConfig.geoipProviderUrl;
  if (!template || !isSafeOutboundGeoIpUrl(template)) return '';

  const forwardedFor = req.headers['x-forwarded-for'];
  const firstForwarded = Array.isArray(forwardedFor)
    ? forwardedFor[0]
    : typeof forwardedFor === 'string'
    ? forwardedFor.split(',')[0]?.trim()
    : '';
  const clientIp = firstForwarded || req.ip || req.socket.remoteAddress || '';
  if (
    !clientIp ||
    clientIp === '127.0.0.1' ||
    clientIp === '::1' ||
    clientIp.startsWith('::ffff:127.') ||
    clientIp.startsWith('10.') ||
    clientIp.startsWith('192.168.')
  ) {
    return '';
  }

  try {
    const endpoint = template.includes('{ip}')
      ? template.replace('{ip}', encodeURIComponent(clientIp))
      : `${template}${template.includes('?') ? '&' : '?'}ip=${encodeURIComponent(clientIp)}`;

    if (!isSafeOutboundGeoIpUrl(endpoint)) return '';

    const headers: Record<string, string> = { Accept: 'application/json' };
    const apiKey = serverConfig.geoipApiKey;
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(endpoint, { signal: controller.signal, headers });
    clearTimeout(timer);
    if (!res.ok) return '';

    const payload = (await res.json()) as Record<string, unknown>;
    const raw =
      payload.country_code || payload.countryCode || payload.country || payload.isoCode;
    if (typeof raw === 'string') {
      const clean = raw.trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(clean) && clean !== 'XX' && clean !== 'ZZ') {
        return clean;
      }
    }
  } catch {
    // Non-blocking fallback to headers/locale
  }

  return '';
}

async function detectNetworkRegion(req: Request): Promise<{
  regionCode: VisitorRegionCode;
  countryCode: string;
  recommendedCurrency: CurrencyCode;
  source: 'network' | 'geoip' | 'locale' | 'default';
  note: string;
}> {
  const headerCandidates = [
    req.headers['x-appengine-country'],
    req.headers['cf-ipcountry'],
    req.headers['x-vercel-ip-country'],
    req.headers['cloudfront-viewer-country'],
    req.headers['x-geo-country'],
    req.headers['fastly-geo-country']
  ];

  let countryCode = '';
  for (const raw of headerCandidates) {
    const val = Array.isArray(raw) ? raw[0] : raw;
    if (typeof val === 'string') {
      const clean = val.trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(clean) && clean !== 'XX' && clean !== 'T1' && clean !== 'ZZ') {
        countryCode = clean;
        break;
      }
    }
  }

  if (countryCode) {
    return {
      ...mapCountryToRegion(countryCode),
      countryCode,
      source: 'network',
      note: 'Estimated from trusted CDN/hosting country header. Never used for authorization.'
    };
  }

  const geoCountry = await lookupGeoIpCountryIfConfigured(req);
  if (geoCountry) {
    return {
      ...mapCountryToRegion(geoCountry),
      countryCode: geoCountry,
      source: 'geoip',
      note: 'Estimated via configured server-side GeoIP lookup without storing raw IP addresses.'
    };
  }

  const acceptLang = String(req.headers['accept-language'] || '').toLowerCase();
  if (acceptLang.includes('bn-bd') || acceptLang.includes('en-bd') || /^bn\b/.test(acceptLang)) {
    return {
      regionCode: 'BD',
      countryCode: 'BD',
      recommendedCurrency: 'BDT',
      source: 'locale',
      note: 'Estimated from browser Accept-Language preference.'
    };
  }
  if (acceptLang.includes('-in') || /^(hi|ta|te|kn|ml|mr|gu)\b/.test(acceptLang)) {
    return {
      regionCode: 'IN',
      countryCode: 'IN',
      recommendedCurrency: 'INR',
      source: 'locale',
      note: 'Estimated from browser Accept-Language preference.'
    };
  }
  if (acceptLang.includes('en-gb')) {
    return {
      regionCode: 'GB',
      countryCode: 'GB',
      recommendedCurrency: 'GBP',
      source: 'locale',
      note: 'Estimated from browser Accept-Language preference.'
    };
  }
  const euroLangMatch = acceptLang.match(
    /\b(de|fr|it|es|nl|pt|pl|sv|da|fi)-(de|fr|it|es|nl|pt|pl|se|dk|fi|at|be|ch)\b/
  );
  if (euroLangMatch) {
    return {
      regionCode: 'EU',
      countryCode: euroLangMatch[2].toUpperCase(),
      recommendedCurrency: 'EUR',
      source: 'locale',
      note: 'Estimated from browser Accept-Language preference.'
    };
  }
  if (/-(au|sg|jp|kr|my|id|ph|th|vn|nz)\b/.test(acceptLang)) {
    return {
      regionCode: 'APAC',
      countryCode: '',
      recommendedCurrency: 'USD',
      source: 'locale',
      note: 'Estimated from browser Accept-Language preference.'
    };
  }
  if (/-(ae|sa|eg|qa|kw|om|bh|ma|jo)\b/.test(acceptLang) || /^ar\b/.test(acceptLang)) {
    return {
      regionCode: 'MENA',
      countryCode: '',
      recommendedCurrency: 'USD',
      source: 'locale',
      note: 'Estimated from browser Accept-Language preference.'
    };
  }
  if (acceptLang.includes('en-us') || acceptLang.includes('en-ca')) {
    return {
      regionCode: 'US',
      countryCode: 'US',
      recommendedCurrency: 'USD',
      source: 'locale',
      note: 'Estimated from browser Accept-Language preference.'
    };
  }

  return {
    regionCode: 'GLOBAL',
    countryCode: '',
    recommendedCurrency: 'USD',
    source: 'default',
    note: 'Default Global view; select your shopping region manually anytime.'
  };
}

function isValidRegionCode(value: unknown): value is VisitorRegionCode {
  return typeof value === 'string' && value in REGION_PROFILES;
}

function isValidNeed(value: unknown): value is BuyingNeed {
  return typeof value === 'string' && value in BUYING_NEED_META;
}

const VALID_STORES = new Set<PartnerStoreOrigin>([
  'Amazon',
  'AliExpress',
  'Shopz BD',
  'Star Tech',
  'TechDeal BD',
  'Releva BD',
  'Illin BD',
  'Shop in Shop',
  'Clothxtra',
  'Fabrilife'
]);

async function startServer() {
  await ensureDb();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const CORS_VARY_HEADER = 'Origin, X-Tenant-Id, X-Storefront-Id';
  const CORS_ALLOWED_HEADERS = 'Content-Type,Authorization,X-Tenant-Id,X-Storefront-Id';

  app.use(enforceHttpsInProduction);
  app.use(createHelmetMiddleware());
  app.use(
    createCorsMiddleware({
      varyHeader: CORS_VARY_HEADER,
      allowedHeaders: CORS_ALLOWED_HEADERS
    })
  );

  app.use('/api/internal', internalRateLimiter);
  app.use('/api', apiRateLimiter);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', async (_req, res) => {
    const [db, catalog, promos] = await Promise.all([
      ensureDb(),
      getFullCatalogRecords(),
      getEventPromotions()
    ]);
    const affiliateConfig = resolveStorefrontAffiliateConfig(db.storefront.affiliateConfig);
    res.json({
      status: 'ok',
      service: 'camellia-shop',
      catalogCount: catalog.length,
      promotionsCount: promos.length,
      aliexpressConfigured: affiliateConfig.aliexpress.enabled,
      storesSupported: Array.from(VALID_STORES),
      regionsSupported: REGION_ORDER,
      persistence: {
        mode: 'local-json-ephemeral',
        durableAcrossRestarts: false,
        firestoreConfigured: false,
        note: 'Local JSON storage is non-durable across Cloud Run / container restarts; configure Firestore for durable multi-instance persistence.'
      },
      timestamp: new Date().toISOString()
    });
  });

  app.get('/api/region', async (req, res) => {
    const detected = await detectNetworkRegion(req);
    res.json(detected);
  });

  app.get('/api/rates', async (_req, res) => {
    const data = await getLiveUsdRates();
    res.json(data);
  });

  app.get('/api/owner', async (_req, res) => {
    const profile = await getLiveOwnerCredit();
    res.json(profile);
  });

  app.get('/api/affiliate/config', async (req, res) => {
    const [db, promos] = await Promise.all([ensureDb(), getEventPromotions()]);
    const tenantId = resolveTenantId(req);
    const storefront = getTenantStorefront(db, tenantId);
    const resolved = resolveStorefrontAffiliateConfig(storefront.affiliateConfig);
    res.json({
      tenantId,
      aliexpress: resolved.aliexpress,
      amazon: resolved.amazon,
      promotionsCount: promos.length,
      partnerStores: {
        aliexpress: resolved.aliexpress,
        amazon: resolved.amazon,
        shopzBd: { portalUrl: SHOPZ_REF_BASE },
        starTech: { portalUrl: STARTECH_AFFILIATE_URL },
        techDealBd: { portalUrl: TECHDEAL_AFFILIATE_URL },
        relevaBd: { portalUrl: RELEVA_HOME_URL },
        illinBd: { portalUrl: ILLIN_AFFILIATE_URL },
        shopInShop: { portalUrl: SHOPINSHOP_AFFILIATE_URL },
        clothxtra: { portalUrl: CLOTHXTRA_AFFILIATE_URL },
        fabrilife: { portalUrl: FABRILIFE_AFFILIATE_URL }
      }
    });
  });

  app.get('/api/storefront', async (req, res) => {
    const db = await ensureDb();
    const tenantId = resolveTenantId(req);
    const storefront = getTenantStorefront(db, tenantId);
    const resolved = resolveStorefrontAffiliateConfig(storefront.affiliateConfig);
    res.json({
      ...storefront,
      tenantId,
      affiliateConfig: resolved,
      partnerStores: {
        aliexpress: {
          name: resolved.aliexpress.partner,
          enabled: resolved.aliexpress.enabled,
          portalUrl: resolved.aliexpress.portalUrl,
          eventUrl: resolved.aliexpress.eventUrl,
          squareEventUrl: resolved.aliexpress.squareEventUrl,
          categories: resolved.aliexpress.categories
        }
      }
    });
  });

  app.get('/api/promotions', async (req, res) => {
    const [db, promos] = await Promise.all([ensureDb(), getEventPromotions()]);
    const tenantId = resolveTenantId(req);
    const storefront = getTenantStorefront(db, tenantId);
    const aliexpress = resolveStorefrontAffiliateConfig(storefront.affiliateConfig).aliexpress;
    res.json({
      tenantId,
      partner: aliexpress.partner,
      enabled: aliexpress.enabled,
      primaryEventUrl: aliexpress.eventUrl,
      squareEventUrl: aliexpress.squareEventUrl,
      count: promos.length,
      items: promos
    });
  });

  app.get('/api/catalog', async (req, res) => {
    const [db, ratesData] = await Promise.all([ensureDb(), getLiveUsdRates()]);
    const tenantId = resolveTenantId(req);
    const storefront = getTenantStorefront(db, tenantId);
    const resolvedAffiliate = resolveStorefrontAffiliateConfig(storefront.affiliateConfig);
    const customMap = new Map((storefront.customProducts || []).map((p) => [p.id, p]));
    const hiddenSet = new Set(storefront.hiddenProductIds || []);
    const priceOverrides = storefront.priceOverrides || {};

    const baseRecords = (await getFullCatalogRecords(ratesData.rates.BDT))
      .filter((item) => !hiddenSet.has(item.id))
      .map((item) => {
        const custom = customMap.get(item.id);
        const merged = custom
          ? mergeProductWithOverride(
              {
                ...item,
                mainImage: item.externalImageUrl || item.fallbackImage || ''
              },
              custom
            )
          : item;
        const mergedMainImage =
          'mainImage' in merged && typeof merged.mainImage === 'string' ? merged.mainImage : '';
        const withImage = {
          ...merged,
          ...(mergedMainImage && mergedMainImage.startsWith('https://')
            ? { externalImageUrl: mergedMainImage }
            : {}),
          affiliateUrl: resolveCartPartnerUrl({
            itemId: merged.id,
            fallbackUrl: merged.affiliateUrl,
            originStore: merged.originStore,
            asin: merged.asin,
            urlKind: merged.urlKind,
            affiliateConfig: resolvedAffiliate
          })
        };
        return applyPriceAndBadgeOverride(withImage, priceOverrides[item.id]);
      });

    const knownIds = new Set(baseRecords.map((r) => r.id));
    const extraCustomRecords = (storefront.customProducts || [])
      .filter((p) => !knownIds.has(p.id) && !hiddenSet.has(p.id))
      .map((p) => {
        const enrichedMeta = enrichProductCategoryMetadata({
          rawCategory: p.category,
          title: p.title,
          department: p.department,
          originStore: p.originStore
        });
        const mergedCustom = mergeProductWithOverride(
          {
            ...p,
            category: enrichedMeta.category,
            department: enrichedMeta.department,
            sourceType: 'linked-shop' as const,
            priceStatus: p.price > 0 ? ('reference' as const) : ('live-at-partner' as const),
            urlKind: 'product' as const,
            imageKey: 'heroWorkspace' as const,
            secondaryImageKey: 'growthBundle' as const,
            externalImageUrl: p.mainImage || p.fallbackImage || undefined,
            imageIsIllustrative: false,
            tags: [enrichedMeta.category.toLowerCase(), p.brand.toLowerCase()]
          },
          p
        );
        return applyPriceAndBadgeOverride(
          {
            ...mergedCustom,
            externalImageUrl: mergedCustom.mainImage || mergedCustom.fallbackImage || undefined,
            affiliateUrl: resolveCartPartnerUrl({
              itemId: mergedCustom.id,
              fallbackUrl: mergedCustom.affiliateUrl,
              originStore: mergedCustom.originStore,
              asin: mergedCustom.asin,
              urlKind: 'product',
              affiliateConfig: resolvedAffiliate
            })
          },
          priceOverrides[p.id]
        );
      });

    const records = [...extraCustomRecords, ...baseRecords];
    const queryParsed = catalogQuerySchema.safeParse(req.query);
    if (!queryParsed.success) {
      res.status(400).json({ error: 'Invalid catalog filter parameters.' });
      return;
    }
    const { store, category } = queryParsed.data;
    const q = queryParsed.data.q.toLowerCase();

    const filtered = records.filter((item) => {
      if (store && store !== 'all' && item.originStore !== store) return false;
      if (
        category &&
        category !== 'All Departments (Mega Store)' &&
        item.category !== category &&
        item.department !== category
      ) {
        return false;
      }
      if (q) {
        const csvCat = 'csvCategory' in item && typeof item.csvCategory === 'string' ? item.csvCategory : '';
        const hay = `${item.title} ${item.brand} ${item.category} ${csvCat} ${item.asin || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    res.json({
      tenantId,
      count: filtered.length,
      totalCount: records.length,
      priceDisclaimer:
        'Historical CSV prices are reference snapshots only; live pricing, stock, shipping, and returns are determined on the partner store.',
      items: filtered
    });
  });

  const handleRecommendations = async (req: Request, res: Response) => {
    const rawSource = req.method === 'POST' ? (req.body as Record<string, unknown>) : req.query;
    const parsedInput = recommendationsInputSchema.safeParse(rawSource || {});
    if (!parsedInput.success) {
      res.status(400).json({
        error:
          parsedInput.error.issues[0]?.message ||
          'budgetUsd must be a finite number between 0 and 50000.'
      });
      return;
    }

    const detected = await detectNetworkRegion(req);
    const region: VisitorRegionCode = isValidRegionCode(parsedInput.data.region)
      ? parsedInput.data.region
      : detected.regionCode;

    const need: BuyingNeed = isValidNeed(parsedInput.data.need) ? parsedInput.data.need : 'balanced';
    const rawBudget = parsedInput.data.budgetUsd;

    const rawPreferredStore = parsedInput.data.preferredStore || 'all';
    const preferredStore: PartnerStoreOrigin | 'all' = VALID_STORES.has(
      rawPreferredStore as PartnerStoreOrigin
    )
      ? (rawPreferredStore as PartnerStoreOrigin)
      : 'all';

    const limit = parsedInput.data.limit;

    const sessionId =
      parsedInput.data.sessionId && /^[a-zA-Z0-9_-]{8,64}$/.test(parsedInput.data.sessionId)
        ? parsedInput.data.sessionId
        : '';

    const db = await ensureDb();
    const tenantId = resolveTenantId(req);
    const storefront = getTenantStorefront(db, tenantId);
    const resolvedAffiliate = resolveStorefrontAffiliateConfig(storefront.affiliateConfig);
    const interactions: InteractionSignals =
      sessionId && db.profiles[sessionId]
        ? db.profiles[sessionId]
        : { categoryCounts: {}, storeCounts: {}, recentProductIds: [] };

    const ratesData = await getLiveUsdRates();
    const catalog = await getFullCatalogRecords(ratesData.rates.BDT);

    const results = computeRecommendations({
      catalog,
      region,
      buyingGuide: {
        need,
        budgetUsd: rawBudget && rawBudget > 0 ? rawBudget : null,
        preferredStore
      },
      interactions,
      rates: ratesData.rates,
      limit
    });

    res.json({
      tenantId,
      region,
      regionProfile: REGION_PROFILES[region],
      buyingGuide: {
        need,
        budgetUsd: rawBudget && rawBudget > 0 ? rawBudget : null,
        preferredStore
      },
      personalizedWithProfile: Boolean(sessionId && db.profiles[sessionId]),
      recommendations: results.map((r) => ({
        id: r.item.id,
        title: r.item.title,
        originStore: r.item.originStore,
        category: r.item.category,
        price: r.item.price,
        nativePrice: r.item.nativePrice,
        nativeCurrency: r.item.nativeCurrency,
        priceStatus: r.item.priceStatus,
        affiliateUrl: resolvePartnerProductUrl({
          rawUrl: r.item.affiliateUrl,
          originStore: r.item.originStore,
          asin: r.item.asin,
          productId: r.item.id,
          urlKind: r.item.urlKind,
          affiliateConfig: resolvedAffiliate
        }),
        score: r.score,
        reasons: r.reasons,
        whyRecommended: r.whyRecommended
      }))
    });
  };

  app.get('/api/recommendations', handleRecommendations);
  app.post('/api/recommendations', handleRecommendations);
  app.get('/api/buying-guide', handleRecommendations);
  app.post('/api/buying-guide', handleRecommendations);

  app.post('/api/events', async (req, res) => {
    const parsedEvent = eventInputSchema.safeParse(req.body);
    if (!parsedEvent.success) {
      res.status(400).json({
        error:
          'Invalid event payload. Allowed eventType: view_category, view_store, save_item, outbound_click, buying_guide'
      });
      return;
    }

    const { eventType } = parsedEvent.data;
    const sessionId =
      parsedEvent.data.sessionId && /^[a-zA-Z0-9_-]{8,64}$/.test(parsedEvent.data.sessionId)
        ? parsedEvent.data.sessionId
        : '';

    const category = parsedEvent.data.category ? parsedEvent.data.category.slice(0, 64) : '';
    const store =
      parsedEvent.data.store && VALID_STORES.has(parsedEvent.data.store as PartnerStoreOrigin)
        ? parsedEvent.data.store
        : '';
    const productId =
      parsedEvent.data.productId && /^[a-zA-Z0-9_-]{1,80}$/.test(parsedEvent.data.productId)
        ? parsedEvent.data.productId
        : '';

    // Never accept or store raw search queries or raw IP addresses
    await withDbLock(async (db) => {
      if (eventType === 'outbound_click') {
        const key = productId || store || 'outbound';
        db.clicks[key] = (db.clicks[key] || 0) + 1;
      }

      if (sessionId) {
        const existing = db.profiles[sessionId] || {
          categoryCounts: {},
          storeCounts: {},
          recentProductIds: [],
          updatedAt: new Date().toISOString()
        };
        if (category && category !== 'All Departments (Mega Store)') {
          existing.categoryCounts[category] = Math.min(
            500,
            (existing.categoryCounts[category] || 0) + 1
          );
        }
        if (store) {
          existing.storeCounts[store] = Math.min(500, (existing.storeCounts[store] || 0) + 1);
        }
        if (productId) {
          existing.recentProductIds = [
            productId,
            ...existing.recentProductIds.filter((id) => id !== productId)
          ].slice(0, MAX_RECENT_PRODUCTS);
        }
        existing.updatedAt = new Date().toISOString();

        // Bound total profiles in local JSON fallback
        const keys = Object.keys(db.profiles);
        if (!db.profiles[sessionId] && keys.length >= MAX_STORED_PROFILES) {
          const oldest = keys.sort(
            (a, b) =>
              new Date(db.profiles[a].updatedAt).getTime() -
              new Date(db.profiles[b].updatedAt).getTime()
          )[0];
          if (oldest) delete db.profiles[oldest];
        }
        db.profiles[sessionId] = existing;
      }

      return { db, result: undefined };
    });

    res.status(202).json({ accepted: true, storedAnonymized: Boolean(sessionId) });
  });

  app.delete('/api/profile', async (req, res) => {
    const querySession = typeof req.query.sessionId === 'string' ? req.query.sessionId : '';
    const bodySession =
      req.body && typeof (req.body as { sessionId?: unknown }).sessionId === 'string'
        ? (req.body as { sessionId: string }).sessionId
        : '';
    const parsedProfile = profileDeleteSchema.safeParse({
      sessionId: (querySession || bodySession).trim()
    });

    if (!parsedProfile.success) {
      res.status(400).json({ error: 'Valid anonymous sessionId is required to clear profile.' });
      return;
    }

    const { sessionId } = parsedProfile.data;
    const removed = await withDbLock(async (db) => {
      const existed = Boolean(db.profiles[sessionId]);
      delete db.profiles[sessionId];
      return { db, result: existed };
    });

    res.json({ cleared: true, existed: removed });
  });

  app.post('/api/clicks', async (req, res) => {
    const parsedClick = clickInputSchema.safeParse(req.body || {});
    const rawKey = parsedClick.success ? parsedClick.data.targetId || '' : '';
    const key = /^[a-zA-Z0-9_-]{1,80}$/.test(rawKey) ? rawKey : 'outbound';
    const count = await withDbLock(async (db) => {
      db.clicks[key] = (db.clicks[key] || 0) + 1;
      return { db, result: db.clicks[key] };
    });
    res.json({ count });
  });

  app.put('/api/internal/affiliate-config', async (req, res) => {
    if (!isAuthorizedInternalRequest(req)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const parsedBody = affiliateConfigUpdateSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ error: 'Valid affiliateConfig object is required.' });
      return;
    }

    const body = parsedBody.data;
    const tenantId = resolveRequestTenantId({
      bodyTenantId: body.tenantId,
      url: req.originalUrl || req.url,
      query: req.query as Record<string, unknown>,
      headers: req.headers
    });

    const updated = await withDbLock(async (db) => {
      const base = getTenantStorefront(db, tenantId);
      const incomingAffiliate = body.affiliateConfig as StorefrontAffiliateOverride;
      const nextStorefront = sanitizeStorefrontConfig({
        ...base,
        affiliateConfig: resolveStorefrontAffiliateConfig({
          aliexpress: {
            ...base.affiliateConfig.aliexpress,
            ...(incomingAffiliate.aliexpress || {}),
            categories: {
              ...base.affiliateConfig.aliexpress.categories,
              ...(incomingAffiliate.aliexpress?.categories || {})
            }
          },
          amazon: {
            ...base.affiliateConfig.amazon,
            ...(incomingAffiliate.amazon || {})
          }
        }),
        updatedAt: new Date().toISOString()
      });

      if (tenantId === 'default') {
        db.storefront = nextStorefront;
      } else {
        db.tenants = { ...(db.tenants || {}), [tenantId]: nextStorefront };
      }

      return { db, result: nextStorefront.affiliateConfig };
    });

    res.json({ tenantId, affiliateConfig: updated });
  });

  // Internal server-only site control endpoint (authenticated, never exposed in UI)
  app.post('/api/internal/control', async (req, res) => {
    if (!isAuthorizedInternalRequest(req)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const parsedControl = internalControlSchema.safeParse(req.body);
    if (!parsedControl.success) {
      res.status(400).json({ error: 'instruction string (1-2000 chars) is required' });
      return;
    }

    const body = parsedControl.data;
    const tenantId = resolveRequestTenantId({
      bodyTenantId: body.tenantId,
      url: req.originalUrl || req.url,
      query: req.query as Record<string, unknown>,
      headers: req.headers
    });
    const instruction = (body.instruction || body.command || '').trim();

    try {
      const result = await withDbLock(async (db) => {
        const baseStorefront = getTenantStorefront(db, tenantId);
        const updated = await executeBackendSiteControl(instruction, baseStorefront);
        if (tenantId === 'default') {
          db.storefront = updated.storefront;
        } else {
          db.tenants = { ...(db.tenants || {}), [tenantId]: updated.storefront };
        }
        return { db, result: { tenantId, ...updated } };
      });
      res.json(result);
    } catch (err) {
      console.error('Internal storefront control error:', err instanceof Error ? err.message : 'Unknown');
      res.status(500).json({ error: 'Unable to apply storefront update. Please try again.' });
    }
  });

  app.get('/robots.txt', (req, res) => {
    const canonicalOrigin = resolveRequestOrigin(req.headers, {
      encrypted: Boolean((req.socket as { encrypted?: boolean } | undefined)?.encrypted),
      expressProtocol: req.protocol,
      appUrl: serverConfig.appUrl
    });
    res.type('text/plain').send(buildRobotsTxt(canonicalOrigin));
  });

  app.get('/sitemap.xml', (req, res) => {
    const canonicalOrigin = resolveRequestOrigin(req.headers, {
      encrypted: Boolean((req.socket as { encrypted?: boolean } | undefined)?.encrypted),
      expressProtocol: req.protocol,
      appUrl: serverConfig.appUrl
    });
    res.type('application/xml').send(buildSitemapXml(canonicalOrigin));
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    const mitgoTag =
      '<meta name="mitgo-verification" content="370191ce-4227-4e0f-b2b1-7234b5a333b2" />';
    const oldMitgoPattern =
      /\s*<meta\b[^>]*name=["']mitgo-verification["'][^>]*892bc51b-d387-45a2-baab-fa37e8d8e069[^>]*>\s*/gi;

    const sendVerifiedIndex = async (_req: Request, res: Response) => {
      try {
        const rawOriginalUrl = typeof _req.originalUrl === 'string' ? _req.originalUrl : '';
        const queryIdx = rawOriginalUrl.indexOf('?');
        const searchPart = queryIdx >= 0 ? rawOriginalUrl.slice(queryIdx) : '';
        const parsedRoute = parseRouteFromLocation(_req.path || '/', searchPart);
        const hasSearchQuery =
          typeof _req.query.q === 'string' && _req.query.q.trim().length > 0;
        const isNotFound = parsedRoute.kind === 'not-found';

        const templateFile = isNotFound ? path.join(distDir, '404.html') : path.join(distDir, 'index.html');
        let html = await fs
          .readFile(templateFile, 'utf-8')
          .catch(() => fs.readFile(path.join(distDir, 'index.html'), 'utf-8'));
        html = html.replace(oldMitgoPattern, '\n');
        if (!html.includes('370191ce-4227-4e0f-b2b1-7234b5a333b2')) {
          html = html.replace('</head>', `    ${mitgoTag}\n  </head>`);
        }
        const canonicalOrigin = resolveRequestOrigin(_req.headers, {
          encrypted: Boolean((_req.socket as { encrypted?: boolean } | undefined)?.encrypted),
          expressProtocol: _req.protocol,
          appUrl: serverConfig.appUrl
        });
        const db = await ensureDb();
        const tenantId = resolveTenantId(_req);
        const storefront = getTenantStorefront(db, tenantId);
        if (canonicalOrigin) {
          const robotsDirective = isNotFound
            ? 'noindex, follow'
            : hasSearchQuery
            ? 'noindex, follow, max-image-preview:large'
            : undefined;
          html = injectSeoMetadataIntoHtml(html, canonicalOrigin, {
            name: storefront.siteName,
            description: storefront.seoDescription,
            robots: robotsDirective
          });
        }
        res.status(isNotFound ? 404 : 200).type('html').send(html);
      } catch {
        res.sendFile(path.join(distDir, 'index.html'));
      }
    };

    app.get('/', sendVerifiedIndex);
    app.use(express.static(distDir));
    app.get('*', sendVerifiedIndex);
  }

  app.use(sanitizedErrorHandler);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Camellia Shop server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
