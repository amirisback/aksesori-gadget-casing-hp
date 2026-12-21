import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CatalogClient } from "./catalog-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getCurrentDictionary();
  return generatePageSeo({
    title: "Katalog Produk",
    description:
      "Jelajahi casing MagSafe, charger GaN, kabel braided 100W, tempered glass 9H & powerbank. Filter instan berdasarkan merek & tipe HP.",
    locale,
    pathname: "/produk",
  });
}

interface ProdukPageProps {
  searchParams: Promise<{
    brand?: string;
    model?: string;
    category?: string;
    q?: string;
  }>;
}

export default async function ProdukPage({ searchParams }: ProdukPageProps) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          Katalog Aksesori & Casing HP
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Pilih tipe HP agar SKU casing, tempered glass, dan kabel otomatis
          presisi sebelum masuk keranjang.
        </p>
      </div>

      <CatalogClient
        initialBrand={params.brand ?? ""}
        initialModel={params.model ?? ""}
        initialCategory={params.category ?? ""}
        initialQuery={params.q ?? ""}
      />
    </div>
  );
}
