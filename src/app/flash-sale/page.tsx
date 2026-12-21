import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { FlashSaleBanner } from "@/app/_components/flash-sale-banner";
import { FlashSaleGrid } from "@/app/_components/flash-sale-grid";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getCurrentDictionary();
  return generatePageSeo({
    title: "Flash Sale Otomatis",
    description:
      "Promo kilat casing HP, charger GaN 65W, kabel braided & tempered glass 9H. Harga coret, diskon besar & kuota stok real-time.",
    locale,
    pathname: "/flash-sale",
  });
}

export default function FlashSalePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          Flash Sale Otomatis Hari Ini
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Harga otomatis kembali normal saat hitung mundur selesai atau kuota
          terjual habis.
        </p>
      </div>

      <FlashSaleBanner showCta={false} />

      <FlashSaleGrid />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
        <div>
          <p className="text-sm font-extrabold text-foreground">
            Mau lebih hemat dari harga Flash Sale?
          </p>
          <p className="text-xs text-muted-foreground">
            Ambil paket bundling 3-in-1 (Case + Charger GaN + Kabel) sekaligus.
          </p>
        </div>
        <Link
          href="/bundling"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground hover:bg-primary-hover sm:text-sm"
        >
          Lihat Paket Bundling
        </Link>
      </div>
    </div>
  );
}
