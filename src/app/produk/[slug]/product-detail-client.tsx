"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  buildSku,
  findDeviceByModelId,
  formatRupiah,
  getBundlesForProduct,
  getEffectivePrice,
  resolveCompatibleModelForProduct,
  type Product,
} from "@/lib/accessories";
import {
  addItemToCart,
  setSelectedDevice,
  useCaseVaultStore,
} from "@/lib/cart-store";
import { trackPixelEvent } from "@/lib/pixel";
import { BundleUpsellCard } from "@/app/_components/bundle-upsell-card";
import { ShippingCalculator } from "@/app/_components/shipping-calculator";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const { selectedDevice } = useCaseVaultStore();

  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");
  const [modelId, setModelId] = useState<string>(() => {
    const resolved = resolveCompatibleModelForProduct(
      product,
      selectedDevice.modelId
    );
    return resolved.model.id;
  });
  const [qty, setQty] = useState(1);

  const variant =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];

  const effectiveModelId = product.compatibleModels.includes(modelId)
    ? modelId
    : (product.compatibleModels[0] ?? "iphone-16-pro");

  const resolvedDevice = findDeviceByModelId(effectiveModelId) ?? {
    brand: "Universal",
    brandCode: "UNI",
    model: {
      id: "universal",
      label: "Universal",
      code: "UNI",
      port: "USB-C" as const,
    },
  };

  const pricing = getEffectivePrice(product, variant.id);
  const sku = buildSku({
    product,
    variant,
    deviceModelId: effectiveModelId,
  });

  const relatedBundles = getBundlesForProduct(product.id);

  useEffect(() => {
    trackPixelEvent("ViewContent", {
      value: pricing.price,
      contentName: product.name,
      contentIds: [sku],
      deviceModel: `${resolvedDevice.brand} ${resolvedDevice.model.label}`,
    });
  }, [product.name, pricing.price, resolvedDevice.brand, resolvedDevice.model.label, sku]);

  const handleSelectModel = (nextModelId: string) => {
    setModelId(nextModelId);
    const meta = findDeviceByModelId(nextModelId);
    if (meta) {
      setSelectedDevice({ brand: meta.brand, modelId: meta.model.id });
    }
  };

  const handleAdd = (goCheckout: boolean) => {
    if (variant.stock <= 0) return;
    addItemToCart(
      {
        sku,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        categoryId: product.categoryId,
        deviceBrand: resolvedDevice.brand,
        deviceModelId: resolvedDevice.model.id,
        deviceModelLabel: resolvedDevice.model.label,
        variantId: variant.id,
        variantDesign: variant.design,
        colorHex: variant.colorHex,
        image: variant.image,
        unitPrice: pricing.price,
        originalPrice: pricing.originalPrice,
        weightGram: product.weightGram,
        qty,
        isFlashSale: pricing.isFlashSale,
        isBundle: false,
      },
      { openDrawer: !goCheckout }
    );

    trackPixelEvent("AddToCart", {
      value: pricing.price * qty,
      contentName: product.name,
      contentIds: [sku],
      deviceModel: `${resolvedDevice.brand} ${resolvedDevice.model.label}`,
      numItems: qty,
      items: [
        {
          sku,
          name: product.name,
          category: product.categoryId,
          deviceModel: resolvedDevice.model.label,
          variantDesign: variant.design,
          price: pricing.price,
          qty,
        },
      ],
    });

    if (goCheckout) {
      router.push("/checkout");
    }
  };

  return (
    <div className="pb-24 lg:pb-6">
      {/* Breadcrumb */}
      <nav
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:text-primary">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/produk" className="hover:text-primary">
          Katalog
        </Link>
        <span>/</span>
        <span className="font-semibold text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Gallery */}
        <div className="space-y-3 lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-muted">
            <Image
              src={variant.image}
              alt={`${product.name} ${variant.design}`}
              width={600}
              height={600}
              unoptimized
              priority
              className="aspect-square w-full object-cover"
            />
            {pricing.discountPercent > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-flash px-3 py-1 text-xs font-black text-flash-foreground shadow-sm">
                Diskon {pricing.discountPercent}%
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {product.variants.map((v) => {
              const active = v.id === variant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  className={`overflow-hidden rounded-xl border-2 bg-muted transition-all cursor-pointer ${
                    active
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <Image
                    src={v.image}
                    alt={v.design}
                    width={140}
                    height={140}
                    unoptimized
                    className="aspect-square w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Info & Selectors */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {pricing.isFlashSale && (
                <span className="rounded-md bg-flash px-2 py-0.5 font-extrabold uppercase tracking-wide text-flash-foreground">
                  Flash Sale
                </span>
              )}
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                ★ {product.rating.toFixed(1)}
              </span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">
                Terjual {product.soldCount.toLocaleString("id-ID")}
              </span>
              <span className="text-muted-foreground">•</span>
              <span className="font-mono text-[11px] font-semibold text-primary">
                SKU: {sku}
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {product.subtitle}
            </p>
          </div>

          {/* Price block */}
          <div className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span
                className={`text-3xl font-black ${
                  pricing.isFlashSale ? "text-flash" : "text-foreground"
                }`}
              >
                {formatRupiah(pricing.price)}
              </span>
              {pricing.originalPrice > pricing.price && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatRupiah(pricing.originalPrice)}
                </span>
              )}
              {pricing.discountPercent > 0 && (
                <span className="rounded-full bg-flash-soft px-2.5 py-0.5 text-xs font-extrabold text-flash">
                  Hemat {formatRupiah(pricing.originalPrice - pricing.price)}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs font-semibold text-success">
              {variant.stock > 10
                ? `Ready Stock (${variant.stock} pcs) — kirim hari ini sebelum 17.00 WIB`
                : variant.stock > 0
                  ? `Stok menipis! Tersisa ${variant.stock} pcs untuk varian ini`
                  : "Varian ini sedang habis stok"}
            </p>
          </div>

          {/* Step 1: Device Model Selector */}
          <div className="space-y-2 rounded-2xl border border-primary/25 bg-accent/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="detail-device-model"
                className="text-xs font-extrabold uppercase tracking-wide text-foreground"
              >
                1. Pilih Tipe HP (Wajib Akurat)
              </label>
              <span className="text-[11px] font-bold text-primary">
                {resolvedDevice.brand} • Port {resolvedDevice.model.port}
              </span>
            </div>
            <select
              id="detail-device-model"
              value={effectiveModelId}
              onChange={(e) => handleSelectModel(e.target.value)}
              className="h-11 w-full rounded-xl border border-input bg-surface px-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
            >
              {product.compatibleModels.map((id) => {
                const meta = findDeviceByModelId(id);
                if (!meta) return null;
                return (
                  <option key={id} value={id}>
                    {meta.brand} {meta.model.label} ({meta.model.port})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Step 2: Variant Design/Color */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-foreground">
              2. Pilih Desain / Warna:{" "}
              <span className="text-primary">{variant.design}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const active = v.id === variant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantId(v.id)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all sm:text-sm ${
                      active
                        ? "border-primary bg-accent text-accent-foreground ring-1 ring-primary"
                        : "border-border bg-surface text-foreground hover:bg-muted"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-border"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <span>{v.design}</span>
                    <span className="text-[11px] opacity-70">({v.stock})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Desktop CTA */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex h-12 items-center rounded-xl border border-border bg-surface">
              <button
                type="button"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label="Kurangi jumlah"
                className="h-full w-11 cursor-pointer text-base font-bold text-foreground hover:bg-muted"
              >
                −
              </button>
              <span className="min-w-10 text-center text-sm font-black tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQty((prev) => Math.min(Math.max(1, variant.stock), prev + 1))
                }
                aria-label="Tambah jumlah"
                className="h-full w-11 cursor-pointer text-base font-bold text-foreground hover:bg-muted"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={variant.stock <= 0}
              onClick={() => handleAdd(false)}
              className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border-2 border-primary bg-surface px-5 text-sm font-extrabold text-primary transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              + Tambah Keranjang
            </button>

            <button
              type="button"
              disabled={variant.stock <= 0}
              onClick={() => handleAdd(true)}
              className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Beli Sekarang
            </button>
          </div>

          {/* Key Features & Specs */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-4">
              <h2 className="text-sm font-extrabold text-foreground">
                Keunggulan Produk
              </h2>
              <ul className="mt-2.5 space-y-2 text-xs text-muted-foreground">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <span className="mt-0.5 text-success">✓</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-4">
              <h2 className="text-sm font-extrabold text-foreground">
                Spesifikasi Teknis
              </h2>
              <dl className="mt-2.5 space-y-2 text-xs">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">{key}</dt>
                    <dd className="text-right font-semibold text-foreground">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Shipping Estimator */}
          <ShippingCalculator
            subtotal={pricing.price * qty}
            totalWeightGram={product.weightGram * qty}
          />
        </div>
      </div>

      {/* Bundle Upsell Section */}
      {relatedBundles.length > 0 && (
        <section className="mt-12 space-y-4">
          <div>
            <span className="inline-flex rounded-full bg-flash-soft px-2.5 py-0.5 text-[11px] font-bold text-flash">
              Upsell Paket Hemat
            </span>
            <h2 className="mt-1.5 text-xl font-black tracking-tight text-foreground sm:text-2xl">
              + Charger + Kabel Lebih Hemat untuk {resolvedDevice.model.label}
            </h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {relatedBundles.map((bundle) => (
              <BundleUpsellCard
                key={bundle.id}
                bundle={bundle}
                preferredModelId={effectiveModelId}
              />
            ))}
          </div>
        </section>
      )}

      {/* Sticky mobile bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 py-3 shadow-lg backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold text-muted-foreground">
              {resolvedDevice.model.label} • {variant.design}
            </p>
            <p className="text-sm font-black text-foreground">
              {formatRupiah(pricing.price * qty)}
            </p>
          </div>
          <button
            type="button"
            disabled={variant.stock <= 0}
            onClick={() => handleAdd(false)}
            className="h-11 shrink-0 cursor-pointer rounded-xl border border-primary bg-surface px-3.5 text-xs font-extrabold text-primary"
          >
            + Keranjang
          </button>
          <button
            type="button"
            disabled={variant.stock <= 0}
            onClick={() => handleAdd(true)}
            className="h-11 shrink-0 cursor-pointer rounded-xl bg-primary px-4 text-xs font-extrabold text-primary-foreground"
          >
            Beli Sekarang
          </button>
        </div>
      </div>
    </div>
  );
}
