# Atomic Phases — CaseVault ID (Aksesori Gadget & Casing HP)

## Phase 1: Perencanaan, Design Tokens & Pembersihan Template
- Buat rencana atomic phase di `prompt_ai/plan/atomic-phases.md`.
- Hapus rute demo template (`src/app/demo-encryption/`) sesuai `GUIDELINE.md` sambil mempertahankan seluruh utilitas keamanan (`crypto.ts`, `obfuscator.ts`, `env.ts`, `rate-limiter.ts`, `security-guards.ts`, `sw.ts`, `proxy.ts`, `instrumentation.ts`).
- Perbarui `src/app/globals.css` dengan design tokens CaseVault ID (light: `#f8fafc` / `#ffffff` / `#0f172a` / `#2563eb` / `#e11d48`, dark: `#090d16` / `#0f172a` / `#3b82f6` / `#fb7185`).
- Perbarui `src/dictionaries/id.json` dan `src/dictionaries/en.json` dengan seluruh string storefront (mempertahankan key yang diuji `i18n.test.ts`).

## Phase 2: Data Layer, Aset SVG & Utilitas Inti
- Buat aset visual SVG produk lokal di `public/images/` (casing HP, charger GaN, kabel braided, tempered glass, powerbank, stand, bundling, hero showcase).
- Buat dataset JSON di `src/data/accessories.json` (5 kategori, 4 merek HP & 14 model HP, produk dengan varian & stok, bundling, flash sale schedule, tarif ongkir, voucher, payment methods, ulasan).
- Buat tipe & helper bisnis murni di `src/lib/accessories.ts` (SKU generator & matcher `deviceModel + variantDesign`, flash sale pricing & kuota, bundling savings calculator, shipping calculator, voucher validator, formatter Rupiah).
- Buat wrapper pixel tracker aman di `src/lib/pixel.ts` (`PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`).
- Buat store persisten `localStorage` berbasis `useSyncExternalStore` di `src/lib/cart-store.ts` (keranjang, device filter, claimed flash-sale quota, riwayat pesanan).

## Phase 3: Shared Components & Layout Global
- Buat shared components di `src/app/_components/`:
  - `theme-toggle.tsx`
  - `pixel-tracker.tsx`
  - `device-model-filter.tsx`
  - `flash-sale-banner.tsx` (countdown nyata bebas hydration mismatch)
  - `accessory-card.tsx`
  - `bundle-upsell-card.tsx`
  - `cart-drawer.tsx`
  - `shipping-calculator.tsx`
  - `site-header.tsx`
  - `site-footer.tsx`
- Perbarui `src/app/layout.tsx`, `src/app/manifest.ts`, `src/app/sitemap.ts`, dan `src/lib/seo.ts`.

## Phase 4: Implementasi 8 Halaman E-Commerce D2C
- `/` — Homepage (Hero + quick picker tipe HP, Flash Sale strip, kategori, bundling unggulan, produk terlaris, ulasan pembeli).
- `/produk` — Katalog produk dengan filter merek/tipe HP, kategori, varian, harga, promo/ready stock, sorting, pencarian.
- `/produk/[slug]` — Detail produk (galeri, selector tipe HP + desain/warna SKU akurat, upsell bundling, estimasi ongkir, sticky mobile CTA).
- `/flash-sale` — Daftar item Flash Sale dengan countdown nyata, harga coret, persen diskon, progress kuota stok.
- `/bundling` — Paket bundling `Charger + Kabel + Case` per tipe HP + kalkulasi selisih hemat.
- `/keranjang` — Keranjang lengkap dengan label tipe HP & varian anti salah beli, voucher, ringkasan total.
- `/checkout` — Checkout kilat mobile-first, hitung ongkir otomatis (`Instan`/`Same Day`/`Reguler`), simulasi pembayaran (`QRIS`/`VA`/`E-Wallet`).
- `/pesanan/[id]` — Invoice lengkap tipe HP terpilih, instruksi bayar, status pesanan, simulasi konfirmasi bayar.

## Phase 5: Testing, Audit Kualitas & Deployment Commit
- Tambahkan unit test `src/lib/__tests__/accessories.test.ts` (SKU device-model matching, flash sale pricing, bundling savings, voucher & shipping calculation).
- Jalankan verifikasi wajib: `bun run typecheck`, `bun run lint`, `bun test`, `bun run build`.
- Commit perubahan (`feat: build CaseVault ID gadget accessories storefront`) dan push ke `origin master`.
