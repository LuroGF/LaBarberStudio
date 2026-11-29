import { describe, expect, it } from "vitest";
import { parseConsent } from "../../src/components/cookie-consent";

describe("preferencias de cookies", () => {
  it("mantiene compatibilidad con la elección anterior sin activar Analytics", () => {
    expect(parseConsent('{"external":true,"updatedAt":"2026-11-01T00:00:00.000Z"}')).toEqual({
      external: true,
      analytics: false,
      updatedAt: "2026-11-01T00:00:00.000Z",
    });
  });

  it("lee por separado contenido externo y analítica", () => {
    expect(parseConsent('{"external":false,"analytics":true,"updatedAt":"2026-11-29T00:00:00.000Z"}')).toEqual({
      external: false,
      analytics: true,
      updatedAt: "2026-11-29T00:00:00.000Z",
    });
  });

  it("rechaza preferencias inválidas", () => {
    expect(parseConsent(null)).toBeNull();
    expect(parseConsent("{" )).toBeNull();
    expect(parseConsent('{"external":"yes"}')).toBeNull();
  });
});
