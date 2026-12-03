import { describe, expect, it } from "vitest";
import { isPublicSiteContentKey } from "@/lib/public-content-key";

describe("public site content access", () => {
  it.each([
    "home.hero.title",
    "services.item.1.title",
    "about.vision",
    "booking.hero.text",
    "track.hero.title",
    "investor.hero.title",
    "contact.connect.title",
  ])("allows public page content key %s", (key) => {
    expect(isPublicSiteContentKey(key)).toBe(true);
  });

  it.each(["admin.password", "internal.notes", "billing.secret", "news.draft"]) (
    "blocks unrelated content key %s",
    (key) => {
      expect(isPublicSiteContentKey(key)).toBe(false);
    },
  );
});