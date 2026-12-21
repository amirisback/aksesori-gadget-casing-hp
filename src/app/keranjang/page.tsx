import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CartClient } from "./cart-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getCurrentDictionary();
  return generatePageSeo({
    title: "Keranjang Belanja",
    description:
      "Periksa tipe HP, varian desain, SKU & gunakan voucher diskon sebelum checkout otomatis di CaseVault ID.",
    locale,
    pathname: "/keranjang",
    noIndex: true,
  });
}

export default function KeranjangPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          Keranjang Belanja
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Pastikan tipe HP dan varian casing sudah sesuai sebelum lanjut bayar.
        </p>
      </div>

      <CartClient />
    </div>
  );
}
