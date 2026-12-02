import { describe, expect, it } from "vitest";
import { buildFaqJsonLd, buildHairSalonJsonLd, LANDING_FAQS, serializeJsonLd } from "../../src/lib/seo";

const service = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Corte de pelo",
  description: "Corte personalizado",
  price_cents: 1100,
  duration_minutes: 40,
  is_active: true,
  sort_order: 1,
};

describe("SEO local", () => {
  it("builds HairSalon data from current services and hours", () => {
    const schema = buildHairSalonJsonLd(
      {
        business_name: "LA BARBER STUDIO",
        address: "Calle de Gazaperas 18, Fuenlabrada, Madrid",
        phone_whatsapp: "+34664573491",
        instagram_handle: "@labarber.studio",
      },
      [service],
      [{ id: "hour", weekday: 1, start_time: "10:00:00", end_time: "14:00:00" }],
    );

    expect(schema["@type"]).toBe("HairSalon");
    expect(schema.telephone).toBe("+34664573491");
    expect(schema.priceRange).toBe("11 €");
    expect(schema.address).toEqual(expect.objectContaining({
      streetAddress: "Calle de Gazaperas 18",
      addressLocality: "Fuenlabrada",
      addressRegion: "Madrid",
      postalCode: "28944",
    }));
    expect(schema.geo).toEqual(expect.objectContaining({ latitude: 40.2749199, longitude: -3.8000747 }));
    expect(schema.hasMap).toContain("google.com/maps");
    expect(schema.openingHoursSpecification).toEqual([
      expect.objectContaining({ dayOfWeek: "https://schema.org/Monday", opens: "10:00", closes: "14:00" }),
    ]);
    expect(schema.hasOfferCatalog.itemListElement[0]).toEqual(
      expect.objectContaining({ price: "11.00", priceCurrency: "EUR" }),
    );
  });

  it("builds FAQPage data for the landing questions", () => {
    const schema = buildFaqJsonLd(LANDING_FAQS);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(5);
    expect(schema.mainEntity[0]).toEqual(expect.objectContaining({ "@type": "Question" }));
  });

  it("escapes markup when serializing JSON-LD", () => {
    expect(serializeJsonLd({ value: "</script><script>" })).not.toContain("<");
    expect(serializeJsonLd({ value: "</script><script>" })).toContain("\\u003c/script>");
  });
});
