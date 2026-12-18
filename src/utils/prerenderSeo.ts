import fs from 'fs';
import path from 'path';
import type { CatalogRecord, ProductCategory } from '../data/catalogRecords';
import {
  BUNDLED_CATALOG_RECORDS,
  BUYING_GUIDE_ENTRIES,
  CATALOG_PRODUCT_COUNT,
  CATEGORY_SEO_ENTRIES,
  COLLECTION_SEO_ENTRIES,
  HOMEPAGE_FAQS,
  PARTNER_STORE_COUNT,
  STORE_SEO_ENTRIES,
  TRUST_PAGE_ENTRIES,
  buildProductImageAlt,
  getAllBrandSeoEntries,
  getCategorySeoEntry,
  getProductSlug,
  getStoreSeoEntry,
  type TrustPageSlug
} from '../data/seoCatalogData';
import {
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  GITHUB_PAGES_CANONICAL_BASE,
  buildBrandSeoMeta,
  buildBreadcrumbListSchema,
  buildCategorySeoMeta,
  buildFaqPageSchema,
  buildItemListSchema,
  buildProductSchema,
  buildProductSeoMeta,
  buildRobotsTxt,
  buildSitemapXml,
  buildStoreSeoMeta,
  injectSeoMetadataIntoHtml
} from './seoSchema';

export interface PrerenderSeoOptions {
  basePath?: string;
  canonicalBaseUrl?: string;
  includeProducts?: boolean;
  onlyCoreFiles?: boolean;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function sanitizeBasePath(raw?: string): string {
  const trimmed = (raw || '/Camellia-Shop/').trim();
  if (!trimmed || trimmed === './') return './';
  if (trimmed === '/') return '/';
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`;
}

function rewriteRelativeAssetsForDepth(html: string, basePath: string, depth: number): string {
  if (basePath !== './' || depth <= 0) return html;
  const prefix = '../'.repeat(depth);
  return html
    .replace(/(["'])\.\/assets\//g, `$1${prefix}assets/`)
    .replace(
      /(["'])\.\/(og-image\.jpg|favicon-32x32\.png|icon-192x192\.png|icon-512x512\.png|apple-touch-icon\.png|site\.webmanifest)(["'])/g,
      `$1${prefix}$2$3`
    );
}

function makeHref(relPath: string, basePath: string, depth: number): string {
  const cleanRel = relPath.replace(/^\/+/, '');
  const suffixed = cleanRel ? (cleanRel.endsWith('/') ? cleanRel : `${cleanRel}/`) : '';
  if (basePath === './') {
    const up = depth > 0 ? '../'.repeat(depth) : './';
    return suffixed ? `${up.replace(/^\.\//, '')}${suffixed}` : up;
  }
  return `${basePath}${suffixed}`;
}

function makeCanonical(relPath: string, rootUrl: string): string {
  const cleanRel = relPath.replace(/^\/+/, '');
  if (!cleanRel) return rootUrl;
  return `${rootUrl}${cleanRel.endsWith('/') ? cleanRel : `${cleanRel}/`}`;
}

function resolveRecordImage(record: CatalogRecord): string {
  const external = (record.externalImageUrl || '').trim();
  if (external.startsWith('http://') || external.startsWith('https://')) {
    return external;
  }
  const fallback = (record.fallbackImage || '').trim();
  if (fallback) {
    return fallback.startsWith('/') ? `.${fallback}` : fallback;
  }
  return './og-image.jpg';
}

function resolveRelativeImgSrc(img: string, basePath: string, depth: number): string {
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  const clean = img.replace(/^\.?\//, '');
  if (basePath === './') {
    return depth > 0 ? `${'../'.repeat(depth)}${clean}` : `./${clean}`;
  }
  return `${basePath}${clean}`;
}

function formatSnapshotPrice(record: CatalogRecord): string {
  if (record.nativeCurrency === 'BDT' && typeof record.nativePrice === 'number' && record.nativePrice > 0) {
    return `৳${Math.round(record.nativePrice).toLocaleString('en-US')} (BDT · as listed by partner)`;
  }
  if (typeof record.price === 'number' && record.price > 0) {
    return `$${record.price.toFixed(2)} (as listed by partner)`;
  }
  return `Check price on ${record.originStore}`;
}

function renderNavBar(basePath: string, depth: number): string {
  const links = [
    { label: 'Catalog', route: '' },
    { label: 'Smartwatches', route: 'category/smartwatches' },
    { label: 'Fashion & Jewelry', route: 'category/fashion-and-jewelry' },
    { label: 'Computers', route: 'category/computers-and-accessories' },
    { label: 'Buying Guides', route: 'guides' },
    { label: 'Affiliate Disclosure', route: 'affiliate-disclosure' },
    { label: 'About', route: 'about' }
  ];
  return `<header><nav aria-label="Primary navigation"><a href="${escapeHtml(
    makeHref('', basePath, depth)
  )}"><strong>Camellia Shop</strong></a> | ${links
    .map(
      (item) =>
        `<a href="${escapeHtml(makeHref(item.route, basePath, depth))}">${escapeHtml(item.label)}</a>`
    )
    .join(' | ')}</nav></header>`;
}

function renderFooterBar(basePath: string, depth: number): string {
  const links = [
    { label: 'About', route: 'about' },
    { label: 'Affiliate Disclosure', route: 'affiliate-disclosure' },
    { label: 'Privacy Policy', route: 'privacy' },
    { label: 'Terms of Service', route: 'terms' },
    { label: 'Contact', route: 'contact' },
    { label: 'Buying Guides', route: 'guides' }
  ];
  return `<footer><p>Affiliate Disclosure: Some links are affiliate links. We may earn a commission at no extra cost to you. Prices and availability are set by partner stores.</p><nav aria-label="Footer navigation">${links
    .map(
      (item) =>
        `<a href="${escapeHtml(makeHref(item.route, basePath, depth))}">${escapeHtml(item.label)}</a>`
    )
    .join(' | ')}</nav></footer>`;
}

function renderBreadcrumbHtml(
  crumbs: Array<{ label: string; route?: string }>,
  basePath: string,
  depth: number
): string {
  return `<nav aria-label="Breadcrumb">${crumbs
    .map((crumb) =>
      crumb.route !== undefined
        ? `<a href="${escapeHtml(makeHref(crumb.route, basePath, depth))}">${escapeHtml(crumb.label)}</a>`
        : `<span>${escapeHtml(crumb.label)}</span>`
    )
    .join(' / ')}</nav>`;
}

function renderProductCardsHtml(
  items: ReadonlyArray<CatalogRecord>,
  basePath: string,
  depth: number
): string {
  if (items.length === 0) return '<p>No matching listings.</p>';
  return `<p>Affiliate Disclosure: Some links are affiliate links. We may earn a commission at no extra cost to you. Prices and availability are set by partner stores.</p><div class="prerender-grid">${items
    .slice(0, 24)
    .map((item) => {
      const prodHref = makeHref(`product/${getProductSlug(item)}`, basePath, depth);
      const altText = buildProductImageAlt(item);
      const imgSrc = resolveRelativeImgSrc(resolveRecordImage(item), basePath, depth);
      return `<article><img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(
        altText
      )}" width="400" height="300" loading="lazy" /><h3><a href="${escapeHtml(prodHref)}">${escapeHtml(
        item.title
      )}</a></h3><p>${escapeHtml(item.originStore)} · ${escapeHtml(item.brand)} · ${escapeHtml(
        formatSnapshotPrice(item)
      )}</p><p><a href="${escapeHtml(
        item.affiliateUrl
      )}" target="_blank" rel="sponsored nofollow noopener noreferrer">View on ${escapeHtml(
        item.originStore
      )}</a></p></article>`;
    })
    .join('')}</div>`;
}

function injectRootContent(html: string, rootBodyHtml: string): string {
  return html.replace(/<div\s+id=["']root["']\s*>\s*<\/div>/i, `<div id="root">${rootBodyHtml}</div>`);
}

function renderHomepageFallbackHtml(basePath: string): string {
  const catLinks = CATEGORY_SEO_ENTRIES.map(
    (c) => `<li><a href="${escapeHtml(makeHref(`category/${c.slug}`, basePath, 0))}">${escapeHtml(c.shortLabel)}</a></li>`
  ).join('');
  const storeLinks = STORE_SEO_ENTRIES.map(
    (s) => `<li><a href="${escapeHtml(makeHref(`store/${s.slug}`, basePath, 0))}">${escapeHtml(s.store)}</a></li>`
  ).join('');
  const guideLinks = BUYING_GUIDE_ENTRIES.map(
    (g) => `<li><a href="${escapeHtml(makeHref(`guide/${g.slug}`, basePath, 0))}">${escapeHtml(g.h1)}</a></li>`
  ).join('');
  const faqHtml = HOMEPAGE_FAQS.map(
    (f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`
  ).join('');

  return `${renderNavBar(basePath, 0)}<main><h1>Shop Workspace Gear, Smartwatches, Skincare, Fashion &amp; Jewelry</h1><p>Browse ${CATALOG_PRODUCT_COUNT.toLocaleString(
    'en-US'
  )}+ curated products across ${PARTNER_STORE_COUNT} international and Bangladesh partner stores with transparent specs and multi-currency reference pricing in USD, EUR, GBP, BDT, and INR.</p>${renderProductCardsHtml(
    BUNDLED_CATALOG_RECORDS.slice(0, 24),
    basePath,
    0
  )}<section><h2>Shop by Department</h2><ul>${catLinks}</ul></section><section><h2>Partner Stores</h2><ul>${storeLinks}</ul></section><section><h2>Bangladesh Shopping &amp; BDT Prices</h2><p>Compare local Bangladeshi Taka (BDT) prices across Star Tech, Shopz BD, Fabrilife, TechDeal BD, Illin BD, Shop in Shop, Clothxtra, and Releva BD.</p><p lang="bn">বাংলাদেশের বিশ্বস্ত পার্টনার স্টোর থেকে স্মার্টওয়াচ, স্কিনকেয়ার, গ্যাজেট ও ফ্যাশন পণ্যের টাকা (BDT) মূল্য তুলনা করুন।</p></section><section><h2>Buying Guides</h2><ul>${guideLinks}</ul></section><section><h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl></section></main>${renderFooterBar(
    basePath,
    0
  )}`;
}

const TRUST_BODY_COPY: Record<TrustPageSlug, Array<{ heading: string; body: string }>> = {
  about: [
    {
      heading: 'What Camellia Shop Does',
      body: `Camellia Shop is an independent curated shopping and comparison catalog indexing ${CATALOG_PRODUCT_COUNT.toLocaleString(
        'en-US'
      )}+ products across ${PARTNER_STORE_COUNT} international and Bangladesh partner stores.`
    },
    {
      heading: 'Curator & Ownership',
      body: 'Maintained by Mahbubur Rahman Shahin (mrxshahin) with transparent partner links, multi-currency reference conversions (USD, EUR, GBP, BDT, INR), and direct retailer checkout.'
    }
  ],
  contact: [
    {
      heading: 'Report Broken Links or Listing Errors',
      body: 'Use our GitHub repository issue tracker at https://github.com/mrmahbubur/Camellia-Shop or reach the maintainer profile at https://gravatar.com/mrxshahin.'
    },
    {
      heading: 'Corrections & Partner Updates',
      body: 'Prices, stock levels, and promotions remain controlled by the respective partner store. We review broken affiliate or catalog links promptly.'
    }
  ],
  privacy: [
    {
      heading: 'Browser Preferences & Local Storage',
      body: 'Your display theme, selected currency, region priority, recent searches, and shopping shortlist remain in your browser localStorage on your device.'
    },
    {
      heading: 'Analytics & Outbound Partner Checkouts',
      body: 'Camellia Shop loads Google Tag Manager / Analytics (G-WLB318J8WC) to understand aggregate navigation traffic. Purchases complete directly on external partner retailer sites under their own privacy policies.'
    }
  ],
  terms: [
    {
      heading: 'Snapshot Pricing & Availability',
      body: 'Listed USD and BDT prices represent partner catalog snapshots. Final checkout totals, taxes, warranty coverage, shipping rates, and availability are confirmed directly by the partner retailer.'
    },
    {
      heading: 'Independent Fulfillment',
      body: 'Camellia Shop does not process orders, hold inventory, or handle returns directly. All orders execute under the partner merchant terms.'
    }
  ],
  'affiliate-disclosure': [
    {
      heading: 'How Affiliate Links Work',
      body: 'Some links are affiliate links. We may earn a commission at no extra cost to you. Prices and availability are set by partner stores.'
    },
    {
      heading: 'Supported Affiliate Programs',
      body: 'As an Amazon Associate and affiliate partner with AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Illin BD, Shop in Shop, Clothxtra, and Releva BD, Camellia Shop earns from qualifying purchases without inflating partner store prices.'
    }
  ]
};

export function prerenderDistDirectory(
  outDir: string,
  options: PrerenderSeoOptions = {}
): { writtenFiles: number; totalEntries: number } {
  const indexFile = path.join(outDir, 'index.html');
  if (!fs.existsSync(indexFile)) {
    throw new Error(`prerenderDistDirectory: Missing ${indexFile}`);
  }

  const basePath = sanitizeBasePath(options.basePath);
  const canonicalRoot = (options.canonicalBaseUrl || GITHUB_PAGES_CANONICAL_BASE).replace(/\/+$/, '') + '/';
  const includeProducts = options.includeProducts !== false;
  const onlyCoreFiles = options.onlyCoreFiles === true;
  const rawTemplate = fs.readFileSync(indexFile, 'utf8')
    .replace(/<meta[^>]*892bc51b-d387-45a2-baab-fa37e8d8e069[^>]*>\s*/gi, '');

  const writeRoutePage = (
    relRoutePath: string,
    depth: number,
    seo: {
      title: string;
      description: string;
      robots?: string;
      ogType?: 'website' | 'product' | 'article';
      ogImage?: string;
      extraSchemas?: Array<{ id: string; data: unknown }>;
    },
    bodyHtml: string,
    customFilename?: string
  ) => {
    const targetFile = customFilename
      ? path.join(outDir, customFilename)
      : relRoutePath
      ? path.join(outDir, relRoutePath, 'index.html')
      : path.join(outDir, 'index.html');
    ensureDir(path.dirname(targetFile));

    const canonicalUrl = makeCanonical(relRoutePath, canonicalRoot);
    let html = rewriteRelativeAssetsForDepth(rawTemplate, basePath, depth);
    html = injectSeoMetadataIntoHtml(html, canonicalUrl, {
      title: seo.title,
      description: seo.description,
      robots: seo.robots,
      siteRootUrl: canonicalRoot,
      ogImage: seo.ogImage,
      clearDynamicSchemas: true,
      extraSchemas: seo.extraSchemas
    });
    html = injectRootContent(html, bodyHtml);
    fs.writeFileSync(targetFile, html, 'utf8');
  };

  let writtenFiles = 0;

  // 1. Homepage (index.html)
  writeRoutePage(
    '',
    0,
    {
      title: DEFAULT_SEO_TITLE,
      description: DEFAULT_SEO_DESCRIPTION,
      extraSchemas: [{ id: 'camellia-faq-schema', data: buildFaqPageSchema(HOMEPAGE_FAQS) }]
    },
    renderHomepageFallbackHtml(basePath)
  );
  writtenFiles += 1;

  if (!onlyCoreFiles) {
    // 2. Category pages
    for (const cat of CATEGORY_SEO_ENTRIES) {
    const items = BUNDLED_CATALOG_RECORDS.filter(
      (r) => r.category === cat.category || r.department === cat.category
    );
    const meta = buildCategorySeoMeta(cat.category, items.length);
    const route = `category/${cat.slug}`;
    const canonicalUrl = makeCanonical(route, canonicalRoot);
    writeRoutePage(
      route,
      2,
      {
        title: meta.title,
        description: meta.description,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalRoot },
              { name: cat.shortLabel, url: canonicalUrl }
            ])
          },
          {
            id: 'camellia-itemlist-schema',
            data: buildItemListSchema({
              name: `${cat.shortLabel} Deals`,
              url: canonicalUrl,
              items: items.slice(0, 24).map((p) => ({
                name: p.title,
                url: makeCanonical(`product/${getProductSlug(p)}`, canonicalRoot),
                image: p.externalImageUrl?.startsWith('http') ? p.externalImageUrl : undefined
              }))
            })
          }
        ]
      },
      `${renderNavBar(basePath, 2)}<main>${renderBreadcrumbHtml(
        [{ label: 'Home', route: '' }, { label: `${cat.shortLabel} Deals` }],
        basePath,
        2
      )}<h1>${escapeHtml(cat.shortLabel)} Deals</h1><p>${escapeHtml(
        cat.introParagraph
      )}</p>${renderProductCardsHtml(items, basePath, 2)}</main>${renderFooterBar(basePath, 2)}`
    );
    writtenFiles += 1;
  }

  // 3. Partner Store pages
  for (const st of STORE_SEO_ENTRIES) {
    const items = BUNDLED_CATALOG_RECORDS.filter((r) => r.originStore === st.store);
    const meta = buildStoreSeoMeta(st.store, items.length);
    const route = `store/${st.slug}`;
    const canonicalUrl = makeCanonical(route, canonicalRoot);
    writeRoutePage(
      route,
      2,
      {
        title: meta.title,
        description: meta.description,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalRoot },
              { name: st.store, url: canonicalUrl }
            ])
          },
          {
            id: 'camellia-itemlist-schema',
            data: buildItemListSchema({
              name: `${st.store} Partner Catalog`,
              url: canonicalUrl,
              items: items.slice(0, 24).map((p) => ({
                name: p.title,
                url: makeCanonical(`product/${getProductSlug(p)}`, canonicalRoot),
                image: p.externalImageUrl?.startsWith('http') ? p.externalImageUrl : undefined
              }))
            })
          }
        ]
      },
      `${renderNavBar(basePath, 2)}<main>${renderBreadcrumbHtml(
        [{ label: 'Home', route: '' }, { label: `${st.store} Picks` }],
        basePath,
        2
      )}<h1>${escapeHtml(st.store)} Picks</h1><p>${escapeHtml(
        st.description
      )}</p>${renderProductCardsHtml(items, basePath, 2)}</main>${renderFooterBar(basePath, 2)}`
    );
    writtenFiles += 1;
  }

  // 4. Collection pages
  for (const col of COLLECTION_SEO_ENTRIES) {
    const items = BUNDLED_CATALOG_RECORDS.filter(
      (r) => r.category === col.targetCategory || r.department === col.targetCategory
    );
    const route = `collection/${col.slug}`;
    const canonicalUrl = makeCanonical(route, canonicalRoot);
    writeRoutePage(
      route,
      2,
      {
        title: col.seoTitle.slice(0, 60),
        description: col.metaDescription.slice(0, 155),
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalRoot },
              { name: col.label, url: canonicalUrl }
            ])
          },
          {
            id: 'camellia-itemlist-schema',
            data: buildItemListSchema({
              name: col.headline,
              url: canonicalUrl,
              items: items.slice(0, 24).map((p) => ({
                name: p.title,
                url: makeCanonical(`product/${getProductSlug(p)}`, canonicalRoot),
                image: p.externalImageUrl?.startsWith('http') ? p.externalImageUrl : undefined
              }))
            })
          }
        ]
      },
      `${renderNavBar(basePath, 2)}<main>${renderBreadcrumbHtml(
        [{ label: 'Home', route: '' }, { label: col.headline }],
        basePath,
        2
      )}<h1>${escapeHtml(col.headline)}</h1><p>${escapeHtml(
        col.summary
      )}</p>${renderProductCardsHtml(items, basePath, 2)}</main>${renderFooterBar(basePath, 2)}`
    );
    writtenFiles += 1;
  }

  // 5. Brand pages
  const brandEntries = getAllBrandSeoEntries(BUNDLED_CATALOG_RECORDS);
  for (const br of brandEntries) {
    const items = BUNDLED_CATALOG_RECORDS.filter(
      (r) => r.brand.trim().toLowerCase() === br.brand.toLowerCase()
    );
    const meta = buildBrandSeoMeta(br.brand, items.length);
    const route = `brand/${br.slug}`;
    const canonicalUrl = makeCanonical(route, canonicalRoot);
    writeRoutePage(
      route,
      2,
      {
        title: meta.title,
        description: meta.description,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalRoot },
              { name: br.brand, url: canonicalUrl }
            ])
          },
          {
            id: 'camellia-itemlist-schema',
            data: buildItemListSchema({
              name: `${br.brand} Products`,
              url: canonicalUrl,
              items: items.slice(0, 24).map((p) => ({
                name: p.title,
                url: makeCanonical(`product/${getProductSlug(p)}`, canonicalRoot),
                image: p.externalImageUrl?.startsWith('http') ? p.externalImageUrl : undefined
              }))
            })
          }
        ]
      },
      `${renderNavBar(basePath, 2)}<main>${renderBreadcrumbHtml(
        [{ label: 'Home', route: '' }, { label: `${br.brand} Products & Deals` }],
        basePath,
        2
      )}<h1>${escapeHtml(br.brand)} Products &amp; Deals</h1><p>Explore ${items.length} curated ${escapeHtml(
        br.brand
      )} listings compared across Camellia Shop partner stores.</p>${renderProductCardsHtml(
        items,
        basePath,
        2
      )}</main>${renderFooterBar(basePath, 2)}`
    );
    writtenFiles += 1;
  }

  // 6. Buying Guides Index & Guide pages
  writeRoutePage(
    'guides',
    1,
    {
      title: 'Buying Guides & Comparisons | Camellia Shop',
      description:
        'Explore curated buying guides covering remote workspaces, Bangladesh smartwatches, skincare & BDT gear on Camellia Shop.',
      extraSchemas: [
        {
          id: 'camellia-breadcrumb-schema',
          data: buildBreadcrumbListSchema([
            { name: 'Home', url: canonicalRoot },
            { name: 'Buying Guides', url: makeCanonical('guides', canonicalRoot) }
          ])
        }
      ]
    },
    `${renderNavBar(basePath, 1)}<main>${renderBreadcrumbHtml(
      [{ label: 'Home', route: '' }, { label: 'Buying Guides' }],
      basePath,
      1
    )}<h1>Curated Buying Guides &amp; Shopper Playbooks</h1><ul>${BUYING_GUIDE_ENTRIES.map(
      (g) =>
        `<li><h2><a href="${escapeHtml(makeHref(`guide/${g.slug}`, basePath, 1))}">${escapeHtml(
          g.h1
        )}</a></h2><p>${escapeHtml(g.intro)}</p></li>`
    ).join('')}</ul></main>${renderFooterBar(basePath, 1)}`
  );
  writtenFiles += 1;

  for (const guide of BUYING_GUIDE_ENTRIES) {
    const relatedCats = new Set<string>(
      guide.relatedCategorySlugs
        .map((s) => CATEGORY_SEO_ENTRIES.find((c) => c.slug === s)?.category)
        .filter((c): c is Exclude<ProductCategory, 'All Departments (Mega Store)'> => Boolean(c))
    );
    const items = BUNDLED_CATALOG_RECORDS.filter(
      (r) => guide.featuredProductIds.includes(r.id) || relatedCats.has(r.category)
    );
    const route = `guide/${guide.slug}`;
    const canonicalUrl = makeCanonical(route, canonicalRoot);
    writeRoutePage(
      route,
      2,
      {
        title: guide.seoTitle,
        description: guide.metaDescription,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalRoot },
              { name: 'Buying Guides', url: makeCanonical('guides', canonicalRoot) },
              { name: guide.h1, url: canonicalUrl }
            ])
          }
        ]
      },
      `${renderNavBar(basePath, 2)}<main>${renderBreadcrumbHtml(
        [
          { label: 'Home', route: '' },
          { label: 'Buying Guides', route: 'guides' },
          { label: guide.h1 }
        ],
        basePath,
        2
      )}<h1>${escapeHtml(guide.h1)}</h1><p>${escapeHtml(guide.intro)}</p>${guide.sections
        .map(
          (s) =>
            `<section><h2>${escapeHtml(s.heading)}</h2><p>${escapeHtml(
              s.body
            )}</p><p><a href="${escapeHtml(
              makeHref(`category/${s.categorySlug}`, basePath, 2)
            )}">${escapeHtml(s.categoryLabel)}</a></p></section>`
        )
        .join('')}${renderProductCardsHtml(items.slice(0, 12), basePath, 2)}</main>${renderFooterBar(
        basePath,
        2
      )}`
    );
    writtenFiles += 1;
  }

  // 7. Trust & Disclosure pages
  for (const slug of Object.keys(TRUST_PAGE_ENTRIES) as TrustPageSlug[]) {
    const trust = TRUST_PAGE_ENTRIES[slug];
    const canonicalUrl = makeCanonical(slug, canonicalRoot);
    const sections = TRUST_BODY_COPY[slug];
    writeRoutePage(
      slug,
      1,
      {
        title: trust.seoTitle,
        description: trust.metaDescription,
        extraSchemas: [
          {
            id: 'camellia-breadcrumb-schema',
            data: buildBreadcrumbListSchema([
              { name: 'Home', url: canonicalRoot },
              { name: trust.h1, url: canonicalUrl }
            ])
          }
        ]
      },
      `${renderNavBar(basePath, 1)}<main>${renderBreadcrumbHtml(
        [{ label: 'Home', route: '' }, { label: trust.h1 }],
        basePath,
        1
      )}<h1>${escapeHtml(trust.h1)}</h1><p>${escapeHtml(trust.subtitle)}</p>${sections
        .map((s) => `<section><h2>${escapeHtml(s.heading)}</h2><p>${escapeHtml(s.body)}</p></section>`)
        .join('')}</main>${renderFooterBar(basePath, 1)}`
    );
    writtenFiles += 1;
  }

  // 8. Product Detail pages (all bundled records when includeProducts is enabled)
  if (includeProducts) {
    const depth = 2;
    const baseProductHtml = rewriteRelativeAssetsForDepth(rawTemplate, basePath, depth)
      .replace(/\s*<script[^>]+id=["']camellia-faq-schema["'][^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/\s*<script[^>]+id=["']camellia-breadcrumb-schema["'][^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/\s*<script[^>]+id=["']camellia-itemlist-schema["'][^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/\s*<script[^>]+id=["']camellia-product-schema["'][^>]*>[\s\S]*?<\/script>/gi, '');
    const navBarHtml = renderNavBar(basePath, depth);
    const footerHtml = renderFooterBar(basePath, depth);

    for (const record of BUNDLED_CATALOG_RECORDS) {
      const slug = getProductSlug(record);
      const route = `product/${slug}`;
      const targetFile = path.join(outDir, 'product', slug, 'index.html');
      ensureDir(path.dirname(targetFile));

      const canonicalUrl = makeCanonical(route, canonicalRoot);
      const meta = buildProductSeoMeta({
        title: record.title,
        brand: record.brand,
        originStore: record.originStore,
        category: record.category
      });
      const resolvedImage = resolveRecordImage(record);
      const absImage = resolvedImage.startsWith('http')
        ? resolvedImage
        : `${canonicalRoot}${resolvedImage.replace(/^\.?\//, '')}`;
      const catSeo = getCategorySeoEntry(record.category);
      const storeSeo = getStoreSeoEntry(record.originStore);

      const breadcrumbSchema = buildBreadcrumbListSchema([
        { name: 'Home', url: canonicalRoot },
        ...(catSeo
          ? [{ name: catSeo.shortLabel, url: makeCanonical(`category/${catSeo.slug}`, canonicalRoot) }]
          : []),
        { name: record.title, url: canonicalUrl }
      ]);
      const productSchema = buildProductSchema({
        title: record.title,
        description: record.description,
        brand: record.brand,
        image: absImage,
        pageUrl: canonicalUrl,
        affiliateUrl: record.affiliateUrl,
        price: record.price,
        nativePrice: record.nativePrice,
        nativeCurrency: record.nativeCurrency
      });

      const bodyHtml = `${navBarHtml}<main>${renderBreadcrumbHtml(
        [
          { label: 'Home', route: '' },
          ...(catSeo ? [{ label: catSeo.shortLabel, route: `category/${catSeo.slug}` }] : []),
          { label: record.title }
        ],
        basePath,
        depth
      )}<h1>${escapeHtml(record.title)}</h1><img src="${escapeHtml(
        resolveRelativeImgSrc(resolvedImage, basePath, depth)
      )}" alt="${escapeHtml(buildProductImageAlt(record))}" width="400" height="300" /><p><strong>${escapeHtml(
        formatSnapshotPrice(record)
      )}</strong> · Sold by <a href="${escapeHtml(
        makeHref(storeSeo ? `store/${storeSeo.slug}` : '', basePath, depth)
      )}">${escapeHtml(record.originStore)}</a> · Brand: ${escapeHtml(
        record.brand
      )}</p><p>Affiliate Disclosure: Some links are affiliate links. We may earn a commission at no extra cost to you. Prices and availability are set by partner stores.</p><p>${escapeHtml(
        record.description
      )}</p><p><a href="${escapeHtml(
        record.affiliateUrl
      )}" target="_blank" rel="sponsored nofollow noopener noreferrer">View on ${escapeHtml(
        record.originStore
      )}</a></p><ul>${record.highlights
        .map((h) => `<li>${escapeHtml(h)}</li>`)
        .join('')}</ul></main>${footerHtml}`;

      let html = injectSeoMetadataIntoHtml(baseProductHtml, canonicalUrl, {
        title: meta.title,
        description: meta.description,
        siteRootUrl: canonicalRoot,
        ogImage: absImage,
        extraSchemas: [
          { id: 'camellia-breadcrumb-schema', data: breadcrumbSchema },
          { id: 'camellia-product-schema', data: productSchema }
        ]
      });
      html = injectRootContent(html, bodyHtml);
      fs.writeFileSync(targetFile, html, 'utf8');
      writtenFiles += 1;
    }
  }
  }

  // 9. Custom 404.html (noindex, follow + helpful category links + single GTM tag right after <head>)
  const topCategories = CATEGORY_SEO_ENTRIES.slice(0, 5);
  const body404 = `${renderNavBar(basePath, 0)}<main><h1>404 · Page Not Found</h1><p>The page you requested could not be found on Camellia Shop.</p><p><a href="${escapeHtml(
    makeHref('', basePath, 0)
  )}">Return to Camellia Shop Homepage</a></p><h2>Browse Top Categories</h2><ul>${topCategories
    .map(
      (cat) =>
        `<li><a href="${escapeHtml(makeHref(`category/${cat.slug}`, basePath, 0))}">${escapeHtml(
          cat.shortLabel
        )} Deals</a></li>`
    )
    .join('')}</ul></main>${renderFooterBar(basePath, 0)}`;

  writeRoutePage(
    '404',
    0,
    {
      title: 'Page Not Found (404) | Camellia Shop',
      description:
        'The requested page could not be found on Camellia Shop. Browse curated tech, smartwatches, skincare, jewelry, and fashion categories.',
      robots: 'noindex, follow'
    },
    body404,
    '404.html'
  );
  writtenFiles += 1;

  // 10. robots.txt & sitemap.xml inside outDir (skip redundant copies in core-only docs fallback)
  if (!onlyCoreFiles) {
    fs.writeFileSync(path.join(outDir, 'robots.txt'), buildRobotsTxt(canonicalRoot), 'utf8');
    fs.writeFileSync(path.join(outDir, 'sitemap.xml'), buildSitemapXml(canonicalRoot), 'utf8');
    writtenFiles += 2;
  }

  return {
    writtenFiles,
    totalEntries: BUNDLED_CATALOG_RECORDS.length
  };
}
