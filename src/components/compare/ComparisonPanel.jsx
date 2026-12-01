import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFilters } from "../../context/FilterContext";
import {
  computeComparisonData,
  formatInteger,
  formatMillions,
  formatNumber,
  formatPercent,
} from "../../utils/formatters";
import ChartCard from "../charts/ChartCard";
import ChartTooltip from "../charts/ChartTooltip";

const DIMENSIONS = [
  { key: "Platform_Family", idLabel: "Ekosistem Platform", enLabel: "Platform Ecosystem" },
  { key: "Platform", idLabel: "Konsol Spesifik", enLabel: "Specific Platform" },
  { key: "Genre", idLabel: "Genre", enLabel: "Genre" },
  { key: "Publisher", idLabel: "Publisher", enLabel: "Publisher" },
  { key: "Decade", idLabel: "Dekade", enLabel: "Decade" },
];

export default function ComparisonPanel() {
  const { rawData, filteredData, language } = useFilters();
  const isEn = language === "en";

  const [dimension, setDimension] = useState("Platform_Family");
  const [scope, setScope] = useState("all");
  const [entityA, setEntityA] = useState("Sony");
  const [entityB, setEntityB] = useState("Nintendo");

  const sourceRecords = useMemo(
    () => (scope === "filtered" ? filteredData : rawData),
    [scope, filteredData, rawData]
  );

  const entityOptions = useMemo(() => {
    const totals = new Map();
    for (const row of sourceRecords) {
      const val = row[dimension];
      if (!val || val === "Unknown") continue;
      totals.set(val, (totals.get(val) || 0) + (Number(row.Global_Sales) || 0));
    }
    const sorted = Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, sales]) => ({ name, sales }));
    return dimension === "Publisher" ? sorted.slice(0, 40) : sorted;
  }, [sourceRecords, dimension]);

  useEffect(() => {
    if (entityOptions.length === 0) return;
    const names = entityOptions.map((o) => o.name);
    const hasA = names.includes(entityA);
    const hasB = names.includes(entityB);
    if (!hasA) {
      setEntityA(names[0]);
    }
    if (!hasB) {
      setEntityB(names[1] || names[0]);
    }
  }, [entityOptions, entityA, entityB]);

  const handleDimensionChange = (nextDim) => {
    setDimension(nextDim);
    const defaults = {
      Platform_Family: ["Sony", "Nintendo"],
      Platform: ["PS2", "X360"],
      Genre: ["Action", "Sports"],
      Publisher: ["Nintendo", "Electronic Arts"],
      Decade: ["2000s", "2010s"],
    };
    const [defA, defB] = defaults[nextDim] || [];
    if (defA) setEntityA(defA);
    if (defB) setEntityB(defB);
  };

  const handleSwap = () => {
    setEntityA(entityB);
    setEntityB(entityA);
  };

  const { statsA, statsB, regionalChart, trendChart } = useMemo(
    () => computeComparisonData(sourceRecords, dimension, entityA, entityB),
    [sourceRecords, dimension, entityA, entityB]
  );

  const unitWord = isEn ? "units" : "unit";

  const regionalInsight = useMemo(() => {
    if (statsA.count === 0 && statsB.count === 0) {
      return isEn
        ? "Select two valid entities to inspect regional head-to-head performance."
        : "Pilih dua entitas yang valid untuk membandingkan performa antarwilayah.";
    }
    const maxA = regionalChart.reduce((best, r) => (r.a > best.a ? r : best), regionalChart[0]);
    const maxB = regionalChart.reduce((best, r) => (r.b > best.b ? r : best), regionalChart[0]);
    if (isEn) {
      return `${entityA} generates its largest volume in ${maxA.region} (${formatMillions(
        maxA.a
      )}), while ${entityB} peaks in ${maxB.region} (${formatMillions(maxB.b)}).`;
    }
    return `${entityA} mencetak volume terbesar di wilayah ${maxA.region} (${formatMillions(
      maxA.a
    )}), sedangkan ${entityB} terkuat di wilayah ${maxB.region} (${formatMillions(maxB.b)}).`;
  }, [regionalChart, statsA.count, statsB.count, entityA, entityB, isEn]);

  const trendInsight = useMemo(() => {
    if (trendChart.length === 0) {
      return isEn
        ? "No overlapping yearly trajectory under the current dataset scope."
        : "Belum ada data tren tahunan untuk pasangan entitas ini.";
    }
    const peakA = trendChart.reduce((best, cur) => (cur.a > best.a ? cur : best), trendChart[0]);
    const peakB = trendChart.reduce((best, cur) => (cur.b > best.b ? cur : best), trendChart[0]);
    if (isEn) {
      return `${entityA} peaked in ${peakA.year} (${formatMillions(
        peakA.a
      )}), whereas ${entityB} reached its yearly high in ${peakB.year} (${formatMillions(
        peakB.b
      )}).`;
    }
    return `Puncak tahunan ${entityA} terjadi pada ${peakA.year} (${formatMillions(
      peakA.a
    )}), sementara ${entityB} memuncak pada ${peakB.year} (${formatMillions(peakB.b)}).`;
  }, [trendChart, entityA, entityB, isEn]);

  const ratioDeltaPct = useMemo(() => {
    if (statsB.totalGlobal <= 0) return null;
    return ((statsA.totalGlobal - statsB.totalGlobal) / statsB.totalGlobal) * 100;
  }, [statsA.totalGlobal, statsB.totalGlobal]);

  return (
    <section
      id="sec-compare"
      aria-label={isEn ? "Side by side entity comparison" : "Komparasi segmen berdampingan"}
      className="space-y-4 scroll-mt-24"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-cinzel text-base sm:text-lg font-semibold text-[var(--text-primary)]">
          {isEn ? "Segment Comparison A vs B" : "Komparasi Segmen A vs B"}
        </h2>
        <span className="text-xs text-[var(--text-muted)]">
          {isEn
            ? "Head-to-head volume, regional strength, and historical trajectory"
            : "Perbandingan langsung volume, kekuatan wilayah, dan lintasan tahunan"}
        </span>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={isEn ? "Comparison dimension" : "Dimensi perbandingan"}
          >
            {DIMENSIONS.map((dim) => {
              const active = dimension === dim.key;
              return (
                <button
                  key={dim.key}
                  type="button"
                  onClick={() => handleDimensionChange(dim.key)}
                  aria-pressed={active}
                  className={`min-h-[40px] sm:min-h-[34px] px-3 py-1 rounded-xl font-cinzel text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                      : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-muted)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isEn ? dim.enLabel : dim.idLabel}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={isEn ? "Dataset scope for comparison" : "Cakupan dataset komparasi"}
            className="inline-flex rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] p-0.5 self-start lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setScope("all")}
              aria-pressed={scope === "all"}
              className={`min-h-[34px] px-3 py-1 font-cinzel text-xs font-semibold rounded-md transition-colors ${
                scope === "all"
                  ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isEn ? "Full Dataset (16,322)" : "Semua Data (16.322)"}
            </button>
            <button
              type="button"
              onClick={() => setScope("filtered")}
              aria-pressed={scope === "filtered"}
              className={`min-h-[34px] px-3 py-1 font-cinzel text-xs font-semibold rounded-md transition-colors ${
                scope === "filtered"
                  ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isEn
                ? `Active Filter (${formatInteger(filteredData.length)})`
                : `Terfilter (${formatInteger(filteredData.length)})`}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="compare-entity-a"
              className="flex items-center gap-2 font-cinzel text-xs font-semibold text-[var(--text-primary)] mb-1.5"
            >
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: "var(--chart-gold)" }}
                aria-hidden="true"
              />
              <span>{isEn ? "Entity A" : "Entitas A"}</span>
            </label>
            <select
              id="compare-entity-a"
              value={entityA}
              onChange={(e) => setEntityA(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)]"
            >
              {entityOptions.map((opt) => (
                <option
                  key={`a-${opt.name}`}
                  value={opt.name}
                  className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {opt.name} ({formatMillions(opt.sales)})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label={isEn ? "Swap Entity A and B" : "Tukar posisi Entitas A dan B"}
              title={isEn ? "Swap A and B" : "Tukar A dan B"}
              className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:w-full inline-flex items-center justify-center rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--accent-gold-text)] hover:border-[var(--accent-gold)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="compare-entity-b"
              className="flex items-center gap-2 font-cinzel text-xs font-semibold text-[var(--text-primary)] mb-1.5"
            >
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: "var(--chart-purple)" }}
                aria-hidden="true"
              />
              <span>{isEn ? "Entity B" : "Entitas B"}</span>
            </label>
            <select
              id="compare-entity-b"
              value={entityB}
              onChange={(e) => setEntityB(e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)]"
            >
              {entityOptions.map((opt) => (
                <option
                  key={`b-${opt.name}`}
                  value={opt.name}
                  className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {opt.name} ({formatMillions(opt.sales)})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-xl p-4 space-y-2">
            <p className="font-cinzel text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? "Total Global Sales" : "Total Penjualan Global"}
            </p>
            <div className="space-y-1 font-fira text-sm tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[var(--accent-gold-text)] font-semibold">{entityA}</span>
                <span className="text-[var(--text-primary)] font-semibold">
                  {formatMillions(statsA.totalGlobal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[var(--accent-purple-text)] font-semibold">{entityB}</span>
                <span className="text-[var(--text-primary)] font-semibold">
                  {formatMillions(statsB.totalGlobal)}
                </span>
              </div>
            </div>
            {ratioDeltaPct !== null && (
              <p className="text-[11px] font-fira text-[var(--text-muted)]">
                {isEn ? "A vs B spread:" : "Selisih A thd B:"}{" "}
                <span
                  className={`font-semibold ${
                    ratioDeltaPct >= 0
                      ? "text-[var(--accent-green-text)]"
                      : "text-[var(--accent-red-text)]"
                  }`}
                >
                  {ratioDeltaPct >= 0 ? "+" : ""}
                  {formatPercent(ratioDeltaPct)}
                </span>
              </p>
            )}
          </div>

          <div className="bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-xl p-4 space-y-2">
            <p className="font-cinzel text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? "Game Releases" : "Jumlah Rilis Game"}
            </p>
            <div className="space-y-1 font-fira text-sm tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[var(--accent-gold-text)] font-semibold">{entityA}</span>
                <span className="text-[var(--text-primary)] font-semibold">
                  {formatInteger(statsA.count)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[var(--accent-purple-text)] font-semibold">{entityB}</span>
                <span className="text-[var(--text-primary)] font-semibold">
                  {formatInteger(statsB.count)}
                </span>
              </div>
            </div>
            <p className="text-[11px] font-fira text-[var(--text-muted)]">
              {isEn ? "Gap:" : "Selisih:"}{" "}
              {formatInteger(Math.abs(statsA.count - statsB.count))}{" "}
              {isEn ? "titles" : "judul"}
            </p>
          </div>

          <div className="bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-xl p-4 space-y-2">
            <p className="font-cinzel text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? "Mean / Median Sales" : "Rata-rata & Median / Rilis"}
            </p>
            <div className="space-y-1 font-fira text-sm tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[var(--accent-gold-text)] font-semibold">{entityA}</span>
                <span className="text-[var(--text-primary)]">
                  {formatMillions(statsA.avgSales)} / {formatNumber(statsA.medianSales, 2)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[var(--accent-purple-text)] font-semibold">{entityB}</span>
                <span className="text-[var(--text-primary)]">
                  {formatMillions(statsB.avgSales)} / {formatNumber(statsB.medianSales, 2)}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              {statsA.avgSales >= statsB.avgSales
                ? `${entityA} ${isEn ? "higher mean/title" : "unggul rata-rata/judul"}`
                : `${entityB} ${isEn ? "higher mean/title" : "unggul rata-rata/judul"}`}
            </p>
          </div>

          <div className="bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-xl p-4 space-y-2">
            <p className="font-cinzel text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? "Strongest Genre" : "Genre Pemimpin"}
            </p>
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-fira text-[var(--accent-gold-text)] font-semibold">
                  {entityA}
                </span>
                <span className="font-cinzel font-semibold text-[var(--text-primary)] truncate">
                  {statsA.topGenre}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-fira text-[var(--accent-purple-text)] font-semibold">
                  {entityB}
                </span>
                <span className="font-cinzel font-semibold text-[var(--text-primary)] truncate">
                  {statsB.topGenre}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              {statsA.topGenre === statsB.topGenre
                ? isEn
                  ? "Same leading genre"
                  : "Genre andalan identik"
                : isEn
                ? "Distinct catalog strengths"
                : "Fokus genre berbeda"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          title={
            isEn
              ? `Regional Footprint: ${entityA} vs ${entityB}`
              : `Peta Kekuatan Wilayah: ${entityA} vs ${entityB}`
          }
          subtitle={
            isEn
              ? "Cumulative sales (million units) across NA, EU, JP, and Other."
              : "Perbandingan volume penjualan (juta unit) di NA, EU, JP, dan Lainnya."
          }
          exportFilename="komparasi_wilayah.png"
          insight={regionalInsight}
          className="lg:col-span-5"
        >
          <div className="flex flex-wrap items-center gap-4 mb-2.5 text-xs text-[var(--text-primary)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: "var(--chart-gold)" }}
                aria-hidden="true"
              />
              <span>{entityA}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: "var(--chart-purple)" }}
                aria-hidden="true"
              />
              <span>{entityB}</span>
            </span>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalChart} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="region"
                  tick={{ fontSize: 12, fill: "var(--chart-highlight)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-muted)" }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={50}
                  tickFormatter={(val) => `${formatNumber(val, 0)}`}
                />
                <Tooltip
                  cursor={{ fill: "var(--bg-elevated)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const d = payload[0].payload;
                    return (
                      <ChartTooltip
                        title={`${isEn ? "Region" : "Wilayah"} ${d.region}`}
                        rows={[
                          { label: entityA, value: `${formatMillions(d.a)} ${unitWord}`, color: "var(--chart-gold)" },
                          { label: entityB, value: `${formatMillions(d.b)} ${unitWord}`, color: "var(--chart-purple)" },
                        ]}
                      />
                    );
                  }}
                />
                <Bar
                  dataKey="a"
                  name={entityA}
                  fill="var(--chart-gold)"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive="auto"
                  animationDuration={550}
                />
                <Bar
                  dataKey="b"
                  name={entityB}
                  fill="var(--chart-purple)"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive="auto"
                  animationDuration={550}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title={
            isEn
              ? `Annual Trajectory: ${entityA} vs ${entityB}`
              : `Lintasan Tahunan: ${entityA} vs ${entityB}`
          }
          subtitle={
            isEn
              ? "Year-by-year global sales trajectory to spot generational handoffs."
              : "Perbandingan tren penjualan tahunan untuk melihat pergeseran era."
          }
          exportFilename="komparasi_tren_tahunan.png"
          insight={trendInsight}
          className="lg:col-span-7"
        >
          <div className="flex flex-wrap items-center gap-4 mb-2.5 text-xs text-[var(--text-primary)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-0.5"
                style={{ backgroundColor: "var(--chart-gold)" }}
                aria-hidden="true"
              />
              <span>{entityA}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-0.5"
                style={{ backgroundColor: "var(--chart-purple)" }}
                aria-hidden="true"
              />
              <span>{entityB}</span>
            </span>
          </div>

          <div className="h-[280px] w-full">
            {trendChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendChart} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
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
                    width={50}
                    tickFormatter={(val) => `${formatNumber(val, 0)}`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const d = payload[0].payload;
                      const diff = d.a - d.b;
                      return (
                        <ChartTooltip
                          title={`${isEn ? "Year" : "Tahun"} ${d.year}`}
                          rows={[
                            { label: entityA, value: `${formatMillions(d.a)} ${unitWord}`, color: "var(--chart-gold)" },
                            { label: entityB, value: `${formatMillions(d.b)} ${unitWord}`, color: "var(--chart-purple)" },
                          ]}
                          footer={`${diff >= 0 ? entityA : entityB} +${formatMillions(
                            Math.abs(diff)
                          )}`}
                        />
                      );
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="a"
                    name={entityA}
                    stroke="var(--chart-gold)"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--chart-highlight)" }}
                    isAnimationActive="auto"
                    animationDuration={600}
                  />
                  <Line
                    type="monotone"
                    dataKey="b"
                    name={entityB}
                    stroke="var(--chart-purple)"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--chart-highlight)" }}
                    isAnimationActive="auto"
                    animationDuration={600}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
                {isEn
                  ? "No yearly trend available for selected pair."
                  : "Tidak ada data tren untuk pasangan terpilih."}
              </div>
            )}
          </div>
        </ChartCard>
      </div>
    </section>
  );
}
