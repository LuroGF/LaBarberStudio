import { describe, expect, it } from "vitest";
import { getAnalyticsPagePath } from "../../src/lib/analytics";

describe("rutas de Analytics", () => {
  it("mide las páginas públicas", () => {
    expect(getAnalyticsPagePath("/")).toBe("/");
    expect(getAnalyticsPagePath("/reservar")).toBe("/reservar");
  });

  it("anonimiza el token privado de gestión de una cita", () => {
    expect(getAnalyticsPagePath("/cita/token-secreto")).toBe("/cita/confirmacion");
  });

  it("excluye autenticación y zonas privadas", () => {
    expect(getAnalyticsPagePath("/auth/confirm")).toBeNull();
    expect(getAnalyticsPagePath("/mi-cuenta")).toBeNull();
    expect(getAnalyticsPagePath("/mi-cuenta/perfil")).toBeNull();
    expect(getAnalyticsPagePath("/admin/citas")).toBeNull();
  });
});
