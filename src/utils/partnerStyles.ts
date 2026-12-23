import type { PartnerStoreOrigin } from './regionProfile.ts';

/**
 * Single source of truth for partner store badge and CTA styling.
 * Covers all 9 active partner stores with accessible foreground/background contrast.
 */
export function getStoreBadgeClasses(originStore: PartnerStoreOrigin | string): string {
  switch (originStore) {
    case 'AliExpress':
      return 'bg-red-600 text-white';
    case 'Shopz BD':
      return 'bg-emerald-500 text-slate-950';
    case 'Star Tech':
      return 'bg-orange-600 text-white';
    case 'TechDeal BD':
      return 'bg-sky-600 text-white';
    case 'Illin BD':
      return 'bg-cyan-400 text-slate-950';
    case 'Shop in Shop':
      return 'bg-violet-600 text-white';
    case 'Clothxtra':
      return 'bg-indigo-600 text-white';
    case 'Fabrilife':
      return 'bg-rose-600 text-white';
    case 'Releva BD':
      return 'bg-teal-500 text-slate-950';
    default:
      return 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950';
  }
}

export function getStoreCtaClasses(originStore: PartnerStoreOrigin | string): string {
  switch (originStore) {
    case 'AliExpress':
      return 'bg-red-600 hover:bg-red-500 text-white';
    case 'Shopz BD':
      return 'bg-emerald-500 hover:bg-emerald-400 text-slate-950';
    case 'Star Tech':
      return 'bg-orange-600 hover:bg-orange-500 text-white';
    case 'TechDeal BD':
      return 'bg-sky-600 hover:bg-sky-500 text-white';
    case 'Illin BD':
      return 'bg-cyan-400 hover:bg-cyan-300 text-slate-950';
    case 'Shop in Shop':
      return 'bg-violet-600 hover:bg-violet-500 text-white';
    case 'Clothxtra':
      return 'bg-indigo-600 hover:bg-indigo-500 text-white';
    case 'Fabrilife':
      return 'bg-rose-600 hover:bg-rose-500 text-white';
    case 'Releva BD':
      return 'bg-teal-500 hover:bg-teal-400 text-slate-950';
    default:
      return 'bg-slate-900 hover:bg-slate-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950';
  }
}

export function isStoreCtaDarkText(originStore: PartnerStoreOrigin | string): boolean {
  return originStore === 'Shopz BD' || originStore === 'Illin BD' || originStore === 'Releva BD';
}
