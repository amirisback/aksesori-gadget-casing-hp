import rawData from "@/data/accessories.json";

export type CategoryId =
  | "casing-hp"
  | "charger-gan"
  | "kabel-data"
  | "tempered-glass"
  | "powerbank-stand";

export type ShippingMethodId = "instan" | "same-day" | "reguler";
export type PaymentGroup = "QRIS" | "VA" | "E-Wallet";

export interface BrandMeta {
  name: string;
  tagline: string;
  whatsapp: string;
  email: string;
  address: string;
  serviceHours: string;
  cutoffHour: string;
}

export interface Category {
  id: CategoryId;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  image: string;
}

export interface DeviceModel {
  id: string;
  label: string;
  code: string;
  port: "USB-C" | "Lightning";
}

export interface DeviceBrand {
  brand: string;
  code: string;
  models: DeviceModel[];
}

export interface ProductVariant {
  id: string;
  code: string;
  design: string;
  colorHex: string;
  image: string;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  skuPrefix: string;
  name: string;
  subtitle: string;
  categoryId: CategoryId;
  price: number;
  originalPrice: number;
  rating: number;
  soldCount: number;
  weightGram: number;
  isBestSeller: boolean;
  isUniversal: boolean;
  compatibleModels: string[];
  features: string[];
  variants: ProductVariant[];
  specs: Record<string, string>;
}

export interface FlashSaleItemConfig {
  productId: string;
  variantId: string;
  flashPrice: number;
  quotaTotal: number;
  quotaSold: number;
}

export interface FlashSaleItemView extends FlashSaleItemConfig {
  product: Product;
  variant: ProductVariant;
  originalPrice: number;
  discountPercent: number;
  remainingQuota: number;
  soldPercent: number;
}

export interface BundleItemRef {
  productId: string;
  variantId: string;
  qty: number;
}

export interface Bundle {
  id: string;
  slug: string;
  name: string;
  badge: string;
  description: string;
  image: string;
  bundlePrice: number;
  recommendedBrand: string;
  items: BundleItemRef[];
  compatibleModels: string[];
}

export interface BundleResolved extends Bundle {
  regularTotal: number;
  savingsAmount: number;
  savingsPercent: number;
  resolvedItems: Array<{
    product: Product;
    variant: ProductVariant;
    qty: number;
  }>;
}

export interface ShippingZone {
  id: string;
  label: string;
  multiplier: number;
  etaReguler: string;
}

export interface ShippingMethod {
  id: ShippingMethodId;
  name: string;
  courier: string;
  eta: string;
  baseCost: number;
  onlyZones: string[];
}

export interface Voucher {
  code: string;
  type: "percent" | "fixed";
  value: number;
  maxDiscount: number;
  minSubtotal: number;
  description: string;
}

export interface PaymentMethod {
  id: string;
  group: PaymentGroup;
  name: string;
  fee: number;
  eta: string;
  badge?: string;
  vaPrefix?: string;
}

export interface BuyerReview {
  id: string;
  name: string;
  device: string;
  product: string;
  rating: number;
  date: string;
  comment: string;
}

export interface CatalogFilters {
  brand?: string;
  modelId?: string;
  category?: string;
  variant?: string;
  search?: string;
  maxPrice?: number;
  promoOnly?: boolean;
  readyOnly?: boolean;
  sort?: "popular" | "price-asc" | "price-desc" | "discount";
}

interface RawCatalog {
  brand: BrandMeta;
  categories: Category[];
  deviceBrands: DeviceBrand[];
  products: Product[];
  flashSale: {
    sessionCode: string;
    title: string;
    subtitle: string;
    defaultEndIso: string;
    items: FlashSaleItemConfig[];
  };
  bundles: Bundle[];
  shipping: {
    zones: ShippingZone[];
    methods: ShippingMethod[];
    freeRegulerMinSubtotal: number;
  };
  vouchers: Voucher[];
  paymentMethods: PaymentMethod[];
  reviews: BuyerReview[];
}

const catalog = rawData as unknown as RawCatalog;

export const BRAND_META: BrandMeta = catalog.brand;
export const CATEGORIES: Category[] = catalog.categories;
export const DEVICE_BRANDS: DeviceBrand[] = catalog.deviceBrands;
export const FLASH_SALE_CONFIG = catalog.flashSale;
export const SHIPPING_ZONES: ShippingZone[] = catalog.shipping.zones;
export const SHIPPING_METHODS: ShippingMethod[] = catalog.shipping.methods;
export const FREE_REGULER_MIN_SUBTOTAL = catalog.shipping.freeRegulerMinSubtotal;
export const VOUCHERS: Voucher[] = catalog.vouchers;
export const PAYMENT_METHODS: PaymentMethod[] = catalog.paymentMethods;
export const BUYER_REVIEWS: BuyerReview[] = catalog.reviews;

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  return `Rp${rounded.toLocaleString("id-ID")}`;
}

export function getDiscountPercent(
  price: number,
  originalPrice: number
): number {
  if (originalPrice <= 0 || price >= originalPrice) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getAllProducts(): Product[] {
  return catalog.products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return catalog.products.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return catalog.products.find((p) => p.id === id);
}

export function getCategoryById(id: CategoryId): Category | undefined {
  return catalog.categories.find((c) => c.id === id);
}

export function getDeviceModelsByBrand(brand: string): DeviceModel[] {
  const found = catalog.deviceBrands.find(
    (entry) => entry.brand.toLowerCase() === brand.toLowerCase()
  );
  return found ? found.models : [];
}

export function findDeviceByModelId(
  modelId: string
): { brand: string; brandCode: string; model: DeviceModel } | undefined {
  for (const entry of catalog.deviceBrands) {
    const model = entry.models.find((m) => m.id === modelId);
    if (model) {
      return { brand: entry.brand, brandCode: entry.code, model };
    }
  }
  return undefined;
}

export function buildSku({
  product,
  variant,
  deviceModelId,
}: {
  product: Product;
  variant: ProductVariant;
  deviceModelId: string;
}): string {
  const matchedDevice = findDeviceByModelId(deviceModelId);
  if (matchedDevice && product.compatibleModels.includes(deviceModelId)) {
    return `${product.skuPrefix}-${matchedDevice.brandCode}-${matchedDevice.model.code}-${variant.code}`;
  }
  if (product.isUniversal) {
    return `${product.skuPrefix}-UNI-${variant.code}`;
  }
  const fallbackModel = product.compatibleModels[0] ?? "ALL";
  const fallbackDevice = findDeviceByModelId(fallbackModel);
  const modelCode = fallbackDevice ? fallbackDevice.model.code : "ALL";
  return `${product.skuPrefix}-${modelCode}-${variant.code}`;
}

export function isProductCompatibleWithModel(
  product: Product,
  modelId: string
): boolean {
  if (!modelId) return true;
  return product.isUniversal || product.compatibleModels.includes(modelId);
}

export function resolveCompatibleModelForProduct(
  product: Product,
  preferredModelId?: string
): { brand: string; model: DeviceModel } {
  if (
    preferredModelId &&
    product.compatibleModels.includes(preferredModelId)
  ) {
    const exact = findDeviceByModelId(preferredModelId);
    if (exact) return { brand: exact.brand, model: exact.model };
  }
  const firstId = product.compatibleModels[0];
  const fallback = firstId ? findDeviceByModelId(firstId) : undefined;
  if (fallback) {
    return { brand: fallback.brand, model: fallback.model };
  }
  const defaultBrand = catalog.deviceBrands[0];
  return { brand: defaultBrand.brand, model: defaultBrand.models[0] };
}

export function buildBundleSku(bundle: Bundle, deviceModelId: string): string {
  const device = findDeviceByModelId(deviceModelId);
  const modelCode = device ? device.model.code : "ALL";
  const bundleCode = bundle.id.replace("bundle-", "").toUpperCase();
  return `BND-${bundleCode}-${modelCode}`;
}

export function getActiveFlashSaleEndTime(nowMs: number = Date.now()): number {
  const configured = Date.parse(catalog.flashSale.defaultEndIso);
  if (!Number.isNaN(configured) && configured > nowMs + 60_000) {
    return configured;
  }
  // Roll forward to next 23:59:59 WIB (UTC+7) so countdown stays live
  const now = new Date(nowMs);
  const utcYear = now.getUTCFullYear();
  const utcMonth = now.getUTCMonth();
  const utcDate = now.getUTCDate();
  const todayTarget = Date.UTC(utcYear, utcMonth, utcDate, 16, 59, 59);
  if (todayTarget > nowMs + 60_000) {
    return todayTarget;
  }
  return Date.UTC(utcYear, utcMonth, utcDate + 1, 16, 59, 59);
}

export function getCountdownParts(
  targetMs: number,
  nowMs: number = Date.now()
): { hours: string; minutes: string; seconds: string; isExpired: boolean } {
  const diff = Math.max(0, targetMs - nowMs);
  if (diff === 0) {
    return { hours: "00", minutes: "00", seconds: "00", isExpired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    isExpired: false,
  };
}

export function getFlashSaleItems(
  extraClaimedByProduct: Record<string, number> = {}
): FlashSaleItemView[] {
  const results: FlashSaleItemView[] = [];
  for (const item of catalog.flashSale.items) {
    const product = getProductById(item.productId);
    if (!product) continue;
    const variant =
      product.variants.find((v) => v.id === item.variantId) ??
      product.variants[0];
    if (!variant) continue;
    const extraSold = extraClaimedByProduct[item.productId] ?? 0;
    const quotaSold = Math.min(item.quotaTotal, item.quotaSold + extraSold);
    const remainingQuota = Math.max(0, item.quotaTotal - quotaSold);
    const soldPercent = Math.min(
      100,
      Math.round((quotaSold / item.quotaTotal) * 100)
    );
    results.push({
      ...item,
      quotaSold,
      remainingQuota,
      soldPercent,
      product,
      variant,
      originalPrice: product.originalPrice,
      discountPercent: getDiscountPercent(item.flashPrice, product.originalPrice),
    });
  }
  return results;
}

export function getFlashSalePriceForProduct(
  productId: string,
  variantId?: string
): FlashSaleItemView | undefined {
  const items = getFlashSaleItems();
  if (variantId) {
    const exact = items.find(
      (i) => i.productId === productId && i.variantId === variantId
    );
    if (exact) return exact;
  }
  return items.find((i) => i.productId === productId);
}

export function getEffectivePrice(
  product: Product,
  variantId?: string
): { price: number; originalPrice: number; isFlashSale: boolean; discountPercent: number } {
  const flash = getFlashSalePriceForProduct(product.id, variantId);
  if (flash && flash.remainingQuota > 0) {
    return {
      price: flash.flashPrice,
      originalPrice: product.originalPrice,
      isFlashSale: true,
      discountPercent: getDiscountPercent(flash.flashPrice, product.originalPrice),
    };
  }
  return {
    price: product.price,
    originalPrice: product.originalPrice,
    isFlashSale: false,
    discountPercent: getDiscountPercent(product.price, product.originalPrice),
  };
}

export function getAllBundles(): BundleResolved[] {
  return catalog.bundles.map((bundle) => {
    const resolvedItems: BundleResolved["resolvedItems"] = [];
    let regularTotal = 0;

    for (const ref of bundle.items) {
      const product = getProductById(ref.productId);
      if (!product) continue;
      const variant =
        product.variants.find((v) => v.id === ref.variantId) ??
        product.variants[0];
      if (!variant) continue;
      regularTotal += product.price * ref.qty;
      resolvedItems.push({ product, variant, qty: ref.qty });
    }

    const savingsAmount = Math.max(0, regularTotal - bundle.bundlePrice);
    const savingsPercent =
      regularTotal > 0 ? Math.round((savingsAmount / regularTotal) * 100) : 0;

    return {
      ...bundle,
      regularTotal,
      savingsAmount,
      savingsPercent,
      resolvedItems,
    };
  });
}

export function getBundlesForProduct(productId: string): BundleResolved[] {
  return getAllBundles().filter((bundle) =>
    bundle.items.some((item) => item.productId === productId)
  );
}

export function filterProducts(filters: CatalogFilters): Product[] {
  const query = filters.search?.trim().toLowerCase() ?? "";
  const brandModels = filters.brand
    ? getDeviceModelsByBrand(filters.brand).map((m) => m.id)
    : [];

  const filtered = catalog.products.filter((product) => {
    if (filters.category && product.categoryId !== filters.category) {
      return false;
    }

    if (filters.modelId) {
      if (!isProductCompatibleWithModel(product, filters.modelId)) {
        return false;
      }
    } else if (filters.brand && brandModels.length > 0) {
      const matchesBrand =
        product.isUniversal ||
        product.compatibleModels.some((modelId) =>
          brandModels.includes(modelId)
        );
      if (!matchesBrand) return false;
    }

    if (filters.variant) {
      const lowerVar = filters.variant.toLowerCase();
      const hasVariant = product.variants.some((v) =>
        v.design.toLowerCase().includes(lowerVar)
      );
      if (!hasVariant) return false;
    }

    const effective = getEffectivePrice(product);
    if (typeof filters.maxPrice === "number" && effective.price > filters.maxPrice) {
      return false;
    }

    if (filters.promoOnly) {
      if (!effective.isFlashSale && effective.discountPercent < 35) {
        return false;
      }
    }

    if (filters.readyOnly) {
      const hasStock = product.variants.some((v) => v.stock > 0);
      if (!hasStock) return false;
    }

    if (query) {
      const haystack = [
        product.name,
        product.subtitle,
        product.skuPrefix,
        ...product.features,
        ...product.variants.map((v) => v.design),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case "price-asc":
      sorted.sort(
        (a, b) => getEffectivePrice(a).price - getEffectivePrice(b).price
      );
      break;
    case "price-desc":
      sorted.sort(
        (a, b) => getEffectivePrice(b).price - getEffectivePrice(a).price
      );
      break;
    case "discount":
      sorted.sort(
        (a, b) =>
          getEffectivePrice(b).discountPercent -
          getEffectivePrice(a).discountPercent
      );
      break;
    default:
      sorted.sort((a, b) => b.soldCount - a.soldCount);
      break;
  }

  return sorted;
}

export function getAllVariantDesignTags(): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const product of catalog.products) {
    for (const variant of product.variants) {
      const label = variant.design.split(" ")[0];
      if (!seen.has(label)) {
        seen.add(label);
        tags.push(label);
      }
    }
  }
  return tags.slice(0, 8);
}

export interface ShippingQuote {
  method: ShippingMethod;
  cost: number;
  originalCost: number;
  isFree: boolean;
  eta: string;
}

export function calculateShippingQuotes({
  zoneId,
  subtotal,
  totalWeightGram,
}: {
  zoneId: string;
  subtotal: number;
  totalWeightGram: number;
}): ShippingQuote[] {
  const zone =
    catalog.shipping.zones.find((z) => z.id === zoneId) ??
    catalog.shipping.zones[0];
  const weightKg = Math.max(1, Math.ceil(totalWeightGram / 1000));

  return catalog.shipping.methods
    .filter((method) => method.onlyZones.includes(zone.id))
    .map((method) => {
      const originalCost =
        Math.round((method.baseCost * zone.multiplier * weightKg) / 1000) * 1000;
      const qualifiesFree =
        method.id === "reguler" &&
        subtotal >= catalog.shipping.freeRegulerMinSubtotal;
      return {
        method,
        cost: qualifiesFree ? 0 : originalCost,
        originalCost,
        isFree: qualifiesFree,
        eta: method.id === "reguler" ? zone.etaReguler : method.eta,
      };
    });
}

export interface VoucherEvaluation {
  valid: boolean;
  code: string;
  discount: number;
  message: string;
  voucher?: Voucher;
}

export function evaluateVoucher(
  rawCode: string,
  subtotal: number
): VoucherEvaluation {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, code: "", discount: 0, message: "Masukkan kode voucher." };
  }
  const voucher = catalog.vouchers.find((v) => v.code === normalized);
  if (!voucher) {
    return {
      valid: false,
      code: normalized,
      discount: 0,
      message: "Kode voucher tidak ditemukan.",
    };
  }
  if (subtotal < voucher.minSubtotal) {
    return {
      valid: false,
      code: normalized,
      discount: 0,
      message: `Minimal belanja ${formatRupiah(voucher.minSubtotal)} untuk voucher ${voucher.code}.`,
      voucher,
    };
  }
  const rawDiscount =
    voucher.type === "percent"
      ? (subtotal * voucher.value) / 100
      : voucher.value;
  const discount = Math.min(voucher.maxDiscount, Math.round(rawDiscount));
  return {
    valid: true,
    code: voucher.code,
    discount,
    message: `Voucher ${voucher.code} aktif! Hemat ${formatRupiah(discount)}.`,
    voucher,
  };
}

export function generateOrderId(): string {
  const stamp = Date.now().toString().slice(-8);
  return `CV${stamp}`;
}

export function generatePaymentCode(methodId: string, orderId: string): string {
  const method = catalog.paymentMethods.find((m) => m.id === methodId);
  const digits = orderId.replace(/\D/g, "").padEnd(8, "4").slice(-8);
  if (method?.vaPrefix) {
    return `${method.vaPrefix}${digits}`;
  }
  return `CV-${orderId.slice(-6).toUpperCase()}`;
}
