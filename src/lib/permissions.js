const buildKeyVariants = (resource, action) => {
  const r = resource.toLowerCase();
  const a = action.toLowerCase();
  return [
    `${r}.${a}`,
    `${r}:${a}`,
    `${r}_${a}`,
    `${r}-${a}`,
    `${a}_${r}`,
    `${a}-${r}`,
    `${a}.${r}`,
    a, // bare "approve" / "reject" / "skip" / "view"
  ];
};

export const getUserPermissions = (user) => {
  const raw = user?.role?.permissions || user?.permissions || [];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((p) => (typeof p === 'string' ? p : p?.key || p?.name || p?.code || ''))
    .filter(Boolean)
    .map((p) => p.toLowerCase());
};

// user.isSA (super admin, per authSlice.js) always passes every check.
export const hasPermission = (user, resource, action) => {
  if (user?.isSA) return true;

  const permissions = getUserPermissions(user);
  if (permissions.length === 0) return true; // no granular permissions configured -> open

  const variants = buildKeyVariants(resource, action);
  return variants.some((v) => permissions.includes(v));
};

// Convenience bundle for the pending-approvals screens.
export const getApprovalPermissions = (user) => ({
  canView: hasPermission(user, 'pending_approvals', 'view') || hasPermission(user, 'approval_requests', 'view'),
  canApprove: hasPermission(user, 'approval_requests', 'approve'),
  canReject: hasPermission(user, 'approval_requests', 'reject'),
  canSkip: hasPermission(user, 'approval_requests', 'skip'),
});
