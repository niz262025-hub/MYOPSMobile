import type { PreviewRecord } from './module-contracts';

export const employeeDepartments = ['Operasi', 'Kewangan', 'Pentadbiran', 'Jualan'] as const;
export const employeeStatuses = ['Aktif', 'Percubaan', 'Tidak aktif'] as const;

export function filterWorkspace(
  module: 'opshr' | 'opsflow', rows: PreviewRecord[], query: string, department = '', status = '',
) {
  const term = query.trim().toLocaleLowerCase();
  const keys = module === 'opshr' ? ['code', 'name', 'email', 'position'] : ['name', 'sku', 'categoryName', 'supplierName'];
  return rows.filter(({ values }) => (
    module === 'opshr'
      ? (!department || values.department === department) && (!status || values.status === status)
      : values.status !== 'archived'
  ) && (!term || keys.some(key => values[key]?.toLocaleLowerCase().includes(term))));
}

export function canFinishSamplePacking(items: readonly boolean[]): boolean {
  return items.length > 0 && items.every(Boolean);
}

// A response must still belong to the session and workspace that began the request.
// No token, cookies, headers or Web transport are created here.
type RequestScope = { sessionGeneration: number; organizationId: string };
export function canApplyScopedResponse(start: RequestScope, current: RequestScope | null): boolean {
  return Boolean(start.organizationId && current?.organizationId === start.organizationId
    && current.sessionGeneration === start.sessionGeneration);
}
