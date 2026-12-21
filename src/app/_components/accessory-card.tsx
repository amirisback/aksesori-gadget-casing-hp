"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  buildSku,
  formatRupiah,
  getEffectivePrice,
  resolveCompatibleModelForProduct,
  type Product,
} from "@/lib/accessories";
import { addItemToCart, useCaseVaultStore } from "@/lib/cart-store";
import { trackPixelEvent } from "@/lib/pixel";

interface AccessoryCardProps {
  product: Product;
  preferredModelId?: string;
}

export function AccessoryCard({ product, preferredModelId }: AccessoryCardProps) {
  const { selectedDevice } = useCaseVaultStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const effectiveModelId = preferredModelId || selectedDevice.modelId;
  const resolvedDevice = resolveCompatibleModelForProduct(
    product,
    effectiveModelId
  );

  const pricing = getEffectivePrice(product, variant.id);
  const sku = buildSku({
    product,
    variant,
    deviceModelId: resolvedDevice.model.id,
  });

  const handleQuickAdd = () => {
    if (variant.stock <= 0) return;
    addItemToCart({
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
      qty: 1,
      isFlashSale: pricing.isFlashSale,
      isBundle: false,
    });
    trackPixelEvent("AddToCart", {
      value: pricing.price,
      contentName: product.name,
      contentIds: [sku],
      deviceModel: `${resolvedDevice.brand} ${resolvedDevice.model.label}`,
      numItems: 1,
      items: [
        {
          sku,
          name: product.name,
          category: product.categoryId,
          deviceModel: resolvedDevice.model.label,
          variantDesign: variant.design,
          price: pricing.price,
          qty: 1,
        },
      ],
    });
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      {/* Image & Badges */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Link
          href={`/produk/${product.slug}`}
          className="block h-full w-full"
        >
          <Image
            src={variant.image}
            alt={`${product.name} - ${variant.design}`}
            width={400}
            height={400}
            unoptimized
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Discount badge */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1">
          {pricing.discountPercent > 0 && (
            <span className="inline-flex w-fit items-center rounded-md bg-flash px-2 py-0.5 text-[11px] font-extrabold text-flash-foreground shadow-xs">
              -{pricing.discountPercent}%
            </span>
          )}
          {pricing.isFlashSale && (
            <span className="inline-flex w-fit items-center gap-1 rounded-md bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
              Flash
            </span>
          )}
        </div>

        {/* Low stock badge */}
        {variant.stock > 0 && variant.stock <= 10 && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[10px] font-bold text-slate-950">
            Sisa {variant.stock} pcs
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
          <span className="truncate rounded-md bg-muted px-2 py-0.5 text-foreground/80">
            {product.isUniversal
              ? "Universal"
              : `${resolvedDevice.brand} ${resolvedDevice.model.label}`}
          </span>
          <span className="shrink-0 font-semibold text-amber-600 dark:text-amber-400">
            ★ {product.rating.toFixed(1)}
          </span>
        </div>

        <Link href={`/produk/${product.slug}`} className="mt-2 block">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-[15px]">
            {product.name}
          </h3>
        </Link>

        {/* Color variant swatches */}
        <div className="mt-2.5 flex items-center gap-1.5">
          {product.variants.map((v) => {
            const active = v.id === variant.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVariantId(v.id)}
                aria-label={`Pilih varian ${v.design}`}
                title={v.design}
                className={`h-5 w-5 cursor-pointer rounded-full border-2 transition-transform ${
                  active
                    ? "scale-110 border-primary ring-2 ring-primary/30"
                    : "border-border hover:scale-105"
                }`}
                style={{ backgroundColor: v.colorHex }}
              />
            );
          })}
          <span className="ml-1 truncate text-[11px] text-muted-foreground">
            {variant.design}
          </span>
        </div>

        {/* Price */}
        <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
          <span className="text-base font-extrabold text-foreground sm:text-lg">
            {formatRupiah(pricing.price)}
          </span>
          {pricing.originalPrice > pricing.price && (
            <span className="text-xs text-muted-foreground line-through">
              {formatRupiah(pricing.originalPrice)}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Terjual {product.soldCount.toLocaleString("id-ID")}</span>
          <span className="font-mono text-[10px] opacity-80">{sku}</span>
        </div>

        {/* CTA */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={variant.stock <= 0}
          className="mt-3.5 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
          {variant.stock <= 0 ? (
            "Stok Habis"
          ) : (
            <>
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M12 5v14" />
              </svg>
              <span>Keranjang</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
