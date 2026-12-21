"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  PAYMENT_METHODS,
  SHIPPING_ZONES,
  calculateShippingQuotes,
  evaluateVoucher,
  formatRupiah,
  generateOrderId,
  generatePaymentCode,
  type ShippingMethodId,
} from "@/lib/accessories";
import {
  clearCart,
  getCartTotals,
  saveOrder,
  setAppliedVoucherCode,
  useCaseVaultStore,
  type OrderRecord,
} from "@/lib/cart-store";
import { trackPixelEvent } from "@/lib/pixel";

export function CheckoutClient() {
  const router = useRouter();
  const { cart, appliedVoucherCode } = useCaseVaultStore();
  const totals = getCartTotals(cart);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [zoneId, setZoneId] = useState(SHIPPING_ZONES[0]?.id ?? "jabodetabek");
  const [shippingMethodId, setShippingMethodId] =
    useState<ShippingMethodId>("reguler");
  const [paymentMethodId, setPaymentMethodId] = useState(
    PAYMENT_METHODS[0]?.id ?? "qris"
  );
  const [voucherInput, setVoucherInput] = useState(appliedVoucherCode);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const quotes = calculateShippingQuotes({
    zoneId,
    subtotal: totals.subtotal,
    totalWeightGram: totals.totalWeightGram || 150,
  });

  const selectedQuote =
    quotes.find((q) => q.method.id === shippingMethodId) ?? quotes[0];

  const selectedPayment =
    PAYMENT_METHODS.find((m) => m.id === paymentMethodId) ?? PAYMENT_METHODS[0];

  const voucherEval = appliedVoucherCode
    ? evaluateVoucher(appliedVoucherCode, totals.subtotal)
    : null;
  const voucherDiscount = voucherEval?.valid ? voucherEval.discount : 0;

  const grandTotal = Math.max(
    0,
    totals.subtotal -
      voucherDiscount +
      (selectedQuote?.cost ?? 0) +
      (selectedPayment?.fee ?? 0)
  );

  useEffect(() => {
    if (cart.length > 0) {
      trackPixelEvent("InitiateCheckout", {
        value: totals.subtotal,
        numItems: totals.itemCount,
        contentIds: cart.map((c) => c.sku),
      });
    }
  }, [cart, totals.itemCount, totals.subtotal]);

  const handleApplyVoucher = () => {
    const res = evaluateVoucher(voucherInput, totals.subtotal);
    if (res.valid) {
      setAppliedVoucherCode(res.code);
      setErrorMsg("");
    } else {
      setAppliedVoucherCode("");
      setErrorMsg(res.message);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setErrorMsg("Lengkapi nama penerima, nomor WhatsApp, dan alamat pengiriman.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const orderId = generateOrderId();
    const zone =
      SHIPPING_ZONES.find((z) => z.id === zoneId) ?? SHIPPING_ZONES[0];

    const order: OrderRecord = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: "MENUNGGU_PEMBAYARAN",
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      cityLabel: zone.label,
      zoneId: zone.id,
      notes: notes.trim(),
      shippingMethodId: selectedQuote.method.id,
      shippingCourier: `${selectedQuote.method.name} (${selectedQuote.method.courier})`,
      shippingEta: selectedQuote.eta,
      shippingCost: selectedQuote.cost,
      paymentMethodId: selectedPayment.id,
      paymentGroup: selectedPayment.group,
      paymentName: selectedPayment.name,
      paymentFee: selectedPayment.fee,
      paymentCode: generatePaymentCode(selectedPayment.id, orderId),
      voucherCode: voucherEval?.valid ? voucherEval.code : "",
      voucherDiscount,
      subtotal: totals.subtotal,
      total: grandTotal,
      items: cart,
    };

    saveOrder(order);

    trackPixelEvent("Purchase", {
      orderId,
      value: grandTotal,
      numItems: totals.itemCount,
      contentIds: cart.map((c) => c.sku),
      items: cart.map((c) => ({
        sku: c.sku,
        name: c.name,
        category: c.categoryId,
        deviceModel: c.deviceModelLabel,
        variantDesign: c.variantDesign,
        price: c.unitPrice,
        qty: c.qty,
      })),
    });

    clearCart();
    router.push(`/pesanan/${orderId}`);
  };

  if (cart.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
        <p className="text-lg font-extrabold text-foreground">
          Belum ada produk untuk di-checkout
        </p>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          Tambahkan casing HP, charger GaN, atau paket bundling terlebih dahulu.
        </p>
        <Link
          href="/produk"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground"
        >
          Ke Katalog Produk
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
      {/* Left: Form sections */}
      <div className="space-y-5 lg:col-span-7">
        {/* Recipient */}
        <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-foreground">
            1. Data Penerima & Alamat
          </h2>
          <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="checkout-name"
                className="block text-xs font-semibold text-foreground"
              >
                Nama Lengkap *
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Raka Pratama"
                className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>
            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-semibold text-foreground"
              >
                Nomor WhatsApp *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-address"
                className="block text-xs font-semibold text-foreground"
              >
                Alamat Lengkap (Jalan, No. Rumah, Kecamatan) *
              </label>
              <textarea
                id="checkout-address"
                rows={3}
                required
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Jl. Kemanggisan Raya No. 18, Palmerah, Jakarta Barat"
                className="mt-1 w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="checkout-notes"
                className="block text-xs font-semibold text-foreground"
              >
                Catatan Pesanan (Opsional)
              </label>
              <input
                id="checkout-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Titip di pos satpam / bungkus bubble tebal"
                className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-xs text-foreground focus:border-primary focus:outline-none sm:text-sm"
              />
            </div>
          </div>
        </section>

        {/* Shipping */}
        <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-foreground">
            2. Area & Metode Pengiriman
          </h2>

          <div className="mt-3">
            <label
              htmlFor="checkout-zone"
              className="block text-xs font-semibold text-foreground"
            >
              Zona Pengiriman
            </label>
            <select
              id="checkout-zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold text-foreground focus:border-primary focus:outline-none"
            >
              {SHIPPING_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 space-y-2">
            {quotes.map((quote) => {
              const active = selectedQuote.method.id === quote.method.id;
              return (
                <label
                  key={quote.method.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                    active
                      ? "border-primary bg-accent/60 ring-1 ring-primary"
                      : "border-border bg-background hover:bg-muted/60"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={quote.method.id}
                      checked={active}
                      onChange={() => setShippingMethodId(quote.method.id)}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {quote.method.name}{" "}
                        <span className="text-xs font-medium text-muted-foreground">
                          • {quote.method.courier}
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {quote.eta}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {quote.isFree ? (
                      <>
                        <p className="text-xs font-black text-success">
                          GRATIS
                        </p>
                        <p className="text-[10px] text-muted-foreground line-through">
                          {formatRupiah(quote.originalCost)}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm font-black text-foreground">
                        {formatRupiah(quote.cost)}
                      </p>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* Payment */}
        <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-foreground">
              3. Metode Pembayaran Otomatis (Simulasi)
            </h2>
            <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
              Demo Payment Gateway
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {PAYMENT_METHODS.map((method) => {
              const active = method.id === selectedPayment.id;
              return (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                    active
                      ? "border-primary bg-accent/60 ring-1 ring-primary"
                      : "border-border bg-background hover:bg-muted/60"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={active}
                      onChange={() => setPaymentMethodId(method.id)}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-primary">
                          {method.group}
                        </span>
                        <span className="text-sm font-bold text-foreground">
                          {method.name}
                        </span>
                        {method.badge && (
                          <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-bold text-success">
                            {method.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {method.eta}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-foreground">
                    {method.fee === 0 ? "Gratis" : `+${formatRupiah(method.fee)}`}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right: Summary & Submit */}
      <aside className="space-y-4 lg:col-span-5">
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 lg:sticky lg:top-24">
          <h2 className="text-base font-extrabold text-foreground">
            Ringkasan Pesanan ({totals.itemCount} item)
          </h2>

          <ul className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {cart.map((item) => (
              <li
                key={item.sku}
                className="flex gap-3 rounded-xl border border-border bg-background p-2.5"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  width={56}
                  height={56}
                  unoptimized
                  className="h-14 w-14 shrink-0 rounded-lg bg-muted object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-xs font-bold text-foreground">
                    {item.name}
                  </p>
                  <p className="text-[11px] font-semibold text-primary">
                    {item.deviceBrand} {item.deviceModelLabel} •{" "}
                    {item.variantDesign}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">
                      {item.qty}x {formatRupiah(item.unitPrice)}
                    </span>
                    <span className="font-bold text-foreground">
                      {formatRupiah(item.unitPrice * item.qty)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Inline voucher */}
          <div className="mt-4 flex gap-2 border-t border-border pt-4">
            <input
              type="text"
              value={voucherInput}
              onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
              placeholder="Kode voucher"
              aria-label="Kode voucher"
              className="h-9 flex-1 rounded-lg border border-input bg-background px-3 font-mono text-xs font-bold uppercase"
            />
            <button
              type="button"
              onClick={handleApplyVoucher}
              className="h-9 cursor-pointer rounded-lg border border-border bg-muted px-3 text-xs font-bold text-foreground hover:bg-secondary"
            >
              Pakai
            </button>
          </div>

          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal Produk</dt>
              <dd className="font-semibold text-foreground">
                {formatRupiah(totals.subtotal)}
              </dd>
            </div>
            {voucherDiscount > 0 && (
              <div className="flex justify-between text-xs text-success">
                <dt>Diskon Voucher ({voucherEval?.code})</dt>
                <dd className="font-bold">−{formatRupiah(voucherDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                Ongkir ({selectedQuote.method.name})
              </dt>
              <dd className="font-semibold text-foreground">
                {selectedQuote.isFree
                  ? "GRATIS"
                  : formatRupiah(selectedQuote.cost)}
              </dd>
            </div>
            {selectedPayment.fee > 0 && (
              <div className="flex justify-between text-xs">
                <dt className="text-muted-foreground">Biaya Layanan VA</dt>
                <dd className="font-semibold">
                  {formatRupiah(selectedPayment.fee)}
                </dd>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-3 text-lg font-black">
              <dt>Total Bayar</dt>
              <dd className="text-primary">{formatRupiah(grandTotal)}</dd>
            </div>
          </dl>

          {errorMsg && (
            <p
              className="mt-3 rounded-xl bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive"
              role="alert"
            >
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {submitting
              ? "Membuat Pesanan..."
              : `Bayar Sekarang • ${formatRupiah(grandTotal)}`}
          </button>

          <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
            Transaksi ini adalah simulasi D2C checkout otomatis. Tidak ada dana
            nyata yang dipotong.
          </p>
        </div>
      </aside>
    </form>
  );
}
