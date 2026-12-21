"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { findDeviceByModelId } from "@/lib/accessories";
import {
  getCartTotals,
  setCartDrawerOpen,
  useCaseVaultStore,
} from "@/lib/cart-store";
import { ThemeToggle } from "./theme-toggle";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Katalog" },
  { href: "/flash-sale", label: "Flash Sale", isFlash: true },
  { href: "/bundling", label: "Bundling" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, selectedDevice } = useCaseVaultStore();
  const { itemCount } = getCartTotals(cart);
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeDevice = selectedDevice.modelId
    ? findDeviceByModelId(selectedDevice.modelId)
    : undefined;

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    if (selectedDevice.brand) params.set("brand", selectedDevice.brand);
    if (selectedDevice.modelId) params.set("model", selectedDevice.modelId);
    setMobileMenuOpen(false);
    router.push(`/produk${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <>
      {/* Top announcement bar */}
      <div className="bg-slate-900 px-4 py-1.5 text-center text-[11px] font-medium text-slate-100 dark:bg-primary/20 dark:text-blue-200 sm:text-xs">
        Gratis Ongkir Reguler min. Rp250.000 • Order sebelum 17.00 WIB dikirim
        hari yang sama • Kode Voucher:{" "}
        <span className="font-mono font-bold text-amber-300">CASEHEMAT10</span>
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo & mobile menu button */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Buka menu navigasi"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground md:hidden"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {mobileMenuOpen ? (
                  <path d="M18 6 6 18M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            <Link
              href="/"
              className="flex items-center gap-2 text-foreground transition-opacity hover:opacity-90"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="14" height="20" x="5" y="2" rx="3" />
                  <path d="M12 18h.01" />
                  <path d="M9 7h6" />
                </svg>
              </span>
              <div className="leading-tight">
                <span className="block text-sm font-black tracking-tight sm:text-base">
                  CaseVault <span className="text-primary">ID</span>
                </span>
                <span className="hidden text-[10px] font-medium text-muted-foreground sm:block">
                  Aksesori Gadget & Casing
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop navigation */}
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Navigasi utama"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? link.isFlash
                        ? "bg-flash-soft text-flash"
                        : "bg-accent text-accent-foreground"
                      : link.isFlash
                        ? "text-flash hover:bg-flash-soft/70"
                        : "text-foreground/80 hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {link.isFlash && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-flash"
                      aria-hidden="true"
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Search bar (desktop) */}
          <form
            onSubmit={handleSearch}
            className="hidden max-w-xs flex-1 items-center lg:flex"
            role="search"
          >
            <div className="relative w-full">
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Cari casing, GaN 65W, kabel..."
                aria-label="Cari produk"
                className="h-9 w-full rounded-full border border-input bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
              <svg
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {activeDevice && (
              <Link
                href={`/produk?brand=${encodeURIComponent(activeDevice.brand)}&model=${encodeURIComponent(activeDevice.model.id)}`}
                className="hidden items-center gap-1 rounded-full border border-primary/30 bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground xl:inline-flex"
              >
                <span>{activeDevice.model.label}</span>
              </Link>
            )}

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Buka keranjang (${itemCount} item)`}
              className="relative inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover sm:px-3.5"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
              </svg>
              <span className="hidden sm:inline">Keranjang</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-black tabular-nums text-primary">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-surface px-4 pb-4 pt-3 md:hidden">
            <form onSubmit={handleSearch} className="mb-3 flex gap-2">
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Cari casing, charger GaN, kabel..."
                aria-label="Cari produk"
                className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground"
              >
                Cari
              </button>
            </form>
            <nav className="grid grid-cols-2 gap-2" aria-label="Menu mobile">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl border px-3 py-2.5 text-center text-sm font-bold ${
                    link.isFlash
                      ? "border-flash/30 bg-flash-soft text-flash"
                      : "border-border bg-background text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/keranjang"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-border bg-background px-3 py-2.5 text-center text-sm font-bold text-foreground"
              >
                Keranjang ({itemCount})
              </Link>
              <Link
                href="/checkout"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-primary px-3 py-2.5 text-center text-sm font-bold text-primary-foreground"
              >
                Checkout
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
