import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { hasPublicBackendConfig } from "@/lib/utils";
const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from } }));
import { NewsSection } from "@/components/NewsSection";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("optional homepage news feed configuration", () => {
  it("does not require a missing public URL to render the homepage", () => {
    expect(hasPublicBackendConfig(undefined, "publishable-key")).toBe(false);
  });

  it("does not require a missing publishable key to render the homepage", () => {
    expect(hasPublicBackendConfig("https://backend.example", undefined)).toBe(false);
  });

  it("loads news only when both public settings are present", () => {
    expect(hasPublicBackendConfig("https://backend.example", "publishable-key")).toBe(true);
  });

  it("keeps the homepage safe when the public backend settings are missing", () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    render(createElement(NewsSection));
    expect(from).not.toHaveBeenCalled();
  });
});