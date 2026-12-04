import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFilters } from "../../context/FilterContext";
import {
  aggregateByYear,
  formatInteger,
  formatMillions,
  formatNumber,
  formatPercent,
  formatSignedPercent,
} from "../../utils/formatters";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

export default function SalesTrendChart() {
  const {
    dataForYearChart,
    yearFrom,
    yearTo,
    setYearFrom,
    setYearTo,
    toggleYear,
    language,
  } = useFilters();
  const [viewMode, setViewMode] = useState("regional");
  const isEn = language === "en";

  const regionSeries = useMemo(
    () => [
      { key: "NA_Sales", label: "NA", color: "var(--chart-gold)" },
      { key: "EU_Sales", label: "EU", color: "var(--chart-purple)" },
      { key: "JP_Sales", label: "JP", color: "var(--chart-red)" },
      {
        key: "Other_Sales",
        label: isEn ? "Other" : "Lainnya",
        color: "var(--chart-neutral)",
      },
    ],
    [isEn]
  );

  const yearlyData = useMemo(() => aggregateByYear(dataForYearChart), [dataForYearChart]);

  const hasRange = yearFrom !== "ALL" || yearTo !== "ALL";
  const singleYear =
    yearFrom !== "ALL" && yearTo !== "ALL" && yearFrom === yearTo ? Number(yearFrom) : null;

  const rangeBounds = useMemo(() => {
    if (!hasRange || yearlyData.length === 0) return null;
    const minDataYear = yearlyData[0].year;
    const maxDataYear = yearlyData[yearlyData.length - 1].year;
    const f = yearFrom !== "ALL" ? Number(yearFrom) : minDataYear;
    const t = yearTo !== "ALL" ? Number(yearTo) : maxDataYear;
    return { x1: Math.min(f, t), x2: Math.max(f, t) };
  }, [hasRange, yearFrom, yearTo, yearlyData]);

  const rangeBadge = useMemo(() => {
    if (!hasRange) return null;
    if (singleYear !== null) return `${singleYear}`;
    if (yearFrom !== "ALL" && yearTo !== "ALL") {
      return `${Math.min(Number(yearFrom), Number(yearTo))}-${Math.max(
        Number(yearFrom),
        Number(yearTo)
      )}`;
    }
    return yearFrom !== "ALL" ? `>= ${yearFrom}` : `<= ${yearTo}`;
  }, [hasRange, singleYear, yearFrom, yearTo]);

  const insight = useMemo(() => {
    if (yearlyData.length === 0) {
      return isEn
        ? "No annual data matches the active filters."
        : "Belum ada data tahunan yang cocok dengan kombinasi filter saat ini.";
    }
    if (singleYear !== null) {
      const target = yearlyData.find((d) => d.year === singleYear);
      if (!target) {
        return isEn
          ? `Year ${singleYear} has no releases under active filters.`
          : `Tahun ${singleYear} tidak memiliki rilis pada filter aktif.`;
      }
      const naPct = target.Global_Sales > 0 ? (target.NA_Sales / target.Global_Sales) * 100 : 0;
      const euPct = target.Global_Sales > 0 ? (target.EU_Sales / target.Global_Sales) * 100 : 0;
      const yoyNote =
        target.yoyPct !== null ? ` (${formatSignedPercent(target.yoyPct)} YoY)` : "";
      if (isEn) {
        return `In ${target.year}: ${formatInteger(target.count)} releases, ${formatMillions(
          target.Global_Sales
        )} units${yoyNote} (NA ${formatPercent(naPct)}, EU ${formatPercent(euPct)}).`;
      }
      return `Tahun ${target.year}: ${formatInteger(target.count)} rilis, ${formatMillions(
        target.Global_Sales
      )} unit${yoyNote} (NA ${formatPercent(naPct)}, EU ${formatPercent(euPct)}).`;
    }

    const activeSlice = rangeBounds
      ? yearlyData.filter((d) => d.year >= rangeBounds.x1 && d.year <= rangeBounds.x2)
      : yearlyData;

    if (activeSlice.length === 0) {
      return isEn
        ? "No releases inside the selected year range."
        : "Tidak ada rilis pada rentang tahun terpilih.";
    }

    const peakSales = activeSlice.reduce(
      (best, cur) => (cur.Global_Sales > best.Global_Sales ? cur : best),
      activeSlice[0]
    );
    const peakCount = activeSlice.reduce(
      (best, cur) => (cur.count > best.count ? cur : best),
      activeSlice[0]
    );

    if (peakSales.year === peakCount.year) {
      return isEn
        ? `Sales & releases peaked in ${peakSales.year}: ${formatMillions(
            peakSales.Global_Sales
          )} units (${formatInteger(peakSales.count)} releases).`
        : `Puncak penjualan & rilis terjadi pada ${peakSales.year}: ${formatMillions(
            peakSales.Global_Sales
          )} unit (${formatInteger(peakSales.count)} judul).`;
    }

    return isEn
      ? `Sales peaked in ${peakSales.year} (${formatMillions(
          peakSales.Global_Sales
        )}); volume peaked in ${peakCount.year} (${formatInteger(peakCount.count)} titles).`
      : `Puncak penjualan pada ${peakSales.year} (${formatMillions(
          peakSales.Global_Sales
        )}); rilis terbanyak pada ${peakCount.year} (${formatInteger(peakCount.count)} judul).`;
  }, [yearlyData, singleYear, rangeBounds, isEn]);

  const handleChartClick = (state) => {
    const fallbackIndex = Number(state?.activeTooltipIndex);
    const clickedYear =
      state?.activeLabel ??
      (Number.isInteger(fallbackIndex) ? yearlyData[fallbackIndex]?.year : undefined);
    if (clickedYear !== undefined && clickedYear !== null) {
      toggleYear(clickedYear);
    }
  };

  const modeSwitcher = (
    <div
      role="group"
      aria-label={isEn ? "Annual trend chart mode" : "Mode visualisasi tren tahunan"}
      className="inline-flex rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] p-0.5"
    >
      <button
        type="button"
        onClick={() => setViewMode("regional")}
        aria-pressed={viewMode === "regional"}
        className={`min-h-[28px] px-2 py-0.5 font-fell text-[11px] font-semibold rounded-md transition-colors ${
          viewMode === "regional"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "Region" : "Wilayah"}
      </button>
      <button
        type="button"
        onClick={() => setViewMode("volume")}
        aria-pressed={viewMode === "volume"}
        className={`min-h-[28px] px-2 py-0.5 font-fell text-[11px] font-semibold rounded-md transition-colors ${
          viewMode === "volume"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "Volume" : "Rilis"}
      </button>
    </div>
  );

  const unitSuffix = isEn ? "M" : "jt";
  const unitWord = isEn ? "units" : "unit";

  return (
    <ChartCard
      title={isEn ? "Regional Sales Trend (1980-2016)" : "Tren Penjualan Wilayah (1980-2016)"}
      subtitle={isEn ? "Click any year point to filter" : "Klik titik tahun untuk cross-filter"}
      headerAction={modeSwitcher}
      activeBadge={rangeBadge}
      onClearBadge={() => {
        setYearFrom("ALL");
        setYearTo("ALL");
      }}
      exportFilename="tren_penjualan_tahunan.png"
      insight={insight}
    >
      <div className="flex-1 min-h-[210px] flex flex-col gap-1.5">
        {viewMode === "regional" ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--text-primary)]">
            {regionSeries.map((series) => (
              <div key={series.key} className="inline-flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-sm shrink-0"
                  style={{ backgroundColor: series.color }}
                  aria-hidden="true"
                />
                <span>{series.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--text-primary)]">
            <div className="inline-flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-sm shrink-0"
                style={{ backgroundColor: "var(--chart-gold)" }}
                aria-hidden="true"
              />
              <span>{isEn ? "Global Sales" : "Penjualan Global"}</span>
            </div>
            <div className="inline-flex items-center gap-1">
              <span
                className="w-2.5 h-0.5 shrink-0"
                style={{ backgroundColor: "var(--chart-green)" }}
                aria-hidden="true"
              />
              <span>{isEn ? "Releases" : "Jumlah Rilis"}</span>
            </div>
          </div>
        )}

        <div className="flex-1 min-h-[185px] w-full">
          {yearlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              {viewMode === "regional" ? (
                <AreaChart
                  data={yearlyData}
                  margin={{ top: 6, right: 6, left: -4, bottom: 0 }}
                  onClick={handleChartClick}
                  className="cursor-pointer"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="year"
                    tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--chart-muted)" }}
                    minTickGap={26}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                    tickLine={false}
                    axisLine={false}
                    width={42}
                    tickFormatter={(val) => `${formatNumber(val, 0)}${unitSuffix}`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const d = payload[0].payload;
                      const yoyText =
                        d.yoyPct !== null ? ` · YoY: ${formatSignedPercent(d.yoyPct)}` : "";
                      return (
                        <ChartTooltip
                          title={`${isEn ? "Year" : "Tahun"} ${d.year}`}
                          rows={[
                            { label: isEn ? "Global" : "Global", value: `${formatMillions(d.Global_Sales)} ${unitWord}` },
                            { label: "NA", value: `${formatMillions(d.NA_Sales)}`, color: "var(--chart-gold)" },
                            { label: "EU", value: `${formatMillions(d.EU_Sales)}`, color: "var(--chart-purple)" },
                            { label: "JP", value: `${formatMillions(d.JP_Sales)}`, color: "var(--chart-red)" },
                            { label: isEn ? "Other" : "Lain", value: `${formatMillions(d.Other_Sales)}`, color: "var(--chart-neutral)" },
                          ]}
                          footer={`${isEn ? "Releases" : "Rilis"}: ${formatInteger(d.count)}${yoyText}`}
                        />
                      );
                    }}
                  />
                  {rangeBounds && singleYear === null && (
                    <ReferenceArea
                      x1={rangeBounds.x1}
                      x2={rangeBounds.x2}
                      fill="var(--chart-gold)"
                      fillOpacity={0.14}
                      stroke="var(--chart-gold)"
                      strokeOpacity={0.5}
                    />
                  )}
                  {regionSeries.map((series) => (
                    <Area
                      key={series.key}
                      type="monotone"
                      dataKey={series.key}
                      stackId="1"
                      stroke={series.color}
                      fill={series.color}
                      fillOpacity={0.72}
                      strokeWidth={1.5}
                      activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--chart-highlight)" }}
                      isAnimationActive="auto"
                      animationBegin={0}
                      animationDuration={650}
                      animationEasing="ease-out"
                    />
                  ))}
                  {singleYear !== null && (
                    <ReferenceLine
                      x={singleYear}
                      stroke="var(--chart-highlight)"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                  )}
                </AreaChart>
              ) : (
                <ComposedChart
                  data={yearlyData}
                  margin={{ top: 6, right: 2, left: -4, bottom: 0 }}
                  onClick={handleChartClick}
                  className="cursor-pointer"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="year"
                    tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--chart-muted)" }}
                    minTickGap={26}
                  />
                  <YAxis
                    yAxisId="sales"
                    tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                    tickLine={false}
                    axisLine={false}
                    width={42}
                    tickFormatter={(val) => `${formatNumber(val, 0)}${unitSuffix}`}
                  />
                  <YAxis
                    yAxisId="count"
                    orientation="right"
                    tick={{ fontSize: 10, fill: "var(--chart-green)", fontFamily: "Fira Code, monospace" }}
                    tickLine={false}
                    axisLine={false}
                    width={38}
                    tickFormatter={(val) => `${formatInteger(val)}`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const d = payload[0].payload;
                      const yoyText =
                        d.yoyPct !== null ? ` · YoY: ${formatSignedPercent(d.yoyPct)}` : "";
                      return (
                        <ChartTooltip
                          title={`${isEn ? "Year" : "Tahun"} ${d.year}`}
                          rows={[
                            { label: "Global", value: `${formatMillions(d.Global_Sales)} ${unitWord}`, color: "var(--chart-gold)" },
                            { label: isEn ? "Releases" : "Rilis", value: `${formatInteger(d.count)} game`, color: "var(--chart-green)" },
                          ]}
                          footer={`${isEn ? "Click point to filter" : "Klik titik untuk filter"}${yoyText}`}
                        />
                      );
                    }}
                  />
                  {rangeBounds && singleYear === null && (
                    <ReferenceArea
                      yAxisId="sales"
                      x1={rangeBounds.x1}
                      x2={rangeBounds.x2}
                      fill="var(--chart-gold)"
                      fillOpacity={0.14}
                      stroke="var(--chart-gold)"
                      strokeOpacity={0.5}
                    />
                  )}
                  <Area
                    yAxisId="sales"
                    type="monotone"
                    dataKey="Global_Sales"
                    stroke="var(--chart-gold)"
                    fill="var(--chart-gold)"
                    fillOpacity={0.25}
                    strokeWidth={1.8}
                    activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--chart-highlight)" }}
                    isAnimationActive="auto"
                    animationBegin={0}
                    animationDuration={650}
                    animationEasing="ease-out"
                  />
                  <Line
                    yAxisId="count"
                    type="monotone"
                    dataKey="count"
                    stroke="var(--chart-green)"
                    strokeWidth={1.8}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--chart-highlight)" }}
                    isAnimationActive="auto"
                    animationBegin={0}
                    animationDuration={650}
                    animationEasing="ease-out"
                  />
                  {singleYear !== null && (
                    <ReferenceLine
                      yAxisId="sales"
                      x={singleYear}
                      stroke="var(--chart-highlight)"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                  )}
                </ComposedChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
              {isEn
                ? "No annual trend data for active filters."
                : "Tidak ada tren tahunan untuk filter aktif."}
            </div>
          )}
        </div>
      </div>
    </ChartCard>
  );
}
