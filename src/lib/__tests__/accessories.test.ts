import { describe, it, expect } from "vitest";
import {
  buildBundleSku,
  buildSku,
  calculateShippingQuotes,
  evaluateVoucher,
  filterProducts,
  generatePaymentCode,
  getActiveFlashSaleEndTime,
  getAllBundles,
  getAllProducts,
  getCountdownParts,
  getDiscountPercent,
  getEffectivePrice,
  getFlashSaleItems,
  getProductBySlug,
  resolveCompatibleModelForProduct,
} from "../accessories";

describe("CaseVault ID Accessories Domain Logic", () => {
  it("should generate exact SKU combining product, deviceModel, and variantDesign", () => {
    const armorCase = getProductBySlug("armor-matte-magsafe-case");
    expect(armorCase).toBeDefined();
    if (!armorCase) return;

    const blackVariant = armorCase.variants.find(
      (v) => v.id === "obsidian-black"
    );
    expect(blackVariant).toBeDefined();
    if (!blackVariant) return;

    const skuIphone16PM = buildSku({
      product: armorCase,
      variant: blackVariant,
      deviceModelId: "iphone-16-pro-max",
    });
    expect(skuIphone16PM).toBe("CV-AM-APL-IP16PM-BLK");

    const skuS24U = buildSku({
      product: armorCase,
      variant: blackVariant,
      deviceModelId: "galaxy-s24-ultra",
    });
    expect(skuS24U).toBe("CV-AM-SAM-S24U-BLK");
  });

  it("should fall back to compatible device or UNI for mismatched/universal items", () => {
    const lightningCable = getProductBySlug("kabel-braided-usbc-lightning-mfi");
    expect(lightningCable).toBeDefined();
    if (!lightningCable) return;

    const resolved = resolveCompatibleModelForProduct(
      lightningCable,
      "iphone-16-pro"
    );
    expect(resolved.model.id).toBe("iphone-13");
    expect(resolved.model.port).toBe("Lightning");

    const ganCharger = getProductBySlug("voltcore-gan-65w-dual-usbc");
    expect(ganCharger).toBeDefined();
    if (!ganCharger) return;

    const uniSku = buildSku({
      product: ganCharger,
      variant: ganCharger.variants[0],
      deviceModelId: "unknown-phone",
    });
    expect(uniSku).toBe("CV-G65-UNI-BLK");
  });

  it("should filter products accurately by brand, model, and category", () => {
    const iphone14Cables = filterProducts({
      modelId: "iphone-14",
      category: "kabel-data",
    });
    expect(iphone14Cables.length).toBe(1);
    expect(iphone14Cables[0]?.slug).toBe("kabel-braided-usbc-lightning-mfi");

    const oppoCases = filterProducts({
      brand: "OPPO",
      category: "casing-hp",
    });
    expect(oppoCases.length).toBeGreaterThanOrEqual(2);
    for (const p of oppoCases) {
      expect(
        p.compatibleModels.some((m) => m.startsWith("oppo-"))
      ).toBe(true);
    }

    expect(getAllProducts().length).toBeGreaterThanOrEqual(10);
  });

  it("should calculate flash sale discount, remaining quota, and live countdown", () => {
    const items = getFlashSaleItems({ "prod-armor-matte": 5 });
    const armorFlash = items.find((i) => i.productId === "prod-armor-matte");
    expect(armorFlash).toBeDefined();
    if (!armorFlash) return;

    expect(armorFlash.flashPrice).toBe(59000);
    expect(armorFlash.discountPercent).toBe(
      getDiscountPercent(59000, armorFlash.originalPrice)
    );
    expect(armorFlash.remainingQuota).toBe(
      armorFlash.quotaTotal - armorFlash.quotaSold
    );

    const effective = getEffectivePrice(armorFlash.product, armorFlash.variantId);
    expect(effective.isFlashSale).toBe(true);
    expect(effective.price).toBe(59000);

    // Countdown always stays in the future when rolling past defaultEndIso
    const futureBase = Date.parse("2028-05-10T02:00:00Z");
    const rolledEnd = getActiveFlashSaleEndTime(futureBase);
    expect(rolledEnd).toBeGreaterThan(futureBase);

    const parts = getCountdownParts(futureBase + 3661_000, futureBase);
    expect(parts).toEqual({
      hours: "01",
      minutes: "01",
      seconds: "01",
      isExpired: false,
    });
  });

  it("should compute bundling savings and device-specific bundle SKU", () => {
    const bundles = getAllBundles();
    expect(bundles.length).toBe(4);

    for (const bundle of bundles) {
      expect(bundle.regularTotal).toBeGreaterThan(bundle.bundlePrice);
      expect(bundle.savingsAmount).toBe(
        bundle.regularTotal - bundle.bundlePrice
      );
      expect(bundle.savingsPercent).toBeGreaterThan(0);
    }

    const proBundle = bundles.find((b) => b.id === "bundle-pro-max");
    expect(proBundle).toBeDefined();
    if (!proBundle) return;
    expect(buildBundleSku(proBundle, "iphone-16-pro")).toBe(
      "BND-PRO-MAX-IP16P"
    );
  });

  it("should calculate shipping quotes with zone restrictions and free Reguler threshold", () => {
    const jabodetabekLow = calculateShippingQuotes({
      zoneId: "jabodetabek",
      subtotal: 100000,
      totalWeightGram: 200,
    });
    expect(jabodetabekLow.map((q) => q.method.id)).toEqual([
      "instan",
      "same-day",
      "reguler",
    ]);
    const regulerLow = jabodetabekLow.find((q) => q.method.id === "reguler");
    expect(regulerLow?.isFree).toBe(false);
    expect(regulerLow?.cost).toBe(9000);

    const jabodetabekFree = calculateShippingQuotes({
      zoneId: "jabodetabek",
      subtotal: 300000,
      totalWeightGram: 200,
    });
    const regulerFree = jabodetabekFree.find((q) => q.method.id === "reguler");
    expect(regulerFree?.isFree).toBe(true);
    expect(regulerFree?.cost).toBe(0);

    const luarJawa = calculateShippingQuotes({
      zoneId: "luar-jawa",
      subtotal: 100000,
      totalWeightGram: 1200,
    });
    expect(luarJawa.map((q) => q.method.id)).toEqual(["reguler"]);
    expect(luarJawa[0]?.cost).toBeGreaterThan(9000);
  });

  it("should validate vouchers and generate payment codes accurately", () => {
    const invalid = evaluateVoucher("GAADA", 200000);
    expect(invalid.valid).toBe(false);

    const belowMin = evaluateVoucher("VOLT20K", 100000);
    expect(belowMin.valid).toBe(false);

    const pct = evaluateVoucher("CASEHEMAT10", 200000);
    expect(pct.valid).toBe(true);
    expect(pct.discount).toBe(20000);

    const pctCapped = evaluateVoucher("CASEHEMAT10", 500000);
    expect(pctCapped.valid).toBe(true);
    expect(pctCapped.discount).toBe(30000);

    const vaCode = generatePaymentCode("va-bca", "CV12345678");
    expect(vaCode.startsWith("39010812")).toBe(true);
  });
});
