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
      {
        key: "NA_Sales",
        label: isEn ? "North America (NA)" : "Amerika Utara (NA)",
        color: "var(--chart-gold)",
      },
      {
        key: "EU_Sales",
        label: isEn ? "Europe (EU)" : "Eropa (EU)",
        color: "var(--chart-purple)",
      },
      {
        key: "JP_Sales",
        label: isEn ? "Japan (JP)" : "Jepang (JP)",
        color: "var(--chart-red)",
      },
      {
        key: "Other_Sales",
        label: isEn ? "Other Regions" : "Wilayah Lainnya",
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
    if (singleYear !== null) return `${isEn ? "Year" : "Tahun"}: ${singleYear}`;
    if (yearFrom !== "ALL" && yearTo !== "ALL") {
      return `${isEn ? "Range" : "Periode"}: ${Math.min(Number(yearFrom), Number(yearTo))}-${Math.max(
        Number(yearFrom),
        Number(yearTo)
      )}`;
    }
    return yearFrom !== "ALL"
      ? `${isEn ? "From" : "Mulai"}: ${yearFrom}`
      : `${isEn ? "Until" : "Sampai"}: ${yearTo}`;
  }, [hasRange, singleYear, yearFrom, yearTo, isEn]);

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
          ? `Year ${singleYear} has no releases under the other active filters.`
          : `Tahun ${singleYear} tidak memiliki rilis pada kombinasi filter lain yang aktif.`;
      }
      const naPct = target.Global_Sales > 0 ? (target.NA_Sales / target.Global_Sales) * 100 : 0;
      const euPct = target.Global_Sales > 0 ? (target.EU_Sales / target.Global_Sales) * 100 : 0;
      const yoyNote =
        target.yoyPct !== null ? ` (${formatSignedPercent(target.yoyPct)} YoY)` : "";
      if (isEn) {
        return `In ${target.year}, ${formatInteger(target.count)} releases generated ${formatMillions(
          target.Global_Sales
        )} units${yoyNote} (NA ${formatPercent(naPct)}, EU ${formatPercent(euPct)}).`;
      }
      return `Pada tahun ${target.year}, tercatat ${formatInteger(
        target.count
      )} rilis dengan penjualan ${formatMillions(target.Global_Sales)} unit${yoyNote} (NA ${formatPercent(
        naPct
      )}, EU ${formatPercent(euPct)}).`;
    }

    const activeSlice = rangeBounds
      ? yearlyData.filter((d) => d.year >= rangeBounds.x1 && d.year <= rangeBounds.x2)
      : yearlyData;

    if (activeSlice.length === 0) {
      return isEn
        ? "No releases found inside the selected year range."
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
    const has2016 = activeSlice.some((d) => d.year === 2016);
    const tailNote = has2016
      ? isEn
        ? " The sharp drop in 2016 reflects incomplete late-year dataset coverage."
        : " Penurunan tajam pada 2016 mencerminkan cakupan tahun terakhir yang belum penuh."
      : "";

    if (peakSales.year === peakCount.year) {
      return isEn
        ? `Both sales and release count peaked together in ${peakSales.year} at ${formatMillions(
            peakSales.Global_Sales
          )} units across ${formatInteger(peakSales.count)} releases.${tailNote}`
        : `Penjualan dan jumlah rilis memuncak bersamaan pada ${peakSales.year} sebesar ${formatMillions(
            peakSales.Global_Sales
          )} unit dari ${formatInteger(peakSales.count)} rilis.${tailNote}`;
    }

    return isEn
      ? `Sales peaked in ${peakSales.year} (${formatMillions(
          peakSales.Global_Sales
        )} units), while release volume peaked in ${peakCount.year} (${formatInteger(
          peakCount.count
        )} titles).${tailNote}`
      : `Puncak penjualan terjadi pada ${peakSales.year} (${formatMillions(
          peakSales.Global_Sales
        )} unit), sedangkan volume rilis terbanyak tercatat pada ${peakCount.year} (${formatInteger(
          peakCount.count
        )} judul).${tailNote}`;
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
        className={`min-h-[34px] px-2.5 py-1 font-cinzel text-xs font-semibold rounded-md transition-colors ${
          viewMode === "regional"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "By Region" : "Per Wilayah"}
      </button>
      <button
        type="button"
        onClick={() => setViewMode("volume")}
        aria-pressed={viewMode === "volume"}
        className={`min-h-[34px] px-2.5 py-1 font-cinzel text-xs font-semibold rounded-md transition-colors ${
          viewMode === "volume"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "Total & Releases" : "Total & Rilis"}
      </button>
    </div>
  );

  const unitSuffix = isEn ? "M" : "jt";
  const unitWord = isEn ? "units" : "unit";

  return (
    <ChartCard
      title={
        isEn
          ? "How did regional video game sales trend from 1980 to 2016?"
          : "Bagaimana tren penjualan antarwilayah dari 1980 hingga 2016?"
      }
      subtitle={
        isEn
          ? "Click any year point to focus on 1 year, or adjust the year range above."
          : "Klik titik tahun untuk fokus 1 tahun, atau gunakan filter rentang tahun di atas."
      }
      headerAction={modeSwitcher}
      activeBadge={rangeBadge}
      onClearBadge={() => {
        setYearFrom("ALL");
        setYearTo("ALL");
      }}
      exportFilename="tren_penjualan_tahunan.png"
      insight={insight}
      className="lg:col-span-8"
    >
      {viewMode === "regional" ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3 text-xs text-[var(--text-primary)]">
          {regionSeries.map((series) => (
            <div key={series.key} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: series.color }}
                aria-hidden="true"
              />
              <span>{series.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3 text-xs text-[var(--text-primary)]">
          <div className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: "var(--chart-gold)" }}
              aria-hidden="true"
            />
            <span>
              {isEn ? "Global Sales (million units)" : "Total Penjualan Global (juta unit)"}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-0.5 shrink-0"
              style={{ backgroundColor: "var(--chart-green)" }}
              aria-hidden="true"
            />
            <span>{isEn ? "Release Count" : "Jumlah Rilis Game"}</span>
          </div>
        </div>
      )}

      <div className="h-[310px] w-full">
        {yearlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {viewMode === "regional" ? (
              <AreaChart
                data={yearlyData}
                margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                onClick={handleChartClick}
                className="cursor-pointer"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-muted)" }}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={54}
                  tickFormatter={(val) => `${formatNumber(val, 0)} ${unitSuffix}`}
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
                          { label: isEn ? "Global Total" : "Total Global", value: `${formatMillions(d.Global_Sales)} ${unitWord}` },
                          { label: isEn ? "North America" : "Amerika Utara", value: `${formatMillions(d.NA_Sales)}`, color: "var(--chart-gold)" },
                          { label: isEn ? "Europe" : "Eropa", value: `${formatMillions(d.EU_Sales)}`, color: "var(--chart-purple)" },
                          { label: isEn ? "Japan" : "Jepang", value: `${formatMillions(d.JP_Sales)}`, color: "var(--chart-red)" },
                          { label: isEn ? "Other" : "Lainnya", value: `${formatMillions(d.Other_Sales)}`, color: "var(--chart-neutral)" },
                        ]}
                        footer={`${isEn ? "Releases" : "Rilis"}: ${formatInteger(d.count)} game${yoyText}`}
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
                    strokeWidth={1.75}
                    activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--chart-highlight)" }}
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
                margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                onClick={handleChartClick}
                className="cursor-pointer"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-muted)" }}
                  minTickGap={24}
                />
                <YAxis
                  yAxisId="sales"
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(val) => `${formatNumber(val, 0)} ${unitSuffix}`}
                />
                <YAxis
                  yAxisId="count"
                  orientation="right"
                  tick={{ fontSize: 12, fill: "var(--chart-green)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={54}
                  tickFormatter={(val) => `${formatInteger(val)}`}
                  label={{
                    value: isEn ? "Releases" : "Rilis",
                    position: "insideTopRight",
                    offset: -4,
                    style: { fontSize: 11, fill: "var(--chart-green)", fontFamily: "Fira Code, monospace" },
                  }}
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
                          { label: isEn ? "Global Total" : "Total Global", value: `${formatMillions(d.Global_Sales)} ${unitWord}`, color: "var(--chart-gold)" },
                          { label: isEn ? "Releases" : "Jumlah Rilis", value: `${formatInteger(d.count)} game`, color: "var(--chart-green)" },
                        ]}
                        footer={`${isEn ? "Click point to toggle year filter" : "Klik titik untuk filter tahun"}${yoyText}`}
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
                  strokeWidth={2}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--chart-highlight)" }}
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
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--chart-highlight)" }}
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
          <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
            {isEn
              ? "No annual trend data for the active filters."
              : "Tidak ada tren tahunan untuk filter aktif."}
          </div>
        )}
      </div>
    </ChartCard>
  );
}
