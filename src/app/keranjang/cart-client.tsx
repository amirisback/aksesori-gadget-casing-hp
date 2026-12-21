"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  VOUCHERS,
  evaluateVoucher,
  formatRupiah,
} from "@/lib/accessories";
import {
  clearCart,
  getCartTotals,
  removeCartItem,
  setAppliedVoucherCode,
  updateCartItemQty,
  useCaseVaultStore,
} from "@/lib/cart-store";

export function CartClient() {
  const { cart, appliedVoucherCode } = useCaseVaultStore();
  const [voucherInput, setVoucherInput] = useState(appliedVoucherCode);
  const [voucherFeedback, setVoucherFeedback] = useState<string>("");

  const totals = getCartTotals(cart);
  const activeVoucher = appliedVoucherCode
    ? evaluateVoucher(appliedVoucherCode, totals.subtotal)
    : null;
  const discount = activeVoucher?.valid ? activeVoucher.discount : 0;
  const estimatedTotal = Math.max(0, totals.subtotal - discount);

  const handleApplyVoucher = (codeOverride?: string) => {
    const candidate = (codeOverride ?? voucherInput).trim().toUpperCase();
    const result = evaluateVoucher(candidate, totals.subtotal);
    setVoucherFeedback(result.message);
    if (result.valid) {
      setVoucherInput(result.code);
      setAppliedVoucherCode(result.code);
    } else {
      setAppliedVoucherCode("");
    }
  };

  if (cart.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center sm:p-14">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <svg
            className="h-8 w-8"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-extrabold text-foreground">
          Keranjang Anda Masih Kosong
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground sm:text-sm">
          Pilih tipe HP di katalog atau ambil paket bundling hemat untuk
          langsung checkout tanpa antre chat.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/produk"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground hover:bg-primary-hover"
          >
            Jelajahi Katalog
          </Link>
          <Link
            href="/bundling"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background px-6 text-sm font-bold text-foreground hover:bg-muted"
          >
            Lihat Paket Bundling
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Cart items */}
      <div className="space-y-3 lg:col-span-8">
        <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
          <span>
            Mohon periksa kembali label <strong>Tipe HP & Varian</strong> pada
            setiap item agar tidak salah beli.
          </span>
          <button
            type="button"
            onClick={clearCart}
            className="shrink-0 cursor-pointer font-bold underline"
          >
            Kosongkan
          </button>
        </div>

        <ul className="space-y-3">
          {cart.map((item) => (
            <li
              key={item.sku}
              className="flex gap-3.5 rounded-2xl border border-border bg-surface p-3.5 shadow-xs sm:gap-4 sm:p-4"
            >
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:h-28 sm:w-28">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={120}
                  height={120}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={
                        item.isBundle ? "/bundling" : `/produk/${item.slug}`
                      }
                      className="text-sm font-extrabold text-foreground hover:text-primary sm:text-base"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      SKU: {item.sku}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCartItem(item.sku)}
                    aria-label={`Hapus ${item.name}`}
                    className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    Hapus
                  </button>
                </div>

                {/* Device & Variant badges */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">
                    HP: {item.deviceBrand} {item.deviceModelLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-border"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    {item.variantDesign}
                  </span>
                  {item.isFlashSale && (
                    <span className="rounded-md bg-flash px-2 py-0.5 text-[11px] font-bold text-flash-foreground">
                      Flash Sale
                    </span>
                  )}
                  {item.isBundle && (
                    <span className="rounded-md bg-success-soft px-2 py-0.5 text-[11px] font-bold text-success">
                      Bundling 3-in-1
                    </span>
                  )}
                </div>

                {item.bundleItemsSummary && (
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    Isi: {item.bundleItemsSummary.join(" + ")}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-black text-foreground">
                      {formatRupiah(item.unitPrice * item.qty)}
                    </p>
                    {item.originalPrice > item.unitPrice && (
                      <p className="text-[11px] text-muted-foreground line-through">
                        {formatRupiah(item.originalPrice * item.qty)}
                      </p>
                    )}
                  </div>

                  <div className="inline-flex items-center rounded-xl border border-border bg-background">
                    <button
                      type="button"
                      onClick={() => updateCartItemQty(item.sku, item.qty - 1)}
                      aria-label="Kurangi jumlah"
                      className="h-9 w-9 cursor-pointer text-base font-bold hover:bg-muted"
                    >
                      −
                    </button>
                    <span className="min-w-9 text-center text-sm font-bold tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartItemQty(item.sku, item.qty + 1)}
                      aria-label="Tambah jumlah"
                      className="h-9 w-9 cursor-pointer text-base font-bold hover:bg-muted"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Summary sidebar */}
      <aside className="space-y-4 lg:col-span-4">
        {/* Voucher box */}
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-xs">
          <h2 className="text-sm font-extrabold text-foreground">
            Kode Voucher Diskon
          </h2>
          <div className="mt-2.5 flex gap-2">
            <input
              type="text"
              value={voucherInput}
              onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
              placeholder="Contoh: CASEHEMAT10"
              aria-label="Masukkan kode voucher"
              className="h-10 flex-1 rounded-xl border border-input bg-background px-3 font-mono text-xs font-bold uppercase text-foreground focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleApplyVoucher()}
              className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground hover:bg-primary-hover"
            >
              Pakai
            </button>
          </div>
          {voucherFeedback && (
            <p
              className={`mt-2 text-xs font-semibold ${
                activeVoucher?.valid ? "text-success" : "text-destructive"
              }`}
            >
              {voucherFeedback}
            </p>
          )}

          <div className="mt-3 space-y-1.5">
            {VOUCHERS.map((v) => (
              <button
                key={v.code}
                type="button"
                onClick={() => handleApplyVoucher(v.code)}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-dashed border-border bg-background px-2.5 py-1.5 text-left text-[11px] transition-colors hover:border-primary"
              >
                <span className="font-mono font-bold text-primary">
                  {v.code}
                </span>
                <span className="text-muted-foreground">{v.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Order summary */}
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
          <h2 className="text-base font-extrabold text-foreground">
            Ringkasan Belanja
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                Subtotal ({totals.itemCount} item)
              </dt>
              <dd className="font-bold text-foreground">
                {formatRupiah(totals.subtotal)}
              </dd>
            </div>
            {totals.totalSavings > 0 && (
              <div className="flex justify-between text-xs text-success">
                <dt>Hemat promo / bundling</dt>
                <dd className="font-bold">
                  −{formatRupiah(totals.totalSavings)}
                </dd>
              </div>
            )}
            {discount > 0 && (
              <div className="flex justify-between text-xs text-success">
                <dt>Voucher ({activeVoucher?.code})</dt>
                <dd className="font-bold">−{formatRupiah(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-xs text-muted-foreground">
              <dt>Estimasi Berat</dt>
              <dd>{totals.totalWeightGram} gram</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-black">
              <dt>Total Sementara</dt>
              <dd className="text-primary">{formatRupiah(estimatedTotal)}</dd>
            </div>
          </dl>

          <p className="mt-2 text-[11px] text-muted-foreground">
            Ongkir Instan / Same Day / Reguler dihitung otomatis pada halaman
            Checkout.
          </p>

          <Link
            href="/checkout"
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
          >
            Lanjut ke Checkout Kilat →
          </Link>
        </div>
      </aside>
    </div>
  );
}
