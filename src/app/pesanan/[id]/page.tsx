import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { OrderDetailClient } from "./order-detail-client";

interface OrderPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: OrderPageProps): Promise<Metadata> {
  const { id } = await params;
  const { locale } = await getCurrentDictionary();
  return generatePageSeo({
    title: `Invoice #${id}`,
    description:
      "Ringkasan invoice, instruksi pembayaran & status pesanan CaseVault ID.",
    locale,
    pathname: `/pesanan/${id}`,
    noIndex: true,
  });
}

export default async function OrderDetailPage({ params }: OrderPageProps) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <OrderDetailClient orderId={id} />
    </div>
  );
}
