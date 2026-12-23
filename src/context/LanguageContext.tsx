import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'bn';

export interface UiDictionary {
  langToggleLabel: string;
  langToggleAria: string;
  products: string;
  buyingGuide: string;
  collections: string;
  winterwear: string;
  sponsors: string;
  saved: string;
  searchPlaceholder: string;
  searchButton: string;
  viewDeal: string;
  viewProduct: string;
  checkPrice: string;
  seePriceOnPartner: string;
  priceAsListedBdt: string;
  priceAsListed: string;
  saveToList: string;
  savedInList: string;
  compare: string;
  compared: string;
  shareProduct: string;
  linkCopied: string;
  shareFailed: string;
  copyLink: string;
  affiliateDisclosureTitle: string;
  affiliateDisclosureShort: string;
  affiliateDisclosureReadMore: string;
  noMatchingProducts: string;
  clearAllFilters: string;
  matchingProducts: string;
  featuredProducts: string;
  categoriesLabel: string;
  brandsLabel: string;
  partnerStoresLabel: string;
  recentSearches: string;
  suggestedSearches: string;
  clearHistory: string;
  quickView: string;
  openFullProductPage: string;
  compareTitle: string;
  compareNote: string;
  compareEmpty: string;
  removeLabel: string;
  clearLabel: string;
  closeLabel: string;
  backToTop: string;
  aboutLabel: string;
  privacyLabel: string;
  termsLabel: string;
  contactLabel: string;
  disclosurePageLabel: string;
}

const EN_DICT: UiDictionary = {
  langToggleLabel: 'বাংলা',
  langToggleAria: 'Switch language to Bangla',
  products: 'Products',
  buyingGuide: 'Buying Guide',
  collections: 'Collections',
  winterwear: 'Winterwear',
  sponsors: 'Sponsors',
  saved: 'Saved',
  searchPlaceholder: 'Search products, brands, stores (English or বাংলা)...',
  searchButton: 'Search',
  viewDeal: 'View Deal',
  viewProduct: 'View Product',
  checkPrice: 'Check Price',
  seePriceOnPartner: 'Check Price on Partner',
  priceAsListedBdt: 'BDT · as listed by partner',
  priceAsListed: 'as listed by partner store',
  saveToList: 'Save to List',
  savedInList: 'Saved in List',
  compare: 'Compare',
  compared: 'Compared',
  shareProduct: 'Share',
  linkCopied: 'Copied',
  shareFailed: 'Could not copy',
  copyLink: 'Copy Link',
  affiliateDisclosureTitle: 'Affiliate Disclosure',
  affiliateDisclosureShort:
    'Camellia Shop may earn a commission when you purchase through qualifying affiliate links. This does not add an extra cost to you. Product prices, availability, delivery, warranty and returns are controlled by the merchant and may change.',
  affiliateDisclosureReadMore: 'Read Disclosure',
  noMatchingProducts: 'No matching products found',
  clearAllFilters: 'Clear all filters',
  matchingProducts: 'Matching Products',
  featuredProducts: 'Featured Products',
  categoriesLabel: 'Categories',
  brandsLabel: 'Brands',
  partnerStoresLabel: 'Partner Stores',
  recentSearches: 'Recent Searches',
  suggestedSearches: 'Suggested Searches',
  clearHistory: 'Clear history',
  quickView: 'Quick View',
  openFullProductPage: 'Open Full Product Page',
  compareTitle: 'Side-by-Side Comparison',
  compareNote: 'Neutral spec comparison using listed catalog fields only. No artificial rankings.',
  compareEmpty: 'Select up to 3 products to compare.',
  removeLabel: 'Remove',
  clearLabel: 'Clear',
  closeLabel: 'Close',
  backToTop: 'Back to Top',
  aboutLabel: 'About',
  privacyLabel: 'Privacy Policy',
  termsLabel: 'Terms of Service',
  contactLabel: 'Contact',
  disclosurePageLabel: 'Affiliate Disclosure'
};

const BN_DICT: UiDictionary = {
  langToggleLabel: 'EN',
  langToggleAria: 'Switch language to English',
  products: 'পণ্যসমূহ',
  buyingGuide: 'কেনার গাইড',
  collections: 'কালেকশন',
  winterwear: 'শীতের পোশাক',
  sponsors: 'স্পন্সর',
  saved: 'সংরক্ষিত',
  searchPlaceholder: 'পণ্য, ব্র্যান্ড বা স্টোর খুঁজুন (বাংলা বা English)...',
  searchButton: 'খুঁজুন',
  viewDeal: 'ডিল দেখুন',
  viewProduct: 'পণ্য দেখুন',
  checkPrice: 'দাম দেখুন',
  seePriceOnPartner: 'পার্টনার স্টোরে দাম দেখুন',
  priceAsListedBdt: 'টাকা (BDT) · পার্টনার তালিকাভুক্ত',
  priceAsListed: 'পার্টনার স্টোরে তালিকাভুক্ত',
  saveToList: 'তালিকায় রাখুন',
  savedInList: 'সংরক্ষিত আছে',
  compare: 'তুলনা',
  compared: 'তুলনায় আছে',
  shareProduct: 'শেয়ার',
  linkCopied: 'কপি হয়েছে',
  shareFailed: 'কপি করা যায়নি',
  copyLink: 'লিংক কপি',
  affiliateDisclosureTitle: 'অ্যাফিলিয়েট ডিসক্লোজার',
  affiliateDisclosureShort:
    'যোগ্য অ্যাফিলিয়েট লিংকের মাধ্যমে কেনাকাটা করলে Camellia Shop কমিশন পেতে পারে। এতে আপনার কোনো অতিরিক্ত খরচ হয় না। পণ্যের দাম, প্রাপ্যতা, ডেলিভারি, ওয়ারেন্টি ও রিটার্ন নীতি সংশ্লিষ্ট মার্চেন্ট নির্ধারণ করে এবং পরিবর্তন হতে পারে।',
  affiliateDisclosureReadMore: 'বিস্তারিত পড়ুন',
  noMatchingProducts: 'কোনো মিল থাকা পণ্য পাওয়া যায়নি',
  clearAllFilters: 'সব ফিল্টার মুছুন',
  matchingProducts: 'মিল থাকা পণ্য',
  featuredProducts: 'নির্বাচিত পণ্য',
  categoriesLabel: 'ক্যাটাগরি',
  brandsLabel: 'ব্র্যান্ড',
  partnerStoresLabel: 'পার্টনার স্টোর',
  recentSearches: 'সাম্প্রতিক অনুসন্ধান',
  suggestedSearches: 'জনপ্রিয় অনুসন্ধান',
  clearHistory: 'ইতিহাস মুছুন',
  quickView: 'দ্রুত দেখুন',
  openFullProductPage: 'সম্পূর্ণ পণ্য পেজ দেখুন',
  compareTitle: 'পাশাপাশি তুলনা',
  compareNote: 'শুধুমাত্র তালিকাভুক্ত তথ্যের নিরপেক্ষ তুলনা। কোনো কৃত্রিম র‍্যাংকিং নেই।',
  compareEmpty: 'তুলনার জন্য সর্বোচ্চ ৩টি পণ্য নির্বাচন করুন।',
  removeLabel: 'সরান',
  clearLabel: 'মুছুন',
  closeLabel: 'বন্ধ করুন',
  backToTop: 'উপরে যান',
  aboutLabel: 'আমাদের সম্পর্কে',
  privacyLabel: 'গোপনীয়তা নীতি',
  termsLabel: 'ব্যবহারের শর্তাবলি',
  contactLabel: 'যোগাযোগ',
  disclosurePageLabel: 'অ্যাফিলিয়েট ডিসক্লোজার'
};

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
  t: UiDictionary;
}

const LANGUAGE_STORAGE_KEY = 'camellia_lang_v1';

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage failures
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = (lang: AppLanguage) => setLanguageState(lang);
  const toggleLanguage = () => setLanguageState((prev) => (prev === 'en' ? 'bn' : 'en'));
  const t = language === 'bn' ? BN_DICT : EN_DICT;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en',
      setLanguage: () => {},
      toggleLanguage: () => {},
      t: EN_DICT
    };
  }
  return ctx;
}
