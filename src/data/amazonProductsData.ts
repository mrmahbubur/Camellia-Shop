import {
  CURATED_CATALOG_RECORDS,
  buildAmazonAsinUrl
} from './catalogRecords.ts';
import { IMAGE_ASSET_MAP } from './unifiedProductsData.ts';
import productImageManifest from './productImageManifest.json' with { type: 'json' };
import { resolveProductImages, sanitizeImageUrl } from '../utils/imageFallback.ts';

const PRODUCT_IMAGE_MANIFEST = productImageManifest as Record<string, string>;

export interface AmazonShowcaseProduct {
  id: string;
  asin: string;
  brand: string;
  title: string;
  category:
    | 'Necklaces, Rings & Jewelry'
    | 'Dresses & Occasionwear'
    | 'Sweaters & Knitwear'
    | 'Jeans, Tops & Apparel'
    | 'Footwear & Beauty Finds'
    | 'Tech & Workspace';
  price: number;
  priceStatus: 'reference' | 'live-at-partner';
  originalPrice?: number;
  badge?: string;
  primeEligible: boolean;
  deliveryInfo: string;
  affiliateUrl: string;
  image: string;
  fallbackImage: string;
  imageIsIllustrative: boolean;
  description: string;
  features: string[];
}

function mapShowcaseCategory(
  category: string,
  csvCategory: string | undefined
): AmazonShowcaseProduct['category'] {
  if (
    csvCategory === 'Necklaces, Rings & Jewelry' ||
    csvCategory === 'Dresses & Occasionwear' ||
    csvCategory === 'Sweaters & Knitwear' ||
    csvCategory === 'Jeans, Tops & Apparel' ||
    csvCategory === 'Footwear & Beauty Finds'
  ) {
    return csvCategory;
  }
  if (category === 'Amazon Fashion & Jewelry') {
    return 'Jeans, Tops & Apparel';
  }
  return 'Tech & Workspace';
}

export const AMAZON_PRODUCTS: AmazonShowcaseProduct[] = CURATED_CATALOG_RECORDS.filter(
  (record) => record.originStore === 'Amazon'
).map((record) => {
  const asin =
    record.asin || record.id.replace(/^amz-csv-/, '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 10).toUpperCase();
  const manifestImg = sanitizeImageUrl(PRODUCT_IMAGE_MANIFEST[record.id]);
  const resolvedImages = resolveProductImages({
    externalImageUrl: record.externalImageUrl,
    fallbackImage: record.fallbackImage,
    manifestImage: manifestImg,
    assetPrimary: IMAGE_ASSET_MAP[record.imageKey],
    defaultFallback: IMAGE_ASSET_MAP.heroWorkspace
  });

  return {
    id: record.id,
    asin,
    brand: record.brand,
    title: record.title,
    category: mapShowcaseCategory(record.category, record.csvCategory),
    price: record.price,
    priceStatus: record.priceStatus,
    originalPrice: record.originalPrice,
    badge: record.badge || 'Amazon',
    primeEligible: record.primeEligible,
    deliveryInfo: record.deliveryEstimate || 'Check live availability & shipping on Amazon',
    affiliateUrl: buildAmazonAsinUrl(record.asin),
    image: resolvedImages.mainImage,
    fallbackImage: resolvedImages.fallbackImage,
    imageIsIllustrative: resolvedImages.hasAuthenticExternal
      ? false
      : !manifestImg || resolvedImages.isGeneratedManifest,
    description: record.description,
    features: record.highlights
  };
});
