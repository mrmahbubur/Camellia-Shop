import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  CURATED_CATALOG_RECORDS,
  RELEVA_HOME_URL,
  RELEVA_TRACKING_PARAM,
  buildRelevaProductUrl,
  isRelevaSpecificProductUrl,
  normalizeRelevaAffiliateUrl,
  AMAZON_ASSOCIATE_TAG,
  AMAZON_LINK_ID,
  AMAZON_STORE_URL,
  AMAZON_LINK_SHORT,
  SHOPZ_REF_BASE,
  SHOPZ_PRODUCTS_REF_URL,
  ILLIN_AFFILIATE_URL,
  STARTECH_AFFILIATE_URL,
  STARTECH_TRACKING_PARAM,
  ALIEXPRESS_JEWELRY_URL,
  ALIEXPRESS_BEAUTY_URL,
  ALIEXPRESS_TOYS_URL,
  ALIEXPRESS_WOMENS_CLOTHING_URL,
  parseShopzCsvRecords,
  parseShopzScraperCsvRecords,
  parseStartechAppliancesCsvRecords,
  ensureStartechTrackingUrl,
  SHOPINSHOP_SCA_REF,
  SHOPINSHOP_AFFILIATE_URL,
  ensureShopInShopTrackingUrl,
  parseShopInShopCsvRecords,
  CLOTHXTRA_TRACKING_PARAM,
  CLOTHXTRA_AFFILIATE_URL,
  ensureClothxtraTrackingUrl,
  parseClothxtraCsvRecords,
  TECHDEAL_TRACKING_PARAM,
  TECHDEAL_AFFILIATE_URL,
  ensureTechDealTrackingUrl,
  parseTechDealCsvRecords,
  FABRILIFE_TRACKING_PARAM,
  FABRILIFE_AFFILIATE_URL,
  ensureFabrilifeTrackingUrl,
  parseFabrilifeCsvRecords
} from '../src/data/catalogRecords.ts';
import {
  buildAmazonSearchUrl,
  buildClothxtraSearchUrl,
  buildFabrilifeSearchUrl,
  buildRelevaSearchUrl,
  buildShopzSearchUrl,
  buildTechDealSearchUrl,
  inferPartnerStoreFromUrl,
  resolveAliExpressAffiliateConfig,
  resolveCartPartnerUrl,
  resolvePartnerProductUrl,
  resolveStorePortalUrl,
  resolveStorefrontAffiliateConfig,
  sanitizeAliExpressAffiliateUrl,
  sanitizeAmazonAffiliateUrl
} from '../src/utils/affiliateConfig.ts';
import {
  buildTenantHeaders,
  normalizeTenantId,
  resolveActiveTenantId,
  resolveRequestTenantId,
  resolveTenantApiUrl,
  resolveTenantFetchInit
} from '../src/utils/apiClient.ts';
import {
  PRODUCT_CATEGORY_DEFINITIONS,
  PRODUCT_CATEGORY_MAPPING_RULES,
  enrichProductCategoryMetadata,
  mapProductCategoryForStore,
  sanitizeStorefrontConfig
} from '../server/siteController.ts';
import {
  applyPriceAndBadgeOverride,
  inferShopzSubCategory,
  mapCsvCategoryToStoreCategory,
  mergePriceOverridePatches,
  mergeProductWithOverride,
  normalizePriceOverrideMap,
  sanitizePriceBadgeOverride
} from '../src/utils/categoryMapping.ts';
import {
  resolveProductImages,
  resolveSavedItemImagePair,
  sanitizeImageUrl
} from '../src/utils/imageFallback.ts';
import {
  normalizeCartQuantity,
  normalizeSavedCartItems,
  normalizeSavedProduct
} from '../src/utils/cartNormalization.ts';
import {
  REGION_ORDER,
  REGION_PROFILES,
  getStorePriorityRank
} from '../src/utils/regionProfile.ts';
import {
  computeRecommendations,
  resolveApproxUsdPrice
} from '../src/utils/recommendations.ts';
import {
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  buildAppRouteHref,
  buildOnlineStoreSchema,
  buildProductSchema,
  buildRobotsTxt,
  buildSitemapXml,
  injectSeoMetadataIntoHtml,
  parseForwardedHeader,
  parseRouteFromLocation,
  readSearchQueryFromLocation,
  resolveGooglebotContent,
  resolveRequestOrigin,
  sanitizeHeaderHost
} from '../src/utils/seoSchema.ts';
import {
  CATALOG_PRODUCT_COUNT,
  CATEGORY_SEO_ENTRIES,
  STORE_SEO_ENTRIES,
  getProductSlug
} from '../src/data/seoCatalogData.ts';
import { prerenderDistDirectory } from '../src/utils/prerenderSeo.ts';
import { parseEventPromotionCsv } from '../src/utils/eventPromotionsCsv.ts';

const ROOT = process.cwd();

test('.gitignore ignores /data/ at root without hiding src/data', () => {
  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  const lines = gitignore.split(/\r?\n/).map((l) => l.trim());
  assert.ok(lines.includes('/data/'), 'Expected anchored /data/ rule in .gitignore');
  assert.ok(!lines.includes('data/'), 'Unanchored data/ rule must not exist in .gitignore');
});

test('index.html contains impact and current mitgo verification meta tags in <head>', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
  assert.ok(headMatch, 'Missing <head> block in index.html');
  const head = headMatch[1];

  assert.ok(
    head.includes('name="impact-site-verification" value="0dfcb5cd-491e-444d-bf9a-fefe6da62228"'),
    'Missing impact-site-verification meta tag'
  );
  assert.equal(
    html.includes('892bc51b-d387-45a2-baab-fa37e8d8e069'),
    false,
    'Old mitgo-verification meta tag (892bc51b-...) must be removed'
  );
  assert.ok(
    head.includes('name="mitgo-verification" content="370191ce-4227-4e0f-b2b1-7234b5a333b2"'),
    'Missing mitgo-verification meta tag (370191ce-4227-4e0f-b2b1-7234b5a333b2)'
  );
});

test('CURATED_CATALOG_RECORDS includes requested affiliate links, Fabrilife ?ref=MRXSHAHIN1 links, and zero blocked ad network links', () => {
  assert.equal(
    CURATED_CATALOG_RECORDS.some((r) =>
      /(rzekl\.com|admitad\.com|alitems\.com|wextap\.com)/i.test(r.affiliateUrl)
    ),
    false,
    'Blocked ad network links must be excluded'
  );
  const fabrilifeCurated = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Fabrilife');
  assert.equal(fabrilifeCurated.length, 439, 'Expected all 439 Fabrilife products in CURATED_CATALOG_RECORDS');
  assert.ok(
    fabrilifeCurated.every((r) => r.affiliateUrl.endsWith('?ref=MRXSHAHIN1')),
    'Every Fabrilife curated product link must end with ?ref=MRXSHAHIN1'
  );

  const expectedAsins = [
    'B09HM94VDS',
    'B08WT889V3',
    'B09XS7JWHH',
    'B0CFPHZZYT',
    'B088F7SY6S',
    'B08FB7WFCT',
    'B09VLHR4JC',
    'B09DV85M6Y',
    'B0BYP2F3SG',
    'B08G7RG9ML'
  ];
  const amazonTechRecords = CURATED_CATALOG_RECORDS.filter(
    (r) => r.originStore === 'Amazon' && Boolean(r.asin)
  );
  assert.equal(amazonTechRecords.length, expectedAsins.length);
  for (const asin of expectedAsins) {
    const rec = amazonTechRecords.find((r) => r.asin === asin);
    assert.ok(rec, `Missing Amazon ASIN ${asin}`);
    assert.equal(rec.affiliateUrl, 'https://link.amazon/B08HHSrsG');
    assert.equal(rec.price, 0);
    assert.equal(rec.priceStatus, 'live-at-partner');
  }

  assert.ok(
    amazonTechRecords.every((r) => r.specs.some((s) => s.label !== 'ASIN' && s.label !== 'Price')),
    'Expected hardware specs on every Amazon ASIN listing'
  );

  const amazonCsvRecords = CURATED_CATALOG_RECORDS.filter(
    (r) => r.originStore === 'Amazon' && r.id.startsWith('amz-csv-')
  );
  assert.equal(amazonCsvRecords.length, 213, 'Expected all 213 unique Amazon CSV products');
  for (const rec of amazonCsvRecords) {
    assert.equal(rec.affiliateUrl, 'https://link.amazon/B08HHSrsG');
    assert.equal(rec.category, 'Amazon Fashion & Jewelry');
    assert.ok(rec.price > 0, `Expected positive price on ${rec.id}`);
    assert.equal(rec.nativeCurrency, 'USD');
    assert.equal(rec.imageIsIllustrative, false);
    assert.ok(
      typeof rec.externalImageUrl === 'string' && rec.externalImageUrl.startsWith('https://m.media-amazon.com/'),
      `Expected authentic Amazon image URL on ${rec.id}`
    );
  }
  const allAmazonRecords = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Amazon');
  assert.ok(
    allAmazonRecords.every((r) => r.affiliateUrl === 'https://link.amazon/B08HHSrsG'),
    'Every Amazon catalog record must use https://link.amazon/B08HHSrsG'
  );

  assert.equal(RELEVA_HOME_URL, 'https://releva.com.bd/');
  assert.equal(RELEVA_HOME_URL.includes('tracking='), false);

  const relevaCsvRaw = fs.readFileSync(
    path.join(ROOT, 'public/assets/aistudio/releva_products_tracked_373c44f5.csv'),
    'utf8'
  );
  const relevaCsvRows = relevaCsvRaw
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(1);
  assert.equal(relevaCsvRows.length, 48, 'Expected 48 Releva BD rows in uploaded CSV');

  const uploadedRelevaIds = relevaCsvRows.map((line) => {
    const match = line.match(/product_id=(\d+)/);
    const pid = match ? Number(match[1]) : NaN;
    assert.ok(Number.isFinite(pid) && pid > 0, `Expected valid product_id in ${line}`);
    return pid;
  });

  const relevaRecords = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Releva BD');
  assert.equal(relevaRecords.length, uploadedRelevaIds.length);
  for (const pid of uploadedRelevaIds) {
    const found = relevaRecords.find((r) => {
      const parsed = new URL(r.affiliateUrl);
      return Number(parsed.searchParams.get('product_id')) === pid;
    });
    assert.ok(found, `Missing Releva BD record for product_id=${pid}`);
    assert.ok(
      found.affiliateUrl.endsWith(`&tracking=${RELEVA_TRACKING_PARAM}`),
      `Releva product URL must end with &tracking=... for product_id=${pid}`
    );
    assert.equal(found.urlKind, 'product');
    assert.equal(found.nativeCurrency, 'BDT');
    assert.ok(typeof found.nativePrice === 'number' && found.nativePrice > 0);
    assert.ok(found.price > 0);
    assert.equal(found.priceStatus, 'reference');
    assert.equal(found.imageIsIllustrative, false);
  }

  // Verify Releva tracking is applied ONLY to specific product URLs, never homepage/category/search links
  assert.equal(isRelevaSpecificProductUrl('https://releva.com.bd/'), false);
  assert.equal(
    isRelevaSpecificProductUrl('https://releva.com.bd/index.php?route=product/category&path=20'),
    false
  );
  assert.equal(
    isRelevaSpecificProductUrl('https://releva.com.bd/index.php?route=product/product&product_id=130'),
    true
  );
  assert.equal(
    normalizeRelevaAffiliateUrl('https://releva.com.bd/').includes('tracking='),
    false,
    'Releva homepage link must never include tracking code'
  );
  assert.equal(
    normalizeRelevaAffiliateUrl(
      `https://releva.com.bd/?tracking=${RELEVA_TRACKING_PARAM}`,
      'portal'
    ).includes('tracking='),
    false,
    'Releva portal URL must strip tracking code'
  );
  assert.equal(
    normalizeRelevaAffiliateUrl(
      `https://releva.com.bd/index.php?route=product/category&path=20&tracking=${RELEVA_TRACKING_PARAM}`,
      'category'
    ).includes('tracking='),
    false,
    'Releva category URL must never include tracking code'
  );
  assert.equal(
    normalizeRelevaAffiliateUrl(
      'https://releva.com.bd/index.php?route=product/search&search=watch'
    ).includes('tracking='),
    false,
    'Releva search URL must not include product tracking code'
  );
  assert.ok(
    normalizeRelevaAffiliateUrl(
      'https://releva.com.bd/index.php?route=product/product&product_id=130'
    ).endsWith(`&tracking=${RELEVA_TRACKING_PARAM}`),
    'Specific Releva product URL must end with &tracking=...'
  );
  assert.equal(buildRelevaProductUrl(130).endsWith(`&tracking=${RELEVA_TRACKING_PARAM}`), true);

  assert.equal(
    CURATED_CATALOG_RECORDS.some((r) => r.affiliateUrl.includes('1e8d114494cb5002cfdd16525dc3e8')),
    false,
    'Removed AliExpress Admitad link must not exist in curated catalog'
  );
  assert.equal(
    CURATED_CATALOG_RECORDS.some((r) =>
      /(rzekl\.com|admitad\.com|alitems\.com|wextap\.com|pm1aev55clcb5002cfdd219aa26f6f)/i.test(
        r.affiliateUrl
      )
    ),
    false,
    'Admitad affiliate links must not exist in curated catalog'
  );

  assert.equal(
    CURATED_CATALOG_RECORDS.some((r) => (r.originStore as string) === 'ExonHost'),
    false,
    'ExonHost records must not exist in curated catalog'
  );

  assert.equal(
    CURATED_CATALOG_RECORDS.some((r) => (r.originStore as string) === 'BanglaShoppers'),
    false,
    'BanglaShoppers records must not exist in curated catalog'
  );

  const illinRecords = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Illin BD');
  assert.equal(illinRecords.length, 17);
  assert.equal(ILLIN_AFFILIATE_URL, 'https://www.illin.com.bd/40989');
  const expectedDirectIllinUrls = [
    'https://illin.com.bd/royal-purple-floral-cotton-bedsheet-set/40989',
    'https://illin.com.bd/jennie-moon-90x-power-of-moonlight-brightening-soap/40989',
    'https://illin.com.bd/sp-6-probiotic-bright-whitening-toothpaste/40989',
    'https://illin.com.bd/german-toenailplus-anti-paronychia-relief-oil/40989',
    'https://illin.com.bd/poedagar-men-watch-1563/40989',
    'https://illin.com.bd/poedagar-watch-1565/40989',
    'https://illin.com.bd/poedagar-mens-watch-green-1645/40989',
    'https://illin.com.bd/poedagar-womens-watch-1727/40989',
    'https://illin.com.bd/-air-cooling-3-in-1-usb-mini-portable-fan-aircond-humidifier-purifier-mist-cooler-with-led-light/40989',
    'https://illin.com.bd/folding-fan-with-led-light-lr-2018/40989'
  ];
  for (const directUrl of expectedDirectIllinUrls) {
    assert.ok(
      illinRecords.some((r) => r.affiliateUrl === directUrl),
      `Missing direct Illin BD affiliate URL: ${directUrl}`
    );
  }
  const pricedIllinRecords = illinRecords.filter((r) => r.priceStatus === 'reference');
  assert.equal(pricedIllinRecords.length, 15);
  assert.ok(
    pricedIllinRecords.every(
      (r) => r.nativeCurrency === 'BDT' && typeof r.nativePrice === 'number' && r.nativePrice > 0
    ),
    'Expected authentic BDT prices on Illin BD product items'
  );
  const illinPortals = illinRecords.filter((r) => r.priceStatus === 'live-at-partner');
  assert.equal(illinPortals.length, 2);
  assert.ok(illinPortals.every((r) => r.affiliateUrl === ILLIN_AFFILIATE_URL));

  const bulkTxt = fs.readFileSync(
    path.join(ROOT, 'public/assets/aistudio/gemini-code-1795177308224_7bcbca09.txt'),
    'utf8'
  );
  const uniqueBulkUrls = [...new Set(bulkTxt.split(/\r?\n/).map((s) => s.trim()).filter(Boolean))];
  assert.equal(uniqueBulkUrls.length, 284, 'Expected 284 unique URLs in uploaded Star Tech link file');

  const startechRecords = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Star Tech');
  assert.equal(startechRecords.length, 7 + 284 + 479);
  assert.equal(STARTECH_AFFILIATE_URL, `https://www.startech.com.bd/?tracking=${STARTECH_TRACKING_PARAM}`);
  const expectedStartechUrls = [
    'https://www.startech.com.bd/colmi-p71-bluetooth-calling-smart-watch?tracking=6ad935b5df200',
    'https://www.startech.com.bd/colmi-p81-bluetooth-calling-smart-watch?tracking=6ad935b5df200',
    'https://www.startech.com.bd/bnc-jack?tracking=6ad935b5df200',
    'https://www.startech.com.bd/value-top-l40b-amd-v2748-all-in-one-pc?tracking=6ad935b5df200',
    'https://www.startech.com.bd/chuwi-herobook-pro-intel-celeron-laptop?tracking=6ad935b5df200',
    'https://www.startech.com.bd/acer-aspire-3-a325-45-n4500-laptop?tracking=6ad935b5df200',
    'https://www.startech.com.bd/flyx-ae8-pro-foldable-drone?tracking=6ad935b5df200',
    ...uniqueBulkUrls
  ];
  const startechUrlSet = new Set(startechRecords.map((r) => r.affiliateUrl));
  assert.equal(startechUrlSet.size, startechRecords.length, 'Expected unique Star Tech affiliate URLs');
  for (const stUrl of expectedStartechUrls) {
    assert.ok(
      startechUrlSet.has(stUrl),
      `Missing Star Tech affiliate URL: ${stUrl}`
    );
  }
  assert.ok(
    startechRecords.every(
      (r) =>
        r.department === 'Star Tech BD Gadgets' &&
        r.nativeCurrency === 'BDT' &&
        r.urlKind === 'product' &&
        r.affiliateUrl.endsWith(`?tracking=${STARTECH_TRACKING_PARAM}`) &&
        (r.priceStatus === 'live-at-partner'
          ? r.price === 0 && r.nativePrice === undefined
          : typeof r.nativePrice === 'number' && r.nativePrice > 0 && r.price > 0)
    ),
    'Expected authentic BDT pricing, ?tracking=6ad935b5df200 URLs, or honest live-at-partner status across all Star Tech items'
  );

  assert.equal(
    CURATED_CATALOG_RECORDS.some(
      (r) => (r.originStore as string) === 'Sohoj Affiliates' || (r.category as string) === 'Sohoj Affiliate Network'
    ),
    false,
    'Sohoj Affiliates should be merged into Illin BD'
  );

  const aliexpressRecords = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'AliExpress');
  assert.equal(aliexpressRecords.length, 4);
  const expectedAliExpressUrls = [
    ALIEXPRESS_JEWELRY_URL,
    ALIEXPRESS_BEAUTY_URL,
    ALIEXPRESS_TOYS_URL,
    ALIEXPRESS_WOMENS_CLOTHING_URL
  ];
  assert.deepEqual(expectedAliExpressUrls, [
    'https://s.click.aliexpress.com/e/_c4oqIjxj',
    'https://s.click.aliexpress.com/e/_c4W9fhKh',
    'https://s.click.aliexpress.com/e/_c3Nx9xUl',
    'https://s.click.aliexpress.com/e/_c3JF9Ep7'
  ]);
  for (const aliUrl of expectedAliExpressUrls) {
    assert.ok(
      aliexpressRecords.some((r) => r.affiliateUrl === aliUrl),
      `Missing AliExpress affiliate URL: ${aliUrl}`
    );
  }
  assert.ok(
    aliexpressRecords.every(
      (r) => r.price === 0 && r.priceStatus === 'live-at-partner' && r.urlKind === 'category'
    ),
    'Expected honest live-at-partner category showcase metadata on AliExpress entries'
  );
});

test('parseShopzCsvRecords imports all 60 CSV rows and skips any fabrilife rows', () => {
  const csvPath = path.join(ROOT, 'public/assets/aistudio/my-affiliate-links-mahbubur-rahman-shahin_937a8a27.csv');
  const csvText = fs.readFileSync(csvPath, 'utf8');
  const parsed = parseShopzCsvRecords(csvText);

  assert.equal(parsed.length, 60);
  assert.ok(parsed.every((r) => r.originStore === 'Shopz BD'));
  assert.ok(parsed.every((r) => r.affiliateUrl.includes('ref=mahbubur-rahman-shahin')));

  const unpriced = parsed.filter((r) => r.price === 0);
  const priced = parsed.filter((r) => r.price > 0);
  assert.ok(unpriced.length > 0 && priced.length > 0);
  assert.ok(unpriced.every((r) => r.priceStatus === 'live-at-partner'));
  assert.ok(priced.every((r) => r.priceStatus === 'reference'));

  const withFabrilife = `${csvText}\nTest Skirt,Fashion,1500,https://fabrilife.com/product/test?ref=MRXSHAHIN1`;
  const filteredParsed = parseShopzCsvRecords(withFabrilife);
  assert.equal(filteredParsed.length, 60);
  assert.ok(parsed.every((r) => r.affiliateUrl.endsWith('?ref=mahbubur-rahman-shahin')));
});

test('All_Products___Shopz paginated CSVs import all 1,219 Shopz BD products with exact /product/ links ending in ?ref=mahbubur-rahman-shahin', () => {
  const scrapedCsvPath = path.join(
    ROOT,
    'public/assets/aistudio/All_Products___Shopz_-_Browse_Our_Comple___paginated_2026-11-30T22-13-49_bfaf7414.csv'
  );
  const scrapedPage26CsvPath = path.join(
    ROOT,
    'public/assets/aistudio/All_Products_-_Page_26___Shopz___paginated_2026-11-30T23-11-40_7e277c0b.csv'
  );
  const parsedScraped = parseShopzScraperCsvRecords(fs.readFileSync(scrapedCsvPath, 'utf8'));
  const parsedPage26 = parseShopzScraperCsvRecords(fs.readFileSync(scrapedPage26CsvPath, 'utf8'));

  assert.equal(parsedScraped.length, 625, 'Expected 625 products parsed from paginated Shopz BD CSV');
  assert.equal(parsedPage26.length, 594, 'Expected 594 products parsed from Page 26+ paginated Shopz BD CSV');
  assert.equal(SHOPZ_PRODUCTS_REF_URL, 'https://www.shopz.com.bd/products?ref=mahbubur-rahman-shahin');

  const curatedShopz = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Shopz BD');
  assert.equal(curatedShopz.length, 1219, 'Expected all 1,219 paginated Shopz BD products in CURATED_CATALOG_RECORDS');

  const seenUrls = new Set<string>();
  for (const item of curatedShopz) {
    assert.equal(item.urlKind, 'product', `Expected urlKind=product for ${item.id}`);
    assert.ok(
      item.affiliateUrl.startsWith('https://www.shopz.com.bd/product/'),
      `Expected specific /product/ Shopz BD URL for ${item.id}, got ${item.affiliateUrl}`
    );
    assert.ok(
      item.affiliateUrl.endsWith('?ref=mahbubur-rahman-shahin'),
      `Expected Shopz BD link to end with ?ref=mahbubur-rahman-shahin for ${item.id}, got ${item.affiliateUrl}`
    );
    assert.ok(
      item.brand && !/[৳$€£]|\bbdt\b|^[\d.,%\s+-]+$/i.test(item.brand),
      `Expected clean brand name (not price) for ${item.id}, got ${item.brand}`
    );
    seenUrls.add(item.affiliateUrl);
    assert.equal(item.nativeCurrency, 'BDT');
    assert.ok(typeof item.nativePrice === 'number' && item.nativePrice > 0, `Expected BDT price for ${item.id}`);
    assert.ok(item.price > 0, `Expected USD reference price for ${item.id}`);
    assert.ok(
      typeof item.externalImageUrl === 'string' && item.externalImageUrl.startsWith('https://cdn.shopz.com.bd/'),
      `Expected cdn.shopz.com.bd image URL for ${item.id}`
    );
    assert.equal(
      resolvePartnerProductUrl({
        rawUrl: item.affiliateUrl.replace('?ref=mahbubur-rahman-shahin', ''),
        originStore: 'Shopz BD',
        urlKind: item.urlKind
      }),
      item.affiliateUrl
    );
  }
  assert.equal(seenUrls.size, 1219, 'Expected 1,219 unique specific Shopz BD product URLs');

  const bloggerCatalogPath = path.join(ROOT, 'blogger/catalog.json');
  if (fs.existsSync(bloggerCatalogPath)) {
    const blogger = JSON.parse(fs.readFileSync(bloggerCatalogPath, 'utf8')) as {
      count: number;
      products: Array<{ id: string; store: string; affiliateUrl: string; urlKind: string; image: string }>;
    };
    const bloggerShopz = blogger.products.filter((p) => p.store === 'Shopz BD');
    assert.equal(bloggerShopz.length, 1279);
    assert.equal(
      new Set(bloggerShopz.map((p) => p.affiliateUrl.toLowerCase())).size,
      1279,
      'Expected 1,279 unique Shopz BD product URLs in blogger/catalog.json'
    );
    assert.ok(
      bloggerShopz.every(
        (p) =>
          p.urlKind === 'product' &&
          p.affiliateUrl.startsWith('https://www.shopz.com.bd/product/') &&
          p.affiliateUrl.endsWith('?ref=mahbubur-rahman-shahin') &&
          typeof p.image === 'string' &&
          p.image.startsWith('https://')
      ),
      'Expected all 1,279 Shopz BD products in blogger/catalog.json to use specific ?ref=mahbubur-rahman-shahin product URLs and https images'
    );
  }
});

test('Home_Appliances_Price_in_Bangladesh_2026 CSV imports all 500 Star Tech products with ?tracking=6ad935b5df200 links', () => {
  const startechCsvPath = path.join(
    ROOT,
    'public/assets/aistudio/Home_Appliances_Price_in_Bangladesh_2026___paginated_2026-12-02T16-03-01_799bfa06.csv'
  );
  const parsed = parseStartechAppliancesCsvRecords(fs.readFileSync(startechCsvPath, 'utf8'));
  assert.equal(parsed.length, 500, 'Expected 500 products parsed from Star Tech Home Appliances CSV');

  const curatedStartech = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Star Tech');
  assert.equal(curatedStartech.length, 770, 'Expected 770 total unique Star Tech products in CURATED_CATALOG_RECORDS');
  const curatedUrlSet = new Set(curatedStartech.map((r) => r.affiliateUrl));

  for (const item of parsed) {
    assert.equal(item.originStore, 'Star Tech');
    assert.equal(item.urlKind, 'product');
    assert.ok(
      item.affiliateUrl.startsWith('https://www.startech.com.bd/') &&
        item.affiliateUrl.endsWith('?tracking=6ad935b5df200'),
      `Expected Star Tech product URL ending with ?tracking=6ad935b5df200, got ${item.affiliateUrl}`
    );
    assert.ok(
      curatedUrlSet.has(item.affiliateUrl),
      `Missing Star Tech CSV URL in CURATED_CATALOG_RECORDS: ${item.affiliateUrl}`
    );
    assert.equal(item.nativeCurrency, 'BDT');
    assert.ok(typeof item.nativePrice === 'number' && item.nativePrice >= 500, `Expected full BDT price for ${item.id}, got ${item.nativePrice}`);
    assert.ok(item.price > 0);
    assert.ok(
      typeof item.externalImageUrl === 'string' && item.externalImageUrl.startsWith('https://www.startech.com.bd/image/'),
      `Expected Star Tech CDN image URL for ${item.id}`
    );
    assert.equal(
      resolvePartnerProductUrl({
        rawUrl: item.affiliateUrl.replace('?tracking=6ad935b5df200', ''),
        originStore: 'Star Tech',
        urlKind: item.urlKind
      }),
      item.affiliateUrl
    );
  }

  assert.equal(
    ensureStartechTrackingUrl('https://www.startech.com.bd/yage-yg-t119c-table-lamp?tracking=old'),
    'https://www.startech.com.bd/yage-yg-t119c-table-lamp?tracking=6ad935b5df200'
  );

  const yage = parsed.find((r) => r.id === 'startech-yage-yg-t119c-table-lamp');
  assert.equal(yage?.nativePrice, 820);
  assert.equal(yage?.nativeOriginalPrice, 1000);

  const bs7627 = parsed.find((r) => r.id === 'startech-bright-star-bs-7627-charger-light');
  assert.equal(bs7627?.nativePrice, 1150);

  const sp7746 = parsed.find((r) => r.id === 'startech-simex-sp-7746-table-lamp');
  assert.equal(sp7746?.nativePrice, 1400);

  const bloggerCatalogPath = path.join(ROOT, 'blogger/catalog.json');
  if (fs.existsSync(bloggerCatalogPath)) {
    const blogger = JSON.parse(fs.readFileSync(bloggerCatalogPath, 'utf8')) as {
      count: number;
      products: Array<{ id: string; store: string; affiliateUrl: string; urlKind: string; image: string }>;
    };
    const bloggerStartech = blogger.products.filter((p) => p.store === 'Star Tech');
    assert.equal(bloggerStartech.length, 763);
    assert.ok(
      bloggerStartech.every(
        (p) =>
          p.urlKind === 'product' &&
          p.affiliateUrl.endsWith('?tracking=6ad935b5df200') &&
          typeof p.image === 'string' &&
          p.image.startsWith('https://')
      ),
      'Expected all Star Tech products in blogger/catalog.json to end with ?tracking=6ad935b5df200 and use https images'
    );
  }
});

test('Region profiles cover all 8 regions and rank partner stores deterministically', () => {
  assert.equal(REGION_ORDER.length, 8);
  for (const code of REGION_ORDER) {
    assert.ok(REGION_PROFILES[code], `Missing profile for ${code}`);
    assert.ok(REGION_PROFILES[code].storePriority.includes('Releva BD'));
    assert.ok(REGION_PROFILES[code].storePriority.includes('AliExpress'));
  }
  assert.ok(getStorePriorityRank('Shopz BD', 'BD') < getStorePriorityRank('Amazon', 'BD'));
  assert.ok(getStorePriorityRank('Amazon', 'US') < getStorePriorityRank('Shopz BD', 'US'));
});

test('computeRecommendations responds to Buying Guide need and never treats unknown prices as within budget', () => {
  const csvPath = path.join(ROOT, 'public/assets/aistudio/my-affiliate-links-mahbubur-rahman-shahin_937a8a27.csv');
  const csvRecords = parseShopzCsvRecords(fs.readFileSync(csvPath, 'utf8'));
  const fullCatalog = [...CURATED_CATALOG_RECORDS, ...csvRecords];

  const watchRecs = computeRecommendations({
    catalog: fullCatalog,
    region: 'BD',
    buyingGuide: { need: 'watches', budgetUsd: null, preferredStore: 'all' },
    limit: 5
  });
  assert.ok(
    watchRecs.every((r) => r.item.category === 'Wearables & Smartwatches'),
    'Watch goal should prioritize Wearables & Smartwatches'
  );

  const beautyRecs = computeRecommendations({
    catalog: fullCatalog,
    region: 'BD',
    buyingGuide: { need: 'beauty', budgetUsd: null, preferredStore: 'all' },
    limit: 5
  });
  assert.ok(
    beautyRecs.some((r) => r.item.originStore === 'Illin BD' || r.item.originStore === 'Amazon'),
    'Beauty & home goal should surface Illin BD and Amazon listings'
  );

  // Strict budget check: every item returned under a $15 budget must have a real resolved price <= $15
  const budgetRecs = computeRecommendations({
    catalog: fullCatalog,
    region: 'BD',
    buyingGuide: { need: 'balanced', budgetUsd: 15, preferredStore: 'all' },
    limit: 6
  });
  assert.ok(budgetRecs.length > 0);
  for (const entry of budgetRecs) {
    const approx = resolveApproxUsdPrice(entry.item);
    assert.ok(
      approx !== null && approx > 0 && approx <= 15,
      `Expected priced item <= $15, got ${entry.item.id} (${approx})`
    );
  }
});

test('All 10 uplcm.com sponsored URLs, store portals including Fabrilife, and zero blocked ad network links exist across src', () => {
  const sponsorsSource = fs.readFileSync(path.join(ROOT, 'src/data/sponsorsData.ts'), 'utf8');
  const expectedSponsorIds = [
    '11226634',
    '11683565',
    '11242745',
    '11242069',
    '11242067',
    '11242742',
    '11230440',
    '11683560',
    '9912130',
    '11242744'
  ];

  for (const sponsorId of expectedSponsorIds) {
    assert.ok(
      sponsorsSource.includes(`https://uplcm.com/4/${sponsorId}`),
      `Missing sponsored URL https://uplcm.com/4/${sponsorId}`
    );
  }

  assert.equal(AMAZON_STORE_URL, 'https://link.amazon/B08HHSrsG');
  assert.equal(AMAZON_LINK_SHORT, 'https://link.amazon/B08HHSrsG');
  assert.equal(SHOPZ_REF_BASE, 'https://www.shopz.com.bd/?ref=mahbubur-rahman-shahin');
  assert.equal(FABRILIFE_AFFILIATE_URL, 'https://fabrilife.com/r/MRXSHAHIN1');
  const cartDrawerSource = fs.readFileSync(path.join(ROOT, 'src/components/CartDrawer.tsx'), 'utf8');
  assert.equal(
    cartDrawerSource.includes('amazon.com/gp/aws/cart'),
    false,
    'CartDrawer must route Amazon checkout via amazonShortUrl (https://link.amazon/B08HHSrsG)'
  );

  const scanDirs = [path.join(ROOT, 'src'), path.join(ROOT, 'server')];
  const admitadUrlPattern =
    /https?:\/\/[^"'\s]*(rzekl\.com|admitad\.com|alitems\.com|wextap\.com)/i;
  const checkCleanCode = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        checkCleanCode(fullPath);
      } else if (/\.(ts|tsx|js|jsx|html|css|json)$/.test(entry.name)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        assert.equal(
          admitadUrlPattern.test(content),
          false,
          `Unexpected Admitad affiliate URL in ${fullPath}`
        );
        assert.equal(
          content.includes('1e8d114494cb5002cfdd16525dc3e8'),
          false,
          `Removed affiliate link token found in ${fullPath}`
        );
        assert.equal(
          content.includes('pm1aev55clcb5002cfdd219aa26f6f'),
          false,
          `Removed Admitad link token found in ${fullPath}`
        );
      }
    }
  };
  for (const dir of scanDirs) {
    checkCleanCode(dir);
  }
  const serverContent = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf8');
  const indexContent = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.equal(serverContent.includes('1e8d114494cb5002cfdd16525dc3e8'), false);
  assert.equal(admitadUrlPattern.test(serverContent), false);
  assert.equal(indexContent.includes('1e8d114494cb5002cfdd16525dc3e8'), false);
  assert.equal(admitadUrlPattern.test(indexContent), false);
});

test('productImageManifest maps 100% of catalog product images on disk (>1.2KB each)', () => {
  const manifestRaw = fs.readFileSync(
    path.join(ROOT, 'src/data/productImageManifest.json'),
    'utf8'
  );
  const manifest = JSON.parse(manifestRaw) as Record<string, string>;
  const entries = Object.entries(manifest);
  assert.ok(entries.length >= 438, `Expected at least 438 mapped images, got ${entries.length}`);

  const csvPath = path.join(ROOT, 'public/assets/aistudio/my-affiliate-links-mahbubur-rahman-shahin_937a8a27.csv');
  const csvProducts = parseShopzCsvRecords(fs.readFileSync(csvPath, 'utf8'));
  const fullCatalog = [...CURATED_CATALOG_RECORDS, ...csvProducts];
  const unmapped = fullCatalog.filter((item) => !manifest[item.id]);
  assert.equal(unmapped.length, 0, `Products missing image manifest entries: ${unmapped.map((u) => u.id).slice(0, 5).join(', ')}`);

  for (const [productId, relPath] of entries) {
    assert.ok(
      relPath.startsWith('./images/products/'),
      `Expected ./images/products/ path for ${productId}, got ${relPath}`
    );
    const diskPath = path.join(ROOT, 'public', relPath.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing image file on disk for ${productId}: ${diskPath}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 1200, `Image file too small (${stat.size}B) for ${productId}: ${diskPath}`);
  }
});

import {
  PARTNER_STORE_LIST,
  STORE_CATEGORIES,
  buildSearchSuggestions,
  mixProductsAcrossCategories,
  scoreProductSearchMatch
} from '../src/utils/catalogSearch.ts';
import { formatCatalogPrice } from '../src/utils/priceFormat.ts';

test('catalogSearch provides multi-scope matching and structured search suggestions', () => {
  const suggestionRes = buildSearchSuggestions({
    query: 'watch',
    products: CURATED_CATALOG_RECORDS,
    recentSearches: ['POEDAGAR Watch', 'COSRX'],
    scope: 'all',
    limitProducts: 5
  });

  assert.ok(suggestionRes.totalMatchingProducts > 0, 'Expected watch matches in catalog');
  assert.ok(suggestionRes.products.length > 0 && suggestionRes.products.length <= 5);
  assert.ok(
    suggestionRes.queryTerms.some((t) => t.kind === 'recent' && t.label.includes('Watch')),
    'Expected matching recent search suggestion'
  );
  assert.ok(
    suggestionRes.categories.some((c) => c.category === 'Wearables & Smartwatches'),
    'Expected Wearables & Smartwatches category suggestion'
  );

  const poedagar = CURATED_CATALOG_RECORDS.find((p) => p.id === 'illin-poedagar-men-watch-1563');
  assert.ok(poedagar);
  assert.equal(scoreProductSearchMatch(poedagar, 'poedagar quartz', 'title-brand').matched, true);
  assert.equal(scoreProductSearchMatch(poedagar, 'poedagar 1563', 'all').matched, true);
  assert.equal(scoreProductSearchMatch(poedagar, 'illin watch', 'category-store').matched, true);
  assert.equal(scoreProductSearchMatch(poedagar, 'unrelatedxyz999', 'all').matched, false);
});

test('Frontend renders StoreSection first with zero AI icons or AI mentions', () => {
  const appTsx = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const mainMatch = appTsx.match(/<main[^>]*>([\s\S]*?)<\/main>/);
  assert.ok(mainMatch, 'Expected <main> element in src/App.tsx');
  const mainBody = mainMatch[1];
  const storePos = mainBody.indexOf('<StoreSection');
  const themesPos = mainBody.indexOf('<CustomerThemesSection');
  const heroPos = mainBody.indexOf('<Hero');
  assert.ok(storePos !== -1 && storePos < themesPos && storePos < heroPos, 'Expected <StoreSection /> to render first inside <main>');

  const uiDirs = [
    path.join(ROOT, 'src/components'),
    path.join(ROOT, 'src/context'),
    path.join(ROOT, 'src/utils')
  ];
  const aiIconPattern = /\b(Sparkles|Bot|Wand|Wand2|Brain|BrainCircuit)\b/;
  const aiMentionPattern = /\b(artificial intelligence|ai-powered|ai assistant|powered by ai|gemini|chatgpt)\b/i;

  const checkUiDir = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        checkUiDir(fullPath);
      } else if (/\.(ts|tsx)$/.test(entry.name)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        assert.equal(aiIconPattern.test(content), false, `AI icon found in ${fullPath}`);
        assert.equal(aiMentionPattern.test(content), false, `AI mention found in ${fullPath}`);
      }
    }
  };
  uiDirs.forEach(checkUiDir);
  assert.equal(aiIconPattern.test(appTsx), false, 'AI icon found in src/App.tsx');
  assert.equal(aiMentionPattern.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')), false);
});

test('index.html and seoSchema implement OnlineStore schema and SearchAction integration', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('property="og:site_name" content="Camellia Shop"'));
  assert.ok(html.includes('name="twitter:title"'));
  assert.ok(html.includes('name="twitter:description"'));

  const schemaMatch = html.match(
    /<script[^>]+id="camellia-onlinestore-schema"[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i
  );
  assert.ok(schemaMatch, 'Expected OnlineStore JSON-LD script in index.html');
  const parsed = JSON.parse(schemaMatch[1]);
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.equal(parsed['@type'], 'OnlineStore');
  assert.equal(parsed.name, 'Camellia Shop');
  assert.equal(parsed.potentialAction?.['@type'], 'SearchAction');
  assert.equal(parsed.potentialAction?.target?.['@type'], 'EntryPoint');
  assert.equal(parsed.potentialAction?.target?.urlTemplate, '?q={search_term_string}');
  assert.equal(parsed.potentialAction?.['query-input'], 'required name=search_term_string');

  const runtimeSchema = buildOnlineStoreSchema({
    baseUrl: 'https://camelliashop.example.com/',
    name: 'Camellia Shop'
  });
  assert.equal(runtimeSchema['@id'], 'https://camelliashop.example.com/#onlinestore');
  assert.equal(runtimeSchema.url, 'https://camelliashop.example.com/');
  assert.deepEqual(runtimeSchema.potentialAction, {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://camelliashop.example.com/?q={search_term_string}'
    },
    'query-input': 'required name=search_term_string'
  });

  assert.equal(readSearchQueryFromLocation('?q=poedagar+watch'), 'poedagar watch');
  assert.equal(readSearchQueryFromLocation('?search=laptop%20stand'), 'laptop stand');
  assert.equal(readSearchQueryFromLocation('?s=nvme'), 'nvme');
  assert.equal(readSearchQueryFromLocation(''), '');
});

test('resolveRequestOrigin handles Forwarded/X-Forwarded-* headers, rejects injection, and injects valid SSR SEO', () => {
  assert.deepEqual(
    parseForwardedHeader('for=192.0.2.60;proto=https;host="Shop.Example.com:8443", for=10.0.0.1'),
    { proto: 'https', host: 'Shop.Example.com:8443' }
  );

  assert.equal(sanitizeHeaderHost('evil.com/attack'), null);
  assert.equal(sanitizeHeaderHost('user@evil.com'), null);
  assert.equal(sanitizeHeaderHost('bad.host:99999'), null);
  assert.deepEqual(sanitizeHeaderHost('Store.Example.COM.:443'), {
    host: 'store.example.com:443',
    hostname: 'store.example.com',
    port: '443'
  });

  // RFC 7239 Forwarded with custom port
  assert.equal(
    resolveRequestOrigin({
      forwarded: 'for=1.2.3.4;proto=https;host="custom.camellia.shop:8443"'
    }),
    'https://custom.camellia.shop:8443/'
  );

  // Strips default HTTPS :443 and prefers valid public request host over stale APP_URL
  assert.equal(
    resolveRequestOrigin(
      {
        'x-forwarded-proto': 'https, http',
        'x-forwarded-host': 'ais-pre-shared.asia-east1.run.app:443',
        host: 'internal-container:8080'
      },
      { appUrl: 'https://ais-dev-stale.run.app' }
    ),
    'https://ais-pre-shared.asia-east1.run.app/'
  );

  // Loopback healthcheck/local dev uses APP_URL when configured
  assert.equal(
    resolveRequestOrigin(
      { host: '127.0.0.1:3000' },
      { appUrl: 'https://ais-dev-demo.asia-east1.run.app' }
    ),
    'https://ais-dev-demo.asia-east1.run.app/'
  );

  // Malicious host falls back safely to APP_URL (or empty string if absent)
  assert.equal(
    resolveRequestOrigin(
      { host: 'attacker.com/phish' },
      { appUrl: 'https://safe.example.com' }
    ),
    'https://safe.example.com/'
  );
  assert.equal(resolveRequestOrigin({ host: 'attacker.com/phish' }), '');

  // X-Forwarded-Ssl & X-Forwarded-Port + cf-visitor
  assert.equal(
    resolveRequestOrigin({
      'x-forwarded-ssl': 'on',
      'x-forwarded-port': '8443',
      host: 'proxy.camellia.shop'
    }),
    'https://proxy.camellia.shop:8443/'
  );
  assert.equal(
    resolveRequestOrigin({
      'cf-visitor': '{"scheme":"https"}',
      host: 'cdn.camellia.shop:443'
    }),
    'https://cdn.camellia.shop/'
  );

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"'));
  assert.ok(indexHtml.includes('name="googlebot" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"'));
  assert.ok(indexHtml.includes('property="og:locale" content="en_US"'));
  assert.ok(indexHtml.includes('property="og:image"'));
  assert.ok(indexHtml.includes('property="og:image:type" content="image/jpeg"'));
  assert.ok(indexHtml.includes('property="og:image:width" content="1200"'));
  assert.ok(indexHtml.includes('property="og:image:height" content="630"'));
  assert.ok(indexHtml.includes('property="og:image:alt"'));
  assert.ok(indexHtml.includes('name="twitter:image"'));
  assert.ok(indexHtml.includes('name="twitter:image:alt"'));
  assert.ok(
    DEFAULT_SEO_TITLE.length <= 60,
    `Expected concise title (<=60 chars), got ${DEFAULT_SEO_TITLE.length}`
  );
  assert.ok(
    DEFAULT_SEO_DESCRIPTION.length >= 120 && DEFAULT_SEO_DESCRIPTION.length <= 155,
    `Expected SERP-friendly description (120-155 chars), got ${DEFAULT_SEO_DESCRIPTION.length}`
  );
  assert.ok(
    DEFAULT_SEO_DESCRIPTION.toLowerCase().includes('fashion') &&
      DEFAULT_SEO_DESCRIPTION.toLowerCase().includes('jewelry'),
    'Expected DEFAULT_SEO_DESCRIPTION to include fashion and jewelry'
  );
  assert.ok(indexHtml.includes('name="description"'));
  assert.ok(indexHtml.includes('property="og:description"'));
  assert.ok(indexHtml.includes('name="twitter:description"'));
  assert.ok(
    fs.existsSync(path.join(ROOT, 'public/og-image.jpg')),
    'Expected og-image.jpg public asset to exist'
  );
  const robotsTxt = fs.readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf8');
  assert.ok(robotsTxt.includes('User-agent: *') && robotsTxt.includes('Allow: /') && robotsTxt.includes('Disallow: /api/'));

  const injected = injectSeoMetadataIntoHtml(indexHtml, 'https://custom.camellia.shop/');
  assert.ok(injected.includes('<link rel="canonical" href="https://custom.camellia.shop/" />'));
  assert.ok(injected.includes('<meta property="og:url" content="https://custom.camellia.shop/" />'));
  assert.ok(
    injected.includes(
      '<meta property="og:image" content="https://custom.camellia.shop/og-image.jpg" />'
    )
  );
  assert.ok(
    injected.includes(
      '<meta property="og:image:secure_url" content="https://custom.camellia.shop/og-image.jpg" />'
    )
  );
  assert.ok(
    injected.includes(
      '<meta name="twitter:image" content="https://custom.camellia.shop/og-image.jpg" />'
    )
  );
  const schemaMatch = injected.match(
    /<script[^>]+id="camellia-onlinestore-schema"[^>]*>([\s\S]*?)<\/script>/i
  );
  assert.ok(schemaMatch);
  const parsed = JSON.parse(schemaMatch[1]);
  assert.equal(parsed.url, 'https://custom.camellia.shop/');
  assert.equal(parsed.description, DEFAULT_SEO_DESCRIPTION);
  assert.equal(parsed.alternateName, 'Camellia Shop Partner Catalog');
  assert.equal(parsed.image, 'https://custom.camellia.shop/og-image.jpg');
  assert.equal(parsed['@id'], 'https://custom.camellia.shop/#onlinestore');
  assert.equal(parsed.potentialAction.target.urlTemplate, 'https://custom.camellia.shop/?q={search_term_string}');

  const bareInjected = injectSeoMetadataIntoHtml(
    '<!doctype html><html><head><title>Camellia Shop</title></head><body></body></html>',
    'https://bare.camellia.shop/'
  );
  assert.ok(bareInjected.includes('name="description"'));
  assert.ok(bareInjected.includes('property="og:description"'));
  assert.ok(bareInjected.includes('name="twitter:description"'));
  assert.ok(bareInjected.includes('<meta property="og:image:type" content="image/jpeg" />'));
  assert.ok(bareInjected.includes('<meta property="og:image:width" content="1200" />'));
  assert.ok(bareInjected.includes('<meta property="og:image:height" content="630" />'));
  assert.ok(bareInjected.includes('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />'));
  assert.ok(
    bareInjected.includes(
      '<meta name="googlebot" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />'
    )
  );
  assert.equal(resolveGooglebotContent('noindex, follow'), 'noindex, follow');
  assert.equal(resolveGooglebotContent('noindex, nofollow'), 'noindex, nofollow');
  assert.equal(
    resolveGooglebotContent('noindex, follow, max-image-preview:large'),
    'noindex, follow, max-image-preview:large'
  );
  const noindexInjected = injectSeoMetadataIntoHtml(indexHtml, 'https://custom.camellia.shop/search?q=watch', {
    robots: 'noindex, nofollow'
  });
  assert.ok(noindexInjected.includes('<meta name="robots" content="noindex, nofollow" />'));
  assert.ok(noindexInjected.includes('<meta name="googlebot" content="noindex, nofollow" />'));
  const bareSchemaMatch = bareInjected.match(
    /<script[^>]+id="camellia-onlinestore-schema"[^>]*>([\s\S]*?)<\/script>/i
  );
  assert.ok(bareSchemaMatch);
  const bareParsed = JSON.parse(bareSchemaMatch[1]);
  assert.equal(bareParsed.description, DEFAULT_SEO_DESCRIPTION);

  const robotsOutput = buildRobotsTxt('https://custom.camellia.shop/');
  assert.ok(robotsOutput.includes('Allow: /') && robotsOutput.includes('Sitemap: https://custom.camellia.shop/sitemap.xml'));
  const sitemapOutput = buildSitemapXml('https://custom.camellia.shop/');
  assert.ok(sitemapOutput.includes('<loc>https://custom.camellia.shop/</loc>'));
});

test('parseEventPromotionCsv loads all 7 banner sizes and s.click.aliexpress.com links from event_promotion_830ab32c.csv', () => {
  const csvPath = path.join(ROOT, 'public/assets/aistudio/event_promotion_830ab32c.csv');
  const csvText = fs.readFileSync(csvPath, 'utf8');
  const promos = parseEventPromotionCsv(csvText);

  const expectedSizes = ['190*240', '725*90', '300*250', '160*600', '120*600', '500*500', '320*480'];
  assert.equal(promos.length, expectedSizes.length);
  assert.deepEqual(
    promos.map((p) => p.size),
    expectedSizes
  );

  for (const promo of promos) {
    assert.equal(
      promo.link,
      `https://s.click.aliexpress.com/e/_c3vfU2sh?bz=${promo.size}`,
      `Unexpected event link for size ${promo.size}`
    );
    assert.ok(
      promo.picture.startsWith('https://ae-pic-a1.aliexpress-media.com/kf/'),
      `Expected aliexpress-media CDN image for size ${promo.size}`
    );
    assert.ok(promo.width > 0 && promo.height > 0);
  }

  // Ensures Admitad or blocked URLs inside promo CSV are rejected
  const polluted = `${csvText}\n300*250,en,bad,https://rzekl.com/g/bad,<a>,https://ae-pic-a1.aliexpress-media.com/kf/Sab4a71959b6346c5b08b6fee0d16abe82.png\n999*90,en,bad,https://alitems.com/g/bad,<a>,https://ae-pic-a1.aliexpress-media.com/kf/Sab4a71959b6346c5b08b6fee0d16abe82.png`;
  const filtered = parseEventPromotionCsv(polluted);
  assert.equal(filtered.length, expectedSizes.length);
});

test('AliExpress is integrated across backend endpoints, storefront announcement, and checkout notices', () => {
  const serverTs = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf8');
  assert.ok(serverTs.includes("app.get('/api/promotions'"), 'Expected /api/promotions endpoint in server.ts');
  assert.ok(serverTs.includes('EVENT_PROMOS_CSV_FILE'), 'Expected server.ts to load event_promotion_830ab32c.csv');
  assert.ok(serverTs.includes('storesSupported: Array.from(VALID_STORES)'), 'Expected storesSupported in /api/health');
  assert.ok(serverTs.includes("'AliExpress'"), 'Expected AliExpress in server.ts VALID_STORES');

  const siteControllerTs = fs.readFileSync(path.join(ROOT, 'server/siteController.ts'), 'utf8');
  assert.ok(siteControllerTs.includes('checkoutNotice'), 'Expected checkoutNotice in server/siteController.ts');
  assert.ok(
    siteControllerTs.includes('ensureAliExpressIncluded'),
    'Expected ensureAliExpressIncluded safeguard in normalizeStorefront'
  );

  const productsCtx = fs.readFileSync(path.join(ROOT, 'src/context/ProductsContext.tsx'), 'utf8');
  const announcementMatch = productsCtx.match(/announcementText:\s*'([^']+)'/);
  assert.ok(
    announcementMatch && announcementMatch[1].includes('AliExpress'),
    'Expected DEFAULT_STOREFRONT_COPY.announcementText to include AliExpress'
  );
  assert.ok(
    productsCtx.includes('aliexpressEventUrl') && productsCtx.includes("'/api/promotions'"),
    'Expected ProductsContext to expose aliexpressEventUrl and fetch /api/promotions'
  );

  const topBarTsx = fs.readFileSync(path.join(ROOT, 'src/components/TopBar.tsx'), 'utf8');
  assert.ok(
    topBarTsx.includes('AliExpress Deals') && topBarTsx.includes('AliExpress Global Picks'),
    'Expected AliExpress announcement link and mobile drawer filter in TopBar.tsx'
  );

  const cartDrawerTsx = fs.readFileSync(path.join(ROOT, 'src/components/CartDrawer.tsx'), 'utf8');
  assert.ok(
    cartDrawerTsx.includes('storefrontCopy.checkoutNotice') &&
      cartDrawerTsx.includes('Open AliExpress Event &amp; Checkout'),
    'Expected checkoutNotice and AliExpress checkout CTA in CartDrawer.tsx'
  );

  const modalTsx = fs.readFileSync(path.join(ROOT, 'src/components/ModernProductModal.tsx'), 'utf8');
  assert.ok(
    modalTsx.includes('AliExpress buyer protection'),
    'Expected AliExpress-specific checkout notice in ModernProductModal.tsx'
  );

  const compareDockTsx = fs.readFileSync(path.join(ROOT, 'src/components/ProductCompareDock.tsx'), 'utf8');
  assert.ok(
    compareDockTsx.includes('storefrontCopy.checkoutNotice') &&
      compareDockTsx.includes("originStore === 'AliExpress'"),
    'Expected checkoutNotice and AliExpress CTA styling in ProductCompareDock.tsx'
  );

  const suggestTsx = fs.readFileSync(
    path.join(ROOT, 'src/components/SearchSuggestionsDropdown.tsx'),
    'utf8'
  );
  assert.ok(
    suggestTsx.includes('suggest-search-aliexpress') && suggestTsx.includes('aliexpressStoreUrl'),
    'Expected AliExpress link in SearchSuggestionsDropdown.tsx'
  );

  const storeSectionTsx = fs.readFileSync(path.join(ROOT, 'src/components/StoreSection.tsx'), 'utf8');
  assert.ok(
    storeSectionTsx.includes('storefrontCopy.checkoutNotice'),
    'Expected storefrontCopy.checkoutNotice in StoreSection.tsx disclosure banner'
  );

  const footerTsx = fs.readFileSync(path.join(ROOT, 'src/components/Footer.tsx'), 'utf8');
  assert.ok(
    footerTsx.includes('storefrontCopy.checkoutNotice') && footerTsx.includes('AliExpress Global Picks'),
    'Expected storefrontCopy.checkoutNotice and AliExpress nav in Footer.tsx'
  );
});

test('Backend affiliate configuration is driven by StorefrontConfig for AliExpress and Amazon without global env vars', () => {
  const defaults = resolveAliExpressAffiliateConfig();
  assert.equal(defaults.partner, 'AliExpress');
  assert.equal(defaults.enabled, true);
  assert.equal(defaults.categories.jewelry, ALIEXPRESS_JEWELRY_URL);
  assert.equal(defaults.categories.beauty, ALIEXPRESS_BEAUTY_URL);
  assert.equal(defaults.categories.toys, ALIEXPRESS_TOYS_URL);
  assert.equal(defaults.categories.womensClothing, ALIEXPRESS_WOMENS_CLOTHING_URL);

  // Per-store storefront overrides customize AliExpress and Amazon while rejecting Admitad/Fabrilife
  const configuredAli = resolveAliExpressAffiliateConfig({
    enabled: false,
    portalUrl: 'https://s.click.aliexpress.com/e/_c3JF9Ep7',
    categories: {
      jewelry: 'https://rzekl.com/g/bad-admitad-link',
      beauty: 'https://alitems.com/g/bad-link',
      toys: 'https://wextap.com/bad',
      womensClothing: 'https://s.click.aliexpress.com/e/_c3JF9Ep7'
    }
  });
  assert.equal(configuredAli.enabled, false);
  assert.equal(configuredAli.portalUrl, 'https://s.click.aliexpress.com/e/_c3JF9Ep7');
  assert.equal(configuredAli.categories.jewelry, ALIEXPRESS_JEWELRY_URL);
  assert.equal(configuredAli.categories.beauty, ALIEXPRESS_BEAUTY_URL);
  assert.equal(configuredAli.categories.toys, ALIEXPRESS_TOYS_URL);
  assert.equal(configuredAli.categories.womensClothing, ALIEXPRESS_WOMENS_CLOTHING_URL);
  assert.equal(
    sanitizeAliExpressAffiliateUrl('https://rzekl.com/g/bad', 'beauty'),
    ALIEXPRESS_BEAUTY_URL
  );
  assert.equal(
    sanitizeAliExpressAffiliateUrl('https://s.click.aliexpress.com/e/_c3Nx9xUl', 'jewelry'),
    'https://s.click.aliexpress.com/e/_c3Nx9xUl'
  );

  // Dynamic storefront schema includes validated AliExpress and Amazon affiliateConfig
  const storefrontResolved = sanitizeStorefrontConfig({
    seoDescription: 'Missing categories',
    affiliateConfig: {
      aliexpress: {
        partner: 'AliExpress',
        enabled: true,
        portalUrl: 'https://s.click.aliexpress.com/e/_c3JF9Ep7',
        eventUrl: 'https://s.click.aliexpress.com/e/_c3vfU2sh?bz=725*90',
        squareEventUrl: 'https://s.click.aliexpress.com/e/_c3vfU2sh?bz=500*500',
        allowedHosts: ['s.click.aliexpress.com'],
        categories: {
          jewelry: 'https://rzekl.com/g/bad-override',
          beauty: ALIEXPRESS_BEAUTY_URL,
          toys: ALIEXPRESS_TOYS_URL,
          womensClothing: ALIEXPRESS_WOMENS_CLOTHING_URL
        }
      },
      amazon: {
        associateTag: 'customstore-20',
        linkId: 'customlinkid1234',
        storeUrl: 'https://www.amazon.com/b?node=123456',
        shortUrl: 'https://amzn.to/custom123'
      }
    }
  });
  assert.ok(storefrontResolved.seoDescription.toLowerCase().includes('fashion'));
  assert.ok(storefrontResolved.seoDescription.toLowerCase().includes('jewelry'));
  assert.equal(
    storefrontResolved.affiliateConfig.aliexpress.portalUrl,
    'https://s.click.aliexpress.com/e/_c3JF9Ep7'
  );
  assert.equal(
    storefrontResolved.affiliateConfig.aliexpress.categories.jewelry,
    ALIEXPRESS_JEWELRY_URL
  );
  assert.equal(storefrontResolved.affiliateConfig.amazon.associateTag, 'customstore-20');
  assert.equal(storefrontResolved.affiliateConfig.amazon.linkId, 'customlinkid1234');
  assert.equal(
    sanitizeAmazonAffiliateUrl('https://www.amazon.com/dp/B0BSHF7WHW', 'B0BSHF7WHW'),
    'https://link.amazon/B08HHSrsG'
  );
  assert.equal(
    sanitizeAmazonAffiliateUrl('https://link.amazon/B03AhRq7X'),
    'https://link.amazon/B08HHSrsG'
  );
  assert.equal(
    sanitizeAmazonAffiliateUrl('https://www.amazon.com/dp/B0BSHF7WHW', 'B0BSHF7WHW', {
      associateTag: 'customstore-20',
      linkId: 'customlinkid1234'
    }),
    'https://www.amazon.com/dp/B0BSHF7WHW?tag=customstore-20&linkCode=ll2&linkId=customlinkid1234'
  );

  const combinedResolved = resolveStorefrontAffiliateConfig({
    aliexpress: {
      enabled: false,
      portalUrl: 'https://s.click.aliexpress.com/e/_c4W9fhKh',
      categories: {
        jewelry: 'https://s.click.aliexpress.com/e/_c3JF9Ep7'
      }
    },
    amazon: {
      associateTag: 'storefront-20',
      linkId: 'tenantlink123456'
    }
  });
  assert.equal(combinedResolved.aliexpress.enabled, false);
  assert.equal(
    combinedResolved.aliexpress.portalUrl,
    'https://s.click.aliexpress.com/e/_c4W9fhKh'
  );
  assert.equal(combinedResolved.amazon.associateTag, 'storefront-20');
  assert.equal(
    resolvePartnerProductUrl({
      rawUrl: ALIEXPRESS_JEWELRY_URL,
      originStore: 'AliExpress',
      productId: 'aliexpress-jewelry-accessories',
      affiliateConfig: combinedResolved
    }),
    'https://s.click.aliexpress.com/e/_c3JF9Ep7'
  );
  assert.equal(
    resolvePartnerProductUrl({
      rawUrl: 'https://www.amazon.com/dp/B0BSHF7WHW',
      originStore: 'Amazon',
      asin: 'B0BSHF7WHW',
      affiliateConfig: combinedResolved
    }),
    'https://www.amazon.com/dp/B0BSHF7WHW?tag=storefront-20&linkCode=ll2&linkId=tenantlink123456'
  );

  const envExample = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  assert.ok(!envExample.includes('ALIEXPRESS_'), 'Expected .env.example not to contain global ALIEXPRESS_* env vars');

  const serverTs = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf8');
  assert.ok(
    serverTs.includes("app.get('/api/affiliate/config'") &&
      serverTs.includes("app.put('/api/internal/affiliate-config'") &&
      serverTs.includes('resolveStorefrontAffiliateConfig') &&
      serverTs.includes('resolvePartnerProductUrl'),
    'Expected multi-tenant DB routes and centralized affiliate resolution in server.ts'
  );
  const siteControllerTs = fs.readFileSync(path.join(ROOT, 'server/siteController.ts'), 'utf8');
  assert.ok(
    siteControllerTs.includes('seoDescription') &&
      siteControllerTs.includes('affiliateConfig') &&
      siteControllerTs.includes('resolvePartnerProductUrl'),
    'Expected seoDescription, affiliateConfig, and resolvePartnerProductUrl in server/siteController.ts'
  );
  const productsCtx = fs.readFileSync(path.join(ROOT, 'src/context/ProductsContext.tsx'), 'utf8');
  assert.ok(
    productsCtx.includes('storefrontCopy.seoDescription') &&
      productsCtx.includes('resolveCartPartnerUrl') &&
      productsCtx.includes('resolveTenantApiUrl') &&
      productsCtx.includes('affiliateConfig?.amazon'),
    'Expected ProductsContext.tsx to use centralized resolveCartPartnerUrl, tenant URLs, and DB-driven affiliateConfig'
  );
});

test('Shared search helpers and multi-tenant API routing behave deterministically across client and server', () => {
  assert.equal(buildAmazonSearchUrl(''), 'https://link.amazon/B08HHSrsG');
  assert.equal(buildAmazonSearchUrl('sweater'), 'https://link.amazon/B08HHSrsG');
  assert.equal(
    buildAmazonSearchUrl('usb hub', { associateTag: 'tenant-20', linkId: 'tenantlink1234' }),
    'https://www.amazon.com/s?k=usb%20hub&tag=tenant-20&linkCode=ll2&linkId=tenantlink1234'
  );
  assert.equal(buildShopzSearchUrl(''), SHOPZ_REF_BASE);
  assert.equal(
    buildShopzSearchUrl('smart watch'),
    'https://www.shopz.com.bd/?s=smart%20watch&post_type=product&ref=mahbubur-rahman-shahin'
  );
  assert.equal(buildRelevaSearchUrl(''), RELEVA_HOME_URL);
  assert.equal(
    buildRelevaSearchUrl('earbuds'),
    'https://releva.com.bd/index.php?route=product/search&search=earbuds'
  );
  assert.equal(buildRelevaSearchUrl('earbuds').includes('tracking='), false);

  assert.equal(resolveActiveTenantId(''), 'default');
  assert.equal(resolveActiveTenantId('?tenant=Default'), 'default');
  assert.equal(resolveActiveTenantId('?tenant=Partner-BD_01'), 'partner-bd_01');
  assert.equal(resolveActiveTenantId('?storefrontId=jewelry_boutique'), 'jewelry_boutique');
  assert.equal(resolveActiveTenantId('?tenant=&storefrontId=Fallback_Shop'), 'fallback_shop');
  assert.equal(resolveActiveTenantId('/store?storefrontId=Path_Shop'), 'path_shop');
  assert.equal(resolveActiveTenantId('https://camellia.shop/deals?storefrontId=Full_Url_Shop'), 'full_url_shop');
  assert.equal(resolveActiveTenantId('https://camellia.shop/#/catalog?storefrontId=Hash_Shop'), 'hash_shop');
  assert.equal(resolveActiveTenantId('?foo=1#/catalog?storefrontId=Combined_Hash'), 'combined_hash');
  assert.equal(resolveActiveTenantId('#/deals?tenant=Hash_Only'), 'hash_only');
  assert.equal(resolveActiveTenantId('?tenant=../../evil'), 'default');

  assert.equal(resolveTenantApiUrl('/api/storefront', 'default'), '/api/storefront');
  assert.equal(resolveTenantApiUrl('/api/storefront', 'qa_tenant'), '/api/storefront?tenant=qa_tenant');
  assert.equal(
    resolveTenantApiUrl('/api/catalog?store=Amazon', 'qa_tenant'),
    '/api/catalog?store=Amazon&tenant=qa_tenant'
  );
  assert.equal(
    resolveTenantApiUrl('/api/catalog?store=Amazon&storefrontId=Embedded_Shop'),
    '/api/catalog?store=Amazon&tenant=embedded_shop'
  );
  assert.equal(
    resolveTenantApiUrl('/api/catalog?store=Amazon&tenant=&storefrontId=Embedded_Fallback'),
    '/api/catalog?store=Amazon&tenant=embedded_fallback'
  );
  assert.equal(
    resolveTenantApiUrl('/api/catalog?store=Amazon&tenant=stale', 'qa_tenant'),
    '/api/catalog?store=Amazon&tenant=qa_tenant'
  );
  assert.equal(
    resolveTenantApiUrl('/api/catalog?store=Amazon&tenant=stale', 'default'),
    '/api/catalog?store=Amazon'
  );
  assert.equal(normalizeTenantId('QA-Store_01'), 'qa-store_01');
  assert.equal(normalizeTenantId('../bad'), 'default');
  assert.deepEqual(buildTenantHeaders('default'), {});
  assert.deepEqual(
    buildTenantHeaders('default', {
      'X-Tenant-Id': 'stale',
      'X-Storefront-Id': 'stale-alias',
      Accept: 'application/json'
    }),
    {
      Accept: 'application/json'
    }
  );
  assert.deepEqual(
    buildTenantHeaders('qa_tenant', {
      'Content-Type': 'application/json',
      'X-Storefront-Id': 'stale-alias'
    }),
    {
      'Content-Type': 'application/json',
      'x-tenant-id': 'qa_tenant'
    }
  );
  const fetchInit = resolveTenantFetchInit('qa_tenant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Tenant-Id': 'stale' }
  });
  assert.deepEqual(fetchInit.headers, {
    'Content-Type': 'application/json',
    'x-tenant-id': 'qa_tenant'
  });
  assert.equal(
    resolveRequestTenantId({
      headers: { 'X-Tenant-Id': '  Header_Shop  ', 'X-Storefront-Id': 'Legacy_Shop' }
    }),
    'header_shop'
  );
  assert.equal(
    resolveRequestTenantId({
      headers: { 'X-Storefront-Id': '  Legacy_Shop  ' }
    }),
    'legacy_shop'
  );
  assert.equal(
    resolveRequestTenantId({
      url: '/api/storefront?storefrontId=Url_Embedded',
      headers: { 'X-Tenant-Id': 'Header_Shop' }
    }),
    'url_embedded'
  );
  assert.equal(
    resolveRequestTenantId({
      query: { tenant: 'Query_Shop' },
      headers: { 'X-Tenant-Id': 'Header_Shop' }
    }),
    'query_shop'
  );
  assert.equal(
    resolveRequestTenantId({
      bodyTenantId: '../invalid',
      query: { tenant: 'Query_Shop' }
    }),
    'default'
  );

  const bannerTsx = fs.readFileSync(path.join(ROOT, 'src/components/AliExpressEventBanner.tsx'), 'utf8');
  assert.ok(
    bannerTsx.includes('aliexpressEnabled') && bannerTsx.includes('if (!aliexpressEnabled) return null;'),
    'Expected AliExpressEventBanner to respect storefront aliexpressEnabled toggle'
  );

  const serverTs = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf8');
  assert.ok(
    serverTs.includes('resolveTenantId') &&
      serverTs.includes('normalizeTenantId') &&
      serverTs.includes('resolveRequestTenantId') &&
      serverTs.includes('X-Tenant-Id,X-Storefront-Id') &&
      serverTs.includes('Origin, X-Tenant-Id, X-Storefront-Id') &&
      serverTs.includes('getTenantStorefront') &&
      serverTs.includes('tenants?: Record<string, StorefrontConfig>'),
    'Expected multi-tenant storefront storage, centralized tenant validation, CORS tenant headers, and resolution helpers in server.ts'
  );

  const productsCtx = fs.readFileSync(path.join(ROOT, 'src/context/ProductsContext.tsx'), 'utf8');
  assert.ok(
    productsCtx.includes('activeStorefrontData?.tenantId || clientTenantId') &&
      productsCtx.includes("resolveTenantApiUrl('/api/storefront', clientTenantId)") &&
      productsCtx.includes("resolveTenantApiUrl('/api/promotions', clientTenantId)") &&
      productsCtx.includes('resolveTenantFetchInit(clientTenantId'),
    'Expected ProductsContext.tsx to track dynamic clientTenantId, send x-tenant-id headers, and isolate activeStorefrontData across transitions'
  );
});

test('Product grids enforce 2-col mobile, 3-col tablet, 5-col laptop (1024-1439px), 6-col large desktop (1440px+), and equal-height cards', () => {
  const gridClassPattern =
    'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 min-[1440px]:grid-cols-6 gap-2.5 sm:gap-4 lg:gap-5 xl:gap-6 items-stretch';
  const filesWithProductGrids = [
    'src/components/StoreSection.tsx',
    'src/components/AmazonShowcaseSection.tsx',
    'src/components/CustomerThemesSection.tsx',
    'src/components/SponsorsSection.tsx'
  ];

  for (const relPath of filesWithProductGrids) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.ok(
      content.includes(gridClassPattern),
      `Expected responsive 2/3/4-5 col grid classes in ${relPath}`
    );
    assert.ok(
      content.includes('h-full') && content.includes('flex flex-col justify-between'),
      `Expected equal-height flex column card alignment in ${relPath}`
    );
    assert.equal(
      content.includes('min-[481px]:grid-cols-2'),
      false,
      `Found legacy 1-column mobile breakpoint in ${relPath}`
    );
  }
});

test('mixProductsAcrossCategories mixes products evenly across all catalog categories for All Departments', () => {
  const csvPath = path.join(ROOT, 'public/assets/aistudio/my-affiliate-links-mahbubur-rahman-shahin_937a8a27.csv');
  const csvRecords = parseShopzCsvRecords(fs.readFileSync(csvPath, 'utf8'));
  const fullCatalog = [...CURATED_CATALOG_RECORDS, ...csvRecords];
  const allCategories = new Set(fullCatalog.map((item) => item.category));

  const mixed = mixProductsAcrossCategories(fullCatalog);
  assert.equal(mixed.length, fullCatalog.length);

  // Every distinct category should appear within the very first page of 48 items
  const firstPageCategories = new Set(mixed.slice(0, 48).map((item) => item.category));
  assert.equal(firstPageCategories.size, allCategories.size);

  // Consecutive items across the first cycle must span distinct categories
  const firstCycleCategories = new Set(mixed.slice(0, allCategories.size).map((item) => item.category));
  assert.equal(firstCycleCategories.size, allCategories.size);

  const storeSectionTsx = fs.readFileSync(path.join(ROOT, 'src/components/StoreSection.tsx'), 'utf8');
  assert.ok(
    storeSectionTsx.includes('mixProductsAcrossCategories'),
    'Expected StoreSection.tsx to use mixProductsAcrossCategories for All Departments (Mega Store)'
  );
});

test('Generated placeholder images keep imageIsIllustrative=true and disclose representative preview status', () => {
  const unifiedSource = fs.readFileSync(path.join(ROOT, 'src/data/unifiedProductsData.ts'), 'utf8');
  assert.ok(
    unifiedSource.includes('isGeneratedManifestImage') &&
      unifiedSource.includes('/\\/gen-[^/]+$/i'),
    'Expected unifiedProductsData.ts to keep imageIsIllustrative=true for gen-* placeholder images'
  );

  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src/data/productImageManifest.json'), 'utf8')
  ) as Record<string, string>;
  const relevaManifestEntries = Object.entries(manifest).filter(([id]) => id.startsWith('releva-bd-'));
  assert.equal(relevaManifestEntries.length, 48);
  assert.ok(
    relevaManifestEntries.every(([id, p]) => p.startsWith(`./images/products/${id}.`) && !/\/gen-/i.test(p)),
    'Expected Releva BD manifest entries to use authentic downloaded releva-bd-* product photos'
  );

  const storeSectionTsx = fs.readFileSync(path.join(ROOT, 'src/components/StoreSection.tsx'), 'utf8');
  const modalTsx = fs.readFileSync(path.join(ROOT, 'src/components/ModernProductModal.tsx'), 'utf8');
  assert.ok(
    storeSectionTsx.includes('product.imageIsIllustrative'),
    'Expected StoreSection cards to display illustrative preview indicator'
  );
  assert.ok(
    modalTsx.includes('product.imageIsIllustrative'),
    'Expected ModernProductModal to display illustrative preview indicator'
  );
});

test('BD shop products always format prices in Taka (৳) regardless of selected currency and replace Sohoj Affiliates with Illin BD', () => {
  assert.equal(PARTNER_STORE_LIST.includes('Illin BD'), true);
  assert.equal((PARTNER_STORE_LIST as string[]).includes('Sohoj Affiliates'), false);
  assert.equal((STORE_CATEGORIES as string[]).includes('Sohoj Affiliate Network'), false);
  for (const code of REGION_ORDER) {
    assert.equal(
      (REGION_PROFILES[code].storePriority as string[]).includes('Sohoj Affiliates'),
      false,
      `Expected Sohoj Affiliates removed from ${code} storePriority`
    );
  }

  assert.equal((PARTNER_STORE_LIST as string[]).includes('BanglaShoppers'), false);
  assert.equal((STORE_CATEGORIES as string[]).includes('BanglaShoppers Beauty'), false);
  assert.equal((PARTNER_STORE_LIST as string[]).includes('ExonHost'), false);
  assert.equal((STORE_CATEGORIES as string[]).includes('Cloud Hosting & Domains'), false);

  const bdStores = new Set(['Shopz BD', 'Star Tech', 'Releva BD', 'Illin BD']);
  const bdRecords = CURATED_CATALOG_RECORDS.filter((r) => bdStores.has(r.originStore));
  assert.ok(bdRecords.length > 800, 'Expected full BD catalog records');
  assert.ok(
    bdRecords.every((r) => r.nativeCurrency === 'BDT'),
    'Expected every BD shop listing to declare nativeCurrency=BDT'
  );

  for (const cur of ['USD', 'EUR', 'GBP', 'INR', 'BDT'] as const) {
    assert.equal(
      formatCatalogPrice({
        usdAmount: 23.29,
        nativePrice: 2830,
        nativeCurrency: 'BDT',
        currency: cur
      }),
      '৳2,830',
      `Expected BD shop product to format in Taka under currency=${cur}`
    );
    assert.equal(
      formatCatalogPrice({
        usdAmount: 0,
        nativePrice: 0,
        nativeCurrency: 'BDT',
        currency: cur
      }),
      'Check Live Price'
    );
  }

  assert.equal(
    formatCatalogPrice({
      usdAmount: 99.99,
      currency: 'USD'
    }),
    '$99.99'
  );
});

import { serverConfig } from '../server/config.ts';
import {
  createHelmetMiddleware,
  eventInputSchema,
  internalControlSchema,
  isOriginAllowedForRequest,
  isSafeOutboundGeoIpUrl,
  profileDeleteSchema,
  recommendationsInputSchema,
  timingSafeEqualSecret
} from '../server/middleware/security.ts';

test('Security & structure hardening matches Website Security & Structure Guide', () => {
  // 1. Centralized config and names-only .env.example
  assert.ok(serverConfig.port >= 1 && serverConfig.port <= 65535);
  assert.ok(serverConfig.apiRateLimitMax >= 10);
  const envExample = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  for (const rawLine of envExample.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    assert.ok(
      /^[A-Z0-9_]+=$/.test(line),
      `Expected .env.example line to be NAME= with no value, got "${line}"`
    );
  }
  const serverTs = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf8');
  const controllerTs = fs.readFileSync(path.join(ROOT, 'server/siteController.ts'), 'utf8');
  assert.equal(serverTs.includes('process.env.'), false, 'server.ts should read env via server/config.ts');
  assert.equal(
    controllerTs.includes('process.env.'),
    false,
    'server/siteController.ts should read env via server/config.ts'
  );

  // 2. SSRF protection blocks loopback, link-local metadata, private IPv4/IPv6, and plain HTTP
  assert.equal(isSafeOutboundGeoIpUrl('http://ipapi.co/{ip}/json/'), false);
  assert.equal(isSafeOutboundGeoIpUrl('https://127.0.0.1/lookup'), false);
  assert.equal(isSafeOutboundGeoIpUrl('https://169.254.169.254/latest/meta-data/'), false);
  assert.equal(isSafeOutboundGeoIpUrl('https://10.0.0.5/geo'), false);
  assert.equal(isSafeOutboundGeoIpUrl('https://192.168.1.1/geo'), false);
  assert.equal(isSafeOutboundGeoIpUrl('https://localhost/geo'), false);
  assert.equal(isSafeOutboundGeoIpUrl('https://ipapi.co/{ip}/json/'), true);

  // 3. Constant-time token comparison and CORS enforcement
  assert.equal(timingSafeEqualSecret('correct-secret-123', 'correct-secret-123'), true);
  assert.equal(timingSafeEqualSecret('wrong-secret-123', 'correct-secret-123'), false);
  assert.equal(timingSafeEqualSecret('', 'correct-secret-123'), false);

  const mockReq = {
    headers: { host: 'camellia.example.com' }
  } as unknown as import('express').Request;
  assert.equal(isOriginAllowedForRequest('https://camellia.example.com', mockReq, true), true);
  assert.equal(isOriginAllowedForRequest('https://evil.attacker.com', mockReq, true), false);
  assert.equal(isOriginAllowedForRequest('http://localhost:5173', mockReq, true), false);

  // 4. Zod schema input validation
  assert.equal(recommendationsInputSchema.safeParse({ budgetUsd: -5 }).success, false);
  assert.equal(recommendationsInputSchema.safeParse({ budgetUsd: 100, limit: 6 }).success, true);
  assert.equal(eventInputSchema.safeParse({ eventType: 'invalid_action' }).success, false);
  assert.equal(eventInputSchema.safeParse({ eventType: 'save_item', productId: 'item-1' }).success, true);
  assert.equal(profileDeleteSchema.safeParse({ sessionId: 'short' }).success, false);
  assert.equal(internalControlSchema.safeParse({ instruction: '' }).success, false);

  // 5. Helmet, HTTPS redirect, rate limiters, README, SEO files, and Legal dialogs
  assert.ok(serverTs.includes('enforceHttpsInProduction'));
  assert.ok(serverTs.includes('createHelmetMiddleware'));
  assert.ok(serverTs.includes('internalRateLimiter'));
  assert.ok(serverTs.includes('sanitizedErrorHandler'));
  assert.ok(fs.existsSync(path.join(ROOT, 'README.md')), 'Expected README.md at repository root');
  assert.ok(fs.existsSync(path.join(ROOT, 'public/sitemap.xml')), 'Expected public/sitemap.xml');
  const robotsTxt = fs.readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf8');
  assert.ok(robotsTxt.includes('Disallow: /api/internal/'));

  const footerTsx = fs.readFileSync(path.join(ROOT, 'src/components/Footer.tsx'), 'utf8');
  assert.ok(footerTsx.includes('Privacy Policy'));
  assert.ok(footerTsx.includes('Terms of Service'));
  assert.ok(footerTsx.includes('Contact'));
});

test('Amazon Fashion & Jewelry category, streamlined short URLs, and brand + fallbackImage schema are wired end-to-end', () => {
  // 1. Category registration in catalogRecords, STORE_CATEGORIES, siteController, and UI navigation
  assert.equal(AMAZON_STORE_URL, 'https://link.amazon/B08HHSrsG');
  assert.equal(AMAZON_LINK_SHORT, 'https://link.amazon/B08HHSrsG');

  const amazonFashionRecords = CURATED_CATALOG_RECORDS.filter(
    (r) => r.originStore === 'Amazon' && r.category === 'Amazon Fashion & Jewelry'
  );
  assert.ok(
    amazonFashionRecords.length >= 200,
    `Expected imported Amazon Fashion & Jewelry CSV records, got ${amazonFashionRecords.length}`
  );
  assert.ok(
    amazonFashionRecords.every((r) => Boolean(r.brand && r.brand.trim().length > 0)),
    'Expected every Amazon Fashion & Jewelry record to have a non-empty brand'
  );

  const siteControllerTs = fs.readFileSync(path.join(ROOT, 'server/siteController.ts'), 'utf8');
  assert.ok(
    siteControllerTs.includes("'Amazon Fashion & Jewelry'") &&
      siteControllerTs.includes('fallbackImage?: string;') &&
      siteControllerTs.includes('PRODUCT_CATEGORY_MAPPING_RULES') &&
      siteControllerTs.includes('mapProductCategoryForStore'),
    'Expected server/siteController.ts to support Amazon Fashion & Jewelry category, category mapping guide, and fallbackImage schema'
  );

  for (const relPath of [
    'src/components/TopBar.tsx',
    'src/components/Hero.tsx',
    'src/components/CustomerThemesSection.tsx',
    'src/components/StoreControlWorkbench.tsx',
    'src/components/Footer.tsx'
  ]) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.ok(
      content.includes('Amazon Fashion & Jewelry'),
      `Expected ${relPath} to reference Amazon Fashion & Jewelry`
    );
  }

  // 2. Streamlined Amazon short URL routing and custom shortUrl overrides
  assert.equal(
    sanitizeAmazonAffiliateUrl('https://www.amazon.com/dp/B0B7CPSN2K'),
    'https://link.amazon/B08HHSrsG'
  );
  const customShortConfig = resolveStorefrontAffiliateConfig({
    amazon: { shortUrl: 'https://link.amazon/custom99' }
  });
  assert.equal(
    sanitizeAmazonAffiliateUrl(
      'https://www.amazon.com/dp/B0B7CPSN2K',
      undefined,
      customShortConfig.amazon
    ),
    'https://link.amazon/custom99'
  );
  assert.equal(
    buildAmazonSearchUrl('sweater dress', customShortConfig.amazon),
    'https://link.amazon/custom99'
  );

  for (const relPath of [
    'src/components/CartDrawer.tsx',
    'src/components/TopBar.tsx',
    'src/components/Hero.tsx',
    'src/components/CustomerThemesSection.tsx',
    'src/components/AmazonShowcaseSection.tsx',
    'src/components/StoreSection.tsx'
  ]) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.ok(
      content.includes('amazonShortUrl'),
      `Expected ${relPath} to use streamlined amazonShortUrl`
    );
    assert.equal(
      content.includes('amazonStoreUrl'),
      false,
      `Expected ${relPath} to replace duplicate amazonStoreUrl with streamlined amazonShortUrl`
    );
  }

  // 3. brand & fallbackImage schema support across types, hydration, showcase, context, and addToCart consumers
  const productTypesTs = fs.readFileSync(path.join(ROOT, 'src/types/product.ts'), 'utf8');
  assert.ok(
    productTypesTs.includes('brand?: string;') && productTypesTs.includes('fallbackImage?: string;'),
    'Expected Product interface to include brand and fallbackImage'
  );

  const amazonShowcaseTs = fs.readFileSync(path.join(ROOT, 'src/data/amazonProductsData.ts'), 'utf8');
  assert.ok(
    amazonShowcaseTs.includes('brand: string;') && amazonShowcaseTs.includes('fallbackImage: string;'),
    'Expected AmazonShowcaseProduct to include brand and fallbackImage'
  );

  const unifiedProductsTs = fs.readFileSync(path.join(ROOT, 'src/data/unifiedProductsData.ts'), 'utf8');
  assert.ok(
    unifiedProductsTs.includes('record.fallbackImage') &&
      unifiedProductsTs.includes('fallbackImage: localFallback'),
    'Expected hydrateCatalogRecord in unifiedProductsData.ts to respect record.fallbackImage'
  );

  const productsCtxTs = fs.readFileSync(path.join(ROOT, 'src/context/ProductsContext.tsx'), 'utf8');
  assert.ok(
    productsCtxTs.includes('mergeProductWithOverride') &&
      productsCtxTs.includes('IMAGE_ASSET_MAP.heroWorkspace') &&
      productsCtxTs.includes('resolveCartPartnerUrl'),
    'Expected ProductsContext.tsx to use mergeProductWithOverride, IMAGE_ASSET_MAP.heroWorkspace fallback, and resolveCartPartnerUrl'
  );

  for (const relPath of [
    'src/components/Hero.tsx',
    'src/components/AmazonShowcaseSection.tsx',
    'src/components/CustomerThemesSection.tsx',
    'src/components/StoreSection.tsx',
    'src/components/ModernProductModal.tsx'
  ]) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.ok(
      content.includes('brand:') && content.includes('fallbackImage:'),
      `Expected ${relPath} addToCart calls to include both brand and fallbackImage`
    );
  }
});

test('resolveCartPartnerUrl prioritizes store-specific links in CartDrawer and AI storefront instructions include category mapping', () => {
  // 1. Live matched product always takes priority with store-specific affiliate tracking
  const liveCatalog = [
    {
      id: 'shopz-live-1',
      originStore: 'Shopz BD' as const,
      affiliateUrl: 'https://www.shopz.com.bd/product/baseus-lamp',
      urlKind: 'product' as const
    },
    {
      id: 'amz-live-1',
      originStore: 'Amazon' as const,
      affiliateUrl: 'https://www.amazon.com/dp/B0B7CPSN2K',
      asin: 'B0B7CPSN2K',
      urlKind: 'product' as const
    }
  ];

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'shopz-live-1',
      fallbackUrl: 'https://unrelated.example.com/item',
      originStore: 'Shopz BD',
      catalogProducts: liveCatalog
    }),
    'https://www.shopz.com.bd/product/baseus-lamp?ref=mahbubur-rahman-shahin'
  );

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'amz-live-1',
      fallbackUrl: '#store',
      originStore: 'Amazon',
      catalogProducts: liveCatalog
    }),
    'https://link.amazon/B08HHSrsG'
  );

  // 2. When item is absent from live catalog, store-specific portal/tracked links take priority over stale/blocked/#store fallbacks
  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-startech',
      fallbackUrl: 'https://www.startech.com.bd/colmi-p71',
      originStore: 'Star Tech',
      catalogProducts: liveCatalog
    }),
    `https://www.startech.com.bd/colmi-p71?tracking=${STARTECH_TRACKING_PARAM}`
  );

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-illin',
      fallbackUrl: 'https://sohojaffiliates.com/legacy',
      originStore: 'Illin BD',
      catalogProducts: liveCatalog
    }),
    ILLIN_AFFILIATE_URL
  );

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-aliexpress',
      fallbackUrl: 'https://rzekl.com/blocked',
      originStore: 'AliExpress',
      catalogProducts: liveCatalog
    }),
    resolveStorePortalUrl('AliExpress')
  );

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-shopz',
      fallbackUrl: 'https://unrelated.example.com/redirect',
      originStore: 'Shopz BD',
      catalogProducts: liveCatalog
    }),
    SHOPZ_REF_BASE
  );

  // 3. CartDrawer & CartContext wire resolveCartPartnerUrl and fallbackImage normalization
  const cartDrawerTsx = fs.readFileSync(path.join(ROOT, 'src/components/CartDrawer.tsx'), 'utf8');
  assert.ok(
    cartDrawerTsx.includes('resolveCartPartnerUrl') &&
      cartDrawerTsx.includes('item.product.fallbackImage || matched?.fallbackImage'),
    'Expected CartDrawer.tsx to resolve store-specific URLs via resolveCartPartnerUrl and preserve fallbackImage'
  );

  const cartContextTsx = fs.readFileSync(path.join(ROOT, 'src/context/CartContext.tsx'), 'utf8');
  assert.ok(
    cartContextTsx.includes('normalizeSavedCartItems') &&
      cartContextTsx.includes('normalizeSavedCartProduct') &&
      cartContextTsx.includes('normalizeCartQuantity'),
    'Expected CartContext.tsx to normalize saved cart items and fallbackImage in hydration and addToCart'
  );

  // 4. AI storefront instructions & deterministic product category mapping cover all categories
  assert.ok(
    PRODUCT_CATEGORY_MAPPING_RULES.some((rule) => rule.startsWith('Amazon Fashion & Jewelry')) &&
      PRODUCT_CATEGORY_MAPPING_RULES.some((rule) => rule.startsWith('Illin BD Home & Tech')) &&
      PRODUCT_CATEGORY_MAPPING_RULES.some((rule) => rule.startsWith('Star Tech BD Gadgets')),
    'Expected PRODUCT_CATEGORY_MAPPING_RULES to document all storefront categories'
  );

  assert.equal(
    mapProductCategoryForStore('Sweaters', 'Mock Neck Sweater Dress', 'Fashion', 'Amazon'),
    'Amazon Fashion & Jewelry'
  );
  assert.equal(
    mapProductCategoryForStore('Audio', 'Wireless ANC Headphones', 'Studio', 'Amazon'),
    'Audio & Headphones'
  );
  assert.equal(
    mapProductCategoryForStore('', 'Brightening Soap & Care', 'Home', 'Illin BD'),
    'Illin BD Home & Tech'
  );
  assert.equal(
    mapProductCategoryForStore('', 'Star Tech Featured Pick', 'Tech', 'Star Tech'),
    'Star Tech BD Gadgets'
  );
  assert.equal(
    mapProductCategoryForStore('', 'Portable Desk Gadget', 'General', 'Shopz BD'),
    'Shopz BD Tech Deals'
  );
});

test('Product category mapping definitions enrich storefront metadata and mergeProductWithOverride prioritizes brand and image metadata', () => {
  // 1. Category definitions cover all 16 storefront categories
  assert.equal(PRODUCT_CATEGORY_DEFINITIONS.length, 16);
  const fabrilifeDef = PRODUCT_CATEGORY_DEFINITIONS.find(
    (d) => d.category === 'Fabrilife Winterwear'
  );
  assert.ok(fabrilifeDef && fabrilifeDef.keywords.includes('palazzo'));
  const amazonFashionDef = PRODUCT_CATEGORY_DEFINITIONS.find(
    (d) => d.category === 'Amazon Fashion & Jewelry'
  );
  assert.ok(amazonFashionDef && amazonFashionDef.keywords.includes('necklace'));

  const enrichedFashion = enrichProductCategoryMetadata({
    rawCategory: 'Dresses',
    title: 'GRACE KARIN Fall Wedding Guest Dress',
    department: '',
    originStore: 'Amazon'
  });
  assert.equal(enrichedFashion.category, 'Amazon Fashion & Jewelry');
  assert.equal(enrichedFashion.department, 'Amazon Fashion & Jewelry');

  // 2. Product merging prioritizes authentic base brand over generic placeholder and keeps image fallbacks
  const baseProduct = {
    id: 'amz-mx-master-3s',
    title: 'Logitech MX Master 3S Wireless Mouse',
    brand: 'Logitech',
    mainImage: 'https://cdn.example.com/mx-master.jpg',
    fallbackImage: './images/products/amz-mx-master-3s.jpg',
    galleryImages: ['https://cdn.example.com/mx-master.jpg', './images/products/amz-mx-master-3s.jpg'],
    imageIsIllustrative: false,
    highlights: ['8K DPI sensor'],
    specs: [{ label: 'Brand', value: 'Logitech' }],
    tags: ['mouse']
  };

  const mergedWithGenericPlaceholder = mergeProductWithOverride(
    baseProduct,
    {
      id: 'amz-mx-master-3s',
      title: 'Logitech MX Master 3S — Featured Pick',
      brand: 'Camellia Pick',
      mainImage: '',
      fallbackImage: '',
      galleryImages: [],
      highlights: [],
      specs: []
    },
    './images/products/default-fallback.jpg'
  );

  assert.equal(mergedWithGenericPlaceholder.brand, 'Logitech');
  assert.equal(mergedWithGenericPlaceholder.mainImage, 'https://cdn.example.com/mx-master.jpg');
  assert.equal(
    mergedWithGenericPlaceholder.fallbackImage,
    './images/products/amz-mx-master-3s.jpg'
  );
  assert.deepEqual(mergedWithGenericPlaceholder.galleryImages, [
    'https://cdn.example.com/mx-master.jpg',
    './images/products/amz-mx-master-3s.jpg'
  ]);
  assert.deepEqual(mergedWithGenericPlaceholder.highlights, ['8K DPI sensor']);

  // Explicit non-generic brand & new image override cleanly take precedence
  const mergedWithExplicitUpdate = mergeProductWithOverride(baseProduct, {
    id: 'amz-mx-master-3s',
    brand: 'Logitech MX Series',
    mainImage: 'https://cdn.example.com/mx-master-new.jpg'
  });
  assert.equal(mergedWithExplicitUpdate.brand, 'Logitech MX Series');
  assert.equal(
    mergedWithExplicitUpdate.mainImage,
    'https://cdn.example.com/mx-master-new.jpg'
  );
  assert.equal(
    mergedWithExplicitUpdate.fallbackImage,
    './images/products/amz-mx-master-3s.jpg'
  );

  // 3. Curated records and CSV data loaders attach fallbackImage from manifest
  const amzFashionSample = CURATED_CATALOG_RECORDS.find((r) =>
    r.id.startsWith('amz-csv-') && r.fallbackImage
  );
  assert.ok(
    amzFashionSample?.fallbackImage?.startsWith('./images/products/amz-csv-'),
    'Expected CURATED_CATALOG_RECORDS Amazon Fashion records to include manifest fallbackImage'
  );

  const csvRaw = fs.readFileSync(
    path.join(ROOT, 'public/assets/aistudio/my-affiliate-links-mahbubur-rahman-shahin_937a8a27.csv'),
    'utf8'
  );
  const parsedCsv = parseShopzCsvRecords(csvRaw);
  assert.ok(
    parsedCsv.some((r) => Boolean(r.fallbackImage)),
    'Expected parseShopzCsvRecords data loader to populate fallbackImage from manifest'
  );
});

test('Consolidated category mapping, image fallback resolution, and saved cart item normalization behave deterministically', () => {
  // 1. Consolidated Shopz/CSV category classification and price/badge overrides
  assert.equal(inferShopzSubCategory('QCY T13 ANC Wireless Earbuds'), 'Wireless Earbuds');
  assert.equal(
    mapCsvCategoryToStoreCategory('Smartwatch', 'COLMI P71 Smart Watch', 'Shopz BD'),
    'Wearables & Smartwatches'
  );
  assert.equal(
    mapCsvCategoryToStoreCategory('Dresses', 'Summer Maxi Dress', 'Amazon'),
    'Amazon Fashion & Jewelry'
  );
  const priceAdjusted = applyPriceAndBadgeOverride(
    { price: 25, originalPrice: 35, badge: 'New' },
    { price: 19.99, badge: 'Deal' }
  );
  assert.equal(priceAdjusted.price, 19.99);
  assert.equal(priceAdjusted.originalPrice, 35);
  assert.equal(priceAdjusted.badge, 'Deal');

  assert.equal(sanitizePriceBadgeOverride({ price: -5, badge: '   ' }), undefined);
  assert.equal(sanitizePriceBadgeOverride({ price: 999999999 }), undefined);
  assert.deepEqual(
    sanitizePriceBadgeOverride({ price: 25, originalPrice: 20, badge: '  <b>Hot\tDeal</b>  ' }),
    { price: 25, badge: 'Hot Deal' }
  );
  const protoInjectedInput = JSON.parse(
    '{"__proto__":{"price":1},"constructor":{"price":2},"prototype":{"price":3}," item-a ":{"price":14.559,"originalPrice":20,"badge":" Save "},"item-invalid":{"price":-10}}'
  );
  const normalizedOverrides = normalizePriceOverrideMap(protoInjectedInput);
  assert.deepEqual(normalizedOverrides, {
    'item-a': { price: 14.56, originalPrice: 20, badge: 'Save' }
  });
  assert.equal(Object.prototype.hasOwnProperty.call(normalizedOverrides, 'constructor'), false);
  const patchedOverrides = mergePriceOverridePatches(normalizedOverrides, [
    { productId: '__proto__', price: 1 },
    { productId: 'item-a', badge: 'Hot Deal' },
    { productId: 'item-b', price: 42 }
  ]);
  assert.deepEqual(patchedOverrides, {
    'item-a': { price: 14.56, originalPrice: 20, badge: 'Hot Deal' },
    'item-b': { price: 42 }
  });
  const raisedPriceOverrides = applyPriceAndBadgeOverride(
    { price: 25, originalPrice: 35, badge: 'New' },
    { price: 40 }
  );
  assert.equal(raisedPriceOverrides.price, 40);
  assert.equal(raisedPriceOverrides.originalPrice, undefined);

  // 2. Standardized image fallback resolution filters blocked/unsafe URLs cleanly
  assert.equal(sanitizeImageUrl('https://rzekl.com/bad.jpg'), undefined);
  assert.equal(sanitizeImageUrl('http://insecure.example.com/pic.jpg'), undefined);
  assert.equal(sanitizeImageUrl('//protocol-relative.example.com/pic.jpg'), undefined);
  assert.equal(sanitizeImageUrl('/\\protocol-relative.example.com/pic.jpg'), undefined);
  assert.equal(sanitizeImageUrl('\\\\evil.example.com\\share\\pic.jpg'), undefined);
  assert.equal(sanitizeImageUrl('./images/../../etc/passwd'), undefined);
  assert.equal(sanitizeImageUrl('java\tscript:alert(1)'), undefined);
  assert.equal(sanitizeImageUrl('\u0000javascript:alert(1)'), undefined);
  assert.equal(sanitizeImageUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeImageUrl('data:text/html,<script>alert(1)</script>'), undefined);
  assert.equal(sanitizeImageUrl('data:image/svg+xml,<svg onload=alert(1)>'), undefined);
  assert.equal(sanitizeImageUrl('https://user:pass@cdn.example.com/pic.jpg'), undefined);
  assert.equal(sanitizeImageUrl('https://127.0.0.1/internal.jpg'), undefined);
  assert.equal(sanitizeImageUrl('https://169.254.169.254/latest/meta-data/'), undefined);
  assert.equal(sanitizeImageUrl('https://[::ffff:127.0.0.1]/internal.jpg'), undefined);
  assert.equal(sanitizeImageUrl('data:image/png;base64,iVBORw0KGgo='), 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(sanitizeImageUrl('  https://cdn.example.com/item.jpg  '), 'https://cdn.example.com/item.jpg');
  assert.equal(sanitizeImageUrl('./images/products/amz-mx-master-3s.jpg'), './images/products/amz-mx-master-3s.jpg');

  const resolvedSet = resolveProductImages({
    externalImageUrl: 'https://rzekl.com/blocked.jpg',
    fallbackImage: './images/products/local-item.jpg',
    assetSecondary: './images/products/secondary.jpg',
    defaultFallback: './images/products/default.jpg'
  });
  assert.equal(resolvedSet.hasAuthenticExternal, false);
  assert.equal(resolvedSet.mainImage, './images/products/local-item.jpg');
  assert.equal(resolvedSet.fallbackImage, './images/products/local-item.jpg');
  assert.deepEqual(resolvedSet.galleryImages, [
    './images/products/local-item.jpg',
    './images/products/secondary.jpg'
  ]);

  const savedPair = resolveSavedItemImagePair({
    image: 'https://rzekl.com/bad.jpg',
    fallbackImage: '',
    liveMainImage: 'https://cdn.example.com/fresh.jpg',
    liveFallbackImage: './images/products/fresh-local.jpg',
    defaultFallback: './images/products/default.jpg'
  });
  assert.equal(savedPair.image, 'https://cdn.example.com/fresh.jpg');
  assert.equal(savedPair.fallbackImage, './images/products/fresh-local.jpg');

  // 3. Improved cart saved-item normalization sanitizes quantities, legacy stores, prices, and duplicates
  assert.equal(normalizeCartQuantity(-3), 1);
  assert.equal(normalizeCartQuantity(2.9), 2);
  assert.equal(normalizeCartQuantity(500), 99);

  const normalizedLegacy = normalizeSavedProduct(
    {
      id: '  illin-bedsheet-1  ',
      title: '  Cotton Queen Bedsheet  ',
      brand: 'unknown',
      category: 'Home',
      price: -10,
      nativePrice: 2430,
      nativeCurrency: undefined,
      description: '',
      highlights: ['  Soft cotton  ', ''],
      specs: [{ label: ' Fabric ', value: ' Cotton ' }, { label: '', value: 'bad' }],
      image: 'https://rzekl.com/stale.jpg',
      fallbackImage: './images/products/illin-1.jpg',
      originStore: 'Sohoj Affiliates' as unknown as 'Illin BD',
      affiliateUrl: 'https://sohojaffiliates.com/old'
    },
    { defaultFallbackImage: './images/products/default.jpg', bdtRate: 121.5 }
  );

  assert.equal(normalizedLegacy.id, 'illin-bedsheet-1');
  assert.equal(normalizedLegacy.originStore, 'Illin BD');
  assert.equal(normalizedLegacy.affiliateUrl, ILLIN_AFFILIATE_URL);
  assert.equal(normalizedLegacy.nativeCurrency, 'BDT');
  assert.equal(normalizedLegacy.price, 20);
  assert.equal(normalizedLegacy.brand, undefined);
  assert.equal(normalizedLegacy.image, './images/products/illin-1.jpg');
  assert.equal(normalizedLegacy.fallbackImage, './images/products/illin-1.jpg');
  assert.deepEqual(normalizedLegacy.highlights, ['Soft cotton']);
  assert.deepEqual(normalizedLegacy.specs, [{ label: 'Fabric', value: 'Cotton' }]);

  const dedupedCart = normalizeSavedCartItems(
    [
      {
        product: {
          id: 'amz-1',
          title: 'Silk Dress',
          category: 'Fashion',
          price: 49.5,
          description: 'Dress',
          highlights: [],
          specs: [],
          image: './images/products/amz-1.jpg',
          originStore: 'Amazon'
        },
        quantity: 2
      },
      {
        product: {
          id: 'amz-1',
          title: 'Silk Dress',
          category: 'Fashion',
          price: 49.5,
          description: 'Dress',
          highlights: [],
          specs: [],
          image: './images/products/amz-1.jpg',
          originStore: 'Amazon'
        },
        quantity: 3
      },
      { product: { title: 'Invalid Missing ID' }, quantity: 1 }
    ],
    { defaultFallbackImage: './images/products/default.jpg' }
  );
  assert.equal(dedupedCart.length, 1);
  assert.equal(dedupedCart[0].quantity, 5);

  // Saved cart item with missing fallbackImage automatically recovers manifest fallback image
  const manifestRecovered = normalizeSavedProduct(
    {
      id: 'amz-mx-master-3s',
      title: 'Logitech MX Master 3S Wireless Performance Mouse',
      brand: 'Logitech',
      category: 'Computers & Accessories',
      price: 99,
      description: 'Mouse',
      highlights: [],
      specs: [],
      image: '',
      originStore: 'Amazon'
    },
    { defaultFallbackImage: './images/products/default.jpg' }
  );
  assert.equal(
    manifestRecovered.fallbackImage,
    './images/products/amz-mx-master-3s.jpg'
  );
  assert.equal(manifestRecovered.image, './images/products/amz-mx-master-3s.jpg');
});

test('Shop in Shop CSV catalog, tracking links (?sca_ref=12884666.EPNTHAopxisE), local images, and storefront routing verify cleanly', () => {
  assert.equal(SHOPINSHOP_SCA_REF, '12884666.EPNTHAopxisE');
  assert.equal(
    SHOPINSHOP_AFFILIATE_URL,
    'https://shopinshop.com.bd/?sca_ref=12884666.EPNTHAopxisE'
  );
  assert.equal(
    ensureShopInShopTrackingUrl('https://shopinshop.com.bd/products/sample-item'),
    'https://shopinshop.com.bd/products/sample-item?sca_ref=12884666.EPNTHAopxisE'
  );
  assert.equal(
    ensureShopInShopTrackingUrl('https://shopinshop.com.bd/products/sample-item?sca_ref=old'),
    'https://shopinshop.com.bd/products/sample-item?sca_ref=12884666.EPNTHAopxisE'
  );
  assert.equal(
    ensureShopInShopTrackingUrl('https://unrelated.example.com/item'),
    SHOPINSHOP_AFFILIATE_URL
  );
  assert.equal(resolveStorePortalUrl('Shop in Shop'), SHOPINSHOP_AFFILIATE_URL);

  const csvSpecs = [
    {
      file: 'Men_s_Grooming_in_Bangladesh___Shop_in_S___list_2026-12-03T07-03-54_aa667a6c.csv',
      label: "Men's Grooming"
    },
    {
      file: 'Travel_Gadgets_in_Bangladesh___Shop_in_S___list_2026-12-03T06-57-38_dc298d78.csv',
      label: 'Travel Gadgets'
    },
    {
      file: 'Men_s_Deos___Perfumes_Online___Shop_in_S___list_2026-12-03T06-56-20_77cacf40.csv',
      label: "Men's Deos & Perfumes"
    },
    {
      file: 'Home_Fragrances_in_Bangladesh___Shop_in____list_2026-12-03T06-51-19_4865377f.csv',
      label: 'Home Fragrances'
    },
    {
      file: 'Women_s_Makeup_in_Bangladesh___Shop_in_S___load-more_2026-12-03T06-44-31_7c7bccd0.csv',
      label: "Women's Makeup"
    },
    {
      file: 'Shop_Diabetic-Friendly_Foods___Shop_in_S___load-more_2026-12-02T16-41-59_312ab58c.csv',
      label: 'Diabetic-Friendly Foods'
    }
  ];

  const expectedCanonicalUrls = new Set<string>();
  for (const spec of csvSpecs) {
    const raw = fs.readFileSync(path.join(ROOT, 'public/assets/aistudio', spec.file), 'utf8');
    const parsed = parseShopInShopCsvRecords(raw, spec.label);
    assert.ok(parsed.length > 0, `Expected parsed records from ${spec.file}`);
    for (const rec of parsed) {
      assert.ok(
        rec.affiliateUrl.endsWith('?sca_ref=12884666.EPNTHAopxisE'),
        `Expected ?sca_ref tracking code on parsed URL: ${rec.affiliateUrl}`
      );
      expectedCanonicalUrls.add(rec.affiliateUrl.split('?')[0].toLowerCase());
    }
  }
  assert.equal(expectedCanonicalUrls.size, 159, 'Expected 159 unique Shop in Shop product URLs across all 6 CSVs');

  const shopInShopRecords = CURATED_CATALOG_RECORDS.filter(
    (r) => r.originStore === 'Shop in Shop'
  );
  assert.equal(shopInShopRecords.length, 159);

  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src/data/productImageManifest.json'), 'utf8')
  ) as Record<string, string>;

  const catalogUrls = new Set<string>();
  for (const record of shopInShopRecords) {
    assert.equal(record.department, 'Shop in Shop Picks');
    assert.equal(record.nativeCurrency, 'BDT');
    assert.equal(record.urlKind, 'product');
    assert.ok(
      record.affiliateUrl.startsWith('https://shopinshop.com.bd/') &&
        record.affiliateUrl.endsWith('?sca_ref=12884666.EPNTHAopxisE'),
      `Invalid Shop in Shop tracking URL for ${record.id}: ${record.affiliateUrl}`
    );
    catalogUrls.add(record.affiliateUrl.split('?')[0].toLowerCase());

    assert.ok(
      record.externalImageUrl?.startsWith('https://'),
      `Expected HTTPS externalImageUrl for ${record.id}`
    );
    const localRel = manifest[record.id];
    assert.ok(localRel && record.fallbackImage === localRel, `Missing manifest entry for ${record.id}`);
    const localDiskPath = path.join(ROOT, 'public', localRel.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(localDiskPath), `Missing image file ${localDiskPath}`);
    assert.ok(fs.statSync(localDiskPath).size > 1200, `Unexpectedly small image file ${localDiskPath}`);

    const resolvedUrl = resolvePartnerProductUrl({
      rawUrl: record.affiliateUrl,
      originStore: 'Shop in Shop',
      productId: record.id,
      urlKind: 'product'
    });
    assert.equal(resolvedUrl, record.affiliateUrl);
  }

  for (const canonical of expectedCanonicalUrls) {
    assert.ok(catalogUrls.has(canonical), `Missing CSV product in curated catalog: ${canonical}`);
  }

  const bloggerCatalog = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'blogger/catalog.json'), 'utf8')
  ) as { count: number; products: Array<{ id: string; store: string; affiliateUrl: string }> };
  assert.equal(bloggerCatalog.count, 3625);
  assert.equal(bloggerCatalog.products.length, 3625);
  const bloggerShopInShop = bloggerCatalog.products.filter(
    (item) => item.store === 'Shop in Shop'
  );
  assert.equal(bloggerShopInShop.length, 159);
  assert.ok(
    bloggerShopInShop.every((item) =>
      item.affiliateUrl.endsWith('?sca_ref=12884666.EPNTHAopxisE')
    ),
    'Expected every Shop in Shop item in blogger/catalog.json to end with ?sca_ref=12884666.EPNTHAopxisE'
  );

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-shopinshop',
      fallbackUrl: 'https://shopinshop.com.bd/products/sample-product',
      originStore: 'Shop in Shop',
      catalogProducts: []
    }),
    'https://shopinshop.com.bd/products/sample-product?sca_ref=12884666.EPNTHAopxisE'
  );
});

test('Clothxtra CSV catalog, tracking links (?bg_ref=2uWlVcQBQO), local images, and storefront routing verify cleanly', () => {
  assert.equal(CLOTHXTRA_TRACKING_PARAM, '2uWlVcQBQO');
  assert.equal(CLOTHXTRA_AFFILIATE_URL, 'https://clothxtra.com/mrs');
  assert.equal(
    ensureClothxtraTrackingUrl('https://clothxtra.com/products/sample-hoodie'),
    'https://clothxtra.com/products/sample-hoodie?bg_ref=2uWlVcQBQO'
  );
  assert.equal(
    ensureClothxtraTrackingUrl('https://clothxtra.com/products/sample-hoodie?bg_ref=old&variant=123'),
    'https://clothxtra.com/products/sample-hoodie?bg_ref=2uWlVcQBQO'
  );
  assert.equal(
    ensureClothxtraTrackingUrl('https://unrelated.example.com/item'),
    CLOTHXTRA_AFFILIATE_URL
  );
  assert.equal(resolveStorePortalUrl('Clothxtra'), CLOTHXTRA_AFFILIATE_URL);
  assert.equal(inferPartnerStoreFromUrl('https://clothxtra.com/products/kids-hoodie'), 'Clothxtra');
  assert.equal(
    buildClothxtraSearchUrl('kids hoodie'),
    'https://clothxtra.com/search?q=kids%20hoodie&bg_ref=2uWlVcQBQO'
  );

  const csvSpecs = [
    {
      file: 'Toddler_Clothes___Clothxtra___list_2026-12-03T15-46-10_640b2788.csv',
      label: 'Toddler Clothes'
    },
    {
      file: 'Baby_Clothes___Clothxtra___list_2026-12-03T15-44-03_1a5b3411.csv',
      label: 'Baby Clothes'
    },
    {
      file: 'Kids_winter___Clothxtra___list_2026-12-03T15-42-21_13b8aa54.csv',
      label: 'Kids Winter'
    }
  ];

  const expectedCanonicalUrls = new Set<string>();
  for (const spec of csvSpecs) {
    const raw = fs.readFileSync(path.join(ROOT, 'public/assets/aistudio', spec.file), 'utf8');
    const parsed = parseClothxtraCsvRecords(raw, spec.label);
    assert.ok(parsed.length > 0, `Expected parsed records from ${spec.file}`);
    for (const rec of parsed) {
      assert.ok(
        rec.affiliateUrl.endsWith('?bg_ref=2uWlVcQBQO'),
        `Expected ?bg_ref tracking code on parsed URL: ${rec.affiliateUrl}`
      );
      expectedCanonicalUrls.add(rec.affiliateUrl.split('?')[0].toLowerCase());
    }
  }
  assert.equal(expectedCanonicalUrls.size, 341, 'Expected 341 unique Clothxtra product URLs across all 3 CSVs');

  const clothxtraRecords = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Clothxtra');
  assert.equal(clothxtraRecords.length, 341);

  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src/data/productImageManifest.json'), 'utf8')
  ) as Record<string, string>;

  const catalogUrls = new Set<string>();
  for (const record of clothxtraRecords) {
    assert.equal(record.category, 'Clothxtra Kids & Baby');
    assert.equal(record.department, 'Clothxtra Kids & Baby');
    assert.equal(record.nativeCurrency, 'BDT');
    assert.equal(record.urlKind, 'product');
    assert.ok(
      record.affiliateUrl.startsWith('https://clothxtra.com/products/') &&
        record.affiliateUrl.endsWith('?bg_ref=2uWlVcQBQO'),
      `Invalid Clothxtra tracking URL for ${record.id}: ${record.affiliateUrl}`
    );
    catalogUrls.add(record.affiliateUrl.split('?')[0].toLowerCase());

    assert.ok(
      record.externalImageUrl?.startsWith('https://'),
      `Expected HTTPS externalImageUrl for ${record.id}`
    );
    const localRel = manifest[record.id];
    assert.ok(localRel && record.fallbackImage === localRel, `Missing manifest entry for ${record.id}`);
    const localDiskPath = path.join(ROOT, 'public', localRel.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(localDiskPath), `Missing image file ${localDiskPath}`);
    assert.ok(fs.statSync(localDiskPath).size > 1200, `Unexpectedly small image file ${localDiskPath}`);

    const resolvedUrl = resolvePartnerProductUrl({
      rawUrl: record.affiliateUrl,
      originStore: 'Clothxtra',
      productId: record.id,
      urlKind: 'product'
    });
    assert.equal(resolvedUrl, record.affiliateUrl);
  }

  for (const canonical of expectedCanonicalUrls) {
    assert.ok(catalogUrls.has(canonical), `Missing Clothxtra CSV product in curated catalog: ${canonical}`);
  }

  const bloggerCatalog = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'blogger/catalog.json'), 'utf8')
  ) as { count: number; products: Array<{ id: string; store: string; affiliateUrl: string }> };
  const bloggerClothxtra = bloggerCatalog.products.filter((item) => item.store === 'Clothxtra');
  assert.equal(bloggerClothxtra.length, 341);
  assert.ok(
    bloggerClothxtra.every((item) => item.affiliateUrl.endsWith('?bg_ref=2uWlVcQBQO')),
    'Expected every Clothxtra item in blogger/catalog.json to end with ?bg_ref=2uWlVcQBQO'
  );

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-clothxtra',
      fallbackUrl: 'https://clothxtra.com/products/sample-product',
      originStore: 'Clothxtra',
      catalogProducts: []
    }),
    'https://clothxtra.com/products/sample-product?bg_ref=2uWlVcQBQO'
  );
});

test('TechDeal BD CSV catalog, tracking links (?tracking=3pKFuneOOho3N5ARAsBkJrFWrSOeslXIVxZaio04aaGlcNwjIOcpdGk8is8dhha9), local images, and storefront routing verify cleanly', () => {
  const expectedTrackingParam = '3pKFuneOOho3N5ARAsBkJrFWrSOeslXIVxZaio04aaGlcNwjIOcpdGk8is8dhha9';
  assert.equal(TECHDEAL_TRACKING_PARAM, expectedTrackingParam);
  assert.equal(
    TECHDEAL_AFFILIATE_URL,
    `https://www.techdeal.com.bd/?tracking=${expectedTrackingParam}`
  );
  assert.equal(
    ensureTechDealTrackingUrl('https://www.techdeal.com.bd/tp-link-archer-c6?limit=100'),
    `https://www.techdeal.com.bd/tp-link-archer-c6?tracking=${expectedTrackingParam}`
  );
  assert.equal(
    ensureTechDealTrackingUrl('https://www.techdeal.com.bd/tp-link-archer-c6?limit=100&tracking=old'),
    `https://www.techdeal.com.bd/tp-link-archer-c6?tracking=${expectedTrackingParam}`
  );
  assert.equal(
    ensureTechDealTrackingUrl('https://unrelated.example.com/item'),
    TECHDEAL_AFFILIATE_URL
  );
  assert.equal(resolveStorePortalUrl('TechDeal BD'), TECHDEAL_AFFILIATE_URL);
  assert.equal(
    inferPartnerStoreFromUrl('https://www.techdeal.com.bd/logitech-mouse'),
    'TechDeal BD'
  );
  assert.equal(
    buildTechDealSearchUrl('router'),
    `https://www.techdeal.com.bd/index.php?route=product/search&search=router&tracking=${expectedTrackingParam}`
  );

  const csvSpecs = [
    {
      file: 'Computer_Peripherals_Price_in_Bangladesh___list_2026-12-04T06-58-46_09367a62.csv',
      label: 'Computer Peripherals'
    },
    {
      file: 'Office_Equipment_Price_in_Bangladesh_202___list_2026-12-04T06-56-47_815c7108.csv',
      label: 'Office Equipment'
    },
    {
      file: 'Networking_Components_Price_in_Banglades___list_2026-12-04T06-54-26_71a90d08.csv',
      label: 'Networking Components'
    },
    {
      file: 'Gadget_and_Mobile_Accessories_Price_in_B___list_2026-12-04T06-52-09_f0d450df.csv',
      label: 'Gadget & Mobile Accessories'
    },
    {
      file: 'Networking_Components_Price_in_Banglades___paginated_2026-12-04T06-50-20_0c5edf75.csv',
      label: 'Networking Components'
    }
  ];

  const expectedCanonicalUrls = new Set<string>();
  const parsedByCanonicalUrl = new Map<string, ReturnType<typeof parseTechDealCsvRecords>[number]>();
  for (const spec of csvSpecs) {
    const raw = fs.readFileSync(path.join(ROOT, 'public/assets/aistudio', spec.file), 'utf8');
    const parsed = parseTechDealCsvRecords(raw, spec.label);
    assert.ok(parsed.length > 0, `Expected parsed records from ${spec.file}`);
    for (const rec of parsed) {
      assert.ok(
        rec.affiliateUrl.endsWith(`?tracking=${expectedTrackingParam}`),
        `Expected ?tracking code on parsed URL: ${rec.affiliateUrl}`
      );
      const canonical = rec.affiliateUrl.split('?')[0].toLowerCase();
      expectedCanonicalUrls.add(canonical);
      if (!parsedByCanonicalUrl.has(canonical)) {
        parsedByCanonicalUrl.set(canonical, rec);
      }
    }
  }
  assert.equal(expectedCanonicalUrls.size, 383, 'Expected 383 unique TechDeal BD product URLs across all 5 CSVs');

  // Verify 6-column split-digit reconstruction, swapped discount prices, and 0 BDT live-at-partner handling
  const sonyGold = parsedByCanonicalUrl.get(
    'https://www.techdeal.com.bd/sony-playstation-gold-headset'
  );
  assert.equal(sonyGold?.nativePrice, 13490);

  const dellSwitch = Array.from(parsedByCanonicalUrl.values()).find((r) =>
    r.title.toLowerCase().includes('dell n1524')
  );
  assert.equal(dellSwitch?.nativePrice, 60478);

  const havitHeadset = Array.from(parsedByCanonicalUrl.values()).find((r) =>
    r.title.toLowerCase().includes('havit hv-h2116d')
  );
  assert.equal(havitHeadset?.nativePrice, 875);

  const mikrotikRouter = Array.from(parsedByCanonicalUrl.values()).find((r) =>
    r.title.toLowerCase().includes('mikrotik rb951ui-2nd')
  );
  assert.equal(mikrotikRouter?.nativePrice, 5350);
  assert.equal(mikrotikRouter?.nativeOriginalPrice, 7250);

  const techdealRecords = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'TechDeal BD');
  assert.equal(techdealRecords.length, 383);

  const asporZeroPrice = techdealRecords.find(
    (r) => r.id === 'techdeal-aspor-battery-for-xm-bm22-3000-mah'
  );
  assert.ok(asporZeroPrice, 'Expected Aspor zero-price product in curated TechDeal BD catalog');
  assert.equal(asporZeroPrice.priceStatus, 'live-at-partner');
  assert.equal(asporZeroPrice.price, 0);

  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src/data/productImageManifest.json'), 'utf8')
  ) as Record<string, string>;

  const catalogUrls = new Set<string>();
  for (const record of techdealRecords) {
    assert.equal(record.department, 'TechDeal BD Hardware');
    assert.equal(record.nativeCurrency, 'BDT');
    assert.equal(record.urlKind, 'product');
    assert.ok(
      record.affiliateUrl.startsWith('https://www.techdeal.com.bd/') &&
        record.affiliateUrl.endsWith(`?tracking=${expectedTrackingParam}`),
      `Invalid TechDeal BD tracking URL for ${record.id}: ${record.affiliateUrl}`
    );
    assert.equal(record.affiliateUrl.includes('limit=100'), false);
    catalogUrls.add(record.affiliateUrl.split('?')[0].toLowerCase());

    assert.ok(
      record.externalImageUrl?.startsWith('https://'),
      `Expected HTTPS externalImageUrl for ${record.id}`
    );
    const localRel = manifest[record.id];
    assert.ok(localRel && record.fallbackImage === localRel, `Missing manifest entry for ${record.id}`);
    const localDiskPath = path.join(ROOT, 'public', localRel.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(localDiskPath), `Missing image file ${localDiskPath}`);
    assert.ok(fs.statSync(localDiskPath).size > 1200, `Unexpectedly small image file ${localDiskPath}`);

    const resolvedUrl = resolvePartnerProductUrl({
      rawUrl: record.affiliateUrl,
      originStore: 'TechDeal BD',
      productId: record.id,
      urlKind: 'product'
    });
    assert.equal(resolvedUrl, record.affiliateUrl);
  }

  for (const canonical of expectedCanonicalUrls) {
    assert.ok(catalogUrls.has(canonical), `Missing TechDeal BD CSV product in curated catalog: ${canonical}`);
  }

  const bloggerCatalog = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'blogger/catalog.json'), 'utf8')
  ) as { count: number; products: Array<{ id: string; store: string; affiliateUrl: string }> };
  assert.equal(bloggerCatalog.count, 3625);
  assert.equal(bloggerCatalog.products.length, 3625);
  const bloggerTechdeal = bloggerCatalog.products.filter((item) => item.store === 'TechDeal BD');
  assert.equal(bloggerTechdeal.length, 383);
  assert.ok(
    bloggerTechdeal.every((item) => item.affiliateUrl.endsWith(`?tracking=${expectedTrackingParam}`)),
    `Expected every TechDeal BD item in blogger/catalog.json to end with ?tracking=${expectedTrackingParam}`
  );

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-techdeal',
      fallbackUrl: 'https://www.techdeal.com.bd/sample-product?limit=100',
      originStore: 'TechDeal BD',
      catalogProducts: []
    }),
    `https://www.techdeal.com.bd/sample-product?tracking=${expectedTrackingParam}`
  );
});

test('every HTML page includes a single GTM-5PCPW73S Google tag with G-WLB318J8WC immediately after <head> and CSP allows googletagmanager', () => {
  const gtmSrc = 'https://www.googletagmanager.com/gtm.js?id=GTM-5PCPW73S';
  const measurementId = 'G-WLB318J8WC';
  for (const relPath of ['index.html', 'docs/index.html', 'docs/404.html']) {
    const html = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    const occurrences = html.split(gtmSrc).length - 1;
    assert.equal(occurrences, 1, `Expected exactly one GTM-5PCPW73S script in ${relPath}, found ${occurrences}`);
    const measurementOccurrences = html.split(measurementId).length - 1;
    assert.equal(
      measurementOccurrences,
      1,
      `Expected exactly one ${measurementId} config in ${relPath}, found ${measurementOccurrences}`
    );
    const afterHeadMatch = html.match(
      /<head>\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=GTM-5PCPW73S"><\/script>\s*<script>\s*window\.dataLayer = window\.dataLayer \|\| \[\];\s*function gtag\(\)\{dataLayer\.push\(arguments\);\}\s*gtag\('js', new Date\(\)\);\s*gtag\('config', 'G-WLB318J8WC'\);\s*<\/script>/i
    );
    assert.ok(afterHeadMatch, `Expected Google tag with G-WLB318J8WC immediately after <head> in ${relPath}`);
  }

  const headers = new Map<string, string | string[]>();
  const mockReq = {
    method: 'GET',
    url: '/',
    headers: {}
  } as unknown as import('express').Request;
  const mockRes = {
    setHeader(name: string, value: string | string[]) {
      headers.set(name.toLowerCase(), value);
    },
    getHeader(name: string) {
      return headers.get(name.toLowerCase());
    },
    removeHeader(name: string) {
      headers.delete(name.toLowerCase());
    }
  } as unknown as import('express').Response;

  let nextCalled = false;
  createHelmetMiddleware()(mockReq, mockRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true, 'Expected Helmet middleware to call next()');

  const rawCsp = headers.get('content-security-policy');
  const cspHeader = Array.isArray(rawCsp) ? rawCsp.join('; ') : rawCsp || '';
  assert.ok(cspHeader.length > 0, 'Expected Content-Security-Policy header from createHelmetMiddleware');

  const directives = new Map<string, string[]>();
  for (const part of cspHeader.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (tokens.length > 0) {
      directives.set(tokens[0].toLowerCase(), tokens.slice(1));
    }
  }

  const scriptSrc = directives.get('script-src') || [];
  for (const expectedSource of [
    "'self'",
    "'unsafe-inline'",
    'https://www.googletagmanager.com',
    'https://*.googletagmanager.com',
    'https://www.google-analytics.com',
    'https://*.google-analytics.com',
    'https://tagmanager.google.com'
  ]) {
    assert.ok(
      scriptSrc.includes(expectedSource),
      `Expected CSP script-src to include ${expectedSource}, got [${scriptSrc.join(', ')}]`
    );
  }

  const connectSrc = directives.get('connect-src') || [];
  assert.ok(
    connectSrc.includes("'self'") && connectSrc.includes('https:'),
    `Expected CSP connect-src to allow 'self' and https:, got [${connectSrc.join(', ')}]`
  );

  const imgSrc = directives.get('img-src') || [];
  assert.ok(
    imgSrc.includes("'self'") && imgSrc.includes('https:') && imgSrc.includes('data:'),
    `Expected CSP img-src to allow 'self', data:, and https:, got [${imgSrc.join(', ')}]`
  );
});

test('SEO assets, clean routing, sitemap hygiene, honest schemas, pagination, disclosures, and pre-rendering satisfy production SEO criteria', () => {
  // 1. OG & Favicon assets
  const ogStat = fs.statSync(path.join(ROOT, 'public/og-image.jpg'));
  assert.ok(ogStat.size > 5000 && ogStat.size < 300_000, `Expected og-image.jpg under 300KB, got ${ogStat.size}`);
  for (const asset of [
    'favicon-32x32.png',
    'icon-192x192.png',
    'icon-512x512.png',
    'apple-touch-icon.png',
    'site.webmanifest',
    'assets/aistudio/camellia-logo-horizontal_2adfeb98.png',
    'assets/aistudio/camellia-logo-horizontal-white_9799bfdd.png',
    'assets/aistudio/icon-512_67b9de1f.png'
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, 'public', asset)), `Missing public/${asset}`);
  }
  const topBarTsx = fs.readFileSync(path.join(ROOT, 'src/components/TopBar.tsx'), 'utf8');
  assert.ok(
    topBarTsx.includes('assets/aistudio/camellia-logo-horizontal_2adfeb98.png') &&
      topBarTsx.includes('assets/aistudio/camellia-logo-horizontal-white_9799bfdd.png'),
    'Expected TopBar to use light & dark Camellia horizontal logos'
  );
  const footerTsx = fs.readFileSync(path.join(ROOT, 'src/components/Footer.tsx'), 'utf8');
  assert.ok(
    footerTsx.includes('assets/aistudio/camellia-logo-horizontal-white_9799bfdd.png'),
    'Expected Footer to use white Camellia horizontal logo'
  );

  // 2. Clean URL routing on both /Camellia-Shop/ and /
  assert.equal(parseRouteFromLocation('/Camellia-Shop/').kind, 'home');
  assert.deepEqual(parseRouteFromLocation('/Camellia-Shop/category/smartwatches', '?page=2'), {
    kind: 'category',
    slug: 'smartwatches',
    category: 'Wearables & Smartwatches',
    page: 2
  });
  assert.equal(parseRouteFromLocation('/store/shopz-bd').kind, 'store');
  assert.equal(parseRouteFromLocation('/guides').kind, 'guides-index');
  assert.equal(parseRouteFromLocation('/affiliate-disclosure').kind, 'trust');
  assert.equal(parseRouteFromLocation('/this-does-not-exist-999').kind, 'not-found');
  assert.ok(buildAppRouteHref('category/smartwatches', { page: 2 }).includes('category/smartwatches/'));

  // 3. XML Sitemap completeness and exclusion of search/filter query URLs
  const sitemapXml = buildSitemapXml();
  for (const cat of CATEGORY_SEO_ENTRIES) {
    assert.ok(sitemapXml.includes(`/category/${cat.slug}/`), `Sitemap missing category ${cat.slug}`);
  }
  for (const st of STORE_SEO_ENTRIES) {
    assert.ok(sitemapXml.includes(`/store/${st.slug}/`), `Sitemap missing store ${st.slug}`);
  }
  assert.ok(sitemapXml.includes('/guides/'));
  assert.ok(sitemapXml.includes('/affiliate-disclosure/'));
  assert.ok(sitemapXml.includes('/product/'));
  assert.ok(sitemapXml.includes('<lastmod>2026-12-06</lastmod>'));
  assert.equal(sitemapXml.includes('?q='), false);
  assert.equal(sitemapXml.includes('?sort='), false);

  // 4. Honest Product Schema (never fabricates ratings/reviews)
  const productSchema = buildProductSchema({
    title: 'Sample Test Watch',
    description: 'Clean test description',
    brand: 'COLMI',
    image: 'https://mrmahbubur.github.io/Camellia-Shop/og-image.jpg',
    pageUrl: `https://mrmahbubur.github.io/Camellia-Shop/product/${getProductSlug({ id: 'sample', title: 'Sample Test Watch' })}/`,
    affiliateUrl: 'https://www.startech.com.bd/sample',
    price: 16.4,
    nativePrice: 1990,
    nativeCurrency: 'BDT'
  });
  assert.equal('aggregateRating' in productSchema, false);
  assert.equal('review' in productSchema, false);
  assert.equal(CATALOG_PRODUCT_COUNT > 3000, true);

  // 5. ResilientImage width/height & StoreSection disclosure + pagination
  const resilientImgTsx = fs.readFileSync(path.join(ROOT, 'src/components/ResilientImage.tsx'), 'utf8');
  assert.ok(resilientImgTsx.includes('width = 400') && resilientImgTsx.includes('height = 300'));
  const storeSectionTsx = fs.readFileSync(path.join(ROOT, 'src/components/StoreSection.tsx'), 'utf8');
  assert.ok(storeSectionTsx.includes('Some links are affiliate links. We may earn a commission at no extra cost to you. Prices and availability are set by partner stores.'));
  assert.ok(storeSectionTsx.includes('aria-label="Pagination"'));

  // 6. Verify pre-renderer generates index, category, trust, 404, robots.txt, and sitemap.xml with single H1 & GTM tag
  const tmpOutDir = fs.mkdtempSync(path.join(ROOT, '.tmp-seo-prerender-'));
  try {
    fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(tmpOutDir, 'index.html'));
    const stats = prerenderDistDirectory(tmpOutDir, {
      basePath: '/Camellia-Shop/',
      includeProducts: false
    });
    assert.ok(stats.writtenFiles >= 30);

    for (const rel of ['category/smartwatches/index.html', 'affiliate-disclosure/index.html', '404.html']) {
      const pageHtml = fs.readFileSync(path.join(tmpOutDir, rel), 'utf8');
      const h1Count = (pageHtml.match(/<h1[\s>]/gi) || []).length;
      assert.equal(h1Count, 1, `Expected 1 <h1> in ${rel}, got ${h1Count}`);
      assert.equal(pageHtml.split('GTM-5PCPW73S').length - 1, 1, `Expected 1 GTM tag in ${rel}`);
      assert.equal(pageHtml.split('G-WLB318J8WC').length - 1, 1, `Expected 1 GA4 tag in ${rel}`);
      assert.ok(/<head>\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=GTM-5PCPW73S">/i.test(pageHtml));
    }

    const html404 = fs.readFileSync(path.join(tmpOutDir, '404.html'), 'utf8');
    assert.ok(html404.includes('<meta name="robots" content="noindex, follow" />'));
    assert.ok(html404.includes('<meta name="googlebot" content="noindex, follow" />'));
    const generatedSitemap = fs.readFileSync(path.join(tmpOutDir, 'sitemap.xml'), 'utf8');
    assert.ok(generatedSitemap.includes('<loc>https://mrmahbubur.github.io/Camellia-Shop/category/smartwatches/</loc>'));
  } finally {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }
});

test('Fabrilife CSV catalog, tracking links (?ref=MRXSHAHIN1), local images, and storefront routing verify cleanly', () => {
  const expectedTrackingParam = 'MRXSHAHIN1';
  assert.equal(FABRILIFE_TRACKING_PARAM, expectedTrackingParam);
  assert.equal(FABRILIFE_AFFILIATE_URL, 'https://fabrilife.com/r/MRXSHAHIN1');
  assert.equal(resolveStorePortalUrl('Fabrilife'), 'https://fabrilife.com/r/MRXSHAHIN1');

  assert.equal(
    ensureFabrilifeTrackingUrl('https://fabrilife.com/product/74566-womens-premium-palazzo-aquafern?utm_source=csv'),
    'https://fabrilife.com/product/74566-womens-premium-palazzo-aquafern?ref=MRXSHAHIN1'
  );
  assert.equal(
    buildFabrilifeSearchUrl('winter jacket'),
    'https://fabrilife.com/shop?search=winter%20jacket&ref=MRXSHAHIN1'
  );
  assert.equal(buildFabrilifeSearchUrl('  '), 'https://fabrilife.com/r/MRXSHAHIN1');
  assert.equal(inferPartnerStoreFromUrl('https://fabrilife.com/product/74566-womens-premium-palazzo-aquafern'), 'Fabrilife');

  const csvA = fs.readFileSync(
    path.join(
      ROOT,
      'public/assets/aistudio/Winterwear_-_Starting__450___Fabrilife___list_2026-12-18T13-06-30_a7642b81.csv'
    ),
    'utf8'
  );
  const csvB = fs.readFileSync(
    path.join(
      ROOT,
      'public/assets/aistudio/Winterwear_-_Starting__450___Fabrilife___list_2026-12-18T12-49-29_2a9cd815.csv'
    ),
    'utf8'
  );
  const parsedMerged = new Map<string, ReturnType<typeof parseFabrilifeCsvRecords>[number]>();
  for (const item of [...parseFabrilifeCsvRecords(csvA), ...parseFabrilifeCsvRecords(csvB)]) {
    const canonical = item.affiliateUrl.split('?')[0].toLowerCase();
    const prev = parsedMerged.get(canonical);
    if (!prev || ((prev.nativePrice || 0) === 0 && (item.nativePrice || 0) > 0)) {
      parsedMerged.set(canonical, item);
    }
  }
  assert.equal(parsedMerged.size, 439, 'Expected 439 unique Fabrilife CSV products across both uploads');

  const fabrilifeRecords = CURATED_CATALOG_RECORDS.filter((r) => r.originStore === 'Fabrilife');
  assert.equal(fabrilifeRecords.length, 439, 'Expected 439 Fabrilife items in CURATED_CATALOG_RECORDS');

  const imageManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src/data/productImageManifest.json'), 'utf8')
  ) as Record<string, string>;

  for (const record of fabrilifeRecords) {
    assert.equal(record.category, 'Fabrilife Winterwear');
    assert.equal(record.nativeCurrency, 'BDT');
    assert.ok(
      record.affiliateUrl.startsWith('https://fabrilife.com/product/') &&
        record.affiliateUrl.endsWith(`?ref=${expectedTrackingParam}`),
      `Expected Fabrilife tracking URL on ${record.id}, got ${record.affiliateUrl}`
    );
    if (record.nativePrice && record.nativePrice > 0) {
      assert.equal(record.priceStatus, 'reference');
      assert.ok(record.price > 0);
    } else {
      assert.equal(record.price, 0);
      assert.equal(record.priceStatus, 'live-at-partner');
    }
    const fallbackImg = record.fallbackImage;
    assert.ok(fallbackImg && fallbackImg.startsWith('./images/products/fabrilife-'));
    const diskPath = path.join(ROOT, 'public', fallbackImg.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing downloaded Fabrilife image on disk: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 1200, `Fabrilife image too small: ${diskPath}`);
    assert.equal(imageManifest[record.id], fallbackImg);

    const schema = buildProductSchema({
      title: record.title,
      description: record.description,
      brand: record.brand,
      image: `https://mrmahbubur.github.io/Camellia-Shop/${fallbackImg.replace(/^\.\//, '')}`,
      pageUrl: `https://mrmahbubur.github.io/Camellia-Shop/product/${getProductSlug(record)}/`,
      affiliateUrl: record.affiliateUrl,
      price: record.price,
      nativePrice: record.nativePrice,
      nativeCurrency: record.nativeCurrency
    });
    assert.equal('aggregateRating' in schema, false);
    assert.equal('review' in schema, false);

    const resolvedUrl = resolvePartnerProductUrl({
      rawUrl: record.affiliateUrl,
      originStore: 'Fabrilife',
      productId: record.id,
      urlKind: 'product'
    });
    assert.equal(resolvedUrl, record.affiliateUrl);
  }

  const bloggerCatalog = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'blogger/catalog.json'), 'utf8')
  ) as { count: number; products: Array<{ id: string; store: string; affiliateUrl: string }> };
  assert.equal(bloggerCatalog.count, 3625);
  assert.equal(bloggerCatalog.products.length, 3625);
  const bloggerFabrilife = bloggerCatalog.products.filter((item) => item.store === 'Fabrilife');
  assert.equal(bloggerFabrilife.length, 439);
  assert.ok(
    bloggerFabrilife.every((item) => item.affiliateUrl.endsWith(`?ref=${expectedTrackingParam}`)),
    `Expected every Fabrilife item in blogger/catalog.json to end with ?ref=${expectedTrackingParam}`
  );

  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-fabrilife',
      fallbackUrl: 'https://fabrilife.com/product/sample-hoodie?utm_campaign=x',
      originStore: 'Fabrilife',
      catalogProducts: []
    }),
    `https://fabrilife.com/product/sample-hoodie?ref=${expectedTrackingParam}`
  );
  assert.equal(
    resolveCartPartnerUrl({
      itemId: 'missing-fabrilife-portal',
      fallbackUrl: 'https://unrelated.example.com/item',
      originStore: 'Fabrilife',
      catalogProducts: []
    }),
    'https://fabrilife.com/r/MRXSHAHIN1'
  );
});


