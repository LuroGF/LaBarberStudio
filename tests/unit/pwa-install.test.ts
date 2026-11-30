import { describe, expect, it } from "vitest";
import { isAppleMobile, isInstagramInAppBrowser } from "../../src/lib/pwa-install";

describe("PWA installation browser detection", () => {
  it("detects the Instagram in-app browser", () => {
    expect(isInstagramInAppBrowser("Mozilla/5.0 (Linux; Android 14) Instagram 360.0.0.0.0 Android")).toBe(true);
    expect(isInstagramInAppBrowser("Mozilla/5.0 Chrome/131.0 Mobile Safari/537.36")).toBe(false);
  });

  it("distinguishes Apple mobile devices for platform-specific guidance", () => {
    expect(isAppleMobile("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)")).toBe(true);
    expect(isAppleMobile("Mozilla/5.0 (Linux; Android 14)")).toBe(false);
  });
});
