import type { MessageKey } from './messages';

export type CatalogApp = {
  name: string;
  slug: Extract<MessageKey, `ops${string}`>;
  icon: string;
  phase: 1 | 2;
};

// Catalog entries are navigation metadata only; they never authorize access.
export const catalog: CatalogApp[] = [
  { name: 'OpsFinance', slug: 'opsfinance', icon: '💼', phase: 1 },
  { name: 'OpsFlow', slug: 'opsflow', icon: '🛒', phase: 1 },
  { name: 'OpsPS', slug: 'opsps', icon: '🛍️', phase: 1 },
  { name: 'OpsHR', slug: 'opshr', icon: '👥', phase: 1 },
  { name: 'OpsRental', slug: 'opsrental', icon: '🏠', phase: 1 },
  { name: 'OpsLife', slug: 'opslife', icon: '📅', phase: 2 },
  { name: 'OpsWMS', slug: 'opswms', icon: '📦', phase: 2 },
  { name: 'OpsClinic', slug: 'opsclinic', icon: '🩺', phase: 2 },
  { name: 'OpsHome', slug: 'opshome', icon: '💡', phase: 2 },
];

export function normalizeProductStates(value: unknown): Record<string, 'active' | 'none' | 'coming_soon'> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const states = Object.fromEntries(Object.entries(value).filter(([, state]) =>
    state === 'active' || state === 'none' || state === 'coming_soon')) as Record<string, 'active' | 'none' | 'coming_soon'>;
  // Central uses opsp for OpsPS. Conflicting values must never display active access.
  if (Object.prototype.hasOwnProperty.call(states, 'opsp')) {
    if (Object.prototype.hasOwnProperty.call(states, 'opsps') && states.opsps !== states.opsp) {
      delete states.opsps;
    } else {
      states.opsps = states.opsp;
    }
  }
  return states;
}
