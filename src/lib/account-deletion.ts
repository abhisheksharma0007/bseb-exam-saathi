export type DeletionStep = "lock" | "files" | "data" | "identity" | "finish";

// Keep the identity until files and student data are cleared, so failed work is retryable.
export async function executeDeletion(steps: Record<DeletionStep, () => Promise<void>>) {
  for (const step of ["lock", "files", "data", "identity", "finish"] as const) await steps[step]();
}

export function canProcessDeletion(roles: string[], actorId: string, targetId: string, targetIsStaff: boolean) {
  return actorId !== targetId && !targetIsStaff && (roles.includes("super_admin") || roles.includes("support_admin"));
}