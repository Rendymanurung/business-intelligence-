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
      className="print-break-avoid scroll-mt-16"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <article className="bg-[var(--bg-elevated)] border border-[var(--accent-gold)]/60 rounded-xl px-3.5 py-2.5 shadow-[var(--gold-glow)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-fell text-xs font-semibold text-[var(--text-primary)] truncate">
              {isEn ? "Total Global Sales" : "Total Penjualan Global"}
            </h2>
            <span className="font-fell text-[11px] font-semibold text-white bg-[var(--accent-purple-fill)] rounded-sm px-1.5 py-0.5 tabular-nums shrink-0">
              {formatPercent(summary.globalShareOfAll)}
            </span>
          </div>

          <div className="mt-1 flex items-baseline justify-between gap-2 tabular-nums">
            <p className="font-fira text-lg sm:text-xl font-semibold text-[var(--accent-gold-text)] leading-tight">
              {formatMillions(summary.totalGlobal)}{" "}
              <span className="font-fell text-xs font-normal text-[var(--text-muted)]">
                {copy.unitLabel}
              </span>
            </p>
            {periodDelta && (
              <span
                className={`font-fira text-[11px] font-semibold ${
                  periodDelta.salesDeltaPct >= 0
                    ? "text-[var(--accent-green-text)]"
                    : "text-[var(--accent-red-text)]"
                }`}
                title={periodDelta.label}
              >
                {formatSignedPercent(periodDelta.salesDeltaPct)}
              </span>
            )}
          </div>

          {regionalSegments.length > 0 && (
            <div className="mt-1.5 space-y-1">
              <div
                className="h-1.5 w-full rounded-sm overflow-hidden flex bg-[var(--bg-inset)]"
                role="img"
                aria-label={
                  isEn
                    ? "Regional sales breakdown NA EU JP Other"
                    : "Proporsi penjualan regional NA EU JP Lainnya"
                }
              >
                {regionalSegments.map((seg) => (
                  <div
                    key={seg.key}
                    style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                    className="h-full"
                    title={`${seg.label}: ${formatMillions(seg.value)} (${formatPercent(seg.pct)})`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-[10px] font-fira text-[var(--text-muted)] tabular-nums">
                {regionalSegments.map((seg) => (
                  <span key={seg.key}>
                    {seg.label} {formatPercent(seg.pct, 0)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </article>

        <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-fell text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? "Total Game Releases" : "Total Rilis Game"}
            </h2>
            {periodDelta && (
              <span
                className={`font-fira text-[11px] font-semibold tabular-nums ${
                  periodDelta.countDeltaPct >= 0
                    ? "text-[var(--accent-green-text)]"
                    : "text-[var(--accent-red-text)]"
                }`}
                title={periodDelta.label}
              >
                {formatSignedPercent(periodDelta.countDeltaPct)}
              </span>
            )}
          </div>
          <p className="mt-1 font-fira text-lg sm:text-xl font-semibold text-[var(--text-primary)] tabular-nums leading-tight">
            {formatInteger(summary.count)}
          </p>
          <p className="mt-1.5 text-[11px] text-[var(--text-muted)] font-fira tabular-nums truncate">
            {formatInteger(summary.uniqueTitles)} {isEn ? "titles" : "judul"} ·{" "}
            {formatInteger(summary.uniquePlatforms)} platform
          </p>
        </article>

        <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-fell text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? "Mean / Median Sales" : "Rata-rata / Median Rilis"}
            </h2>
            <span className="font-fira text-[11px] font-semibold text-[var(--accent-green-text)] tabular-nums">
              Med: {formatMillions(summary.medianSales)}
            </span>
          </div>
          <p className="mt-1 font-fira text-lg sm:text-xl font-semibold text-[var(--text-primary)] tabular-nums leading-tight">
            {formatMillions(summary.avgSales)}
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-[var(--bg-inset)] rounded-sm overflow-hidden">
              <div
                className="h-full bg-[var(--accent-green-text)] rounded-sm"
                style={{ width: `${medianRatioPct}%` }}
              />
            </div>
            <span className="text-[10px] text-[var(--text-muted)] shrink-0">
              {isEn ? "Hit skew" : "Skew hits"}
            </span>
          </div>
        </article>

        <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-fell text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? "Leading Genre" : "Genre Pemimpin"}
            </h2>
            {summary.topGenre && (
              <span className="font-fira text-[11px] font-semibold text-[var(--accent-gold-text)] tabular-nums">
                {formatPercent(summary.topGenre.share)}
              </span>
            )}
          </div>
          <p className="mt-1 font-fell text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate leading-tight">
            {summary.topGenre ? summary.topGenre.name : "-"}
          </p>
          {summary.topGenre ? (
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-[var(--bg-inset)] rounded-sm overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-gold)] rounded-sm"
                  style={{ width: `${Math.min(100, summary.topGenre.share)}%` }}
                />
              </div>
              <span className="font-fira text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                {formatMillions(summary.topGenre.sales)}
              </span>
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">-</p>
          )}
        </article>
      </div>
    </section>
  );
}
