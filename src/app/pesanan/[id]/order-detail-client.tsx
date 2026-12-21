"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatRupiah } from "@/lib/accessories";
import {
  updateOrderStatus,
  useCaseVaultStore,
  type OrderRecord,
} from "@/lib/cart-store";

interface OrderDetailClientProps {
  orderId: string;
}

const STATUS_STEPS: Array<{
  key: OrderRecord["status"];
  label: string;
  desc: string;
}> = [
  {
    key: "MENUNGGU_PEMBAYARAN",
    label: "Menunggu Bayar",
    desc: "Selesaikan pembayaran sesuai instruksi",
  },
  {
    key: "DIBAYAR",
    label: "Pembayaran Terverifikasi",
    desc: "Otomatis terkonfirmasi sistem",
  },
  {
    key: "DIPROSES",
    label: "Dikemas Gudang",
    desc: "Cek presisi SKU & tipe HP",
  },
  {
    key: "DIKIRIM",
    label: "Dalam Pengiriman",
    desc: "Kurir sedang menuju alamat Anda",
  },
];

export function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const { orders } = useCaseVaultStore();
  const [copied, setCopied] = useState(false);

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Invoice #{orderId}
        </p>
        <h1 className="mt-2 text-xl font-black text-foreground">
          Data pesanan belum ditemukan di perangkat ini
        </h1>
        <p className="mx-auto mt-2 max-w-md text-xs text-muted-foreground sm:text-sm">
          Karena checkout menggunakan penyimpanan simulasi lokal
          (localStorage), pastikan Anda membuka invoice dari browser yang sama
          saat checkout.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/produk"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground"
          >
            Belanja Sekarang
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background px-6 text-sm font-bold text-foreground"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const currentStepIdx = STATUS_STEPS.findIndex((s) => s.key === order.status);
  const formattedDate = new Date(order.createdAt).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header status banner */}
      <div className="rounded-3xl border border-primary/25 bg-surface p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-3 py-0.5 text-xs font-extrabold text-accent-foreground">
                #{order.id}
              </span>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
                  order.status === "MENUNGGU_PEMBAYARAN"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "bg-success-soft text-success"
                }`}
              >
                {STATUS_STEPS[currentStepIdx]?.label ?? order.status}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              {order.status === "MENUNGGU_PEMBAYARAN"
                ? "Pesanan Berhasil Dibuat!"
                : "Pembayaran Terkonfirmasi!"}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Dibuat pada {formattedDate} • Terima kasih, {order.customerName}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold text-muted-foreground">
              Total Tagihan
            </p>
            <p className="text-2xl font-black text-primary sm:text-3xl">
              {formatRupiah(order.total)}
            </p>
          </div>
        </div>

        {/* Status timeline */}
        <ol className="mt-6 grid gap-3 sm:grid-cols-4">
          {STATUS_STEPS.map((step, idx) => {
            const done = idx <= currentStepIdx;
            return (
              <li
                key={step.key}
                className={`rounded-xl border p-3 ${
                  done
                    ? "border-primary/40 bg-accent/50"
                    : "border-border bg-background opacity-60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-black ${
                      done
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {done ? "✓" : idx + 1}
                  </span>
                  <span className="text-xs font-bold text-foreground">
                    {step.label}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {step.desc}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Payment instruction card */}
        <section className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-foreground">
              Instruksi Pembayaran ({order.paymentGroup})
            </h2>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">
              {order.paymentName}
            </p>

            {order.paymentGroup === "QRIS" && (
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-border bg-white p-5 text-slate-900">
                {/* Clean simulated QR matrix */}
                <svg
                  viewBox="0 0 120 120"
                  className="h-44 w-44"
                  aria-label="Kode QRIS simulasi"
                >
                  <rect width="120" height="120" fill="#ffffff" />
                  <rect x="8" y="8" width="32" height="32" rx="4" fill="#0f172a" />
                  <rect x="14" y="14" width="20" height="20" rx="2" fill="#ffffff" />
                  <rect x="19" y="19" width="10" height="10" fill="#0f172a" />
                  <rect x="80" y="8" width="32" height="32" rx="4" fill="#0f172a" />
                  <rect x="86" y="14" width="20" height="20" rx="2" fill="#ffffff" />
                  <rect x="91" y="19" width="10" height="10" fill="#0f172a" />
                  <rect x="8" y="80" width="32" height="32" rx="4" fill="#0f172a" />
                  <rect x="14" y="86" width="20" height="20" rx="2" fill="#ffffff" />
                  <rect x="19" y="91" width="10" height="10" fill="#0f172a" />
                  <rect x="48" y="12" width="8" height="8" fill="#0f172a" />
                  <rect x="64" y="12" width="8" height="8" fill="#2563eb" />
                  <rect x="48" y="28" width="24" height="8" fill="#0f172a" />
                  <rect x="12" y="48" width="16" height="8" fill="#0f172a" />
                  <rect x="36" y="48" width="8" height="24" fill="#2563eb" />
                  <rect x="52" y="48" width="16" height="16" rx="3" fill="#e11d48" />
                  <rect x="76" y="48" width="8" height="16" fill="#0f172a" />
                  <rect x="92" y="48" width="20" height="8" fill="#0f172a" />
                  <rect x="12" y="64" width="16" height="8" fill="#0f172a" />
                  <rect x="52" y="72" width="24" height="8" fill="#0f172a" />
                  <rect x="84" y="72" width="28" height="8" fill="#0f172a" />
                  <rect x="48" y="88" width="16" height="24" fill="#0f172a" />
                  <rect x="72" y="88" width="16" height="8" fill="#2563eb" />
                  <rect x="96" y="88" width="16" height="24" fill="#0f172a" />
                  <rect x="72" y="104" width="16" height="8" fill="#0f172a" />
                </svg>
                <p className="mt-2 text-xs font-extrabold">
                  CASEVAULT ID — QRIS SIMULASI
                </p>
                <p className="font-mono text-[11px] text-slate-600">
                  NMID: {order.paymentCode}
                </p>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 py-3">
              <div>
                <p className="text-[11px] text-muted-foreground">
                  {order.paymentGroup === "VA"
                    ? "Nomor Virtual Account"
                    : "Kode Referensi Pembayaran"}
                </p>
                <p className="font-mono text-base font-black tracking-wide text-foreground">
                  {order.paymentCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(order.paymentCode)}
                className="cursor-pointer rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-bold text-primary hover:bg-muted"
              >
                {copied ? "Disalin!" : "Salin"}
              </button>
            </div>

            {order.status === "MENUNGGU_PEMBAYARAN" ? (
              <button
                type="button"
                onClick={() => updateOrderStatus(order.id, "DIBAYAR")}
                className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-success px-4 text-xs font-extrabold text-white transition-opacity hover:opacity-90 sm:text-sm"
              >
                Simulasikan Pembayaran Berhasil
              </button>
            ) : order.status === "DIBAYAR" ? (
              <button
                type="button"
                onClick={() => updateOrderStatus(order.id, "DIKIRIM")}
                className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-4 text-xs font-extrabold text-primary-foreground sm:text-sm"
              >
                Simulasikan Pesanan Dikirim
              </button>
            ) : (
              <div className="mt-4 rounded-xl bg-success-soft px-3.5 py-2.5 text-center text-xs font-bold text-success">
                Pesanan sedang diproses / dikirim!
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 text-xs">
            <h2 className="text-sm font-extrabold text-foreground">
              Alamat Pengiriman
            </h2>
            <p className="mt-2 font-bold text-foreground">
              {order.customerName} ({order.customerPhone})
            </p>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              {order.customerAddress}
            </p>
            <p className="mt-1 font-semibold text-foreground">
              Area: {order.cityLabel}
            </p>
            <p className="mt-2 border-t border-border pt-2 text-muted-foreground">
              Kurir: <strong>{order.shippingCourier}</strong> —{" "}
              {order.shippingEta}
            </p>
            {order.notes && (
              <p className="mt-1 text-muted-foreground">
                Catatan: {order.notes}
              </p>
            )}
          </div>
        </section>

        {/* Invoice item breakdown */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs lg:col-span-7">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-foreground">
            Rincian Produk & Tipe HP Terpilih
          </h2>

          <ul className="mt-4 space-y-3">
            {order.items.map((item) => (
              <li
                key={item.sku}
                className="flex gap-3 rounded-xl border border-border bg-background p-3"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  width={68}
                  height={68}
                  unoptimized
                  className="h-16 w-16 shrink-0 rounded-lg bg-muted object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-foreground">
                      {item.name}
                    </p>
                    <p className="shrink-0 text-sm font-black text-foreground">
                      {formatRupiah(item.unitPrice * item.qty)}
                    </p>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <span className="rounded bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-foreground">
                      {item.deviceBrand} {item.deviceModelLabel}
                    </span>
                    <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground">
                      {item.variantDesign}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                    SKU: {item.sku} • {item.qty}x{" "}
                    {formatRupiah(item.unitPrice)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal Produk</dt>
              <dd className="font-semibold text-foreground">
                {formatRupiah(order.subtotal)}
              </dd>
            </div>
            {order.voucherDiscount > 0 && (
              <div className="flex justify-between text-xs text-success">
                <dt>Voucher ({order.voucherCode})</dt>
                <dd className="font-bold">
                  −{formatRupiah(order.voucherDiscount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Ongkos Kirim</dt>
              <dd className="font-semibold text-foreground">
                {order.shippingCost === 0
                  ? "GRATIS"
                  : formatRupiah(order.shippingCost)}
              </dd>
            </div>
            {order.paymentFee > 0 && (
              <div className="flex justify-between text-xs">
                <dt className="text-muted-foreground">Biaya Layanan VA</dt>
                <dd className="font-semibold">
                  {formatRupiah(order.paymentFee)}
                </dd>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-3 text-base font-black">
              <dt>Total Pembayaran</dt>
              <dd className="text-primary">{formatRupiah(order.total)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/produk"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-primary px-5 text-xs font-extrabold text-primary-foreground hover:bg-primary-hover sm:text-sm"
            >
              Belanja Lagi
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background px-5 text-xs font-bold text-foreground hover:bg-muted sm:text-sm"
            >
              Beranda
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
