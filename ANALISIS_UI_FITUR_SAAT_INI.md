# Audit UI dan Fitur Samping Untar

Dokumen ini merangkum tampilan dan perilaku aplikasi berdasarkan implementasi yang ada di proyek saat ini. Ini adalah dokumentasi kondisi sekarang, bukan spesifikasi rencana atau hasil pengujian produksi.

## Ringkasan

Samping Untar adalah direktori kios makanan di sekitar kampus Untar. Situs memakai ilustrasi pixel-art dengan nuansa retro, lalu mengarahkan pengunjung untuk melihat informasi kios atau mengirim pesanan ke penjual melalui WhatsApp. Aplikasi dibangun dengan React 19 dan Vite; daftar kios, konten halaman, dan rute ditentukan di sisi frontend.

## Tampilan dan susunan halaman

### Halaman utama (`/`)

Urutan konten halaman utama:

1. **Navigasi atas**: identitas “Samping Untar” dan tautan Beranda, Daftar Kios, dan Saran. Tautan menuju bagian halaman yang sama.
2. **Hero**: ajakan “Jajan enak, dekat kampus”, identitas Samping Untar dengan logo Untar pixel, teks “Lagi pengin makan apa bosku?” dan tombol Cari Kios.
3. **Daftar kios**: judul dan pengantar, kolom pencarian, pemilih tampilan, lalu daftar atau tampilan kios.
4. **Footer saran**: ajakan mengisi formulir saran dan kredit © 2026 Valenmamae.
5. **Aksi mengambang**: tombol untuk melaporkan keluhan/bug dan tombol donasi melalui Trakteer.

### Arah visual

- Ilustrasi pixel-art makanan dan storefront menjadi ciri utama.
- Palet utama memakai krem hangat (`#FFF2D8`), marun (`#9C2031`), cokelat tua (`#57272A`), dan emas (`#E9A839`).
- Font pixel dipakai untuk judul dan CTA singkat; font monospace yang lebih mudah dibaca dipakai untuk isi.
- Kartu dan tombol memakai outline tegas serta bayangan blok, dengan aksen sparkle pixel.
- Tata letak responsif untuk layar lebar dan ponsel; tersedia dukungan `prefers-reduced-motion` dan fokus keyboard yang terlihat.

## Direktori kios

Daftar memuat 17 kios:

1. Ayam Geybok
2. Ayam Bakar Ojo Lali Tomang
3. Kantin Sahera Pak Kirno
4. Sate Bang Dopir
5. Bakso & Soto Larissa Bahari
6. Nasi Goreng Namura
7. Nasi Goreng Pakde Har
8. Ayam Dedy Jaya Bang Bestie
9. Mie Yamin Samping Untar
10. Crisbar Ayam Crispy Bakar
11. RM Sakato Jaya
12. Kedai Ayam 23
13. Kedai Nurlela
14. Chicken Dinner
15. Dkriuk Tanjung Gedong
16. Cemilan Mama Boyen
17. Soto Tangkar Imam

Setiap kartu menampilkan ilustrasi kios, nama kios, tombol **Pesan Sekarang**, dan tombol **Tentang Kios**. Bagian grid juga menampilkan kartu “Kios lainnya segera hadir” dengan tautan untuk membagikan kios lewat Google Form.

### Cara menjelajah

- **Grid** adalah tampilan awal dan memperlihatkan semua kartu dalam daftar.
- **Carousel** menampilkan kartu sebagai carousel yang dapat digeser dengan mouse atau sentuhan; tombol panah kiri/kanan pada keyboard juga didukung. Indikator menunjukkan posisi kios aktif.
- **Animasi** membuka `/animasi`, yaitu peta/jalan kios bergaya pixel yang dibuat dengan Phaser. Desktop memakai peta panorama yang dapat digeser dan menampilkan seluruh tinggi ilustrasi; ponsel memakai ilustrasi portrait yang diperbesar dari sisi atas, memenuhi area animasi, dan dapat digeser ke kanan/kiri serta diketuk untuk memilih kios. Ada indikator pemuatan aset.

### Pencarian

Kolom “Cari kios favoritmu” memberi saran hingga enam hasil berdasarkan nama dan deskripsi kios. Pencarian tidak membedakan huruf besar/kecil dan mengabaikan diakritik. Saran dapat dipilih dengan mouse atau keyboard (panah, Enter, Escape). Memilih hasil pada grid akan menggulir ke kartu terkait.

### Dialog “Tentang Kios”

Dialog menampilkan nama, foto hidangan atau placeholder foto, deskripsi, serta tautan sumber bila tersedia. Beberapa kios juga memiliki ringkasan menu dan tombol menuju halaman menu/pemesanan. Dialog dapat ditutup dengan tombol tutup, Escape, atau klik area luar; fokus keyboard dikembalikan setelah dialog ditutup. Ada pengingat bahwa menu dan ketersediaan dapat berubah.

## Pemesanan dan rute

Frontend mempunyai 14 halaman pemesanan khusus:

| Rute | Kios |
| --- | --- |
| `/ojolali` | Ayam Bakar Ojo Lali Tomang |
| `/mie-yamin` | Mie Yamin Samping Untar |
| `/sahera` | Kantin Sahera Pak Kirno |
| `/namura` | Nasi Goreng Namura |
| `/nasi-goreng-pakde-har` | Nasi Goreng Pakde Har |
| `/chicken-dinner` | Chicken Dinner |
| `/dkriuk-tanjung-gedong` | Dkriuk Tanjung Gedong |
| `/sate-bang-dopir` | Sate Bang Dopir |
| `/ayam-geybok` | Ayam Geybok |
| `/larissa-bahari` | Bakso & Soto Larissa Bahari |
| `/ayam-dedy-jaya` | Ayam Dedy Jaya Bang Bestie |
| `/crisbar` | Crisbar Ayam Crispy Bakar |
| `/kedai-ayam-23` | Kedai Ayam 23 |
| `/kedai-nurlela` | Kedai Nurlela |

RM Sakato Jaya tercantum di direktori dan dapat dihubungi lewat tautan WhatsApp langsung, tetapi tidak mempunyai halaman formulir khusus. Rute `/animasi` juga tersedia untuk tampilan animasi.

### Isi dan perilaku halaman pesanan

- Halaman khusus mengikuti identitas visual situs dan menyediakan tautan kembali ke daftar kios.
- Menu ditampilkan sebagai poster/gambar; tombol perbesar membuka dialog zoom dengan kontrol perbesar, perkecil, dan tutup.
- Beberapa halaman menyediakan formulir pilihan makanan, jumlah, lauk/minuman/tambahan (sesuai kios), nama pemesan, waktu/keperluan pengambilan, dan catatan.
- Pesanan dirangkai menjadi pesan WhatsApp untuk nomor kios yang sesuai. Sebelum berpindah ke WhatsApp, dialog mengingatkan pelanggan untuk mengecek ulang harga dan stok.
- Sejumlah halaman juga menyediakan tombol untuk langsung bertanya atau memesan lewat WhatsApp.

## Fitur lain dan integrasi

- **Kirim foto menu** tersedia pada halaman pemesanan. File PNG, JPEG, atau WebP maksimal 6 MB dapat dipilih dan dipratinjau sebelum dikirim.
- Unggahan menggunakan Supabase Edge Function dan bucket `gambar_menu`. Fungsi memeriksa tipe, ukuran, signature file, dan identitas kios yang diizinkan. Fitur ini memerlukan `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, serta layanan Supabase yang sudah disiapkan; tanpa konfigurasi, antarmuka menampilkan pesan konfigurasi belum diisi.
- Tombol saran, laporan bug/keluhan, bagikan kios, dan donasi membuka layanan eksternal (Google Forms/Trakteer).
- HTML menetapkan bahasa Indonesia, favicon, warna tema browser, dan judul “Samping Untar”. Ada skrip Google AdSense di halaman utama.

## Batasan yang tampak dari implementasi

- Ketersediaan, harga, dan konfirmasi transaksi berada di luar situs; pelanggan melanjutkan percakapan kepada penjual melalui WhatsApp.
- Halaman ini tidak menunjukkan keranjang lintas kios, pembayaran, status pesanan, akun pengguna, maupun pengelolaan menu/admin di dalam aplikasi.
- Isi daftar dan konfigurasi kios disimpan dalam kode frontend. Penambahan atau perubahan data perlu dilakukan di proyek.
- Keberhasilan unggah foto bergantung pada konfigurasi dan deployment Supabase; adanya formulir saja tidak menjamin layanan unggah telah aktif di lingkungan tertentu.

## Referensi implementasi

- `src/App.jsx` — pemilihan halaman berdasarkan path.
- `src/SiteNavigation.jsx`, `src/Hero.jsx`, `src/KiosSection.jsx`, `src/SiteFooter.jsx` — halaman utama dan katalog.
- `src/KiosAnimation.jsx` — pengalaman peta animasi Phaser.
- `src/*OrderPage.jsx`, `src/OrderQuantityGroup.jsx`, `src/OrderConfirmDialog.jsx` — halaman dan alur pemesanan.
- `src/MenuPhotoUpload.jsx`, `supabase/functions/upload-menu-image/index.ts` — unggah foto menu.
- `src/index.css` dan stylesheet komponen — gaya global dan responsif.
