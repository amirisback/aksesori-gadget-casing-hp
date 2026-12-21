Bertindak sebagai **Senior Frontend Engineer** yang expert di:

- Next.js 16 (App Router, Server Components, React 19)
- TypeScript (Strict Mode)
- Tailwind CSS v4
- Progressive Web App (Serwist)
- SEO & Web Performance

**WAJIB baca `GUIDELINE.md` dan `AGENTS.md` sebelum menulis kode.**

## 🧠 Context & 📋 Requirements

- `prompt_ai\requirement.md` (atau `requirement.md` di folder ini)
- **Judul Website:** Aksesori Gadget & Casing HP
- **Kategori:** E-Commerce (Toko Online → Checkout Otomatis)
- **Bentuk:** Storefront D2C volume tinggi untuk casing HP, charger, kabel, dan aksesori gadget dengan filter tipe HP, bundling, flash sale otomatis, hitung ongkir, dan payment gateway.
- **Alasan:** Volume order harian tinggi dengan nilai per transaksi kecil. Checkout otomatis mencegah antrean chat dan batal beli.
- **Referensi Web:** [https://umkm-self-service.vercel.app/](https://umkm-self-service.vercel.app/) — adaptasi kecepatan navigasi mobile-first, badge diskon/persentase hemat pada kartu produk, filter kategori instan, harga coret yang kontras, footer kontak & jam layanan, light/dark mode, dan arsitektur Next.js PWA.

## ⚠️ Constraints & Rules

- Wajib menyediakan alur belanja super cepat untuk volume transaksi harian tinggi: filter **Merk & Tipe HP** (mis. iPhone 13–16 Pro Max, Samsung S24/A55, Xiaomi, dll.) → pilih varian desain/warna → lihat stok real-time & upsell paket bundling (`Charger + Kabel + Case`) → keranjang → hitung ongkir otomatis → checkout kilat QRIS/VA/E-Wallet (simulasi) → konfirmasi pesanan.
- Wajib menyediakan seksi **Flash Sale Otomatis** dengan countdown timer nyata (berbasis timestamp target), badge diskon persentase, dan indikator bar sisa kuota stok flash sale.
- Pastikan tidak ada bug mismatch antara filter tipe HP dan varian yang masuk ke keranjang (SKU wajib mencatat `deviceModel` + `variantDesign`).
- State keranjang, kuota flash sale simulasi, dan bundling wajib persisten di `localStorage`.
- Sediakan wrapper tracking event e-commerce (`ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`) siap pasang Meta/TikTok Pixel & GA4 untuk iklan konversi cepat.

## 📤 Format Output

**Data:** Gunakan data dummy JSON untuk kategori aksesori (Casing HP, Charger GaN/Fast Charging, Kabel Data, Tempered Glass, Powerbank/Stand), daftar kompatibilitas merek & tipe HP, varian desain/warna & SKU, paket bundling `Charger + Kabel + Case`, jadwal & item flash sale, tarif ongkir, voucher, dan metode payment gateway.
**Output:** Code lengkap TypeScript, production-ready, Bahasa Indonesia.

- **Bahasa:** Indonesia
- **Code:** Lengkap, production-ready, siap dijalankan (`bun run dev`)
- **Penjelasan:** Singkat — fokus di keputusan arsitektur, bukan narasi panjang
- **Urutan pengerjaan:**
  1. Setup design system di `globals.css` (colors, fonts, tokens, dark mode)
  2. Buat shared components (`header`, `footer`, `device-model-filter`, `flash-sale-banner`, `accessory-card`, `bundle-upsell-card`, `cart-drawer`, `shipping-calculator`, `pixel-tracker`, dll)
  3. Buat halaman satu per satu (`/`, `/produk`, `/produk/[slug]`, `/flash-sale`, `/bundling`, `/keranjang`, `/checkout`, `/pesanan/[id]`)
  4. Polish: animasi, transitions, mobile sticky CTA, responsive check, dan verifikasi timer flash sale + filter tipe HP + checkout
  5. Pastikan `npm run build` sukses tanpa error

### Phase

- Buatkan Atomic Phase untuk proses pengerjaan website ini, simpan dalam bentuk .md di `prompt_ai\plan`
