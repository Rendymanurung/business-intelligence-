# Dashboard Business Intelligence Penjualan Video Game Global (1980-2016)

Dashboard analitik interaktif berbasis React, Vite, Tailwind CSS, dan Recharts untuk mengeksplorasi performa penjualan video game ritel secara global dari tahun 1980 hingga 2016, menggunakan sistem visual QuestUI (lihat `DESIGN.md`).

## Arsitektur & Pipeline Data

1. **Sumber & Persiapan Data (`scripts/prepare_dataset.py`)**
   - Menginspeksi dan memvalidasi `public/data/vgsales_clean.json` lalu menghasilkan berkas siap sajian `public/data/dataset.json` (4,30 MB, format array of objects ter-minifikasi).
   - Seluruh kolom numerik (`Rank`, `Year`, `NA_Sales`, `EU_Sales`, `JP_Sales`, `Other_Sales`, `Global_Sales`) divalidasi sebagai angka murni (`int`/`float`).
   - Dataset terdiri atas **16.322 baris rilis** (`11.357` judul unik) dan **14 kolom**, termasuk tiga kolom pengayaan analitik: `Platform_Family`, `Decade`, dan `Dominant_Region`.
2. **State & Cross-Filtering (`src/context/FilterContext.jsx`)**
   - Memuat dataset secara asinkron dengan penanganan **Loading State**, **Error State** (lengkap dengan tombol muat ulang), dan **Empty State** (lengkap dengan ringkasan filter aktif dan tombol reset).
   - Mengelola filter global multi-dimensi (`Year`, `Decade`, multi-select `Genre`, `Platform`, `Platform_Family`, `Publisher`, `Dominant_Region`, `SalesTier`, serta `Search`), preferensi tema (`dark`/`light`), bahasa UI (`id`/`en`), dan mode navigasi tampilan (`all`/`overview`/`segments`/`compare`/`table`).
   - Memisahkan subset data untuk tiap grafik cross-filter agar klik pada salah satu elemen menyoroti pilihan tanpa menghapus opsi perbandingan lain di grafik yang sama.
3. **Utilitas Agregasi, Tema, & Ekspor (`src/utils/`)**
   - `src/utils/formatters.js`: menghitung KPI, agregasi per tahun/genre/ekosistem/konsol/publisher, komparasi dua entitas (`computeComparisonData`), mesin strategi bisnis & simulator validasi ceruk (`computeBusinessIdeas`, `evaluateNicheOpportunity`), partisi Pareto (`SALES_TIERS`), inspeksi dataset otomatis, serta ekspor CSV ber-BOM UTF-8.
   - `src/utils/exportChart.js`: mengekspor grafik SVG Recharts menjadi berkas PNG 2x siap presentasi (`exportChartAsPng`) lengkap dengan resolusi variabel tema aktif.
   - `src/utils/i18n.js`: kamus label antarmuka dwibahasa (`id` / `en`).
4. **Komponen Antarmuka Modular (`src/components/`)**
   - `layout/Header.jsx`, `layout/SettingsDrawer.jsx`, `layout/FilterBar.jsx`, & `layout/MultiSelectFilter.jsx`: header ringkas satu baris berisi judul, tab navigasi tampilan (`Dashboard Grafik`, `Komparasi`, `Tabel Data`, `Ide Bisnis`), pemicu `Metodologi`, dan pemicu drawer `Setting` geser kanan-ke-kiri (`ID/EN`, tema Gelap/Terang, salin tautan, cetak PDF); dilengkapi filter global satu baris dengan popover `Filter Lain` dan multi-select berserta kotak cari.
   - `kpi/KpiSection.jsx`: strip ringkasan 4 KPI eksekutif ringkas satu baris (`Total Penjualan Global`, `Total Rilis`, `Rata-rata / Median`, dan `Genre Pemimpin`) lengkap dengan delta periode serta bar proporsi regional.
   - `charts/`: `SalesTrendChart.jsx`, `PlatformShareChart.jsx`, `GenreSalesChart.jsx`, `PublisherPerformanceChart.jsx`, `PlatformTopChart.jsx`, dan `TopHitsParetoCard.jsx` disusun pada tata letak **Bento Grid 3x2** dalam satu halaman layar awal tanpa harus scroll ke bawah; tiap kartu dilengkapi tombol ekspor PNG dan ikon tanda seru untuk menampilkan ringkasan temuan dinamis dalam popover.
   - `compare/ComparisonPanel.jsx`: studio komparasi berdampingan **A vs B** lintas dimensi (`Platform_Family`, `Platform`, `Genre`, `Publisher`, `Decade`) dengan KPI selisih, grafik batang regional, dan lintasan tren tahunan.
   - `table/DataTable.jsx`: tabel interaktif dengan mode `Per Rilis` vs `Per Judul (Rollup)`, sorting kolom, lompat halaman, dan Export Filtered CSV.
   - `ideas/BusinessIdeasPanel.jsx`: tab **Ide Bisnis** berisi simulator validasi konsep game baru (kombinasi genre, ekosistem, dan fokus wilayah lengkap dengan tolok ukur historis & hit rate) serta 6 kartu strategi bisnis berbasis data dengan aksi terapkan filter langsung ke dashboard.
   - `modals/MethodologyModal.jsx` & `modals/GameDetailModal.jsx`: modal metodologi serta rincian multi-platform yang dapat ditutup dengan tombol tutup, klik backdrop, maupun tombol `Escape`.

## Cara Menjalankan Aplikasi

Pastikan Node.js (disarankan v20+) sudah terpasang, lalu jalankan perintah berikut di direktori proyek:

```bash
npm install
npm run dev
```

Untuk membuat build produksi, menjalankan verifikasi logika agregasi, dan mempreview lokal:

```bash
npm run build
node scripts/verify_logic.mjs
npm run preview
```

Untuk memvalidasi ulang `public/data/dataset.json` dari berkas sumber:

```bash
python scripts/prepare_dataset.py
```

## Fitur Interaktif

- **Navigasi Seksi & Tampilan Fokus**: tab `Dashboard Grafik`, `Komparasi`, `Tabel Data`, dan `Ide Bisnis` di header satu baris untuk berpindah cepat antara dasbor visual, studio komparasi, tabel eksplorasi, dan rekomendasi strategi bisnis.
- **Panel Setting Geser (`SettingsDrawer`) & Mode Cetak Kontras Tinggi**: pengalih bahasa `ID / EN`, tema Gelap/Terang, salin tautan filter URL (`Salin Tautan`), serta cetak PDF (`Cetak / PDF` dengan `@media print` kertas terang) dikelompokkan di drawer `Setting` yang bergeser dari sisi kanan layar.
- **Filter Grid Multi-Select & Rentang Tahun**: Dekade (`1980s-2010s`), Rentang Tahun (`Dari Tahun - Sampai Tahun`), Multi-Select Genre, Multi-Select Platform (`31 platform` dengan kotak cari), Multi-Select Ekosistem (`6 keluarga konsol`), Multi-Select Publisher (`Top 30` dengan kotak cari), Wilayah Dominan (`NA`, `EU`, `JP`, `Other`), Tier Pareto, serta kotak pencarian ber-debounce (`180ms`).
- **Studio Komparasi Berdampingan (A vs B)**: membandingkan dua entitas pilihan (misalnya `Sony vs Nintendo`, `PS2 vs X360`, atau `2000s vs 2010s`) berdasarkan data penuh maupun data terfilter.
- **6 Modul Visualisasi Analitik, Cross-Filtering, & Ekspor PNG**: seluruh grafik mendukung ekspor langsung ke gambar `.png`, disertai cross-filter klik langsung termasuk pada 4 tier komersial Pareto (`> 5 jt`, `1 - 5 jt`, `0,25 - 1 jt`, `< 0,25 jt`).
- **Sinkronisasi URL**: kondisi filter tersimpan otomatis di parameter query URL yang dapat langsung dibagikan lewat tombol `Salin Tautan` di panel Setting.
- **Rollup Multi-Platform & Drill-Down Modal**: tabel mendukung mode `Per Rilis` dan `Per Judul (Rollup)` (`11.357` judul unik) serta klik judul untuk membuka modal rincian penjualan lintas konsol, ditambah lompat halaman langsung dan Export Filtered CSV.
- **Font Lokal & Code-Splitting**: font `IM Fell English` dan `Fira Code` dibundel offline melalui `@fontsource`, disertai pemecahan chunk vendor Vite dan lazy-loading untuk panel komparasi, tabel, serta modal.

## Ringkasan Temuan Analitik Utama

- **Skala & Dominasi Regional**: Total penjualan global mencapai **8.820,01 juta unit**. Wilayah **Amerika Utara (NA)** menjadi kontributor terbesar dengan **4.333,16 jt unit (49,1%)**, diikuti **Eropa (EU)** sebesar **2.409,11 jt (27,3%)**, **Jepang (JP)** sebesar **1.284,25 jt (14,6%)**, dan wilayah lainnya **788,99 jt (8,9%)**.
- **Puncak Siklus Pasar**: Penjualan tahunan mencapai puncaknya pada tahun **2008** (**678,90 jt unit**), sementara volume rilis terbanyak terjadi pada **2009** (**1.431 judul**).
- **Konsentrasi Ekosistem Platform**: Ekosistem **Sony** (**3.541,58 jt / 40,2%**) dan **Nintendo** (**3.491,07 jt / 39,6%**) bersama-sama menguasai hampir **80%** pasar ritel pada dataset ini, diikuti **Microsoft** (**1.362,76 jt / 15,5%**).
- **Kinerja Genre**: **Action** memimpin pasar global dengan **1.722,87 jt unit (19,5%)** dari 3.252 rilis, diikuti **Sports** (**1.309,23 jt**) dan **Shooter** (**1.026,20 jt**).
- **Strategi Publisher (Volume vs Efisiensi)**: **Electronic Arts** mencatat volume rilis tertinggi di Top 15 (**1.338 rilis**, rata-rata **0,82 jt/judul**), sedangkan **Nintendo** unggul jauh dalam efisiensi per judul (**2,56 jt/judul** dari **696 rilis** dengan total **1.784,43 jt unit**).

## Catatan Keterbatasan Data

- **Pemotongan Tahun Terakhir (2016)**: Jumlah rilis pada 2016 turun menjadi **344 judul** (dibanding **614** pada 2015), menunjukkan cakupan pencatatan pada tahun 2016 belum penuh satu tahun kalender.
- **Bias Penjualan Fisik vs Digital**: Data bersumber dari estimasi ritel fisik (VGChartz) sehingga penjualan digital murni (terutama segmen PC dan era konsol modern pasca-2012) cenderung tercatat lebih rendah daripada realisasi pasar keseluruhan.
- **Distribusi Sangat Miring (Power-Law Skew)**: Sebanyak **10% judul teratas menyumbang 58,9%** dari total penjualan global. Nilai rata-rata (**0,54 jt**) jauh lebih tinggi daripada median (**0,17 jt**) akibat judul outlier seperti *Wii Sports* (**82,74 jt**).
- **Selisih Pembulatan & Publisher Unknown**: Penjumlahan empat wilayah menghasilkan **8.815,51 jt** dibanding `Global_Sales` **8.820,01 jt** (selisih maksimal **0,02 jt** per baris akibat pembulatan dua desimal). Sebanyak **136 baris** masih memiliki label publisher `Unknown` dan dikecualikan dari analisis Top 15 Publisher.
