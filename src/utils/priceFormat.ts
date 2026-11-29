import type { CurrencyCode } from './regionProfile.ts';

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; prefix: boolean; decimals: number }
> = {
  USD: { symbol: '$', prefix: true, decimals: 2 },
  EUR: { symbol: '€', prefix: true, decimals: 2 },
  GBP: { symbol: '£', prefix: true, decimals: 2 },
  BDT: { symbol: '৳', prefix: true, decimals: 0 },
  INR: { symbol: '₹', prefix: true, decimals: 0 }
};

export const DEFAULT_EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  BDT: 121.5,
  INR: 84.5
};

export function toUsdPriceAmount(
  usdFallback: number,
  nativePrice?: number,
  nativeCurrency?: 'USD' | 'BDT',
  bdtRate = DEFAULT_EXCHANGE_RATES.BDT
): number {
  if (nativeCurrency === 'BDT' && typeof nativePrice === 'number') {
    const safeRate = bdtRate > 1 ? bdtRate : DEFAULT_EXCHANGE_RATES.BDT;
    return nativePrice > 0 ? nativePrice / safeRate : 0;
  }
  return usdFallback > 0 ? usdFallback : 0;
}

/**
 * Formats product price for display.
 * BD shop products (`nativeCurrency === 'BDT'`) are always shown in Bangladeshi Taka (`৳`)
 * regardless of the visitor's selected display currency.
 */
export function formatCatalogPrice(options: {
  usdAmount: number;
  nativePrice?: number;
  nativeCurrency?: 'USD' | 'BDT';
  currency: CurrencyCode;
  exchangeRates?: Partial<Record<CurrencyCode, number>>;
}): string {
  const { usdAmount, nativePrice, nativeCurrency, currency, exchangeRates } = options;

  if (nativeCurrency === 'BDT') {
    if (typeof nativePrice !== 'number' || !Number.isFinite(nativePrice) || nativePrice <= 0) {
      return 'Check Live Price';
    }
    return `৳${Math.round(nativePrice).toLocaleString('en-US')}`;
  }

  if (!Number.isFinite(usdAmount) || usdAmount <= 0) {
    return 'Check Live Price';
  }

  const meta = CURRENCY_META[currency] || CURRENCY_META.USD;
  const rate = exchangeRates?.[currency] || DEFAULT_EXCHANGE_RATES[currency] || 1;
  const raw = usdAmount * rate;
  const formatted =
    meta.decimals === 0
      ? Math.round(raw).toLocaleString('en-US')
      : raw.toLocaleString('en-US', {
          minimumFractionDigits: meta.decimals,
          maximumFractionDigits: meta.decimals
        });
  return meta.prefix ? `${meta.symbol}${formatted}` : `${formatted} ${meta.symbol}`;
}
