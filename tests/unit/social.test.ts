import { describe, expect, it } from "vitest";
import { resolveInstagramHandle } from "../../src/lib/social";

describe("social handles", () => {
  it("moves the previous Instagram handle to the current account", () => {
    expect(resolveInstagramHandle("@labarber.studio")).toBe("labarber_studio");
    expect(resolveInstagramHandle("labarber.studio")).toBe("labarber_studio");
  });

  it("keeps future handles configured from administration", () => {
    expect(resolveInstagramHandle("@otro_perfil")).toBe("otro_perfil");
  });
});
