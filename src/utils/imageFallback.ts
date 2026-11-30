export interface ProductImageSet {
  mainImage: string;
  fallbackImage: string;
  galleryImages: string[];
  hasAuthenticExternal: boolean;
  isGeneratedManifest: boolean;
}

export interface ResolveProductImagesInput {
  primaryImage?: unknown;
  externalImageUrl?: unknown;
  fallbackImage?: unknown;
  manifestImage?: unknown;
  assetPrimary?: string;
  assetSecondary?: string;
  defaultFallback?: string;
  galleryImages?: unknown[];
}

export function sanitizeImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('fabrilife.com') ||
    lower.startsWith('//') ||
    lower.startsWith('http://') ||
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:text/')
  ) {
    return undefined;
  }
  const hasExplicitScheme = /^[a-z][a-z0-9+.-]*:/i.test(lower);
  if (hasExplicitScheme && !lower.startsWith('https://') && !lower.startsWith('data:image/')) {
    return undefined;
  }
  return trimmed;
}

export function isExternalHttpsImage(raw: unknown): raw is string {
  const clean = sanitizeImageUrl(raw);
  return Boolean(clean && clean.startsWith('https://'));
}

export function isGeneratedPlaceholderImage(raw: unknown): boolean {
  const clean = sanitizeImageUrl(raw);
  return Boolean(clean && /\/gen-[^/]+$/i.test(clean));
}

export function resolveProductImages({
  primaryImage,
  externalImageUrl,
  fallbackImage,
  manifestImage,
  assetPrimary,
  assetSecondary,
  defaultFallback = '',
  galleryImages
}: ResolveProductImagesInput): ProductImageSet {
  const cleanManifest = sanitizeImageUrl(manifestImage);
  const cleanExplicitFallback = sanitizeImageUrl(fallbackImage);
  const cleanAssetPrimary = sanitizeImageUrl(assetPrimary);
  const cleanAssetSecondary = sanitizeImageUrl(assetSecondary);
  const cleanDefault = sanitizeImageUrl(defaultFallback) || '';
  const cleanPrimary = sanitizeImageUrl(primaryImage);
  const cleanExternal = isExternalHttpsImage(externalImageUrl)
    ? sanitizeImageUrl(externalImageUrl)
    : undefined;

  const isGeneratedManifest = Boolean(cleanManifest && /\/gen-[^/]+$/i.test(cleanManifest));
  const resolvedFallback =
    cleanExplicitFallback || cleanManifest || cleanAssetPrimary || cleanDefault || cleanPrimary || '';

  const resolvedMain = cleanExternal || cleanPrimary || resolvedFallback;

  const cleanInputGallery = Array.isArray(galleryImages)
    ? galleryImages.map((img) => sanitizeImageUrl(img)).filter((img): img is string => Boolean(img))
    : [];

  const galleryCandidates =
    cleanInputGallery.length > 0
      ? [...cleanInputGallery, resolvedMain, resolvedFallback]
      : cleanExternal
      ? [cleanExternal, resolvedFallback]
      : cleanManifest
      ? [cleanManifest, resolvedFallback, cleanAssetSecondary]
      : [resolvedMain, cleanAssetSecondary, resolvedFallback];

  const dedupedGallery = Array.from(
    new Set(galleryCandidates.filter((img): img is string => Boolean(img)))
  );

  return {
    mainImage: resolvedMain,
    fallbackImage: resolvedFallback || resolvedMain,
    galleryImages: dedupedGallery,
    hasAuthenticExternal: Boolean(cleanExternal),
    isGeneratedManifest
  };
}

export function resolveSavedItemImagePair(params: {
  image?: unknown;
  fallbackImage?: unknown;
  liveMainImage?: unknown;
  liveFallbackImage?: unknown;
  defaultFallback?: string;
}): { image: string; fallbackImage: string } {
  const cleanImg = sanitizeImageUrl(params.image);
  const cleanFallback = sanitizeImageUrl(params.fallbackImage);
  const cleanLiveMain = sanitizeImageUrl(params.liveMainImage);
  const cleanLiveFallback = sanitizeImageUrl(params.liveFallbackImage);
  const cleanDefault = sanitizeImageUrl(params.defaultFallback) || '';

  const image = cleanImg || cleanLiveMain || cleanFallback || cleanLiveFallback || cleanDefault;
  const fallbackImage =
    cleanFallback || cleanLiveFallback || cleanImg || cleanLiveMain || cleanDefault;

  return {
    image,
    fallbackImage: fallbackImage || image
  };
}
