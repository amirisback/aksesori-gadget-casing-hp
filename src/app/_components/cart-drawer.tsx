"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import {
  FREE_REGULER_MIN_SUBTOTAL,
  formatRupiah,
} from "@/lib/accessories";
import {
  getCartTotals,
  removeCartItem,
  setCartDrawerOpen,
  updateCartItemQty,
  useCaseVaultStore,
} from "@/lib/cart-store";

export function CartDrawer() {
  const { cart, isDrawerOpen } = useCaseVaultStore();
  const totals = getCartTotals(cart);
  const freeShipRemaining = Math.max(
    0,
    FREE_REGULER_MIN_SUBTOTAL - totals.subtotal
  );
  const freeShipProgress = Math.min(
    100,
    Math.round((totals.subtotal / FREE_REGULER_MIN_SUBTOTAL) * 100)
  );

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCartDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isDrawerOpen]);

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Tutup keranjang"
        onClick={() => setCartDrawerOpen(false)}
        className="fixed inset-0 cursor-pointer bg-slate-950/60 backdrop-blur-[2px]"
      />

      {/* Drawer panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              Keranjang Belanja ({totals.itemCount})
            </h2>
            <p className="text-xs text-muted-foreground">
              Cek kembali tipe HP & varian sebelum checkout
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Tutup panel keranjang"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted"
          >
            ✕
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="border-b border-border bg-accent/60 px-5 py-2.5">
          <p className="text-xs font-semibold text-accent-foreground">
            {freeShipRemaining === 0
              ? "Gratis ongkir Reguler sudah aktif!"
              : `Tambah ${formatRupiah(freeShipRemaining)} lagi untuk gratis ongkir Reguler`}
          </p>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${freeShipProgress}%` }}
            />
          </div>
        </div>

        {/* Item list */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <svg
                  className="h-7 w-7"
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
              <p className="mt-4 text-sm font-bold text-foreground">
                Keranjang masih kosong
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Pilih tipe HP Anda terlebih dahulu supaya casing & kabel yang
                dipilih pasti presisi.
              </p>
              <Link
                href="/produk"
                onClick={() => setCartDrawerOpen(false)}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground hover:bg-primary-hover"
              >
                Mulai Belanja
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map((item) => (
                <li
                  key={item.sku}
                  className="flex gap-3 rounded-xl border border-border bg-background p-3"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={80}
                      height={80}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 text-xs font-bold text-foreground sm:text-sm">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.sku)}
                        aria-label={`Hapus ${item.name}`}
                        className="cursor-pointer text-xs text-muted-foreground hover:text-destructive"
                      >
                        Hapus
                      </button>
                    </div>

                    {/* Clear device & variant badge */}
                    <div className="mt-1 flex flex-wrap gap-1">
                      <span className="inline-flex rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground">
                        {item.deviceBrand} {item.deviceModelLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                        <span
                          className="h-2 w-2 rounded-full border border-border"
                          style={{ backgroundColor: item.colorHex }}
                        />
                        {item.variantDesign}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-foreground sm:text-sm">
                          {formatRupiah(item.unitPrice * item.qty)}
                        </p>
                        <p className="font-mono text-[10px] text-muted-foreground">
                          {item.sku}
                        </p>
                      </div>

                      <div className="inline-flex items-center rounded-lg border border-border bg-surface">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItemQty(item.sku, item.qty - 1)
                          }
                          aria-label="Kurangi jumlah"
                          className="h-7 w-7 cursor-pointer text-sm font-bold text-foreground hover:bg-muted"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItemQty(item.sku, item.qty + 1)
                          }
                          aria-label="Tambah jumlah"
                          className="h-7 w-7 cursor-pointer text-sm font-bold text-foreground hover:bg-muted"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-border bg-surface p-5">
            {totals.totalSavings > 0 && (
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-success">
                <span>Total hemat promo / bundling</span>
                <span>−{formatRupiah(totals.totalSavings)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-muted-foreground">
                Subtotal
              </span>
              <span className="text-lg font-black text-foreground">
                {formatRupiah(totals.subtotal)}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/keranjang"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background text-xs font-bold text-foreground transition-colors hover:bg-muted sm:text-sm"
              >
                Lihat Keranjang
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover sm:text-sm"
              >
                Checkout Kilat
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
