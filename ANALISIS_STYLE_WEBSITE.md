# Analisis Style Website Samping Untar

> Ringkasan ini disusun dari implementasi website di `src/` (terutama `index.css`, `Hero.css`, `KiosSection.css`, `SiteNavigation.css`, dan `SiteFooter.css`) serta `DESIGN_MEMORY.md`. Fokusnya adalah sistem visual halaman utama; halaman pemesanan dan materi promosi dapat memiliki aksen tambahan.

## Gambaran umum

Website memakai konsep **pasar kuliner retro dengan pixel art**. Nuansanya hangat, akrab, dan sedikit nostalgik, dengan identitas marun khas Untar. Ilustrasi kios dan makanan menjadi pusat perhatian, sedangkan tata letak modern menjaga daftar kios, pencarian, navigasi, dan tombol tetap mudah digunakan.

Karakter utama style:

- Ilustrasi pixel-art untuk hero, kios, ikon, dan ornamen.
- Latar bernuansa kertas krem dengan aksen marun dan emas.
- Tipografi display pixel digunakan seperlunya; teks pendukung menggunakan font monospace yang lebih mudah dibaca.
- Bingkai tegas, bayangan bertingkat seperti blok, dan sudut sedikit membulat.
- Copy berbahasa Indonesia yang kasual dan ramah untuk mahasiswa.

## Tipografi

| Peran | Font | Penggunaan |
| --- | --- | --- |
| Display / judul pendek | **Press Start 2P** | Nama brand, judul section, heading kartu atau dialog, label tombol utama. Font pixel dekoratif untuk teks singkat. |
| Teks isi dan pendukung | **VT323** | Paragraf, deskripsi, label, navigasi, caption, dan teks formulir. Memberi rasa retro sambil lebih nyaman untuk kalimat panjang. |
| Fallback | `Courier New`, `monospace` | Fallback sistem bila font web tidak tersedia. |

Kedua font dimuat dari Google Fonts. `VT323` ditetapkan sebagai font global; komponen display menggantinya secara eksplisit dengan `Press Start 2P`. Ukuran tipografi memakai `clamp()` di sejumlah heading agar menyesuaikan layar. Untuk menjaga keterbacaan, Press Start 2P sebaiknya tetap dibatasi ke label atau judul pendek.

## Palet warna

### Warna inti

| Nama | Hex | Fungsi |
| --- | --- | --- |
| Krem hangat | `#FFF2D8` | Latar utama, permukaan terang, teks terang di atas marun. |
| Marun Untar | `#9C2031` | Warna brand, navigasi, judul, dan tombol utama. |
| Cokelat tua | `#57272A` | Warna teks utama, bingkai, dan bayangan. |
| Emas panggang | `#E9A839` | Aksen pixel, sorotan, dan detail dekoratif. |

### Warna pendukung yang sering muncul

| Nama | Hex | Fungsi |
| --- | --- | --- |
| Putih gading | `#FFFAF0` | Permukaan kartu dan panel di atas latar krem. |
| Emas terang | `#F2C264` | Tombol sekunder, hover, dan aksen pada navigasi/footer. |
| Krem pucat | `#FFF4DF` | Teks tombol utama dan permukaan panel tertentu. |
| Marun gelap | `#7F1928` | Hover tombol utama. |
| Cokelat sangat gelap | `#3D1B20` / `#32151A` | Garis tepi dan bayangan tombol yang kuat. |

Hijau dipakai terbatas untuk status sukses atau detail makanan. Menu dan ilustrasi milik kios tertentu bisa membawa warna identitas masing-masing; warna tersebut bukan bagian dari palet global brand.

## Bentuk, garis, dan tekstur

- Kartu dan panel umumnya memakai garis tepi cokelat tua sekitar 2–4 px.
- Bayangan blok yang bergeser ke kanan-bawah memberi efek seperti elemen game retro.
- Sudut dibulatkan tipis saja (`.2–.45rem`), bukan bentuk pill yang dominan.
- Latar daftar kios memakai titik-titik halus sebagai tekstur, sementara hero menggunakan ilustrasi makanan pixel-art berukuran besar.
- Sparkle dan ornamen pixel berwarna emas dipakai sebagai aksen, bukan pola yang memenuhi layar.

## Komponen dan hierarki visual

- **Navigasi:** bar marun sticky dengan identitas SU, teks krem, dan tautan saran berwarna emas.
- **Hero:** panel pembuka hampir setinggi layar, ilustrasi makanan sebagai latar, nama brand dan logo Untar sebagai fokus, serta CTA marun kontras tinggi.
- **Daftar kios:** kartu krem dengan ilustrasi storefront pixel-art, nama kios, dan aksi utama/sekunder. Area ini juga menyediakan tampilan grid, carousel, dan animasi.
- **Dialog informasi:** panel terang dengan bingkai dan bayangan tegas; foto makanan, deskripsi, serta tautan menu atau sumber menjadi konten utamanya.
- **Footer:** bidang cokelat tua dengan teks krem dan CTA emas.
- **Formulir pemesanan:** mempertahankan warna krem, marun, dan cokelat serta treatment bingkai tegas agar masih terasa satu keluarga dengan halaman utama.

## Tombol dan interaksi

- CTA utama biasanya marun dengan teks krem, garis tepi gelap, dan bayangan blok.
- Aksi sekunder cenderung memakai emas/krem dengan teks cokelat tua.
- Hover tombol menggeser elemen sedikit ke arah bayangan dan mengubah warna latar.
- Fokus keyboard terlihat jelas menggunakan outline emas atau krem.
- Gerakan dikurangi ketika sistem pengguna mengaktifkan `prefers-reduced-motion`.

## Layout dan responsivitas

- Konten utama dibatasi lebarnya dan dipusatkan; bagian daftar memakai grid dua kolom pada layar lebar.
- Ukuran judul, jarak, dan padding banyak menggunakan `clamp()` agar bertumbuh secara bertahap.
- Di ponsel, hero memakai aset latar khusus, judul dan logo tetap sejajar, dan ukuran teks/tombol diperkecil.
- Navigasi, tombol kartu, dan form menyesuaikan ruang layar kecil tanpa mengubah identitas warna dan bentuk.
- Lebar minimum halaman disetel 320 px dan scroll halus dinonaktifkan untuk pengguna yang meminta pengurangan gerakan.

## Panduan menjaga konsistensi

1. Gunakan krem sebagai permukaan dominan, marun untuk aksi dan identitas, cokelat tua untuk teks/outline, dan emas sebagai aksen.
2. Pakai Press Start 2P pada heading singkat atau CTA; gunakan VT323 untuk penjelasan, label, dan isi.
3. Pertahankan ilustrasi kios/makanan sebagai aset visual utama dan jangan menumpuk ornamen pixel di atas konten penting.
4. Pertahankan outline gelap dan bayangan blok pada komponen interaktif utama.
5. Pastikan hover, fokus keyboard, dan keadaan responsif tetap terlihat dengan kontras yang cukup.
6. Warna khusus dari brand kios dapat digunakan di dalam aset kiosnya, tetapi jangan menggantikan palet global tanpa alasan.

## Sumber di proyek

- `DESIGN_MEMORY.md` — arah visual yang disepakati dan aturan aset.
- `src/index.css` — font dan warna global.
- `src/Hero.css` — hero dan breakpoint mobile.
- `src/KiosSection.css` — kartu, grid, pencarian, dan dialog kios.
- `src/SiteNavigation.css` — navigasi utama.
- `src/SiteFooter.css` — footer dan tombol saran.
- `src/KiosAnimation.css`, `src/FloatingDonationButton.css`, serta stylesheet halaman pemesanan — aksen pada komponen lain.
