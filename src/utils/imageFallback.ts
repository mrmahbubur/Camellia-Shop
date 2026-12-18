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

const CONTROL_OR_BIDI_CHARS_RE = /[\u0000-\u001f\u007f-\u009f]/;
const SAFE_RASTER_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp|ico);base64,[A-Za-z0-9+/]+=*$/i;
const SAFE_RELATIVE_PATH_RE =
  /^(\.\/|\/)?[a-zA-Z0-9._-]+(\/[a-zA-Z0-9._-]+)*(?:\?[a-zA-Z0-9_=&.-]+)?$/;

const BLOCKED_AD_IMAGE_DOMAINS = ['rzekl.com', 'admitad.com', 'alitems.com', 'wextap.com'];

function isBlockedPrivateImageHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  if (BLOCKED_AD_IMAGE_DOMAINS.some((dom) => host === dom || host.endsWith(`.${dom}`))) {
    return true;
  }
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::' ||
    host === '::1' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  if (/^127\./.test(host) || /^10\./.test(host) || /^169\.254\./.test(host) || /^192\.168\./.test(host)) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) {
    return true;
  }
  if (/^(fc|fd|fe80:|::ffff:)/i.test(host)) {
    return true;
  }
  return false;
}

export function sanitizeImageUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 4096) return undefined;
  if (CONTROL_OR_BIDI_CHARS_RE.test(trimmed)) return undefined;

  // Reject backslashes and any protocol-relative forms (//, /\, \/)
  if (trimmed.includes('\\') || trimmed.startsWith('//')) {
    return undefined;
  }

  const lower = trimmed.toLowerCase();

  if (lower.startsWith('data:')) {
    return SAFE_RASTER_DATA_IMAGE_RE.test(trimmed) ? trimmed : undefined;
  }

  if (lower.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') return undefined;
      if (parsed.username || parsed.password) return undefined;
      if (isBlockedPrivateImageHost(parsed.hostname)) return undefined;
      return parsed.toString();
    } catch {
      return undefined;
    }
  }

  // Reject all other explicit schemes (http:, javascript:, vbscript:, file:, blob:, etc.)
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return undefined;
  }

  // Reject parent-directory traversal in relative asset paths
  if (/(^|\/)\.\.(\/|$)/.test(trimmed)) {
    return undefined;
  }

  return SAFE_RELATIVE_PATH_RE.test(trimmed) ? trimmed : undefined;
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
