"use client";

import Image from "next/image";
import Link from "next/link";
import {
  buildSku,
  formatRupiah,
  getFlashSaleItems,
  resolveCompatibleModelForProduct,
  type FlashSaleItemView,
} from "@/lib/accessories";
import { addItemToCart, useCaseVaultStore } from "@/lib/cart-store";
import { trackPixelEvent } from "@/lib/pixel";

interface FlashSaleGridProps {
  limit?: number;
}

export function FlashSaleGrid({ limit }: FlashSaleGridProps) {
  const { claimedFlashQty, selectedDevice } = useCaseVaultStore();
  const allItems = getFlashSaleItems(claimedFlashQty);
  const items = typeof limit === "number" ? allItems.slice(0, limit) : allItems;

  const handleBuyFlash = (item: FlashSaleItemView) => {
    if (item.remainingQuota <= 0) return;
    const resolved = resolveCompatibleModelForProduct(
      item.product,
      selectedDevice.modelId
    );
    const sku = buildSku({
      product: item.product,
      variant: item.variant,
      deviceModelId: resolved.model.id,
    });

    addItemToCart({
      sku,
      productId: item.product.id,
      slug: item.product.slug,
      name: item.product.name,
      categoryId: item.product.categoryId,
      deviceBrand: resolved.brand,
      deviceModelId: resolved.model.id,
      deviceModelLabel: resolved.model.label,
      variantId: item.variant.id,
      variantDesign: item.variant.design,
      colorHex: item.variant.colorHex,
      image: item.variant.image,
      unitPrice: item.flashPrice,
      originalPrice: item.originalPrice,
      weightGram: item.product.weightGram,
      qty: 1,
      isFlashSale: true,
      isBundle: false,
    });

    trackPixelEvent("AddToCart", {
      value: item.flashPrice,
      contentName: `[FLASH] ${item.product.name}`,
      contentIds: [sku],
      deviceModel: `${resolved.brand} ${resolved.model.label}`,
      numItems: 1,
    });
  };

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => {
        const isSoldOut = item.remainingQuota <= 0;
        const isAlmostGone = item.remainingQuota > 0 && item.soldPercent >= 80;
        return (
          <article
            key={`${item.productId}-${item.variantId}`}
            className="flex flex-col overflow-hidden rounded-2xl border border-flash/20 bg-card shadow-xs transition-all hover:border-flash/50 hover:shadow-md"
          >
            <div className="relative aspect-square overflow-hidden bg-muted">
              <Link
                href={`/produk/${item.product.slug}`}
                className="block h-full w-full"
              >
                <Image
                  src={item.variant.image}
                  alt={`${item.product.name} ${item.variant.design}`}
                  width={360}
                  height={360}
                  unoptimized
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </Link>
              <span className="absolute left-2.5 top-2.5 rounded-md bg-flash px-2 py-0.5 text-[11px] font-black text-flash-foreground shadow-xs">
                -{item.discountPercent}%
              </span>
              {isAlmostGone && (
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                  Segera Habis!
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col p-3 sm:p-4">
              <Link href={`/produk/${item.product.slug}`}>
                <h3 className="line-clamp-2 text-xs font-bold leading-snug text-foreground hover:text-primary sm:text-sm">
                  {item.product.name}
                </h3>
              </Link>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Varian: {item.variant.design}
              </p>

              <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5">
                <span className="text-base font-black text-flash sm:text-lg">
                  {formatRupiah(item.flashPrice)}
                </span>
                <span className="text-[11px] text-muted-foreground line-through">
                  {formatRupiah(item.originalPrice)}
                </span>
              </div>

              {/* Stock quota progress bar */}
              <div className="mt-2.5">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-flash-soft">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isSoldOut
                        ? "bg-muted-foreground"
                        : "bg-gradient-to-r from-flash to-orange-500"
                    }`}
                    style={{ width: `${item.soldPercent}%` }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] font-bold">
                  <span className="text-flash">
                    {isSoldOut
                      ? "Kuota Habis"
                      : `Sisa ${item.remainingQuota} / ${item.quotaTotal}`}
                  </span>
                  <span className="text-muted-foreground">
                    Terjual {item.soldPercent}%
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => handleBuyFlash(item)}
                className="mt-3 inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-xl bg-flash px-3 text-xs font-extrabold text-flash-foreground transition-colors hover:bg-flash-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSoldOut ? "Habis Terjual" : "Serbu Sekarang"}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
