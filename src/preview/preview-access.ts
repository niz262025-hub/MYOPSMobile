type Scope = {
  organizationId: string;
  expiresAt: number;
  idleExpiresAt: number;
  entitlement: 'active' | 'trial' | 'none' | 'coming_soon';
};

// Preparation only. The live transport remains disconnected and will require
// authoritative scope and entitlement from the certified server integration.
export function preflightModuleRequest(
  certified: boolean, scope: Scope | null, organizationId: string, now: number,
): 'restricted' | 'session_expired' | 'organization_denied' | 'entitlement_denied' | 'eligible' {
  if (!certified) return 'restricted';
  if (!scope || !Number.isFinite(now) || !Number.isFinite(scope.expiresAt) ||
      !Number.isFinite(scope.idleExpiresAt) || now >= Math.min(scope.expiresAt, scope.idleExpiresAt)) return 'session_expired';
  if (!organizationId || scope.organizationId !== organizationId) return 'organization_denied';
  if (scope.entitlement !== 'active' && scope.entitlement !== 'trial') return 'entitlement_denied';
  return 'eligible';
}
