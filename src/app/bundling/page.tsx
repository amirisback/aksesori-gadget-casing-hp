import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { BundlingClient } from "./bundling-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getCurrentDictionary();
  return generatePageSeo({
    title: "Paket Bundling 3-in-1",
    description:
      "Paket hemat Charger GaN + Kabel Braided + Casing MagSafe sesuai tipe HP Anda. Kalkulasi selisih hemat otomatis.",
    locale,
    pathname: "/bundling",
  });
}

export default function BundlingPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="space-y-1">
        <span className="inline-flex rounded-full bg-flash-soft px-2.5 py-0.5 text-[11px] font-extrabold text-flash">
          AOV Smart Pack • Hemat hingga 30%
        </span>
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          Paket Bundling Charger + Kabel + Case
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Solusi praktis anti ribet — port kabel & cutout casing dijamin cocok
          dengan tipe HP yang Anda pilih.
        </p>
      </div>

      <BundlingClient />
    </div>
  );
}
