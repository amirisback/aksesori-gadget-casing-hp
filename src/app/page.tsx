import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  BUYER_REVIEWS,
  CATEGORIES,
  getAllBundles,
  getAllProducts,
} from "@/lib/accessories";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { AccessoryCard } from "./_components/accessory-card";
import { BundleUpsellCard } from "./_components/bundle-upsell-card";
import { DeviceModelFilter } from "./_components/device-model-filter";
import { FlashSaleBanner } from "./_components/flash-sale-banner";
import { FlashSaleGrid } from "./_components/flash-sale-grid";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.metadata.title,
    description: dict.metadata.description,
    locale,
    pathname: "/",
  });
}

export default function HomePage() {
  const bestSellers = getAllProducts()
    .filter((p) => p.isBestSeller)
    .slice(0, 4);
  const featuredBundles = getAllBundles().slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:space-y-12 sm:px-6 sm:py-8 lg:px-8">
      {/* Hero section */}
      <section className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="space-y-5 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
            <span className="h-2 w-2 rounded-full bg-success" />
            <span>Stok Siap Kirim • Checkout Otomatis 24 Jam</span>
          </div>

          <h1 className="text-3xl font-black leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Casing & Charger GaN Presisi untuk{" "}
            <span className="text-primary">Tipe HP Anda</span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Tidak perlu antre chat admin. Pilih merek & model HP, kunci SKU
            otomatis anti salah beli, nikmati bundling hemat & bayar instan via
            QRIS / Virtual Account / E-Wallet.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/produk"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-extrabold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
            >
              Belanja Sekarang
            </Link>
            <Link
              href="/flash-sale"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-flash/30 bg-flash-soft px-5 text-sm font-extrabold text-flash transition-colors hover:bg-flash hover:text-flash-foreground"
            >
              Cek Flash Sale
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-border pt-4">
            <div>
              <p className="text-lg font-black text-foreground sm:text-xl">
                34.000+
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                Order Terkirim
              </p>
            </div>
            <div>
              <p className="text-lg font-black text-foreground sm:text-xl">
                4.9 / 5
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                Rating Pembeli
              </p>
            </div>
            <div>
              <p className="text-lg font-black text-foreground sm:text-xl">
                30 Hari
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                Garansi Tukar
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-slate-900 shadow-lg">
            <Image
              src="/images/hero-showcase.webp"
              alt="Koleksi casing MagSafe dan charger GaN 65W CaseVault ID"
              width={800}
              height={600}
              unoptimized
              priority
              className="h-auto w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Quick device model selector */}
      <section aria-label="Filter cepat tipe HP">
        <DeviceModelFilter
          mode="navigate"
          title="Cari Cepat Berdasarkan Merek & Tipe HP"
        />
      </section>

      {/* Flash sale strip */}
      <section className="space-y-4">
        <FlashSaleBanner />
        <FlashSaleGrid limit={4} />
      </section>

      {/* Categories */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-black tracking-tight text-foreground sm:text-2xl">
              Kategori Populer
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Pilih kategori aksesori sesuai kebutuhan harian
            </p>
          </div>
          <Link
            href="/produk"
            className="text-xs font-bold text-primary hover:underline sm:text-sm"
          >
            Semua →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/produk?category=${category.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-border bg-card p-3 text-center transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="aspect-square w-24 overflow-hidden rounded-xl bg-muted sm:w-28">
                <Image
                  src={category.image}
                  alt={category.name}
                  width={160}
                  height={160}
                  unoptimized
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-foreground group-hover:text-primary">
                {category.name}
              </h3>
              <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Bundles */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">
              Lebih Hemat s.d. 30%
            </span>
            <h2 className="mt-1.5 text-xl font-black tracking-tight text-foreground sm:text-2xl">
              Paket Bundling (Charger + Kabel + Case)
            </h2>
          </div>
          <Link
            href="/bundling"
            className="text-xs font-bold text-primary hover:underline sm:text-sm"
          >
            Lihat 4 Paket →
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {featuredBundles.map((bundle) => (
            <BundleUpsellCard key={bundle.id} bundle={bundle} />
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-black tracking-tight text-foreground sm:text-2xl">
              Produk Terlaris Minggu Ini
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Stok real-time & siap kirim hari ini sebelum 17.00 WIB
            </p>
          </div>
          <Link
            href="/produk"
            className="text-xs font-bold text-primary hover:underline sm:text-sm"
          >
            Katalog Lengkap →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <AccessoryCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Buyer reviews */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-black tracking-tight text-foreground sm:text-2xl">
            Ulasan Pembeli Terverifikasi
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Pengalaman nyata pengguna iPhone, Samsung, Xiaomi & OPPO
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BUYER_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-500">
                  {"★".repeat(review.rating)}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {review.date}
                </span>
              </div>
              <p className="mt-2.5 flex-1 text-xs leading-relaxed text-foreground sm:text-sm">
                &ldquo;{review.comment}&rdquo;
              </p>
              <div className="mt-3 border-t border-border pt-2.5">
                <p className="text-xs font-bold text-foreground">
                  {review.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {review.device} • {review.product}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
