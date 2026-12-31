const RESERVED_SLUGS = new Set(["admin", "api"]);

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}
