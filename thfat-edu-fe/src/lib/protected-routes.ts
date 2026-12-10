export const PROTECTED_PREFIXES = [
  "/admin",
  "/teacher",
  "/exams",
  "/profile",
  "/progress",
] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
