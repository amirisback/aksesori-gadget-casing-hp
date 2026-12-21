import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CheckoutClient } from "./checkout-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getCurrentDictionary();
  return generatePageSeo({
    title: "Checkout Kilat",
    description:
      "Hitung ongkir Instan/Same Day/Reguler otomatis & bayar cepat via QRIS, Virtual Account, atau E-Wallet di CaseVault ID.",
    locale,
    pathname: "/checkout",
    noIndex: true,
  });
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          Checkout Kilat
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Satu halaman ringkas tanpa antre chat. Pesanan diproses otomatis.
        </p>
      </div>

      <CheckoutClient />
    </div>
  );
}
