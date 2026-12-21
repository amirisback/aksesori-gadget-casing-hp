import Link from "next/link";
import { BRAND_META, CATEGORIES } from "@/lib/accessories";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-14 border-t border-border bg-surface text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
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
                  <rect width="14" height="20" x="5" y="2" rx="3" />
                  <path d="M12 18h.01" />
                </svg>
              </span>
              <span className="text-base font-black tracking-tight">
                {BRAND_META.name}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {BRAND_META.tagline}. Garansi tukar baru 30 hari & proteksi SKU
              agar tidak salah pilih tipe HP.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {["QRIS", "BCA VA", "Mandiri VA", "GoPay", "J&T", "GoSend"].map(
                (badge) => (
                  <span
                    key={badge}
                    className="rounded-md border border-border bg-background px-2 py-0.5 text-[10px] font-bold text-muted-foreground"
                  >
                    {badge}
                  </span>
                )
              )}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
              Kategori
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/produk?category=${cat.slug}`}
                    className="transition-colors hover:text-primary"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
              Belanja Cepat
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/flash-sale"
                  className="font-semibold text-flash transition-opacity hover:opacity-80"
                >
                  Flash Sale Otomatis
                </Link>
              </li>
              <li>
                <Link
                  href="/bundling"
                  className="transition-colors hover:text-primary"
                >
                  Paket Bundling 3-in-1
                </Link>
              </li>
              <li>
                <Link
                  href="/produk"
                  className="transition-colors hover:text-primary"
                >
                  Semua Katalog & Filter HP
                </Link>
              </li>
              <li>
                <Link
                  href="/keranjang"
                  className="transition-colors hover:text-primary"
                >
                  Keranjang Belanja
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="transition-colors hover:text-primary"
                >
                  Checkout Otomatis
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & service hours */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
              Kontak & Jam Layanan
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li>
                <span className="font-semibold text-foreground">Jam CS: </span>
                {BRAND_META.serviceHours}
              </li>
              <li>
                <span className="font-semibold text-foreground">
                  Pengiriman:{" "}
                </span>
                {BRAND_META.cutoffHour}
              </li>
              <li>
                <span className="font-semibold text-foreground">WhatsApp: </span>
                <a
                  href={`https://wa.me/${BRAND_META.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  +{BRAND_META.whatsapp}
                </a>
              </li>
              <li>
                <span className="font-semibold text-foreground">Email: </span>
                {BRAND_META.email}
              </li>
              <li className="leading-relaxed">{BRAND_META.address}</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-center text-[11px] text-muted-foreground sm:flex-row sm:text-left">
          <p>© {year} CaseVault ID. Semua hak dilindungi.</p>
          <p>D2C Storefront PWA • Pembayaran simulasi untuk demo checkout</p>
        </div>
      </div>
    </footer>
  );
}
