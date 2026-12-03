export const PUBLIC_SITE_CONTENT_PAGES = [
  "home",
  "services",
  "about",
  "booking",
  "track",
  "investor",
  "contact",
] as const;

export function isPublicSiteContentKey(key: string) {
  const page = key.split(".", 1)[0];
  return typeof page === "string" && PUBLIC_SITE_CONTENT_PAGES.some((prefix) => prefix === page);
}