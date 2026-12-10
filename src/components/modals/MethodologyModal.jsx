import { useEffect, useMemo, useRef } from "react";
import { AlertTriangle, ExternalLink, X } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import {
  formatInteger,
  formatMillions,
  formatNumber,
  formatPercent,
  inspectDatasetMeta,
} from "../../utils/formatters";

export default function MethodologyModal({ isOpen, onClose }) {
  const { rawData, language } = useFilters();
  const isEn = language === "en";
  const closeBtnRef = useRef(null);

  const meta = useMemo(() => inspectDatasetMeta(rawData), [rawData]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const methodItems = meta
    ? [
        {
          title: isEn ? "Mean Alongside Median" : "Rata-rata Bersanding dengan Median",
          metric: `${formatMillions(meta.meanSales)} vs ${formatMillions(meta.medianSales)}`,
          body: isEn
            ? "Game sales follow a steep right-skewed distribution. A handful of mega-hits lift the mean well above typical releases, so the median keeps expectations grounded."
            : "Sebaran penjualan game sangat miring ke kanan. Segelintir judul blockbuster menarik rata-rata ke atas, sehingga median menjaga pembacaan tetap realistis.",
        },
        {
          title: isEn ? "Multi-Platform Title Rollup" : "Penggabungan Judul Multi-Platform",
          metric: `${formatInteger(meta.uniqueTitles)} ${isEn ? "titles" : "judul unik"}`,
          body: isEn
            ? "Raw rows split each port onto its own platform entry. Rolling up by game title aggregates cross-console sales so flagship franchises appear with full totals."
            : "Data mentah memisahkan satu judul per konsol. Mode rollup menyatukan total penjualan lintas konsol agar performa setiap waralaba game terlihat utuh.",
        },
        {
          title: isEn ? "4-Tier Pareto Breakdown" : "Segmentasi Pareto 4 Tier",
          metric: `${isEn ? "Top 10%" : "10% Teratas"} = ${formatPercent(meta.top10PctShare)}`,
          body: isEn
            ? "Separates releases into >5M, 1-5M, 0.25-1M, and <0.25M buckets to expose how revenue concentrates in a narrow blockbuster tier versus the long tail."
            : "Membagi rilis ke kelas > 5 jt, 1 - 5 jt, 0,25 - 1 jt, dan < 0,25 jt untuk memperlihatkan kontras antara segelintir hits besar dan mayoritas judul berekor panjang.",
        },
        {
          title: isEn ? "Publisher Volume vs Efficiency" : "Volume vs Efisiensi Publisher (Top 15)",
          metric: isEn ? "Excludes Unknown" : "Tanpa Label Unknown",
          body: isEn
            ? "Plots release count (X) against average sales per title (Y) for the top 15 publishers, contrasting catalog-heavy strategies with focused hit-making studios."
            : "Membandingkan jumlah rilis (sumbu X) dengan rata-rata unit per judul (sumbu Y) untuk 15 publisher teratas guna membedakan strategi kuantitas vs kualitas IP.",
        },
      ]
    : [];

  const caveatItems = meta
    ? [
        {
          title: isEn ? "Incomplete 2016 Coverage" : "Tahun 2016 Belum Tercatat Penuh",
          detail: isEn
            ? "Releases fall to 344 titles in 2016 (from 614 in 2015) because data collection ended mid-year rather than reflecting a real market crash."
            : "Jumlah rilis 2016 turun menjadi 344 judul (dibanding 614 judul pada 2015) karena pemotongan waktu pencatatan, bukan keruntuhan industri game.",
        },
        {
          title: isEn ? "Physical Retail Bias" : "Fokus pada Penjualan Fisik",
          detail: isEn
            ? "VGChartz historical records estimate boxed retail copies, leaving digital-only PC catalogs and late-cycle console downloads under-counted after 2012."
            : "Arsip VGChartz mencatat estimasi kopi ritel fisik sehingga game digital murni (khususnya PC dan rilis setelah 2012) tercatat lebih rendah.",
        },
        {
          title: isEn ? "Blockbuster Outliers" : "Ketimpangan Judul Mega-Hits",
          detail: isEn
            ? `Single outliers reach ${formatNumber(meta.maxSale, 2)}M units (Wii Sports). Always pair mean comparisons with median and Pareto tiers.`
            : `Rekor tertinggi menyentuh ${formatNumber(meta.maxSale, 2)} jt unit (Wii Sports). Gunakan median bersama rata-rata saat membandingkan segmen.`,
        },
        {
          title: isEn ? "Rounding & Unknown Rows" : "Pembulatan & Baris Unknown",
          detail: isEn
            ? `Regional sums (${formatMillions(meta.regionSum)}) trail Global_Sales (${formatMillions(
                meta.totalGlobal
              )}) slightly (up to ${formatNumber(meta.maxRoundingDiff, 2)}M/row). ${formatInteger(
                meta.unknownPublisherCount
              )} Unknown publisher rows are filtered out of publisher rankings.`
            : `Gabungan 4 wilayah (${formatMillions(meta.regionSum)}) berselisih tipis dari Global_Sales (${formatMillions(
                meta.totalGlobal
              )}, maks ${formatNumber(meta.maxRoundingDiff, 2)} jt/baris), dan ${formatInteger(
                meta.unknownPublisherCount
              )} baris Unknown disaring dari grafik publisher.`,
        },
      ]
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A0F0A]/80"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="methodology-modal-title"
        className="bg-[var(--bg-elevated)] border border-[var(--accent-gold)]/50 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
          <div>
            <h2
              id="methodology-modal-title"
              className="font-fell text-lg font-bold text-[var(--text-primary)]"
            >
              {isEn ? "Methodology & Data Notes" : "Metodologi & Catatan Data"}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              {isEn
                ? "Dataset provenance, metric logic, and analytical caveats"
                : "Sumber data, definisi metrik, dan batasan pembacaan grafik"}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close methodology modal" : "Tutup modal metodologi"}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-[var(--text-primary)] leading-relaxed">
          {meta ? (
            <>
              <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-7 space-y-2.5">
                  <h3 className="font-fell text-base font-semibold text-[var(--accent-gold-text)]">
                    {isEn ? "1. Source & Data Preparation" : "1. Sumber & Pembersihan Data"}
                  </h3>
                  <p className="text-sm text-[var(--text-primary)]">
                    {isEn
                      ? `Compiled from historical global game release records (${meta.minYear} to ${meta.maxYear}). From the raw Rank span of ${formatInteger(
                          meta.maxRank
                        )}, ${formatInteger(
                          meta.removedFromRankSpan
                        )} rows with missing years or post-2016 anomalies were pruned, leaving ${formatInteger(
                          meta.rowCount
                        )} complete records with zero blank cells.`
                      : `Bersumber dari arsip rilis video game global (${meta.minYear} sampai ${meta.maxYear}). Dari rentang Rank asli hingga ${formatInteger(
                          meta.maxRank
                        )}, sebanyak ${formatInteger(
                          meta.removedFromRankSpan
                        )} baris bertahun kosong atau anomali pasca-2016 telah dibersihkan hingga tersisa ${formatInteger(
                          meta.rowCount
                        )} data bersih tanpa sel kosong.`}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-muted)]">
                    <span>
                      {isEn
                        ? `${meta.columnCount} columns (enriched with Platform_Family, Decade, Dominant_Region)`
                        : `${meta.columnCount} kolom (diperkaya Platform_Family, Decade, Dominant_Region)`}
                    </span>
                    <a
                      href="https://www.kaggle.com/code/snanilim/video-games-sales-analysis-and-visualization"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-fira text-[var(--accent-gold-text)] underline underline-offset-2 hover:text-[var(--text-primary)]"
                    >
                      <span>{isEn ? "Kaggle Source" : "Sumber Kaggle"}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="md:col-span-5 grid grid-cols-2 gap-2.5">
                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? "Active Releases" : "Rilis Aktif"}
                    </p>
                    <p className="mt-0.5 font-fira text-base font-semibold text-[var(--text-primary)] tabular-nums">
                      {formatInteger(meta.rowCount)}
                    </p>
                    <p className="text-[11px] font-fira text-[var(--text-muted)]">
                      {formatInteger(meta.uniquePlatforms)} platform · {meta.uniqueGenres} genre
                    </p>
                  </div>

                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? "Global Volume" : "Total Global"}
                    </p>
                    <p className="mt-0.5 font-fira text-base font-semibold text-[var(--accent-gold-text)] tabular-nums">
                      {formatMillions(meta.totalGlobal)}
                    </p>
                    <p className="text-[11px] font-fira text-[var(--text-muted)]">
                      {formatInteger(meta.uniquePublishers)} publisher
                    </p>
                  </div>

                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? "Time Horizon" : "Rentang Tahun"}
                    </p>
                    <p className="mt-0.5 font-fira text-base font-semibold text-[var(--text-primary)] tabular-nums">
                      {meta.minYear}-{meta.maxYear}
                    </p>
                    <p className="text-[11px] font-fira text-[var(--text-muted)]">
                      {meta.yearSpanCount} {isEn ? "years" : "tahun"}
                    </p>
                  </div>

                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? "Missing Cells" : "Sel Kosong"}
                    </p>
                    <p className="mt-0.5 font-fira text-base font-semibold text-[var(--accent-green-text)] tabular-nums">
                      {formatInteger(meta.missingCount)}
                    </p>
                    <p className="text-[11px] font-fira text-[var(--text-muted)]">
                      {isEn ? "verified numeric" : "numerik valid"}
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="font-fell text-base font-semibold text-[var(--accent-gold-text)]">
                  {isEn ? "2. Analysis & Chart Rationale" : "2. Dasar Pemilihan Metode & Visualisasi"}
                </h3>
                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl divide-y divide-[var(--border-divider)]">
                  {methodItems.map((item) => (
                    <div key={item.title} className="p-3.5 sm:px-4 space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-fell text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </h4>
                        <span className="font-fira text-xs text-[var(--accent-gold-text)] tabular-nums">
                          {item.metric}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className="w-4 h-4 text-[var(--accent-red-text)] shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="font-fell text-base font-semibold text-[var(--accent-gold-text)]">
                    {isEn ? "3. Reading Caveats & Data Limits" : "3. Batasan Data yang Perlu Diperhatikan"}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {caveatItems.map((item) => (
                    <div
                      key={item.title}
                      className="bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-xl p-3.5 space-y-1"
                    >
                      <h4 className="font-fell text-sm font-semibold text-[var(--accent-red-text)]">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <p className="text-[var(--text-muted)]">
              {isEn ? "Dataset is still loading." : "Dataset belum selesai dimuat."}
            </p>
          )}
        </div>

        <div className="px-6 py-3.5 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] sm:min-h-[40px] px-5 py-2 font-fell text-sm font-semibold text-[var(--accent-gold-ink)] bg-[var(--accent-gold)] border border-[var(--accent-gold)] rounded-lg hover:bg-[var(--accent-gold-hover)] transition-colors"
          >
            {isEn ? "Close" : "Tutup"}
          </button>
        </div>
      </div>
    </div>
  );
}
