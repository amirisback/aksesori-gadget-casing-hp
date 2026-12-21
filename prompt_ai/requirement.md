## 🧠 Context

- **Nama Website:** Diserahkan ke AI (contoh: *CaseVault ID*, *VoltCase Studio*, *GearsHP Store*)
- **Judul / Topik:** Aksesori Gadget & Casing HP
- **Jenis Website:** E-Commerce (Toko Online → Checkout Otomatis)
- **Objective:** Membangun storefront E-Commerce D2C berkecepatan tinggi untuk **Aksesori Gadget & Casing HP** dengan filter tipe HP, varian desain, paket bundling (`charger + kabel + case`), flash sale otomatis, hitung ongkir otomatis, dan checkout payment gateway.
- **Alasan Bisnis:** Volume order harian tinggi dengan nilai per transaksi kecil; checkout otomatis mencegah antrean chat admin dan menurunkan tingkat batal beli.
- **Project Base:** Repository ini (`Init-nextjs-app`) — sudah ter-setup dengan Next.js 16, Tailwind CSS v4, TypeScript strict, Serwist PWA
- **Target Audience:** Pengguna smartphone (pelajar, mahasiswa, pekerja) yang mencari casing trendy & aksesori fast-charging cepat via mobile.
- **Tujuan Bisnis:** Menangani ribuan transaksi kecil secara otomatis 24 jam, meningkatkan Average Order Value (AOV) melalui bundling, dan mengoptimalkan urgensi beli lewat flash sale.

## 📋 Requirements

### Halaman yang dibutuhkan

1. **Homepage** (`/`) — Hero banner & pemilih cepat **Tipe HP**, strip **Flash Sale Otomatis** (dengan countdown & progress kuota), kategori aksesori, paket bundling unggulan (`Charger + Kabel + Case`), produk terlaris, dan ulasan pembeli.
2. **Katalog Produk** (`/produk`) — Filter cepat berdasarkan merek & tipe HP (`Apple`, `Samsung`, `Xiaomi`, `OPPO`, dll.), kategori, varian desain/warna, harga, status promo/ready stock, pengurutan, dan pencarian.
3. **Detail Produk** (`/produk/[slug]`) — Galeri foto produk, dropdown/chip kompatibilitas tipe HP, pemilih varian desain/warna dengan stok real-time, widget upsell bundling (`+ Charger + Kabel lebih hemat`), estimasi ongkir cepat, dan sticky CTA "Beli Sekarang / Tambah ke Keranjang".
4. **Flash Sale** (`/flash-sale`) — Daftar item promo kilat dengan timer hitung mundur, harga coret, persentase diskon, dan bar sisa kuota stok.
5. **Paket Bundling** (`/bundling`) — Paket hemat siap pakai (`Charger + Kabel + Case`) berdasarkan tipe HP dengan kalkulasi selisih hemat otomatis.
6. **Keranjang Belanja** (`/keranjang` + Slide-over Drawer) — Kelola item (menampilkan label tipe HP & varian jelas agar tidak salah beli), input voucher diskon, dan ringkasan total.
7. **Checkout & Pembayaran** (`/checkout`) — Checkout kilat ramah mobile, hitung ongkir otomatis (Instan/Same Day/Reguler), pilihan QRIS/VA/E-Wallet (simulasi), dan tombol bayar.
8. **Status & Konfirmasi Pesanan** (`/pesanan/[id]`) — Ringkasan invoice lengkap dengan tipe HP terpilih, instruksi pembayaran simulasi, dan pelacakan status pesanan.

### Fitur Utama

- [ ] Filter **Merek & Tipe HP** lintas halaman yang akurat dengan pencatatan SKU per tipe perangkat
- [ ] Pemilih varian desain/warna dengan indikator stok real-time
- [ ] Paket bundling otomatis (`Charger + Kabel + Case`) untuk menaikkan nilai transaksi (AOV)
- [ ] **Flash Sale Otomatis** dengan countdown timer nyata, harga coret, persentase diskon, dan progress bar kuota
- [ ] Keranjang belanja persisten (`localStorage`), kode voucher, hitung ongkir otomatis, dan simulasi payment gateway (QRIS/VA/E-Wallet)
- [ ] Wrapper tracking Pixel Iklan (`ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`)

### Desain & UI

- **Style:** Crisp Tech-Accessory High-Conversion Storefront — Serahkan ke AI sesuaikan dengan Thema Website
- **Color Palette:** Modern clean tech dengan aksen urgensi flash sale yang tajam & tombol checkout tegas — Serahkan ke AI sesuaikan dengan Thema Website
- **Typography:** Gunakan Geist (sudah setup) atau font lain dari Google Fonts
- **Layout:** Mobile-first, responsive
- **Dark Mode:** Wajib support

### Referensi Web

- [https://umkm-self-service.vercel.app/](https://umkm-self-service.vercel.app/) — Referensi pola UMKM self-service berbasis Next.js PWA (Bahasa Indonesia, navigasi cepat mobile-first, badge persentase diskon & harga coret mencolok pada kartu produk, filter kategori instan, footer kontak & jam layanan rapi, dan dukungan light/dark mode).
