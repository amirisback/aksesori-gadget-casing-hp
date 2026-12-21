import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllProducts, getProductBySlug } from "@/lib/accessories";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { ProductDetailClient } from "./product-detail-client";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getCurrentDictionary();
  const product = getProductBySlug(slug);
  if (!product) {
    return generatePageSeo({
      title: "Produk Tidak Ditemukan",
      description: "Produk tidak tersedia di CaseVault ID.",
      locale,
      pathname: `/produk/${slug}`,
      noIndex: true,
    });
  }
  return generatePageSeo({
    title: product.name,
    description: product.subtitle,
    locale,
    pathname: `/produk/${product.slug}`,
  });
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <ProductDetailClient product={product} />
    </div>
  );
}
