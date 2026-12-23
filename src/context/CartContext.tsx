import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Product } from '../types/product';
import type { CurrencyCode } from '../utils/regionProfile';
import { isStaticHostedWithoutApi, resolveApiUrl } from '../utils/apiClient';
import { IMAGE_ASSET_MAP } from '../data/unifiedProductsData';
import {
  normalizeCartQuantity,
  normalizeSavedCartItems,
  normalizeSavedProduct as normalizeSavedCartProduct
} from '../utils/cartNormalization';
import {
  CURRENCY_META,
  DEFAULT_EXCHANGE_RATES,
  formatCatalogPrice,
  toUsdPriceAmount
} from '../utils/priceFormat';

export type Currency = CurrencyCode;

export interface SavedItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  cart: SavedItem[];
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  exchangeRates: Record<Currency, number>;
  ratesDisclaimer: string;
  bdtRate: number;
  toUsdAmount: (usdFallback: number, nativePrice?: number, nativeCurrency?: 'USD' | 'BDT') => number;
  formatPrice: (usdAmount: number, nativePrice?: number, nativeCurrency?: 'USD' | 'BDT') => string;
  subtotalUSD: number;
  pricedSavedItemsCount: number;
  unpricedSavedItemsCount: number;
  activeNotification: string | null;
  dismissNotification: () => void;
  showNotification: (msg: string) => void;
}

const DEFAULT_RATES = DEFAULT_EXCHANGE_RATES;

const DEFAULT_RATES_DISCLAIMER =
  'Displayed conversions use approximate FX rates. Partners determine final live pricing, currency, shipping, and taxes at checkout.';

const FX_CACHE_KEY = 'camellia_fx_cache_v1';
const FX_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

const CartContext = createContext<CartContextType | undefined>(undefined);

function readCachedFxRates(): { rates: Record<Currency, number>; disclaimer?: string } | null {
  try {
    const raw = localStorage.getItem(FX_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      ts?: number;
      rates?: Partial<Record<Currency, number>>;
      disclaimer?: string;
    };
    if (!parsed?.ts || Date.now() - parsed.ts > FX_CACHE_TTL_MS || !parsed.rates) return null;
    return {
      rates: {
        USD: 1,
        EUR: Number(parsed.rates.EUR) || DEFAULT_RATES.EUR,
        GBP: Number(parsed.rates.GBP) || DEFAULT_RATES.GBP,
        BDT: Number(parsed.rates.BDT) || DEFAULT_RATES.BDT,
        INR: Number(parsed.rates.INR) || DEFAULT_RATES.INR
      },
      disclaimer: typeof parsed.disclaimer === 'string' ? parsed.disclaimer : undefined
    };
  } catch {
    return null;
  }
}

function writeCachedFxRates(rates: Record<Currency, number>, disclaimer?: string): void {
  try {
    localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ ts: Date.now(), rates, disclaimer }));
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

function normalizeSavedProduct(product: Product, bdtRate?: number): Product {
  const normalized = normalizeSavedCartProduct(product, {
    defaultFallbackImage: IMAGE_ASSET_MAP.heroWorkspace,
    bdtRate
  });
  return {
    ...normalized,
    fallbackImage: normalized.fallbackImage || product.fallbackImage || product.image
  };
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<SavedItem[]>(() => {
    try {
      const saved = localStorage.getItem('mrs_cart');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return normalizeSavedCartItems(parsed, {
        defaultFallbackImage: IMAGE_ASSET_MAP.heroWorkspace
      });
    } catch {
      return [];
    }
  });

  const [exchangeRates, setExchangeRates] = useState<Record<Currency, number>>(DEFAULT_RATES);
  const [ratesDisclaimer, setRatesDisclaimer] = useState<string>(DEFAULT_RATES_DISCLAIMER);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('mrs_currency') as Currency | null;
      return saved && CURRENCY_META[saved] ? saved : 'USD';
    } catch {
      return 'USD';
    }
  });
  const [activeNotification, setActiveNotification] = useState<string | null>(null);
  const notificationTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const cached = readCachedFxRates();
    if (cached) {
      setExchangeRates(cached.rates);
      if (cached.disclaimer) setRatesDisclaimer(cached.disclaimer);
      return;
    }

    const loadDirectRates = () =>
      fetch('https://open.er-api.com/v6/latest/USD')
        .then((res) => (res.ok ? res.json() : null))
        .then((payload) => {
          if (payload?.result === 'success' && payload?.rates) {
            const nextRates: Record<Currency, number> = {
              USD: 1,
              EUR: Number(payload.rates.EUR) || DEFAULT_RATES.EUR,
              GBP: Number(payload.rates.GBP) || DEFAULT_RATES.GBP,
              BDT: Number(payload.rates.BDT) || DEFAULT_RATES.BDT,
              INR: Number(payload.rates.INR) || DEFAULT_RATES.INR
            };
            setExchangeRates(nextRates);
            writeCachedFxRates(nextRates);
          }
        })
        .catch(() => {
          // Keep default approximate rates
        });

    if (isStaticHostedWithoutApi()) {
      loadDirectRates();
      return;
    }

    fetch(resolveApiUrl('/api/rates'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.rates) {
          const nextRates: Record<Currency, number> = {
            USD: 1,
            EUR: Number(data.rates.EUR) || DEFAULT_RATES.EUR,
            GBP: Number(data.rates.GBP) || DEFAULT_RATES.GBP,
            BDT: Number(data.rates.BDT) || DEFAULT_RATES.BDT,
            INR: Number(data.rates.INR) || DEFAULT_RATES.INR
          };
          setExchangeRates(nextRates);
          const disc =
            typeof data.disclaimer === 'string' && data.disclaimer.trim()
              ? data.disclaimer
              : undefined;
          if (disc) setRatesDisclaimer(disc);
          writeCachedFxRates(nextRates, disc);
          return;
        }
        return loadDirectRates();
      })
      .catch(() => loadDirectRates());
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('mrs_cart', JSON.stringify(cart));
    } catch {
      // Storage unavailable
    }
  }, [cart]);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem('mrs_currency', c);
    } catch {
      // Storage unavailable
    }
  };

  const showNotification = (msg: string) => {
    if (notificationTimerRef.current !== null) {
      window.clearTimeout(notificationTimerRef.current);
    }
    setActiveNotification(msg);
    notificationTimerRef.current = window.setTimeout(() => {
      setActiveNotification((prev) => (prev === msg ? null : prev));
      notificationTimerRef.current = null;
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (notificationTimerRef.current !== null) {
        window.clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  const dismissNotification = () => {
    if (notificationTimerRef.current !== null) {
      window.clearTimeout(notificationTimerRef.current);
      notificationTimerRef.current = null;
    }
    setActiveNotification(null);
  };

  const bdtRate = exchangeRates.BDT || DEFAULT_RATES.BDT;

  const toUsdAmount = (
    usdFallback: number,
    nativePrice?: number,
    nativeCurrency?: 'USD' | 'BDT'
  ): number => toUsdPriceAmount(usdFallback, nativePrice, nativeCurrency, bdtRate);

  const addToCart = (product: Product, quantity = 1) => {
    const safeQuantity = normalizeCartQuantity(quantity);
    const normalizedPrice = toUsdAmount(
      product.price,
      product.nativePrice,
      product.nativeCurrency
    );
    const normalizedProduct: Product = normalizeSavedProduct(
      {
        ...product,
        price: normalizedPrice
      },
      bdtRate
    );

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === normalizedProduct.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === normalizedProduct.id
            ? {
                ...item,
                product: normalizedProduct,
                quantity: normalizeCartQuantity(item.quantity + safeQuantity)
              }
            : item
        );
      }
      return [...prev, { product: normalizedProduct, quantity: safeQuantity }];
    });
    showNotification(`Saved "${normalizedProduct.title}" to your list`);
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is SavedItem => item !== null)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showNotification('Item removed from saved list');
  };

  const clearCart = () => {
    setCart([]);
    showNotification('Saved items list cleared');
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const pricedSavedItemsCount = cart.filter(
    (item) =>
      toUsdAmount(item.product.price, item.product.nativePrice, item.product.nativeCurrency) > 0
  ).length;
  const unpricedSavedItemsCount = cart.length - pricedSavedItemsCount;

  const subtotalUSD = cart.reduce(
    (sum, item) =>
      sum +
      toUsdAmount(item.product.price, item.product.nativePrice, item.product.nativeCurrency) *
        item.quantity,
    0
  );

  const formatPrice = (
    usdAmount: number,
    nativePrice?: number,
    nativeCurrency?: 'USD' | 'BDT'
  ): string =>
    formatCatalogPrice({
      usdAmount,
      nativePrice,
      nativeCurrency,
      currency,
      exchangeRates
    });

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        isCartOpen,
        setIsCartOpen,
        currency,
        setCurrency,
        exchangeRates,
        ratesDisclaimer,
        bdtRate,
        toUsdAmount,
        formatPrice,
        subtotalUSD,
        pricedSavedItemsCount,
        unpricedSavedItemsCount,
        activeNotification,
        dismissNotification,
        showNotification
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
