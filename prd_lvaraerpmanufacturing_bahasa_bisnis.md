# Product Requirements Document (PRD)
## LvaraERPmanufacturing — Aplikasi ERP Manufaktur & Produksi (PWA)

* **Nama Produk:** LvaraERPmanufacturing
* **Versi Dokumen:** 1.0
* **Bahasa Aplikasi:** Bahasa Indonesia
* **Platform:** Web & Progressive Web App (bisa dipasang di HP Android/iOS dan Komputer)

---

## 1. Ringkasan Produk
**LvaraERPmanufacturing** adalah aplikasi manajemen manufaktur dan produksi (*Manufacturing & Production ERP*) yang membantu pabrik atau unit produksi merencanakan perintah kerja (*Work Order*), mengontrol resep bahan baku (*Bill of Materials*), memantau hasil *Quality Control* (QC), serta menganalisis efisiensi mesin dan lini produksi dalam satu dasbor terpadu.

Dilengkapi fitur **Custom Kop & Logo Laporan**, setiap dokumen laporan PDF maupun Excel yang diunduh otomatis menampilkan logo resmi perusahaan, alamat, kontak, NPWP, dan kolom tanda tangan penanggung jawab. Sebagai **PWA (Progressive Web App)**, aplikasi ini dapat dipasang langsung ke layar utama ponsel atau tablet operator di lantai produksi.

---

## 2. Masalah Bisnis yang Diselesaikan
1. **Target produksi sering meleset:** Tanpa pemantauan *Work Order* dan progres harian secara langsung, keterlambatan produksi baru diketahui saat jadwal kirim sudah dekat.
2. **Pemborosan bahan baku & tingginya barang cacat (*reject*):** Sulit melacak apakah pemakaian bahan baku sesuai resep (*BOM*) dan di lini mana cacat produk paling banyak terjadi.
3. **Berhentinya mesin (*downtime*) tanpa evaluasi:** Penyebab kerusakan atau gangguan mesin tidak terdokumentasi sehingga masalah yang sama berulang.
4. **Laporan resmi memakan waktu lama:** Tim admin produksi harus memformat ulang file Excel atau PDF secara manual untuk menambahkan logo, kop surat, dan tanda tangan.

---

## 3. Peran Pengguna & Hak Akses (2 Level User)

| Aktivitas / Hak Akses | Admin Produksi | Super Admin |
| :--- | :---: | :---: |
| Membuat & memperbarui *Work Order* (WO) | ✅ | ✅ |
| Mencatat hasil produksi, *QC*, & *downtime* mesin | ✅ | ✅ |
| Melihat resep bahan baku (*Bill of Materials*) | ✅ | ✅ |
| Melihat Dashboard Analitik & OEE | ✅ | ✅ |
| Mengunduh laporan Excel & PDF ber-kop & logo resmi | ✅ | ✅ |
| Mengatur & mengubah **Custom Kop & Logo Laporan** | ❌ (Lihat saja) | ✅ |
| Mengubah master *Bill of Materials* (BOM) | ❌ | ✅ |
| Menyetujui pencatatan *scrap/reject* bernilai besar | ❌ | ✅ |
| Menghapus data master & mengelola akun pengguna | ❌ | ✅ |
| Melihat riwayat aktivitas lengkap (*Audit Log*) | ❌ | ✅ |

---

## 4. Fitur Utama & Analitik
* **Asisten Perintah Pintar (AI Prompt Bar):** Pengguna mengetik perintah dalam bahasa biasa (contoh: *"Buat Work Order 500 pcs Botol Kaca di Lini B"*), dan sistem langsung menyiapkan draf perintah produksi.
* **Dashboard Analitik Manufaktur Mendalam:**
  * **6 Indikator Utama (KPI):** Skor **OEE (%)**, total output produksi, tingkat lolos **QC (%)**, total jam *downtime* mesin, persentase *scrap/reject*, dan jumlah *Work Order* berjalan.
  * **Grafik Output vs Target:** Membandingkan capaian setiap lini produksi terhadap rencana.
  * **Analisis OEE & Penyebab Downtime:** Memetakan efisiensi mesin (*Availability, Performance, Quality*) serta penyebab utama mesin berhenti.
  * **Utilisasi Mesin & Variansi Biaya:** Mengetahui kapasitas mesin yang terserap dan perbandingan biaya aktual terhadap standar.
* **Pengaturan Custom Kop & Logo Laporan:** Unggah logo perusahaan, isi nama pabrik/usaha, alamat, kontak, NPWP, dan kolom tanda tangan dengan pratinjau langsung.
* **Export Laporan Instan:** Unduh ke **Excel (`.xlsx`)** multi-lembar dan **PDF (`.pdf`)** resmi ber-kop & logo siap cetak.

---

## 5. Ukuran Keberhasilan Produk
* Skor efisiensi mesin (**OEE**) meningkat menjadi **≥ 85%**.
* Tingkat produk lolos inspeksi kualitas (**QC Pass Rate**) mencapai **≥ 97%**.
* Waktu penyusunan laporan produksi dan QC ber-kop resmi turun menjadi **kurang dari 3 menit**.