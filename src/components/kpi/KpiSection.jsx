import { useMemo } from "react";
import { useFilters } from "../../context/FilterContext";
import {
  computePeriodComparison,
  formatInteger,
  formatMillions,
  formatPercent,
  formatSignedPercent,
  summarizeDataset,
} from "../../utils/formatters";
import { getCopy } from "../../utils/i18n";

export default function KpiSection() {
  const {
    filteredData,
    baselineTotals,
    dataForPeriodComparison,
    effectiveComparisonRange,
    language,
  } = useFilters();
  const copy = getCopy(language);
  const isEn = language === "en";

  const summary = useMemo(
    () => summarizeDataset(filteredData, baselineTotals),
    [filteredData, baselineTotals]
  );

  const periodDelta = useMemo(
    () =>
      computePeriodComparison(
        dataForPeriodComparison,
        effectiveComparisonRange.from,
        effectiveComparisonRange.to
      ),
    [dataForPeriodComparison, effectiveComparisonRange]
  );

  const regionalSegments = useMemo(() => {
    const denom =
      summary.totalNA + summary.totalEU + summary.totalJP + summary.totalOther;
    if (denom <= 0) return [];
    return [
      { key: "NA", label: "NA", value: summary.totalNA, pct: (summary.totalNA / denom) * 100, color: "var(--chart-gold)" },
      { key: "EU", label: "EU", value: summary.totalEU, pct: (summary.totalEU / denom) * 100, color: "var(--chart-purple)" },
      { key: "JP", label: "JP", value: summary.totalJP, pct: (summary.totalJP / denom) * 100, color: "var(--chart-red)" },
      {
        key: "Other",
        label: isEn ? "Other" : "Lainnya",
        value: summary.totalOther,
        pct: (summary.totalOther / denom) * 100,
        color: "var(--chart-neutral)",
      },
    ];
  }, [summary, isEn]);

  const medianRatioPct =
    summary.avgSales > 0 ? Math.min(100, (summary.medianSales / summary.avgSales) * 100) : 0;

  return (
    <section
      id="sec-kpi"
      aria-label={isEn ? "Executive KPI summary" : "Ringkasan indikator kinerja utama"}
      className="space-y-3 print-break-avoid scroll-mt-24"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-cinzel text-base sm:text-lg font-semibold text-[var(--text-primary)]">
          {copy.sec01}
        </h2>
        <span className="text-xs text-[var(--text-muted)] font-fira tabular-nums">
          {isEn ? "Active share:" : "Porsi cakupan:"}{" "}
          {formatPercent(summary.globalShareOfAll)}{" "}
          {isEn ? "of historical sales" : "dari total penjualan historis"}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <article className="lg:col-span-5 bg-[var(--bg-elevated)] border border-[var(--accent-gold)]/60 rounded-2xl p-6 shadow-[var(--gold-glow)] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-cinzel text-sm font-semibold text-[var(--text-primary)]">
                {isEn ? "Total Global Sales" : "Total Penjualan Global"}
              </h3>
              <span className="font-cinzel text-xs font-semibold text-white bg-[var(--accent-purple-fill)] rounded-md px-2.5 py-0.5 tabular-nums">
                {formatPercent(summary.globalShareOfAll)} {isEn ? "market" : "pasar"}
              </span>
            </div>

            <p className="mt-3 font-fira text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--accent-gold-text)] tabular-nums">
              {formatMillions(summary.totalGlobal)}{" "}
              <span className="font-spectral text-base font-normal text-[var(--text-muted)]">
                {copy.unitLabel}
              </span>
            </p>

            {periodDelta && (
              <p className="mt-2 text-xs text-[var(--text-muted)] tabular-nums">
                {isEn ? "Period change:" : "Perubahan periode:"}{" "}
                <span
                  className={`font-fira font-semibold ${
                    periodDelta.salesDeltaPct >= 0
                      ? "text-[var(--accent-green-text)]"
                      : "text-[var(--accent-red-text)]"
                  }`}
                >
                  {formatSignedPercent(periodDelta.salesDeltaPct)}
                </span>{" "}
                ({periodDelta.label})
              </p>
            )}
          </div>

          {regionalSegments.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
              <div
                className="h-2.5 w-full rounded-sm overflow-hidden flex bg-[var(--bg-inset)] border border-[var(--border-subtle)]"
                role="img"
                aria-label={
                  isEn
                    ? "Regional sales breakdown across NA, EU, JP, and Other"
                    : "Proporsi penjualan regional NA, EU, JP, dan wilayah lainnya"
                }
              >
                {regionalSegments.map((seg) => (
                  <div
                    key={seg.key}
                    style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                    className="h-full transition-all duration-300"
                    title={`${seg.label}: ${formatMillions(seg.value)} (${formatPercent(seg.pct)})`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-[var(--text-primary)] tabular-nums">
                {regionalSegments.map((seg) => (
                  <span key={seg.key} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: seg.color }}
                      aria-hidden="true"
                    />
                    <span className="font-medium text-[var(--text-primary)]">
                      {seg.label}
                    </span>
                    <span className="font-fira text-[var(--text-muted)]">
                      {formatPercent(seg.pct)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </article>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <h3 className="font-cinzel text-xs font-semibold text-[var(--text-muted)]">
                {isEn ? "Total Game Releases" : "Total Rilis Game"}
              </h3>
              <p className="mt-2 font-fira text-2xl sm:text-[28px] font-semibold text-[var(--text-primary)] tabular-nums">
                {formatInteger(summary.count)}
              </p>
              {periodDelta && (
                <p className="mt-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                  <span
                    className={`font-fira font-semibold ${
                      periodDelta.countDeltaPct >= 0
                        ? "text-[var(--accent-green-text)]"
                        : "text-[var(--accent-red-text)]"
                    }`}
                  >
                    {formatSignedPercent(periodDelta.countDeltaPct)}
                  </span>{" "}
                  {copy.releases} ({periodDelta.label})
                </p>
              )}
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] space-y-1 tabular-nums">
              <p>
                <span className="font-fira font-semibold text-[var(--text-primary)]">
                  {formatInteger(summary.uniqueTitles)}
                </span>{" "}
                {isEn ? "unique titles" : "judul unik"}
              </p>
              <p>
                {isEn ? "Across " : "Tersebar di "}
                <span className="font-fira font-semibold text-[var(--text-primary)]">
                  {formatInteger(summary.uniquePlatforms)}
                </span>{" "}
                platform
              </p>
            </div>
          </article>

          <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <h3 className="font-cinzel text-xs font-semibold text-[var(--text-muted)]">
                {isEn ? "Mean Sales / Release" : "Rata-rata Penjualan / Rilis"}
              </h3>
              <p className="mt-2 font-fira text-2xl sm:text-[28px] font-semibold text-[var(--text-primary)] tabular-nums">
                {formatMillions(summary.avgSales)}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-1.5">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[var(--text-muted)]">Median</span>
                <span className="font-fira font-semibold text-[var(--accent-green-text)]">
                  {formatMillions(summary.medianSales)}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[var(--bg-inset)] rounded-sm overflow-hidden border border-[var(--border-subtle)]">
                <div
                  className="h-full bg-[var(--accent-green-text)] rounded-sm transition-all duration-300"
                  style={{ width: `${medianRatioPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {isEn
                  ? "Mean-to-median gap reflects blockbuster skew"
                  : "Jarak mean ke median menandakan skew judul hits"}
              </p>
            </div>
          </article>

          <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <h3 className="font-cinzel text-xs font-semibold text-[var(--text-muted)]">
                {isEn ? "Leading Genre" : "Genre Pemimpin"}
              </h3>
              <p className="mt-2 font-cinzel text-xl sm:text-2xl font-bold text-[var(--text-primary)] truncate">
                {summary.topGenre ? summary.topGenre.name : "-"}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-1.5 tabular-nums">
              {summary.topGenre ? (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Volume</span>
                    <span className="font-fira font-semibold text-[var(--accent-gold-text)]">
                      {formatMillions(summary.topGenre.sales)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[var(--bg-inset)] rounded-sm overflow-hidden border border-[var(--border-subtle)]">
                    <div
                      className="h-full bg-[var(--accent-gold)] rounded-sm transition-all duration-300"
                      style={{ width: `${Math.min(100, summary.topGenre.share)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {formatPercent(summary.topGenre.share)}{" "}
                    {isEn ? "of active sales" : "dari total penjualan aktif"}
                  </p>
                </>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  {isEn ? "No matching data" : "Tidak ada data pada filter"}
                </p>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
