"use client";

import { useState } from "react";
import {
  CATEGORIES,
  filterProducts,
  getAllVariantDesignTags,
  type CatalogFilters,
} from "@/lib/accessories";
import { setSelectedDevice, useCaseVaultStore } from "@/lib/cart-store";
import { AccessoryCard } from "@/app/_components/accessory-card";
import { DeviceModelFilter } from "@/app/_components/device-model-filter";

interface CatalogClientProps {
  initialBrand: string;
  initialModel: string;
  initialCategory: string;
  initialQuery: string;
}

export function CatalogClient({
  initialBrand,
  initialModel,
  initialCategory,
  initialQuery,
}: CatalogClientProps) {
  const { selectedDevice } = useCaseVaultStore();
  const [brand, setBrand] = useState(initialBrand);
  const [modelId, setModelId] = useState(initialModel);
  const [category, setCategory] = useState(initialCategory);
  const [variant, setVariant] = useState("");
  const [search, setSearch] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState<number>(300000);
  const [promoOnly, setPromoOnly] = useState(false);
  const [readyOnly, setReadyOnly] = useState(true);
  const [sort, setSort] = useState<CatalogFilters["sort"]>("popular");

  const effectiveBrand = brand || selectedDevice.brand || "";
  const effectiveModelId = modelId || (brand ? "" : selectedDevice.modelId);

  const variantTags = getAllVariantDesignTags();

  const products = filterProducts({
    brand: effectiveBrand || undefined,
    modelId: effectiveModelId || undefined,
    category: category || undefined,
    variant: variant || undefined,
    search: search || undefined,
    maxPrice,
    promoOnly,
    readyOnly,
    sort,
  });

  const handleReset = () => {
    setBrand("");
    setModelId("");
    setCategory("");
    setVariant("");
    setSearch("");
    setMaxPrice(300000);
    setPromoOnly(false);
    setReadyOnly(true);
    setSort("popular");
    setSelectedDevice({ brand: "", modelId: "" });
  };

  return (
    <div className="space-y-6">
      {/* Device quick picker */}
      <DeviceModelFilter
        mode="controlled"
        brandValue={effectiveBrand || "Apple"}
        modelValue={effectiveModelId}
        onChange={({ brand: nextBrand, modelId: nextModelId }) => {
          setBrand(nextBrand);
          setModelId(nextModelId);
        }}
        title="Filter Kompatibilitas Merek & Tipe HP"
        compact
      />

      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
            category === ""
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-surface text-foreground hover:bg-muted"
          }`}
        >
          Semua Kategori
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              category === cat.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground hover:bg-muted"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Filter toolbar */}
      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 md:grid-cols-12 md:items-center">
        <div className="md:col-span-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama produk, fitur, atau SKU..."
            aria-label="Cari di katalog"
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none sm:text-sm"
          />
        </div>

        <div className="md:col-span-2">
          <select
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
            aria-label="Filter varian warna atau desain"
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">Semua Varian</option>
            {variantTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
            <span>Harga maks.</span>
            <span className="font-bold text-foreground">
              Rp{maxPrice.toLocaleString("id-ID")}
            </span>
          </label>
          <input
            type="range"
            min={35000}
            max={300000}
            step={5000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="mt-1 w-full accent-primary"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as CatalogFilters["sort"])
            }
            aria-label="Urutkan produk"
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
          >
            <option value="popular">Terlaris</option>
            <option value="price-asc">Harga Terendah</option>
            <option value="price-desc">Harga Tertinggi</option>
            <option value="discount">Diskon Terbesar</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 md:col-span-12">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={promoOnly}
                onChange={(e) => setPromoOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-flash"
              />
              <span>Sedang Promo / Flash Sale</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
              <input
                type="checkbox"
                checked={readyOnly}
                onChange={(e) => setReadyOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-primary"
              />
              <span>Ready Stock</span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-muted-foreground">
              {products.length} produk cocok
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer text-xs font-bold text-primary hover:underline"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Product grid */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-base font-bold text-foreground">
            Produk tidak ditemukan untuk kombinasi filter ini
          </p>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Coba longgarkan batas harga, hapus kata kunci, atau reset filter
            tipe HP.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <AccessoryCard
              key={product.id}
              product={product}
              preferredModelId={effectiveModelId || undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
