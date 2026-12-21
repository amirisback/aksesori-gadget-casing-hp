"use client";

import { useState } from "react";
import {
  SHIPPING_ZONES,
  calculateShippingQuotes,
  formatRupiah,
} from "@/lib/accessories";

interface ShippingCalculatorProps {
  subtotal: number;
  totalWeightGram?: number;
  title?: string;
}

export function ShippingCalculator({
  subtotal,
  totalWeightGram = 150,
  title = "Estimasi Ongkir Cepat",
}: ShippingCalculatorProps) {
  const [zoneId, setZoneId] = useState(SHIPPING_ZONES[0]?.id ?? "jabodetabek");

  const quotes = calculateShippingQuotes({
    zoneId,
    subtotal,
    totalWeightGram,
  });

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-foreground">{title}</p>
        <span className="text-[11px] font-medium text-muted-foreground">
          Berat est. {totalWeightGram}g
        </span>
      </div>

      <label
        htmlFor="shipping-zone-select"
        className="mt-3 block text-xs font-medium text-muted-foreground"
      >
        Area tujuan pengiriman
      </label>
      <select
        id="shipping-zone-select"
        value={zoneId}
        onChange={(e) => setZoneId(e.target.value)}
        className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 sm:text-sm"
      >
        {SHIPPING_ZONES.map((zone) => (
          <option key={zone.id} value={zone.id}>
            {zone.label}
          </option>
        ))}
      </select>

      <div className="mt-3 space-y-2">
        {quotes.map((quote) => (
          <div
            key={quote.method.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground">
                {quote.method.name}{" "}
                <span className="font-normal text-muted-foreground">
                  • {quote.method.courier}
                </span>
              </p>
              <p className="text-[11px] text-muted-foreground">{quote.eta}</p>
            </div>
            <div className="shrink-0 text-right">
              {quote.isFree ? (
                <>
                  <p className="text-xs font-extrabold text-success">GRATIS</p>
                  <p className="text-[10px] text-muted-foreground line-through">
                    {formatRupiah(quote.originalCost)}
                  </p>
                </>
              ) : (
                <p className="text-xs font-extrabold text-foreground">
                  {formatRupiah(quote.cost)}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
