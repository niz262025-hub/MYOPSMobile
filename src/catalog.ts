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
