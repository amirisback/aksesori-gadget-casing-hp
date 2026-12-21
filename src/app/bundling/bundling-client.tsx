"use client";

import { useState } from "react";
import { getAllBundles } from "@/lib/accessories";
import { useCaseVaultStore } from "@/lib/cart-store";
import { BundleUpsellCard } from "@/app/_components/bundle-upsell-card";
import { DeviceModelFilter } from "@/app/_components/device-model-filter";

export function BundlingClient() {
  const { selectedDevice } = useCaseVaultStore();
  const [brand, setBrand] = useState("");
  const [modelId, setModelId] = useState("");

  const effectiveBrand = brand || selectedDevice.brand || "Apple";
  const effectiveModelId = modelId || (brand ? "" : selectedDevice.modelId);

  const allBundles = getAllBundles();
  const filteredBundles = effectiveModelId
    ? allBundles.filter((b) => b.compatibleModels.includes(effectiveModelId))
    : allBundles;

  return (
    <div className="space-y-6">
      <DeviceModelFilter
        mode="controlled"
        brandValue={effectiveBrand}
        modelValue={effectiveModelId}
        onChange={({ brand: nextBrand, modelId: nextModelId }) => {
          setBrand(nextBrand);
          setModelId(nextModelId);
        }}
        title="Sesuaikan Paket Bundling dengan Tipe HP Anda"
        compact
      />

      {filteredBundles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm font-bold text-foreground">
            Belum ada paket khusus untuk tipe HP ini. Menampilkan semua paket
            populer:
          </p>
          <div className="mt-6 grid gap-4 text-left lg:grid-cols-2">
            {allBundles.map((bundle) => (
              <BundleUpsellCard key={bundle.id} bundle={bundle} />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredBundles.map((bundle) => (
            <BundleUpsellCard
              key={bundle.id}
              bundle={bundle}
              preferredModelId={effectiveModelId || undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
