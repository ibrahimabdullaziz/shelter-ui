export function initialsOf(firstName?: string | null, lastName?: string | null) {
  const initials = `${firstName?.trim()[0] ?? ""}${lastName?.trim()[0] ?? ""}`;
  return initials.toUpperCase() || "?";
}

export function fullName(firstName?: string | null, lastName?: string | null) {
  return [firstName, lastName].filter(Boolean).join(" ");
}
