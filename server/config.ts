import dotenv from 'dotenv';

dotenv.config();

function parsePositiveInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}

function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => {
      if (!entry || entry === '*') return false;
      try {
        const url = new URL(entry);
        return url.protocol === 'https:' || url.protocol === 'http:';
      } catch {
        return false;
      }
    })
    .map((entry) => new URL(entry).origin);
}

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  isProd: boolean;
  appUrl: string;
  geminiApiKey: string;
  siteControlSecret: string;
  geoipProviderUrl: string;
  geoipApiKey: string;
  allowedOrigins: string[];
  apiRateLimitMax: number;
  internalRateLimitMax: number;
}

export const serverConfig: ServerConfig = Object.freeze({
  port: parsePositiveInt(process.env.PORT, 3000, 1, 65535),
  nodeEnv: process.env.NODE_ENV?.trim() || 'development',
  isProd: process.env.NODE_ENV?.trim() === 'production',
  appUrl: process.env.APP_URL?.trim() || '',
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
  siteControlSecret: process.env.SITE_CONTROL_SECRET?.trim() || '',
  geoipProviderUrl: process.env.GEOIP_PROVIDER_URL?.trim() || '',
  geoipApiKey: process.env.GEOIP_API_KEY?.trim() || '',
  allowedOrigins: parseAllowedOrigins(process.env.ALLOWED_ORIGINS),
  apiRateLimitMax: parsePositiveInt(process.env.API_RATE_LIMIT_MAX, 120, 10, 1000),
  internalRateLimitMax: parsePositiveInt(process.env.INTERNAL_RATE_LIMIT_MAX, 20, 5, 120)
});
