import { describe, expect, it } from "vitest";
import { isPublishedInvestor } from "@/lib/investor-visibility";

describe("public investor visibility", () => {
  it("shows only entries staff explicitly published", () => {
    expect(isPublishedInvestor({ is_published: true })).toBe(true);
    expect(isPublishedInvestor({ is_published: false })).toBe(false);
  });
});