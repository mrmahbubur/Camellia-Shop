import { SHOPZ_BUNDLED_CSV_RAW } from './shopzBundledCsvSnapshot';
import {
  CURATED_CATALOG_RECORDS,
  parseShopzCsvRecords,
  type CatalogRecord,
  type ProductCategory
} from './catalogRecords';
import { PARTNER_STORE_LIST, STORE_CATEGORIES } from '../utils/catalogSearch';
import type { PartnerStoreOrigin } from '../utils/regionProfile';

export const LAST_UPDATED_ISO = '2026-12-06';

const DEDUPED_CSV_RECORDS = (() => {
  const csvParsed = parseShopzCsvRecords(SHOPZ_BUNDLED_CSV_RAW);
  const existingUrls = new Set(CURATED_CATALOG_RECORDS.map((r) => r.affiliateUrl.toLowerCase()));
  return csvParsed.filter((r) => !existingUrls.has(r.affiliateUrl.toLowerCase()));
})();

export const BUNDLED_CATALOG_RECORDS: CatalogRecord[] = [
  ...CURATED_CATALOG_RECORDS,
  ...DEDUPED_CSV_RECORDS
];

export const CATALOG_PRODUCT_COUNT = BUNDLED_CATALOG_RECORDS.length;
export const PARTNER_STORE_COUNT = PARTNER_STORE_LIST.length;

export const UNIQUE_BRAND_COUNT = (() => {
  const brands = new Set<string>();
  for (const item of BUNDLED_CATALOG_RECORDS) {
    const clean = item.brand?.trim();
    if (clean) brands.add(clean.toLowerCase());
  }
  return brands.size;
})();

export function slugifySeo(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 72) || 'item';
}

export interface CategorySeoEntry {
  category: Exclude<ProductCategory, 'All Departments (Mega Store)'>;
  slug: string;
  shortLabel: string;
  introParagraph: string;
}

export const CATEGORY_SEO_ENTRIES: CategorySeoEntry[] = [
  {
    category: 'Electronics & Gadgets',
    slug: 'electronics-and-gadgets',
    shortLabel: 'Electronics & Gadgets',
    introParagraph:
      'Discover online shopping deals on everyday tech gadgets, wireless accessories, travel adapters, microphones, and compact tools across trusted international and Bangladesh stores. Compare listed USD and Bangladesh shopping BDT prices alongside smartwatches, workspace audio, skincare, fashion, and jewelry alternatives before completing your purchase on the partner store.'
  },
  {
    category: 'Computers & Accessories',
    slug: 'computers-and-accessories',
    shortLabel: 'Computers & Accessories',
    introParagraph:
      'Explore laptops, desktop builds, monitors, mechanical keyboards, ergonomic mice, SSDs, and networking routers curated for developers, students, and gamers. Compare specs and listed pricing in USD, EUR, GBP, BDT, and INR across Amazon, Star Tech, and TechDeal BD for transparent Bangladesh shopping and global hardware orders.'
  },
  {
    category: 'Audio & Headphones',
    slug: 'audio-and-headphones',
    shortLabel: 'Audio & Headphones',
    introParagraph:
      'Shop active noise-cancelling headphones, true wireless earbuds, studio microphones, and compact speakers suited for calls, editing, and commutes. Browse online shopping deals alongside tech gadgets and smartwatches, with clear partner links for Amazon, Shopz BD, Star Tech, and TechDeal BD.'
  },
  {
    category: 'Smart Home & Power',
    slug: 'smart-home-and-power',
    shortLabel: 'Smart Home & Power',
    introParagraph:
      'Upgrade daily power reliability with Qi2 wireless chargers, high-capacity GaN adapters, portable power stations, desk lamps, air fryers, and cooling fans. Compare specs and Bangladesh shopping BDT prices alongside global Amazon, AliExpress, Illin BD, and Star Tech deals.'
  },
  {
    category: 'Wearables & Smartwatches',
    slug: 'smartwatches',
    shortLabel: 'Smartwatches & Wearables',
    introParagraph:
      'Compare Bluetooth-calling smartwatches, AMOLED fitness trackers, and classic quartz wristwear from COLMI, Haylou, and POEDAGAR. Find reliable online shopping deals with clear specs and Bangladesh shopping BDT prices from Star Tech, Shopz BD, Illin BD, and global partner stores.'
  },
  {
    category: 'Office & Workspace',
    slug: 'office-and-workspace',
    shortLabel: 'Office & Workspace',
    introParagraph:
      'Build an ergonomic desk setup with monitor arms, task light bars, Thunderbolt docks, laptop stands, printers, and scanner hardware. Compare global workspace staples and local Bangladesh shopping BDT prices before checking out directly at the listed partner retailer.'
  },
  {
    category: 'Amazon Fashion & Jewelry',
    slug: 'fashion-and-jewelry',
    shortLabel: 'Fashion & Jewelry',
    introParagraph:
      'Browse seasonal dresses, cozy knitwear sweaters, sterling silver rings, personalized necklaces, and everyday footwear from Amazon alongside global style picks. Discover curated online shopping deals spanning fashion, jewelry, skincare, smartwatches, and tech gadgets in one organized catalog.'
  },
  {
    category: 'Shopz BD Tech Deals',
    slug: 'shopz-bd-tech-deals',
    shortLabel: 'Shopz BD Tech Deals',
    introParagraph:
      'Explore curated audio earbuds, mini LED video lights, desk lamps, trimmers, calculators, and mobile tech gadgets listed in Bangladeshi Taka (BDT) at Shopz BD. Compare specifications side by side with other Bangladesh shopping BDT prices before ordering directly on Shopz.com.bd.'
  },
  {
    category: 'Star Tech BD Gadgets',
    slug: 'star-tech-bd-gadgets',
    shortLabel: 'Star Tech BD Gadgets',
    introParagraph:
      'Review laptops, drones, portable power stations, smartwatches, keyboards, and smart home gadgets cataloged from Star Tech in Bangladesh. Inspect real model highlights and Bangladesh shopping BDT prices before completing checkout directly on Star Tech BD.'
  },
  {
    category: 'TechDeal BD Hardware',
    slug: 'techdeal-bd-hardware',
    shortLabel: 'TechDeal BD Hardware',
    introParagraph:
      'Compare computer peripherals, MikroTik and TP-Link networking components, office printers, scanners, and mobile accessories listed for Bangladesh shopping in BDT prices. Filter by brand and hardware spec, then open TechDeal BD directly to verify live stock.'
  },
  {
    category: 'Illin BD Home & Tech',
    slug: 'illin-bd-home-and-tech',
    shortLabel: 'Illin BD Home & Tech',
    introParagraph:
      'Browse personal care, skincare soaps, toothpaste, cotton bedsheets, coffee makers, and POEDAGAR wristwatches curated from Illin BD alongside global skincare and smartwatches. View clear Bangladesh shopping BDT prices and open Illin BD directly for local fulfillment.'
  },
  {
    category: 'Releva BD Picks',
    slug: 'releva-bd-picks',
    shortLabel: 'Releva BD Picks',
    introParagraph:
      'Check featured Bangladeshi e-commerce listings curated from Releva BD with verified product numbers and clear local routing. Compare regional selections alongside tech gadgets, smartwatches, skincare, fashion, and jewelry before ordering directly on Releva BD.'
  },
  {
    category: 'Shop in Shop Picks',
    slug: 'shop-in-shop-picks',
    shortLabel: 'Shop in Shop Picks',
    introParagraph:
      'Discover men grooming trimmers, personal skincare, makeup, fragrances, air fresheners, travel adapters, and sugar-free pantry essentials curated from Shop in Shop BD. Review listed Bangladesh shopping BDT prices and complete your purchase on Shop in Shop.'
  },
  {
    category: 'Clothxtra Kids & Baby',
    slug: 'clothxtra-kids-and-baby',
    shortLabel: 'Clothxtra Kids & Baby',
    introParagraph:
      'Shop kids winter fleece sets, toddler hoodies, casual co-ords, and baby outfits from Clothxtra with direct Bangladesh shopping BDT price references. Compare fabric and age-range details alongside adult fashion and jewelry before buying directly at Clothxtra.'
  },
  {
    category: 'Fabrilife Winterwear',
    slug: 'fabrilife-winterwear',
    shortLabel: 'Fabrilife Winterwear',
    introParagraph:
      'Explore men, women, and kids winterwear including hoodies, sweatshirts, jackets, full-sleeve t-shirts, kurti sets, and palazzos from Fabrilife Bangladesh in native BDT pricing with direct tracked checkout links.'
  },
  {
    category: 'AliExpress Global Picks',
    slug: 'aliexpress-global-picks',
    shortLabel: 'AliExpress Global Picks',
    introParagraph:
      'Explore direct category portals for AliExpress global online shopping deals across jewelry accessories, beauty and skincare, toys and games, and women clothing. Open verified global categories in a click with multi-currency awareness across USD, EUR, GBP, BDT, and INR.'
  }
];

export const ACTIVE_CATEGORIES: Exclude<ProductCategory, 'All Departments (Mega Store)'>[] =
  STORE_CATEGORIES.filter(
    (c): c is Exclude<ProductCategory, 'All Departments (Mega Store)'> =>
      c !== 'All Departments (Mega Store)'
  );

export function getCategorySeoEntry(categoryOrSlug: string): CategorySeoEntry | undefined {
  return CATEGORY_SEO_ENTRIES.find(
    (e) => e.category === categoryOrSlug || e.slug === categoryOrSlug
  );
}

export interface StoreSeoEntry {
  store: PartnerStoreOrigin;
  slug: string;
  tagline: string;
  description: string;
}

export const STORE_SEO_ENTRIES: StoreSeoEntry[] = [
  {
    store: 'Amazon',
    slug: 'amazon',
    tagline: 'Fashion, Jewelry, Tech & Workspace',
    description:
      'Curated Amazon storefront picks covering dresses, knitwear, sterling silver jewelry, ergonomic mice, docking stations, microphones, and displays.'
  },
  {
    store: 'AliExpress',
    slug: 'aliexpress',
    tagline: 'Global Jewelry, Skincare, Toys & Fashion',
    description:
      'Direct category hubs and seasonal deal banners connecting global shoppers to AliExpress Jewelry, Beauty & Health skincare, Toys, and Women Apparel.'
  },
  {
    store: 'Shopz BD',
    slug: 'shopz-bd',
    tagline: 'Bangladesh Tech Gadgets, Smartwatches & Audio',
    description:
      'Bangladeshi online shopping deals for Bluetooth earbuds, microphones, desk lamps, trimmers, calculators, and smartwatches with BDT price references.'
  },
  {
    store: 'Star Tech',
    slug: 'star-tech',
    tagline: 'Laptops, PCs, Drones, Power & Wearables',
    description:
      'Verified hardware selections from Star Tech Bangladesh including gaming laptops, DJI drones, Anker power stations, and COLMI smartwatches.'
  },
  {
    store: 'TechDeal BD',
    slug: 'techdeal-bd',
    tagline: 'Networking, Peripherals & Office Equipment',
    description:
      'Routers, managed switches, mechanical keyboards, monitors, scanners, printers, and mobile accessories listed in BDT at TechDeal BD.'
  },
  {
    store: 'Illin BD',
    slug: 'illin-bd',
    tagline: 'Home Appliances, Skincare & POEDAGAR Watches',
    description:
      'Home bedsheets, coffee makers, beauty care soaps, and POEDAGAR fashion quartz watches curated for Bangladesh BDT shoppers on Illin BD.'
  },
  {
    store: 'Shop in Shop',
    slug: 'shop-in-shop',
    tagline: 'Grooming, Makeup, Fragrances & Food',
    description:
      'Grooming trimmers, makeup, skincare essentials, travel power plugs, and pantry items from Shop in Shop BD in local BDT pricing.'
  },
  {
    store: 'Clothxtra',
    slug: 'clothxtra',
    tagline: 'Kids Winterwear, Toddler & Baby Apparel',
    description:
      'Kids fleece pullovers, hoodies, jogger sets, and seasonal baby clothing with Bangladesh shopping BDT prices directly at Clothxtra.'
  },
  {
    store: 'Fabrilife',
    slug: 'fabrilife',
    tagline: 'Winter Hoodies, Jackets, Kurtis & Everyday Apparel',
    description:
      'Men, women, and kids hoodies, sweatshirts, jackets, full-sleeve tees, ethnic kurtis, and palazzos listed in BDT at Fabrilife Bangladesh.'
  },
  {
    store: 'Releva BD',
    slug: 'releva-bd',
    tagline: 'Featured Bangladesh Partner Listings',
    description:
      'Numbered featured product links and everyday essentials routed directly to Releva BD.'
  }
];

export function getStoreSeoEntry(storeOrSlug: string): StoreSeoEntry | undefined {
  return STORE_SEO_ENTRIES.find((s) => s.store === storeOrSlug || s.slug === storeOrSlug);
}

export interface CollectionSeoEntry {
  slug: string;
  themeId: string;
  label: string;
  seoTitle: string;
  metaDescription: string;
  headline: string;
  summary: string;
  targetCategory: ProductCategory;
  targetStore: PartnerStoreOrigin | 'all';
}

export const COLLECTION_SEO_ENTRIES: CollectionSeoEntry[] = [
  {
    slug: 'remote-desk',
    themeId: 'remote-desk',
    label: 'Remote Desk & Pro',
    seoTitle: 'Remote Desk & Ergonomic Workspace Collection | Camellia Shop',
    metaDescription:
      'Compare monitor arms, screenbar lights, ergonomic mice, and USB-C docks across Amazon, Shopz BD, and Star Tech.',
    headline: 'Ergonomic Workstation Hardware & Dual-Screen Productivity',
    summary:
      'Built for remote engineers, analysts, and home office setups looking for tactile mice, task lighting, USB-C docking, and display mounting.',
    targetCategory: 'Office & Workspace',
    targetStore: 'all'
  },
  {
    slug: 'creator-studio',
    themeId: 'creator-studio',
    label: 'Creator & Studio',
    seoTitle: 'Creator Audio & Studio Recording Picks | Camellia Shop',
    metaDescription:
      'Shop podcast microphones, ANC headphones, RGB LED video lights, and portable SSDs from top partner stores.',
    headline: 'Podcast Audio, Studio Noise Isolation & Portable Editing Storage',
    summary:
      'Tailored for video creators, podcasters, and mobile streamers combining USB/XLR microphones, RGB fill lights, tripods, and 2TB portable SSDs.',
    targetCategory: 'Audio & Headphones',
    targetStore: 'all'
  },
  {
    slug: 'mobile-commuter',
    themeId: 'mobile-commuter',
    label: 'Mobile & Travel',
    seoTitle: 'Mobile Travel, Power & Smartwatches Collection | Camellia Shop',
    metaDescription:
      'Explore travel power banks, Qi2 chargers, Bluetooth smartwatches, and wireless earbuds with multi-currency price comparison.',
    headline: 'USB-C Power Banks, Wireless Earbuds & Connected Wristwear',
    summary:
      'Designed for daily commuters and travelers who want multi-device Qi2 charging, high-capacity power banks, wireless earbuds, and everyday watches.',
    targetCategory: 'Wearables & Smartwatches',
    targetStore: 'all'
  },
  {
    slug: 'student-home',
    themeId: 'student-home',
    label: 'Student & BD Retail',
    seoTitle: 'Student Desk & Bangladesh Partner Picks | Camellia Shop',
    metaDescription:
      'Budget study lamps, scientific calculators, earbuds, and Bangladesh BDT tech deals from Shopz BD and Releva BD.',
    headline: 'Study Desk Lighting, Calculators & Regional Partner Picks',
    summary:
      'Practical desk lighting, scientific calculators, earbuds, and Bangladesh partner store links from Shopz BD and Releva BD.',
    targetCategory: 'Shopz BD Tech Deals',
    targetStore: 'Shopz BD'
  },
  {
    slug: 'beauty-home',
    themeId: 'beauty-home',
    label: 'Skincare & Home',
    seoTitle: 'Skincare, Personal Care & Home Appliances | Camellia Shop',
    metaDescription:
      'Browse daily skincare, soaps, hair styling, coffee makers, and home upgrades from Illin BD and AliExpress.',
    headline: 'Personal Care, Espresso & Coffee Makers & BD Home Upgrades',
    summary:
      'Authentic personal care, beauty essentials, kitchen appliances, bedsheets, and reseller portals from Illin BD alongside global beauty & skincare finds on AliExpress.',
    targetCategory: 'Illin BD Home & Tech',
    targetStore: 'Illin BD'
  },
  {
    slug: 'global-finds',
    themeId: 'global-finds',
    label: 'Global Finds',
    seoTitle: 'Global Jewelry, Beauty & Tech Finds | Camellia Shop',
    metaDescription:
      'Compare curated AliExpress and Amazon global selections spanning jewelry, skincare beauty, toys, and fashion.',
    headline: "AliExpress Jewelry, Beauty, Toys & Women's Apparel Picks",
    summary:
      "Curated global category showcases across Jewelry & Accessories, Beauty & Health, Toys & Games, and Women's Clothing directly on AliExpress.",
    targetCategory: 'AliExpress Global Picks',
    targetStore: 'AliExpress'
  },
  {
    slug: 'amazon-fashion',
    themeId: 'amazon-fashion',
    label: 'Amazon Fashion',
    seoTitle: 'Amazon Fashion, Dresses & Jewelry Collection | Camellia Shop',
    metaDescription:
      'Explore occasion dresses, sweaters, sterling silver rings, personalized necklaces, and boots listed on Amazon.',
    headline: 'Dresses, Sweaters, Necklaces, Rings & Jewelry from Amazon',
    summary:
      'Curated Amazon Fashion & Jewelry selections spanning occasion dresses, winter sweaters, sterling silver rings, personalized necklaces, and boots.',
    targetCategory: 'Amazon Fashion & Jewelry',
    targetStore: 'Amazon'
  }
];

export interface BuyingGuideEntry {
  slug: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  lastUpdated: string;
  relatedCategorySlugs: string[];
  sections: Array<{
    heading: string;
    body: string;
    categorySlug: string;
    categoryLabel: string;
  }>;
  featuredProductIds: string[];
}

export const BUYING_GUIDE_ENTRIES: BuyingGuideEntry[] = [
  {
    slug: 'smartwatches-bd-guide',
    seoTitle: 'Best Budget Smartwatches in Bangladesh | Camellia Shop',
    metaDescription:
      'Compare COLMI, Haylou, and classic watches in BDT and USD across Star Tech, Shopz BD, and Illin BD.',
    h1: 'How to Choose a Smartwatch in Bangladesh & Global Stores',
    intro:
      'Comparing AMOLED vs IPS displays, Bluetooth calling battery life, and local BDT pricing helps you pick a reliable daily watch without overpaying. Below we break down key features across Star Tech, Shopz BD, and Illin BD.',
    lastUpdated: LAST_UPDATED_ISO,
    relatedCategorySlugs: ['smartwatches', 'star-tech-bd-gadgets', 'shopz-bd-tech-deals'],
    sections: [
      {
        heading: '1. Display Brightness & Call Audio Quality',
        body: 'Look for IP67/IP68 water resistance and clear speaker/mic specs if you take calls on the go. Entry COLMI models balance crisp 1.85-inch screens with multi-day battery life at accessible Bangladesh shopping BDT prices.',
        categorySlug: 'smartwatches',
        categoryLabel: 'Browse All Smartwatches'
      },
      {
        heading: '2. Local Warranty vs Classic Quartz Dress Watches',
        body: 'If you prefer zero charging maintenance for office or evening wear, POEDAGAR stainless steel quartz models from Illin BD pair well alongside sports wearables.',
        categorySlug: 'illin-bd-home-and-tech',
        categoryLabel: 'Explore Illin BD Watches'
      }
    ],
    featuredProductIds: [
      'startech-colmi-p71',
      'startech-colmi-p81',
      'illin-poedagar-men-watch-1563',
      'illin-poedagar-women-1727'
    ]
  },
  {
    slug: 'ergonomic-home-office-guide',
    seoTitle: 'Home Office & Desk Setup Buying Guide | Camellia Shop',
    metaDescription:
      'Plan a neck-friendly desk setup with monitor arms, task lights, mice, and USB-C docks across partner stores.',
    h1: 'Ergonomic Home Office & Workspace Hardware Buying Guide',
    intro:
      'A thoughtful desk upgrade improves posture, glare comfort, and cable clarity. This guide highlights practical peripherals, docks, and lighting sourced from Amazon, TechDeal BD, and Shopz BD.',
    lastUpdated: LAST_UPDATED_ISO,
    relatedCategorySlugs: ['office-and-workspace', 'computers-and-accessories', 'audio-and-headphones'],
    sections: [
      {
        heading: '1. Dual-Screen Arms & Eye-Care Task Lighting',
        body: 'Freeing desk space with a gas-spring monitor arm places displays at eye height, while asymmetric screenbar LED lights illuminate keyboards without bouncing glare off glossy monitors.',
        categorySlug: 'office-and-workspace',
        categoryLabel: 'Shop Office & Workspace Gear'
      },
      {
        heading: '2. Single-Cable Thunderbolt & USB-C Docking',
        body: 'Using a powered USB-C or Thunderbolt hub reduces cable clutter for hybrid laptops while supporting external displays, gigabit Ethernet, and fast card readers.',
        categorySlug: 'computers-and-accessories',
        categoryLabel: 'Browse Computers & Accessories'
      }
    ],
    featuredProductIds: [
      'amz-mx-master-3s',
      'amz-huanuo-monitor-arm',
      'amz-benq-screenbar',
      'amz-caldigit-ts4-dock'
    ]
  },
  {
    slug: 'bangladesh-bdt-shopping-guide',
    seoTitle: 'Bangladesh BDT Online Shopping Guide | Camellia Shop',
    metaDescription:
      'Compare local BDT electronics, apparel, skincare & hardware from Shopz BD, Star Tech, TechDeal BD, Illin BD, Clothxtra & Fabrilife.',
    h1: 'Bangladesh Shopping Guide: Comparing BDT Partner Stores',
    intro:
      'Checking multiple Bangladeshi retailers in one place saves time when hunting for genuine tech gadgets, routers, skincare, or winterwear in Bangladeshi Taka (BDT). Review how our Bangladesh partner stores complement each other.',
    lastUpdated: LAST_UPDATED_ISO,
    relatedCategorySlugs: [
      'shopz-bd-tech-deals',
      'star-tech-bd-gadgets',
      'techdeal-bd-hardware',
      'clothxtra-kids-and-baby',
      'fabrilife-winterwear'
    ],
    sections: [
      {
        heading: '1. Laptops, Networking & Gadgets in BDT',
        body: 'Compare Star Tech for laptops, drones, and portable power stations against TechDeal BD for routers, switches, and office printers, or Shopz BD for affordable audio mics and desk lights.',
        categorySlug: 'star-tech-bd-gadgets',
        categoryLabel: 'View Star Tech BD Picks'
      },
      {
        heading: '2. Personal Care, Skincare, Kids Wear & Winterwear',
        body: 'For everyday Bangladeshi household orders, Illin BD covers bedsheets, soaps, and appliances, Shop in Shop focuses on grooming and cosmetics, Clothxtra specializes in toddler and baby wear, and Fabrilife covers men, women, and kids winterwear.',
        categorySlug: 'fabrilife-winterwear',
        categoryLabel: 'View Fabrilife Winterwear'
      }
    ],
    featuredProductIds: [
      'startech-anker-solix-c1000-gen-2-portable-power-station',
      'csv-qcy-ht05-melobuds-anc-true-wireless-earbuds',
      'illin-royal-purple-bedsheet',
      'releva-bd-130'
    ]
  },
  {
    slug: 'fashion-jewelry-skincare-guide',
    seoTitle: 'Fashion, Jewelry & Skincare Gift Guide | Camellia Shop',
    metaDescription:
      'Find dresses, sweaters, sterling silver jewelry, and skincare deals across Amazon, AliExpress, and Shop in Shop.',
    h1: 'Fashion, Sterling Silver Jewelry & Skincare Gift Guide',
    intro:
      'Whether shopping for seasonal wardrobe staples or thoughtful anniversary gifts, comparing size notes, metal finishes, and skincare ingredients ensures better value before opening the partner checkout.',
    lastUpdated: LAST_UPDATED_ISO,
    relatedCategorySlugs: ['fashion-and-jewelry', 'aliexpress-global-picks', 'shop-in-shop-picks'],
    sections: [
      {
        heading: '1. Dresses, Knitwear & Timeless Jewelry on Amazon',
        body: 'Explore mock-neck sweaters, occasion dresses, sterling silver rings, and personalized necklaces with fast partner shipping and giftable packaging options.',
        categorySlug: 'fashion-and-jewelry',
        categoryLabel: 'Browse Fashion & Jewelry'
      },
      {
        heading: '2. Skincare, Fragrances & Global Beauty Categories',
        body: 'Pair wardrobe gifts with daily skincare, grooming kits, and cosmetics via AliExpress Beauty & Health or local BD picks at Shop in Shop and Illin BD.',
        categorySlug: 'aliexpress-global-picks',
        categoryLabel: 'Explore AliExpress Global Picks'
      }
    ],
    featuredProductIds: [
      'amz-csv-sterling-silver-hug-ring-for-women-teen-girls-ad',
      'amz-csv-grecerelle-2026-womens-fall-winter-mock-neck-min',
      'aliexpress-jewelry-accessories',
      'aliexpress-beauty-health'
    ]
  }
];

export type TrustPageSlug = 'about' | 'contact' | 'privacy' | 'terms' | 'affiliate-disclosure';

export interface TrustPageEntry {
  slug: TrustPageSlug;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  lastUpdated: string;
}

export const TRUST_PAGE_ENTRIES: Record<TrustPageSlug, TrustPageEntry> = {
  about: {
    slug: 'about',
    seoTitle: 'About Camellia Shop | Partner Catalog Overview',
    metaDescription: `Learn how Camellia Shop curates ${CATALOG_PRODUCT_COUNT.toLocaleString('en-US')}+ products across ${PARTNER_STORE_COUNT} partner stores with transparent multi-currency comparison.`,
    h1: 'About Camellia Shop',
    subtitle: `Curating ${CATALOG_PRODUCT_COUNT.toLocaleString('en-US')}+ real listings across ${PARTNER_STORE_COUNT} trusted global and Bangladesh partner stores.`,
    lastUpdated: LAST_UPDATED_ISO
  },
  contact: {
    slug: 'contact',
    seoTitle: 'Contact & Corrections | Camellia Shop',
    metaDescription:
      'Contact the Camellia Shop owner to report broken links, request catalog corrections, or ask partner disclosure questions.',
    h1: 'Contact & Catalog Support',
    subtitle: 'Direct store owner contact for catalog corrections, partner link reports, and privacy inquiries.',
    lastUpdated: LAST_UPDATED_ISO
  },
  privacy: {
    slug: 'privacy',
    seoTitle: 'Privacy Policy | Camellia Shop',
    metaDescription:
      'Read how Camellia Shop handles browser storage, currency preferences, analytics tags, and outbound partner checkout.',
    h1: 'Privacy Policy',
    subtitle: 'Transparent summary of non-personal browser preferences and third-party partner store checkouts.',
    lastUpdated: LAST_UPDATED_ISO
  },
  terms: {
    slug: 'terms',
    seoTitle: 'Terms of Service | Camellia Shop',
    metaDescription:
      'Review terms of use, catalog price snapshot disclaimers, and partner store checkout responsibilities on Camellia Shop.',
    h1: 'Terms of Service',
    subtitle: 'Usage guidelines and partner pricing terms for browsing the Camellia Shop directory.',
    lastUpdated: LAST_UPDATED_ISO
  },
  'affiliate-disclosure': {
    slug: 'affiliate-disclosure',
    seoTitle: 'Affiliate Disclosure | Camellia Shop',
    metaDescription:
      'Full affiliate disclosure explaining partner commissions, pricing accuracy, and independent catalog curation.',
    h1: 'Affiliate Disclosure',
    subtitle: 'How affiliate links work and why listed prices remain reference snapshots set by partner stores.',
    lastUpdated: LAST_UPDATED_ISO
  }
};

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOMEPAGE_FAQS: FaqItem[] = [
  {
    question: 'What is Camellia Shop?',
    answer: `Camellia Shop is a curated product discovery and comparison catalog featuring ${CATALOG_PRODUCT_COUNT.toLocaleString('en-US')}+ listings across ${PARTNER_STORE_COUNT} partner stores covering electronics, smartwatches, skincare, jewelry, fashion, kids apparel, and workspace gear.`
  },
  {
    question: 'Are prices accurate?',
    answer:
      'All prices shown on Camellia Shop are reference snapshots as listed by the partner store when cataloged. Because promotions and inventory change continuously, live final pricing and stock availability are always verified directly on the partner store checkout page.'
  },
  {
    question: 'Do you earn commission?',
    answer:
      'Yes. Some links are affiliate links. As an Amazon Associate and affiliate partner with AliExpress, Shopz BD, Star Tech, TechDeal BD, Illin BD, Shop in Shop, Clothxtra, Fabrilife, and Releva BD, we may earn a commission on qualifying purchases at no extra cost to you.'
  },
  {
    question: 'Which stores do you list?',
    answer: `We currently list products from ${PARTNER_STORE_COUNT} partner retailers: Amazon, AliExpress, Shopz BD, Star Tech, TechDeal BD, Illin BD, Shop in Shop, Clothxtra, Fabrilife, and Releva BD.`
  },
  {
    question: 'Which currencies are supported?',
    answer:
      'You can view estimated conversions across USD, EUR, GBP, BDT (Bangladeshi Taka), and INR. Bangladesh partner store items also retain their native BDT price labels alongside partner store reference totals.'
  },
  {
    question: 'How do I buy?',
    answer:
      'Compare specifications, save favorites to your shortlist, and click View on or Open Partner Store on any item. Every checkout, payment, warranty, shipping option, and return happens directly on the official partner website.'
  }
];

export interface BrandSeoEntry {
  brand: string;
  slug: string;
  count: number;
}

export function getAllBrandSeoEntries(
  records: ReadonlyArray<{ brand?: string }> = BUNDLED_CATALOG_RECORDS
): BrandSeoEntry[] {
  const counts = new Map<string, { display: string; count: number }>();
  for (const rec of records) {
    const clean = rec.brand?.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    const prev = counts.get(key);
    if (prev) {
      prev.count += 1;
    } else {
      counts.set(key, { display: clean, count: 1 });
    }
  }

  const usedSlugs = new Set<string>();
  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.display.localeCompare(b.display))
    .map((entry) => {
      const baseSlug = slugifySeo(entry.display);
      let slug = baseSlug;
      let n = 2;
      while (usedSlugs.has(slug)) {
        slug = `${baseSlug}-${n}`;
        n += 1;
      }
      usedSlugs.add(slug);
      return {
        brand: entry.display,
        slug,
        count: entry.count
      };
    });
}

export function getProductSlug(product: { id: string; title: string }): string {
  const shortTitleSlug = slugifySeo(product.title).slice(0, 48).replace(/-+$/g, '');
  const safeId = slugifySeo(product.id);
  if (!shortTitleSlug || shortTitleSlug === safeId) return safeId;
  return `${shortTitleSlug}--${safeId}`;
}

export function extractProductIdFromSlug(slug: string): string {
  const clean = slug.trim().toLowerCase();
  const markerIdx = clean.lastIndexOf('--');
  return markerIdx >= 0 ? clean.slice(markerIdx + 2) : clean;
}

export function buildProductImageAlt(product: {
  brand?: string;
  title: string;
  category?: string;
  highlights?: string[];
  specs?: Array<{ label: string; value: string }>;
}): string {
  const brand = (product.brand || '').trim();
  const title = product.title.trim();
  const prefix = brand && !title.toLowerCase().startsWith(brand.toLowerCase()) ? `${brand} ` : '';
  const specFeature = product.specs?.find(
    (s) => s.label && s.value && !/^(price|retailer|brand|asin)$/i.test(s.label.trim())
  );
  const feature =
    specFeature?.value?.trim() ||
    product.highlights?.[0]?.trim() ||
    product.category?.trim() ||
    '';
  const cleanFeature = feature
    ? feature.replace(/\s+/g, ' ').slice(0, 48).replace(/[.,;:]+$/, '')
    : '';
  if (cleanFeature && !title.toLowerCase().includes(cleanFeature.toLowerCase())) {
    return `${prefix}${title} - ${cleanFeature}`.slice(0, 140);
  }
  return `${prefix}${title}`.slice(0, 140);
}
