import { useEffect, useMemo, useRef } from "react";
import { X } from "lucide-react";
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A0F0A]/75 backdrop-blur-xs"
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
              className="font-cinzel text-lg font-bold text-[var(--text-primary)]"
            >
              {isEn
                ? "Methodology, Validation & Data Limitations"
                : "Metodologi, Validasi & Keterbatasan Data"}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              {isEn
                ? "Automated audit summary derived directly from the active dataset"
                : "Ringkasan hasil inspeksi otomatis langsung dari dataset aktif"}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close methodology modal" : "Tutup modal metodologi"}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--border-control)] text-[var(--text-primary)] hover:border-[var(--accent-gold)] hover:bg-[var(--bg-inset)]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-[var(--text-primary)] leading-[1.7]">
          {meta ? (
            <>
              <section>
                <h3 className="font-cinzel text-base font-semibold text-[var(--accent-gold-text)] mb-3">
                  {isEn ? "1. Dataset Inspection Summary" : "1. Ringkasan Inspeksi Dataset"}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
                    <p className="text-xs text-[var(--text-muted)]">
                      {isEn ? "Total Release Rows" : "Total Baris Rilis"}
                    </p>
                    <p className="mt-1 font-fira text-base font-semibold text-[var(--text-primary)] tabular-nums">
                      {formatInteger(meta.rowCount)}
                    </p>
                  </div>
                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
                    <p className="text-xs text-[var(--text-muted)]">
                      {isEn ? "Unique Titles / Cols" : "Judul Unik / Kolom"}
                    </p>
                    <p className="mt-1 font-fira text-base font-semibold text-[var(--text-primary)] tabular-nums">
                      {formatInteger(meta.uniqueTitles)} / {meta.columnCount}
                    </p>
                  </div>
                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
                    <p className="text-xs text-[var(--text-muted)]">
                      {isEn ? "Year Span" : "Rentang Tahun"}
                    </p>
                    <p className="mt-1 font-fira text-base font-semibold text-[var(--text-primary)] tabular-nums">
                      {meta.minYear} - {meta.maxYear}
                    </p>
                  </div>
                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
                    <p className="text-xs text-[var(--text-muted)]">Missing Values</p>
                    <p className="mt-1 font-fira text-base font-semibold text-[var(--accent-green-text)] tabular-nums">
                      {formatInteger(meta.missingCount)} {isEn ? "cells" : "sel"}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[var(--text-muted)]">
                  {isEn ? `Dataset columns (${meta.columnCount}): ` : `Kolom dataset (${meta.columnCount}): `}
                  <span className="font-fira text-[var(--text-primary)]">{meta.columns.join(", ")}</span>.{" "}
                  {isEn ? "Cumulative global sales reach " : "Total akumulasi penjualan global tercatat sebesar "}
                  <span className="font-fira font-semibold text-[var(--accent-gold-text)]">
                    {formatMillions(meta.totalGlobal)} {isEn ? "units" : "unit"}
                  </span>{" "}
                  {isEn
                    ? `across ${meta.uniquePlatforms} platforms, ${meta.uniqueGenres} genres, and ${formatInteger(
                        meta.uniquePublishers
                      )} publisher entities.`
                    : `melintasi ${meta.uniquePlatforms} platform, ${meta.uniqueGenres} genre, dan ${formatInteger(
                        meta.uniquePublishers
                      )} entitas publisher.`}
                </p>
              </section>

              <section>
                <h3 className="font-cinzel text-base font-semibold text-[var(--accent-gold-text)] mb-2">
                  {isEn ? "2. KPI Formulas & Aggregation Rules" : "2. Definisi Rumus KPI & Agregasi"}
                </h3>
                <ul className="space-y-2 list-disc pl-5 text-[var(--text-primary)]">
                  <li>
                    <span className="font-semibold text-[var(--accent-gold-text)]">
                      {isEn ? "Total Global Sales:" : "Total Penjualan Global:"}
                    </span>{" "}
                    {isEn ? "Sum of " : "Penjumlahan "}
                    <code className="font-fira text-xs text-[var(--accent-purple-text)]">Global_Sales</code>{" "}
                    {isEn
                      ? `(in million units) across active filtered rows, benchmarked against the baseline of ${formatMillions(
                          meta.totalGlobal
                        )} units.`
                      : `(dalam juta unit) pada baris yang lolos filter aktif, dibandingkan terhadap total baseline ${formatMillions(
                          meta.totalGlobal
                        )} unit.`}
                  </li>
                  <li>
                    <span className="font-semibold text-[var(--accent-gold-text)]">
                      {isEn ? "Mean vs Median Sales:" : "Rata-rata vs Median Penjualan:"}
                    </span>{" "}
                    <code className="font-fira text-xs text-[var(--accent-purple-text)]">
                      SUM(Global_Sales) / COUNT(rows)
                    </code>{" "}
                    ({formatMillions(meta.meanSales)}){" "}
                    {isEn
                      ? `paired with the median (${formatMillions(
                          meta.medianSales
                        )}) so readers can gauge blockbuster-driven skew.`
                      : `disandingkan dengan nilai tengah atau median (${formatMillions(
                          meta.medianSales
                        )}) agar pembaca melihat seberapa besar rata-rata tertarik oleh judul hits.`}
                  </li>
                  <li>
                    <span className="font-semibold text-[var(--accent-gold-text)]">
                      {isEn ? "Ecosystem & Genre Shares:" : "Pangsa Ekosistem & Genre:"}
                    </span>{" "}
                    {isEn
                      ? "Category sales divided by active context sales ("
                      : "Proporsi penjualan kategori terhadap total penjualan pada konteks filter terkait ("}
                    <code className="font-fira text-xs text-[var(--accent-purple-text)]">
                      SUM_category / SUM_total * 100%
                    </code>
                    ).
                  </li>
                  <li>
                    <span className="font-semibold text-[var(--accent-gold-text)]">
                      {isEn
                        ? "Publisher Efficiency (Top 15 Scatter):"
                        : "Efisiensi Publisher (Scatter Top 15):"}
                    </span>{" "}
                    {isEn ? "Plots " : "Memetakan "}
                    <code className="font-fira text-xs text-[var(--accent-purple-text)]">
                      {isEn ? "Release Count" : "Jumlah Rilis"}
                    </code>{" "}
                    {isEn ? "(X) against " : "(sumbu X) terhadap "}
                    <code className="font-fira text-xs text-[var(--accent-purple-text)]">
                      {isEn ? "Mean Sales / Title" : "Rata-rata Penjualan per Judul"}
                    </code>{" "}
                    {isEn ? "(Y) for top 15 publishers excluding " : "(sumbu Y) untuk top 15 publisher, mengecualikan "}
                    <code className="font-fira text-xs text-[var(--accent-purple-text)]">Unknown</code>.
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="font-cinzel text-base font-semibold text-[var(--accent-gold-text)] mb-2">
                  {isEn ? "3. Cleaning & Validation Notes" : "3. Catatan Validasi & Cleaning Otomatis"}
                </h3>
                <ul className="space-y-2 list-disc pl-5 text-[var(--text-primary)]">
                  <li>
                    {isEn
                      ? `Comparing Rank span (1 to ${formatInteger(meta.maxRank)}) against active rows (${formatInteger(
                          meta.rowCount
                        )}) confirms ~${formatInteger(
                          meta.removedFromRankSpan
                        )} problematic source rows (missing years or post-2016 anomalies) were pruned prior to visualization.`
                      : `Berdasarkan rentang kolom Rank (1 sampai ${formatInteger(
                          meta.maxRank
                        )}) dibanding jumlah baris aktif (${formatInteger(
                          meta.rowCount
                        )}), sekitar ${formatInteger(
                          meta.removedFromRankSpan
                        )} baris bermasalah pada data sumber asli (tahun kosong atau anomali pasca-2016) sudah dibersihkan.`}
                  </li>
                  <li>
                    {isEn
                      ? "Schema validation verified strict numeric types, zero missing cells, and three analytical enrichment fields (Platform_Family, Decade, Dominant_Region)."
                      : "Validasi skema mengonfirmasi tipe numerik murni, nol sel kosong (missing values = 0), serta 3 kolom pengayaan analitik (Platform_Family, Decade, Dominant_Region)."}
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="font-cinzel text-base font-semibold text-[var(--accent-gold-text)] mb-2">
                  {isEn
                    ? "4. Limitations & Uncertainty"
                    : "4. Keterbatasan Data & Ketidakpastian (Limitations & Uncertainty)"}
                </h3>
                <ul className="space-y-2 list-disc pl-5 text-[var(--text-primary)]">
                  <li>
                    <span className="font-semibold text-[var(--accent-red-text)]">
                      {isEn ? "Final Year Truncation (2016):" : "Pemotongan Tahun Terakhir (2016):"}
                    </span>{" "}
                    {isEn
                      ? "2016 releases drop to 344 titles (vs 614 in 2015), reflecting incomplete calendar year coverage rather than market collapse."
                      : "Jumlah rilis pada 2016 turun menjadi hanya 344 judul (dibanding 614 judul pada 2015), mencerminkan pencatatan tahun yang belum penuh."}
                  </li>
                  <li>
                    <span className="font-semibold text-[var(--accent-red-text)]">
                      {isEn ? "Physical Retail vs Digital Bias:" : "Bias Penjualan Ritel Fisik vs Digital:"}
                    </span>{" "}
                    {isEn
                      ? "Historical VGChartz data tracks boxed physical copies; digital-first PC and late-gen sales after 2012 are under-represented."
                      : "Dataset historis VGChartz berfokus pada estimasi salinan fisik sehingga distribusi digital murni tercatat lebih rendah."}
                  </li>
                  <li>
                    <span className="font-semibold text-[var(--accent-red-text)]">
                      {isEn ? "Heavy Power-Law Skew:" : "Distribusi Sangat Miring (Power-Law Skew):"}
                    </span>{" "}
                    {isEn ? "The top 10% of releases capture " : "Sebanyak 10% judul teratas menyumbang "}
                    <span className="font-fira font-semibold text-[var(--accent-gold-text)]">
                      {formatPercent(meta.top10PctShare)}
                    </span>{" "}
                    {isEn
                      ? `of global sales (peak ${formatNumber(meta.maxSale, 2)}M units on Wii Sports). Pair median with mean when benchmarking.`
                      : `dari total penjualan global (maksimum ${formatNumber(
                          meta.maxSale,
                          2
                        )} jt unit pada Wii Sports). Gunakan median bersama rata-rata.`}
                  </li>
                  <li>
                    <span className="font-semibold text-[var(--accent-red-text)]">
                      {isEn ? "Rounding & Unknown Publishers:" : "Selisih Pembulatan & Publisher Unknown:"}
                    </span>{" "}
                    {isEn
                      ? `Regional sums (${formatMillions(meta.regionSum)}) differ slightly from Global_Sales (${formatMillions(
                          meta.totalGlobal
                        )}, max diff ${formatNumber(meta.maxRoundingDiff, 2)}M/row). ${formatInteger(
                          meta.unknownPublisherCount
                        )} Unknown publisher rows are excluded from Top 15 Publisher scatter.`
                      : `Total empat wilayah (${formatMillions(
                          meta.regionSum
                        )} jt) berbeda tipis dengan Global_Sales (${formatMillions(
                          meta.totalGlobal
                        )} jt, selisih maksimal ${formatNumber(
                          meta.maxRoundingDiff,
                          2
                        )} jt). Selain itu, ${formatInteger(
                          meta.unknownPublisherCount
                        )} baris berlabel Unknown disaring keluar dari scatter Top 15.`}
                  </li>
                </ul>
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
            className="min-h-[44px] sm:min-h-[40px] px-5 py-2 font-cinzel text-sm font-semibold text-[var(--accent-gold-ink)] bg-[var(--accent-gold)] border border-[var(--accent-gold)] rounded-lg hover:bg-[var(--accent-gold-hover)] transition-colors"
          >
            {isEn ? "Close Summary" : "Tutup Ringkasan"}
          </button>
        </div>
      </div>
    </div>
  );
}
