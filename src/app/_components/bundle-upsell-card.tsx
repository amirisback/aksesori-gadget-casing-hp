"use client";

import Image from "next/image";
import { useState } from "react";
import {
  buildBundleSku,
  findDeviceByModelId,
  formatRupiah,
  type BundleResolved,
} from "@/lib/accessories";
import { addItemToCart, useCaseVaultStore } from "@/lib/cart-store";
import { trackPixelEvent } from "@/lib/pixel";

interface BundleUpsellCardProps {
  bundle: BundleResolved;
  preferredModelId?: string;
  compact?: boolean;
}

export function BundleUpsellCard({
  bundle,
  preferredModelId,
  compact = false,
}: BundleUpsellCardProps) {
  const { selectedDevice } = useCaseVaultStore();

  const initialModelId =
    preferredModelId && bundle.compatibleModels.includes(preferredModelId)
      ? preferredModelId
      : selectedDevice.modelId &&
          bundle.compatibleModels.includes(selectedDevice.modelId)
        ? selectedDevice.modelId
        : (bundle.compatibleModels[0] ?? "iphone-16-pro");

  const [modelId, setModelId] = useState<string>(initialModelId);

  const effectiveModelId = bundle.compatibleModels.includes(modelId)
    ? modelId
    : (bundle.compatibleModels[0] ?? "iphone-16-pro");

  const deviceMeta = findDeviceByModelId(effectiveModelId);
  const sku = buildBundleSku(bundle, effectiveModelId);

  const handleAddBundle = () => {
    const modelLabel = deviceMeta ? deviceMeta.model.label : "Semua Tipe";
    const brandLabel = deviceMeta ? deviceMeta.brand : "Multi";
    addItemToCart({
      sku,
      productId: bundle.id,
      slug: bundle.slug,
      name: bundle.name,
      categoryId: "bundling",
      deviceBrand: brandLabel,
      deviceModelId: effectiveModelId,
      deviceModelLabel: modelLabel,
      variantId: "bundle-pack",
      variantDesign: "Paket 3-in-1",
      colorHex: "#2563eb",
      image: bundle.image,
      unitPrice: bundle.bundlePrice,
      originalPrice: bundle.regularTotal,
      weightGram: 280,
      qty: 1,
      isFlashSale: false,
      isBundle: true,
      bundleItemsSummary: bundle.resolvedItems.map(
        (i) => `${i.qty}x ${i.product.name} (${i.variant.design})`
      ),
    });

    trackPixelEvent("AddToCart", {
      value: bundle.bundlePrice,
      contentName: bundle.name,
      contentIds: [sku],
      deviceModel: `${brandLabel} ${modelLabel}`,
      numItems: 1,
      items: [
        {
          sku,
          name: bundle.name,
          category: "bundling",
          deviceModel: modelLabel,
          variantDesign: "Paket 3-in-1",
          price: bundle.bundlePrice,
          qty: 1,
        },
      ],
    });
  };

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-xs transition-all hover:border-primary/50 hover:shadow-md ${
        compact ? "p-4" : "flex flex-col sm:flex-row"
      }`}
    >
      <div
        className={`relative overflow-hidden bg-muted ${
          compact
            ? "mb-3 aspect-[16/9] w-full rounded-xl"
            : "aspect-[4/3] w-full shrink-0 sm:aspect-auto sm:w-56"
        }`}
      >
        <Image
          src={bundle.image}
          alt={bundle.name}
          width={480}
          height={480}
          unoptimized
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 rounded-full bg-flash px-2.5 py-1 text-[11px] font-extrabold text-flash-foreground shadow-xs">
          Hemat {formatRupiah(bundle.savingsAmount)} ({bundle.savingsPercent}%)
        </span>
      </div>

      <div className={`flex flex-1 flex-col ${compact ? "" : "p-4 sm:p-5"}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-foreground">
            {bundle.badge}
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            SKU: {sku}
          </span>
        </div>

        <h3 className="mt-2 text-base font-extrabold text-foreground sm:text-lg">
          {bundle.name}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {bundle.description}
        </p>

        {/* Included items */}
        <ul className="mt-3 space-y-1.5 text-xs text-foreground">
          {bundle.resolvedItems.map((entry) => (
            <li key={entry.product.id} className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success-soft text-[10px] font-bold text-success">
                ✓
              </span>
              <span>
                <strong>{entry.qty}x</strong> {entry.product.name}{" "}
                <span className="text-muted-foreground">
                  ({entry.variant.design})
                </span>
              </span>
            </li>
          ))}
        </ul>

        {/* Model selector */}
        <div className="mt-4">
          <label
            htmlFor={`bundle-model-${bundle.id}`}
            className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Pilih Tipe HP untuk Paket Ini
          </label>
          <select
            id={`bundle-model-${bundle.id}`}
            value={effectiveModelId}
            onChange={(e) => setModelId(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 sm:text-sm"
          >
            {bundle.compatibleModels.map((id) => {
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

        {/* Price & CTA */}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3.5">
          <div>
            <p className="text-xs text-muted-foreground line-through">
              Harga normal {formatRupiah(bundle.regularTotal)}
            </p>
            <p className="text-xl font-black text-primary">
              {formatRupiah(bundle.bundlePrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddBundle}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover sm:text-sm"
          >
            Ambil Paket Hemat
          </button>
        </div>
      </div>
    </article>
  );
}
