"use client";

import { useRouter } from "next/navigation";
import {
  DEVICE_BRANDS,
  findDeviceByModelId,
  getDeviceModelsByBrand,
} from "@/lib/accessories";
import { setSelectedDevice, useCaseVaultStore } from "@/lib/cart-store";

interface DeviceModelFilterProps {
  mode?: "navigate" | "controlled";
  brandValue?: string;
  modelValue?: string;
  onChange?: (next: { brand: string; modelId: string }) => void;
  title?: string;
  compact?: boolean;
}

export function DeviceModelFilter({
  mode = "navigate",
  brandValue,
  modelValue,
  onChange,
  title = "Pilih Merek & Tipe HP Anda",
  compact = false,
}: DeviceModelFilterProps) {
  const router = useRouter();
  const { selectedDevice } = useCaseVaultStore();

  const activeBrand =
    brandValue !== undefined ? brandValue : selectedDevice.brand || "Apple";
  const activeModelId =
    modelValue !== undefined ? modelValue : selectedDevice.modelId;

  const models = getDeviceModelsByBrand(activeBrand);
  const selectedMeta = activeModelId
    ? findDeviceByModelId(activeModelId)
    : undefined;

  const applySelection = (nextBrand: string, nextModelId: string) => {
    setSelectedDevice({ brand: nextBrand, modelId: nextModelId });
    if (onChange) {
      onChange({ brand: nextBrand, modelId: nextModelId });
    }
    if (mode === "navigate") {
      const params = new URLSearchParams();
      if (nextBrand) params.set("brand", nextBrand);
      if (nextModelId) params.set("model", nextModelId);
      router.push(`/produk?${params.toString()}`);
    }
  };

  return (
    <div
      className={`rounded-2xl border border-border bg-surface shadow-xs ${
        compact ? "p-3.5 sm:p-4" : "p-4 sm:p-5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
              <path d="M12 18h.01" />
            </svg>
          </span>
          <p className="text-sm font-bold text-foreground sm:text-base">
            {title}
          </p>
        </div>

        {selectedMeta ? (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
            <span>
              Aktif: {selectedMeta.brand} {selectedMeta.model.label}
            </span>
            <button
              type="button"
              onClick={() => applySelection("", "")}
              aria-label="Reset filter tipe HP"
              className="ml-0.5 inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full hover:bg-primary/20"
            >
              ×
            </button>
          </div>
        ) : (
          <span className="text-xs font-medium text-muted-foreground">
            SKU terkunci otomatis anti salah beli
          </span>
        )}
      </div>

      {/* Brand tabs */}
      <div
        className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar"
        role="tablist"
        aria-label="Filter merek HP"
      >
        {DEVICE_BRANDS.map((entry) => {
          const isActive =
            activeBrand.toLowerCase() === entry.brand.toLowerCase();
          return (
            <button
              key={entry.brand}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setSelectedDevice({ brand: entry.brand, modelId: "" });
                if (onChange) {
                  onChange({ brand: entry.brand, modelId: "" });
                }
              }}
              className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-muted/60 text-foreground hover:bg-muted"
              }`}
            >
              {entry.brand}
            </button>
          );
        })}
      </div>

      {/* Model chips */}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {models.map((model) => {
          const isSelected = activeModelId === model.id;
          return (
            <button
              key={model.id}
              type="button"
              onClick={() => applySelection(activeBrand, model.id)}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                isSelected
                  ? "border-primary bg-accent font-bold text-accent-foreground ring-1 ring-primary"
                  : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-muted"
              }`}
            >
              <span>{model.label}</span>
              <span className="ml-1.5 text-[10px] opacity-70">
                {model.port}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
