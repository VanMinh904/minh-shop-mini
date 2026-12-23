const DEFAULT_FALLBACK_IMAGE = "/assets/hero.png";

export function resolveProductImage(
  rawUrl?: string | null,
  fallback: string = DEFAULT_FALLBACK_IMAGE
): string {
  if (!rawUrl || !rawUrl.trim()) return fallback;
  const trimmed = rawUrl.trim();

  if (/^(https?:\/\/|data:)/i.test(trimmed)) {
    return trimmed;
  }

  const withoutLeadingSlash = trimmed.replace(/^\/+/, "");
  const normalizedPath = withoutLeadingSlash.startsWith("assets/")
    ? `/${withoutLeadingSlash}`
    : `/assets/${withoutLeadingSlash}`;

  return encodeURI(normalizedPath);
}