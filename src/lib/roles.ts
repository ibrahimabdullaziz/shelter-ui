import type { Role } from "../types/api";

/**
 * Hosts can travel too: the API lets HOST book, review and save favorites
 * (shelter-api e6dbdcf). Use this instead of `role === "GUEST"`.
 */
export function canActAsGuest(role: Role | undefined | null): boolean {
  return role === "GUEST" || role === "HOST";
}

export const GUEST_ROLES: Role[] = ["GUEST", "HOST"];
