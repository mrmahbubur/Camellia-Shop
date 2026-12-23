import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  buildProductSchema,
  injectSeoMetadataIntoHtml,
  parseRouteFromLocation
} from '../src/utils/seoSchema.ts';
import {
  CURATED_CATALOG_RECORDS,
  SHOPZ_REF_BASE,
  FABRILIFE_AFFILIATE_URL,
  ensureFabrilifeTrackingUrl
} from '../src/data/catalogRecords.ts';
import { normalizeSearchQuery, scoreProductSearchMatch } from '../src/utils/catalogSearch.ts';
import { computeRecommendations } from '../src/utils/recommendations.ts';
import {
  getStoreBadgeClasses,
  getStoreCtaClasses,
  isStoreCtaDarkText
} from '../src/utils/partnerStyles.ts';
import {
  buildAffiliateClickPayload,
  sanitizeAnalyticsParams
} from '../src/utils/analytics.ts';

const ALL_ACTIVE_STORES = [
  'AliExpress',
  'Shopz BD',
  'Star Tech',
  'TechDeal BD',
  'Fabrilife',
  'Illin BD',
  'Shop in Shop',
  'Clothxtra',
  'Releva BD'
] as const;

test('unknown product slug returns not-found instead of soft-404 product route', () => {
  const parsed = parseRouteFromLocation('/Camellia-Shop/product/non-existent-slug-xyz-999999', '');
  assert.equal(parsed.kind, 'not-found');
});

test('buildProductSchema omits unverified availability, aggregateRating, and review', () => {
  const schema = buildProductSchema({
    title: 'Sample Wireless Mouse',
    description: 'Ergonomic wireless mouse listed by partner.',
    brand: 'Baseus',
    image: 'https://mrmahbubur.github.io/Camellia-Shop/images/sample.webp',
    pageUrl: 'https://mrmahbubur.github.io/Camellia-Shop/product/sample-mouse',
    affiliateUrl: 'https://www.shopz.com.bd/product/sample-mouse/?ref=mahbubur-rahman-shahin',
    nativePrice: 1250,
    nativeCurrency: 'BDT'
  });

  assert.equal('aggregateRating' in schema, false);
  assert.equal('review' in schema, false);
  const offers = schema.offers as Record<string, unknown> | undefined;
  assert.ok(offers);
  assert.equal('availability' in offers, false);
  assert.equal(offers?.priceCurrency, 'BDT');
  assert.equal(offers?.price, 1250);
});

test('injectSeoMetadataIntoHtml detects dynamic og:image:type without forcing 1200x630 on product images', () => {
  const baseHtml = `<!doctype html><html><head><title>Camellia Shop</title></head><body></body></html>`;
  const webpHtml = injectSeoMetadataIntoHtml(
    baseHtml,
    'https://mrmahbubur.github.io/Camellia-Shop/product/demo',
    {
      siteRootUrl: 'https://mrmahbubur.github.io/Camellia-Shop/',
      ogImage: 'https://mrmahbubur.github.io/Camellia-Shop/images/demo-product.webp'
    }
  );
  assert.match(webpHtml, /property="og:image:type"\s+content="image\/webp"/);
  assert.doesNotMatch(webpHtml, /property="og:image:width"/);

  const pngHtml = injectSeoMetadataIntoHtml(
    baseHtml,
    'https://mrmahbubur.github.io/Camellia-Shop/product/demo',
    {
      siteRootUrl: 'https://mrmahbubur.github.io/Camellia-Shop/',
      ogImage: 'https://mrmahbubur.github.io/Camellia-Shop/images/demo-product.png'
    }
  );
  assert.match(pngHtml, /property="og:image:type"\s+content="image\/png"/);

  const defaultHtml = injectSeoMetadataIntoHtml(
    baseHtml,
    'https://mrmahbubur.github.io/Camellia-Shop/',
    {
      siteRootUrl: 'https://mrmahbubur.github.io/Camellia-Shop/'
    }
  );
  assert.match(defaultHtml, /property="og:image:type"\s+content="image\/jpeg"/);
  assert.match(defaultHtml, /property="og:image:width"\s+content="1200"/);
});

test('preserved ShopZ and Fabrilife referral identifiers stay intact with no double-encoding', () => {
  assert.equal(SHOPZ_REF_BASE, 'https://www.shopz.com.bd/?ref=mahbubur-rahman-shahin');
  assert.equal(FABRILIFE_AFFILIATE_URL, 'https://fabrilife.com/r/MRXSHAHIN1');
  const tracked = ensureFabrilifeTrackingUrl('https://fabrilife.com/product/1234-winter-hoodie');
  assert.equal(tracked, 'https://fabrilife.com/product/1234-winter-hoodie?ref=MRXSHAHIN1');
  assert.equal(tracked.includes('%3F'), false);
  const idempotent = ensureFabrilifeTrackingUrl(tracked);
  assert.equal(idempotent, tracked);

  const shopzItems = CURATED_CATALOG_RECORDS.filter((p) => p.originStore === 'Shopz BD');
  assert.ok(shopzItems.length > 0);
  for (const item of shopzItems) {
    assert.ok(
      item.affiliateUrl.includes('ref=mahbubur-rahman-shahin'),
      `Shopz product ${item.id} missing mahbubur-rahman-shahin referral`
    );
  }

  const fabrilifeItems = CURATED_CATALOG_RECORDS.filter((p) => p.originStore === 'Fabrilife');
  assert.ok(fabrilifeItems.length > 0);
  for (const item of fabrilifeItems) {
    assert.ok(
      item.affiliateUrl.includes('MRXSHAHIN1'),
      `Fabrilife product ${item.id} missing MRXSHAHIN1 referral`
    );
  }
});

test('search strips tracking parameter false positives and normalizes Bangla queries', () => {
  const sampleProduct = {
    id: 'test-fab-1',
    title: 'Premium Cotton Winter Hoodie',
    brand: 'Fabrilife',
    category: 'Fabrilife Winterwear' as const,
    originStore: 'Fabrilife' as const,
    description: 'Warm fleece hoodie for winter evenings.',
    highlights: ['Soft cotton fleece'],
    specs: [{ label: 'Material', value: 'Cotton Fleece' }],
    price: 9,
    nativePrice: 1090,
    nativeCurrency: 'BDT' as const,
    affiliateUrl: 'https://fabrilife.com/product/1234-hoodie?ref=MRXSHAHIN1'
  };

  const trackingMatch = scoreProductSearchMatch(sampleProduct, 'mrxshahin1');
  assert.equal(trackingMatch.matched, false);

  const refMatch = scoreProductSearchMatch(sampleProduct, 'ref=');
  assert.equal(refMatch.matched, false);

  assert.equal(normalizeSearchQuery('হুডি').includes('hoodie'), true);
  assert.equal(normalizeSearchQuery('স্মার্টওয়াচ').includes('smartwatch'), true);
  assert.equal(normalizeSearchQuery('ইয়ারবাড').includes('earbuds'), true);

  const banglaHoodieMatch = scoreProductSearchMatch(sampleProduct, 'হুডি');
  assert.equal(banglaHoodieMatch.matched, true);
  assert.ok(banglaHoodieMatch.score > 0);
});

test('recommendations avoid short-keyword substring collisions (ring vs string)', () => {
  const candidates = [
    {
      id: 'string-light',
      title: 'Outdoor String Lights for Patio',
      category: 'Electronics & Gadgets' as const,
      originStore: 'Shopz BD' as const,
      price: 12,
      nativePrice: 1450,
      nativeCurrency: 'BDT' as const,
      tags: ['string', 'decor']
    },
    {
      id: 'ring-light',
      title: 'LED Ring Light with Tripod Stand',
      category: 'Electronics & Gadgets' as const,
      originStore: 'Shopz BD' as const,
      price: 18,
      nativePrice: 2150,
      nativeCurrency: 'BDT' as const,
      tags: ['ring', 'lighting']
    }
  ];

  const recs = computeRecommendations({
    catalog: candidates,
    region: 'BD',
    buyingGuide: { need: 'beauty', budgetUsd: 30, preferredStore: 'all' },
    interactions: { categoryCounts: {}, storeCounts: {}, recentProductIds: ['ring-light'] },
    limit: 2
  });

  const ringItem = recs.find((r) => r.item.id === 'ring-light');
  const stringItem = recs.find((r) => r.item.id === 'string-light');
  assert.ok(ringItem && stringItem);
  assert.ok(
    ringItem.score > stringItem.score,
    `Expected ring-light (${ringItem.score}) to outrank string-light (${stringItem.score})`
  );
});

test('partnerStyles covers all 9 active stores without legacy #FF9900 orange', () => {
  for (const store of ALL_ACTIVE_STORES) {
    const badge = getStoreBadgeClasses(store);
    const cta = getStoreCtaClasses(store);
    assert.ok(badge.length > 0);
    assert.ok(cta.length > 0);
    assert.doesNotMatch(badge, /FF9900/i);
    assert.doesNotMatch(cta, /FF9900|e88b00/i);
    assert.equal(typeof isStoreCtaDarkText(store), 'boolean');
  }
  assert.doesNotMatch(getStoreCtaClasses('Unknown Partner'), /FF9900|e88b00/i);
});

test('analytics helpers strip PII keys and set beacon transport on affiliate_click', () => {
  const clean = sanitizeAnalyticsParams({
    product_id: 'abc-123',
    email: 'secret@example.com',
    phone: '+8801700000000',
    user_email: 'x@y.com',
    ip: '127.0.0.1',
    item_name: '  Demo Product  ',
    value: Number.NaN,
    empty_str: '   '
  });

  assert.equal('email' in clean, false);
  assert.equal('phone' in clean, false);
  assert.equal('user_email' in clean, false);
  assert.equal('ip' in clean, false);
  assert.equal('value' in clean, false);
  assert.equal('empty_str' in clean, false);
  assert.equal(clean.item_name, 'Demo Product');

  const payload = buildAffiliateClickPayload({
    productId: 'p-1',
    productTitle: 'Demo Smart Watch',
    category: 'Wearables & Smartwatches',
    merchant: 'Shopz BD',
    linkUrl: 'https://www.shopz.com.bd/?ref=mahbubur-rahman-shahin',
    placement: 'product_card',
    currency: 'BDT',
    value: 2490
  });
  assert.equal(payload.transport_type, 'beacon');
  assert.equal(payload.merchant, 'Shopz BD');
  assert.equal(payload.link_url, 'https://www.shopz.com.bd/?ref=mahbubur-rahman-shahin');
});

test('index.html retains single GTM/GA4 IDs and Impact verification without duplicates', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const gtmMatches = html.match(/GTM-5PCPW73S/g) || [];
  const gaMatches = html.match(/G-WLB318J8WC/g) || [];
  assert.equal(gtmMatches.length >= 1, true);
  assert.equal(gaMatches.length >= 1, true);
  assert.ok(html.includes('0dfcb5cd-491e-444d-bf9a-fefe6da62228'));
  const gtmLoaderMatches = html.match(/googletagmanager\.com\/gtm\.js/g) || [];
  assert.equal(gtmLoaderMatches.length, 1);
  const gtagLoaderMatches = html.match(/googletagmanager\.com\/gtag\/js/g) || [];
  assert.equal(gtagLoaderMatches.length, 0);
  assert.ok(html.includes('https://mrmahbubur.github.io/Camellia-Shop/?q={search_term_string}'));
});
