import crypto from 'node:crypto';
import net from 'node:net';
import type { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { z } from 'zod';
import { serverConfig } from '../config.ts';
import { sanitizeHeaderHost, isLoopbackHostname } from '../../src/utils/seoSchema.ts';

const RATE_SALT = crypto.randomBytes(16).toString('hex');

export function hashRequesterKey(req: Request): string {
  const rawAddr = req.ip || req.socket.remoteAddress || 'anon';
  return crypto
    .createHmac('sha256', RATE_SALT)
    .update(rawAddr)
    .digest('hex')
    .slice(0, 24);
}

/**
 * Forces HTTPS in production behind reverse proxies (Render / Cloud Run / Nginx).
 */
export function enforceHttpsInProduction(req: Request, res: Response, next: NextFunction): void {
  if (!serverConfig.isProd) {
    next();
    return;
  }

  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(protoHeader)
    ? protoHeader[0]?.toLowerCase()
    : typeof protoHeader === 'string'
    ? protoHeader.split(',')[0]?.trim().toLowerCase()
    : '';

  if (proto === 'http') {
    const hostInfo = sanitizeHeaderHost(req.headers['x-forwarded-host'] || req.headers.host);
    if (hostInfo && !isLoopbackHostname(hostInfo.hostname)) {
      res.redirect(301, `https://${hostInfo.host}${req.originalUrl || '/'}`);
      return;
    }
  }

  next();
}

/**
 * Helmet security headers configured to enforce nosniff, referrer policy, HSTS (in prod),
 * and CSP without blocking AI Studio preview frames or verified partner product images.
 */
export function createHelmetMiddleware() {
  const frameAncestors = ["'self'", 'https://aistudio.google.com', 'https://*.google.com'];

  return helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://www.googletagmanager.com',
          'https://*.googletagmanager.com',
          'https://www.google-analytics.com',
          'https://*.google-analytics.com',
          'https://tagmanager.google.com'
        ],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'https:'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors,
        upgradeInsecureRequests: serverConfig.isProd ? [] : null
      }
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: serverConfig.isProd
      ? { maxAge: 31536000, includeSubDomains: true, preload: false }
      : false
  });
}

export interface CorsMiddlewareOptions {
  varyHeader?: string;
  allowedHeaders?: string;
}

function getExpectedSameHost(req: Request): string {
  const hostInfo = sanitizeHeaderHost(req.headers['x-forwarded-host'] || req.headers.host);
  return hostInfo ? hostInfo.host : '';
}

export function isOriginAllowedForRequest(
  origin: string,
  req: Request,
  isInternalRoute: boolean
): boolean {
  let parsed: URL;
  try {
    parsed = new URL(origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
  } catch {
    return false;
  }

  const normalizedOrigin = parsed.origin;

  if (serverConfig.allowedOrigins.includes(normalizedOrigin)) {
    return true;
  }

  if (serverConfig.appUrl) {
    try {
      if (new URL(serverConfig.appUrl).origin === normalizedOrigin) {
        return true;
      }
    } catch {
      // Ignore invalid APP_URL
    }
  }

  const reqHost = getExpectedSameHost(req);
  if (reqHost && parsed.host.toLowerCase() === reqHost.toLowerCase()) {
    return true;
  }

  // Only allow localhost cross-port origins in non-production development for non-internal routes
  if (!serverConfig.isProd && !isInternalRoute && isLoopbackHostname(parsed.hostname)) {
    return true;
  }

  return false;
}

export function createCorsMiddleware(options: CorsMiddlewareOptions = {}) {
  const varyHeader = options.varyHeader || 'Origin, X-Tenant-Id, X-Storefront-Id';
  const allowedHeaders =
    options.allowedHeaders || 'Content-Type,Authorization,X-Tenant-Id,X-Storefront-Id';

  return (req: Request, res: Response, next: NextFunction): void => {
    const origin = req.headers.origin;
    res.setHeader('Vary', varyHeader);

    if (typeof origin === 'string' && origin.trim()) {
      const isInternal = req.path.startsWith('/api/internal');
      if (!isOriginAllowedForRequest(origin.trim(), req, isInternal)) {
        if (req.method === 'OPTIONS') {
          res.status(403).json({ error: 'Origin not allowed' });
          return;
        }
        res.status(403).json({ error: 'Origin not allowed' });
        return;
      }

      res.setHeader('Access-Control-Allow-Origin', origin.trim());
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', allowedHeaders);
      res.setHeader('Access-Control-Expose-Headers', 'X-Tenant-Id');
      res.setHeader('Access-Control-Max-Age', '600');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  };
}

export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: () => serverConfig.apiRateLimitMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => hashRequesterKey(req),
  message: { error: 'Too many requests. Please retry shortly.' }
});

export const internalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: () => serverConfig.internalRateLimitMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => `internal:${hashRequesterKey(req)}`,
  message: { error: 'Too many internal requests. Please retry shortly.' }
});

// Failed authentication attempt lockout for internal endpoints (5 failures -> 15 min lockout)
const AUTH_LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_FAILURES = 5;
const failedAuthAttempts = new Map<string, { failures: number; lockedUntil: number }>();

export function isInternalAuthLockedOut(req: Request): boolean {
  const key = hashRequesterKey(req);
  const now = Date.now();
  const record = failedAuthAttempts.get(key);
  if (!record) return false;
  if (record.lockedUntil > now) return true;
  if (now - record.lockedUntil > AUTH_LOCKOUT_WINDOW_MS) {
    failedAuthAttempts.delete(key);
  }
  return false;
}

export function recordFailedInternalAuthAttempt(req: Request): void {
  const key = hashRequesterKey(req);
  const now = Date.now();
  if (failedAuthAttempts.size > 2000) {
    failedAuthAttempts.clear();
  }
  const existing = failedAuthAttempts.get(key);
  const failures = (existing?.failures || 0) + 1;
  failedAuthAttempts.set(key, {
    failures,
    lockedUntil: failures >= AUTH_MAX_FAILURES ? now + AUTH_LOCKOUT_WINDOW_MS : 0
  });
  console.warn('[security] Rejected unauthorized internal request', {
    path: req.path,
    method: req.method,
    clientHash: key.slice(0, 8),
    failures
  });
}

export function clearFailedInternalAuthAttempts(req: Request): void {
  failedAuthAttempts.delete(hashRequesterKey(req));
}

export function timingSafeEqualSecret(presented: string, expected: string): boolean {
  if (!presented || !expected) return false;
  const presentedDigest = crypto.createHash('sha256').update(presented).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(presentedDigest, expectedDigest);
}

export function isAuthorizedInternalRequest(req: Request): boolean {
  if (isInternalAuthLockedOut(req)) {
    return false;
  }

  const configuredSecret = serverConfig.siteControlSecret;
  if (configuredSecret) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const valid = timingSafeEqualSecret(token, configuredSecret);
    if (valid) {
      clearFailedInternalAuthAttempts(req);
    } else {
      recordFailedInternalAuthAttempt(req);
    }
    return valid;
  }

  // Never permit unauthenticated internal control in production when secret is unset
  if (serverConfig.isProd) {
    recordFailedInternalAuthAttempt(req);
    return false;
  }

  const remote = req.ip || req.socket.remoteAddress || '';
  const isLoopback =
    remote === '127.0.0.1' ||
    remote === '::1' ||
    remote === '::ffff:127.0.0.1';
  if (!isLoopback) {
    recordFailedInternalAuthAttempt(req);
  }
  return isLoopback;
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateOrReservedIpv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === '::1' || lower === '::') return true;
  if (lower.startsWith('::ffff:')) {
    return isPrivateOrReservedIpv4(lower.slice(7));
  }
  if (lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) {
    return true;
  }
  return false;
}

/**
 * Guards outbound server-side fetches (e.g., GEOIP_PROVIDER_URL) against SSRF.
 */
export function isSafeOutboundGeoIpUrl(rawTemplate: string): boolean {
  const candidate = rawTemplate.trim();
  if (!candidate) return false;
  const probeUrl = candidate.includes('{ip}')
    ? candidate.replace('{ip}', '8.8.8.8')
    : candidate;

  try {
    const parsed = new URL(probeUrl);
    if (parsed.protocol !== 'https:') return false;
    const hostname = parsed.hostname.toLowerCase();
    if (!hostname || hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
      return false;
    }
    const ipVersion = net.isIP(hostname);
    if (ipVersion === 4 && isPrivateOrReservedIpv4(hostname)) return false;
    if (ipVersion === 6 && isPrivateOrReservedIpv6(hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

// Strict Zod schemas for all API inputs
export const sessionIdSchema = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9_-]{8,64}$/, 'Invalid sessionId format');

export const catalogQuerySchema = z.object({
  store: z.string().trim().max(64).optional().default(''),
  category: z.string().trim().max(80).optional().default(''),
  q: z.string().trim().max(160).optional().default('')
});

export const recommendationsInputSchema = z.object({
  region: z.string().trim().max(16).optional(),
  need: z.string().trim().max(32).optional(),
  budgetUsd: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val, ctx) => {
      if (val === undefined || val === null || val === '') return null;
      const num = typeof val === 'number' ? val : Number(val.trim());
      if (!Number.isFinite(num) || num < 0 || num > 50000) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'budgetUsd must be a finite number between 0 and 50000.'
        });
        return z.NEVER;
      }
      return num;
    }),
  preferredStore: z.string().trim().max(48).optional(),
  limit: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => {
      if (val === undefined || val === null || val === '') return 8;
      const num = typeof val === 'number' ? val : Number(val);
      if (!Number.isFinite(num) || num < 1) return 8;
      return Math.min(24, Math.floor(num));
    }),
  sessionId: z.string().trim().max(80).optional()
});

export const eventInputSchema = z.object({
  eventType: z.enum([
    'view_category',
    'view_store',
    'save_item',
    'outbound_click',
    'buying_guide'
  ]),
  sessionId: z.string().trim().max(80).optional(),
  category: z.string().trim().max(64).optional(),
  store: z.string().trim().max(48).optional(),
  productId: z
    .string()
    .trim()
    .max(80)
    .optional()
});

export const profileDeleteSchema = z.object({
  sessionId: sessionIdSchema
});

export const clickInputSchema = z.object({
  targetId: z.string().trim().max(80).optional()
});

export const affiliateConfigUpdateSchema = z.object({
  tenantId: z.string().trim().max(64).optional(),
  affiliateConfig: z
    .object({
      aliexpress: z
        .object({
          partner: z.string().trim().max(64).optional(),
          enabled: z.boolean().optional(),
          portalUrl: z.string().trim().max(512).optional(),
          eventUrl: z.string().trim().max(512).optional(),
          squareEventUrl: z.string().trim().max(512).optional(),
          allowedHosts: z.array(z.string().trim().max(128)).max(20).optional(),
          categories: z
            .object({
              jewelry: z.string().trim().max(512).optional(),
              beauty: z.string().trim().max(512).optional(),
              toys: z.string().trim().max(512).optional(),
              womensClothing: z.string().trim().max(512).optional()
            })
            .optional()
        })
        .optional(),
      amazon: z
        .object({
          associateTag: z.string().trim().max(64).optional(),
          linkId: z.string().trim().max(64).optional(),
          storeUrl: z.string().trim().max(512).optional(),
          shortUrl: z.string().trim().max(512).optional()
        })
        .optional()
    })
    .passthrough()
});

export const internalControlSchema = z
  .object({
    tenantId: z.string().trim().max(64).optional(),
    instruction: z.string().trim().max(2000).optional(),
    command: z.string().trim().max(2000).optional()
  })
  .refine(
    (val) => Boolean((val.instruction && val.instruction.length > 0) || (val.command && val.command.length > 0)),
    { message: 'instruction string (1-2000 chars) is required' }
  );

/**
 * Final Express error handler: logs details server-side, returns generic safe message to clients.
 */
export function sanitizedErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }

  console.error('Unhandled server error:', err instanceof Error ? err.message : 'Unknown error');
  if (!res.headersSent) {
    res.status(500).json({ error: 'Internal server error. Please retry shortly.' });
  }
}
