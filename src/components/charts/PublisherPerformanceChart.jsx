import { useMemo } from "react";
import {
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Symbols,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { useFilters } from "../../context/FilterContext";
import {
  aggregateTopPublishers,
  computeMedian,
  formatInteger,
  formatMillions,
  formatNumber,
} from "../../utils/formatters";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

export default function PublisherPerformanceChart() {
  const {
    dataForPublisherChart,
    selectedPublishers,
    setSelectedPublishers,
    togglePublisher,
    language,
  } = useFilters();
  const isEn = language === "en";

  const rawTopPublishers = useMemo(
    () => aggregateTopPublishers(dataForPublisherChart, 15),
    [dataForPublisherChart]
  );

  const { publisherData, avgBenchmark, medianCountBenchmark, topFive } = useMemo(() => {
    if (rawTopPublishers.length === 0) {
      return { publisherData: [], avgBenchmark: 0, medianCountBenchmark: 0, topFive: [] };
    }
    const totalSales = rawTopPublishers.reduce((sum, p) => sum + p.globalSales, 0);
    const totalCount = rawTopPublishers.reduce((sum, p) => sum + p.count, 0);
    const weightedAvg = totalCount > 0 ? Number((totalSales / totalCount).toFixed(2)) : 0;
    const medianCount = Math.round(computeMedian(rawTopPublishers.map((p) => p.count)));

    const mostProlific = rawTopPublishers.reduce(
      (best, cur) => (cur.count > best.count ? cur : best),
      rawTopPublishers[0]
    );
    const highestAvg = rawTopPublishers.reduce(
      (best, cur) => (cur.avgSales > best.avgSales ? cur : best),
      rawTopPublishers[0]
    );
    const runnerUpSales = rawTopPublishers[1];

    const labeled = rawTopPublishers.map((pub) => {
      let shortLabel = "";
      const shouldLabel =
        pub.name === highestAvg.name ||
        pub.name === mostProlific.name ||
        (runnerUpSales && pub.name === runnerUpSales.name);
      if (shouldLabel) {
        shortLabel = pub.name.length > 18 ? `${pub.name.slice(0, 16)}..` : pub.name;
      }
      return { ...pub, shortLabel };
    });

    return {
      publisherData: labeled,
      avgBenchmark: weightedAvg,
      medianCountBenchmark: medianCount,
      topFive: rawTopPublishers.slice(0, 5),
    };
  }, [rawTopPublishers]);

  const badgeLabel =
    selectedPublishers.length === 0
      ? null
      : selectedPublishers.length === 1
      ? `Publisher: ${selectedPublishers[0]}`
      : `${selectedPublishers.length} Publisher`;

  const insight = useMemo(() => {
    if (publisherData.length === 0) {
      return isEn
        ? "No publisher has valid records under the active filters."
        : "Tidak ada publisher dengan data valid pada kombinasi filter saat ini.";
    }
    if (selectedPublishers.length > 0) {
      const pickedList = publisherData.filter((p) => selectedPublishers.includes(p.name));
      if (pickedList.length === 1) {
        const picked = pickedList[0];
        return isEn
          ? `${picked.name} released ${formatInteger(picked.count)} games totaling ${formatMillions(
              picked.globalSales
            )} units (${formatMillions(picked.avgSales)} avg/release).`
          : `${picked.name} merilis ${formatInteger(
              picked.count
            )} game dengan total penjualan ${formatMillions(
              picked.globalSales
            )} unit (rata-rata ${formatMillions(picked.avgSales)} per rilis).`;
      }
      if (pickedList.length > 1) {
        const totalCount = pickedList.reduce((s, p) => s + p.count, 0);
        const totalSales = pickedList.reduce((s, p) => s + p.globalSales, 0);
        return isEn
          ? `${pickedList.map((p) => p.name).join(" + ")} released ${formatInteger(
              totalCount
            )} games totaling ${formatMillions(totalSales)} units inside Top 15.`
          : `${pickedList.map((p) => p.name).join(" + ")} merilis ${formatInteger(
              totalCount
            )} game dengan total ${formatMillions(totalSales)} unit di jajaran Top 15.`;
      }
      return isEn
        ? `Filter active on publisher: ${selectedPublishers.join(", ")}.`
        : `Filter aktif pada publisher ${selectedPublishers.join(", ")}.`;
    }

    const mostProlific = publisherData.reduce(
      (best, cur) => (cur.count > best.count ? cur : best),
      publisherData[0]
    );
    const highestAvg = publisherData.reduce(
      (best, cur) => (cur.avgSales > best.avgSales ? cur : best),
      publisherData[0]
    );

    if (mostProlific.name === highestAvg.name) {
      return isEn
        ? `${mostProlific.name} leads in both volume and efficiency with ${formatInteger(
            mostProlific.count
          )} releases and ${formatMillions(mostProlific.avgSales)} units per title.`
        : `${mostProlific.name} unggul di volume maupun efisiensi dengan ${formatInteger(
            mostProlific.count
          )} rilis dan rata-rata ${formatMillions(mostProlific.avgSales)} unit per judul.`;
    }
    return isEn
      ? `${mostProlific.name} shipped the most titles (${formatInteger(
          mostProlific.count
        )} releases, ${formatMillions(mostProlific.avgSales)} avg), while ${
          highestAvg.name
        } achieved peak sales efficiency (${formatMillions(highestAvg.avgSales)}/title).`
      : `${mostProlific.name} terbanyak merilis game (${formatInteger(
          mostProlific.count
        )} judul, rata-rata ${formatMillions(
          mostProlific.avgSales
        )}), sedangkan ${highestAvg.name} tertinggi efisiensi penjualannya (${formatMillions(
          highestAvg.avgSales
        )} per judul).`;
  }, [publisherData, selectedPublishers, isEn]);

  const unitWord = isEn ? "units" : "unit";

  return (
    <ChartCard
      title={
        isEn
          ? "Do top publishers win via release volume or per-title efficiency?"
          : "Apakah publisher unggul lewat kuantitas rilis atau rata-rata per judul?"
      }
      subtitle={
        isEn
          ? "Top 15 Publishers (bubble size = global sales). Click points or chips to multi-select."
          : "Top 15 Publisher (ukuran gelembung = total global). Klik titik atau pilih dari daftar di bawah."
      }
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedPublishers([])}
      exportFilename="strategi_publisher.png"
      insight={insight}
      className="lg:col-span-6"
    >
      <div className="space-y-3">
        {publisherData.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 border-t-2 border-dashed border-[var(--chart-green)]"
                aria-hidden="true"
              />
              <span>
                {isEn ? "Top 15 Mean" : "Rata-rata Top 15"} ({formatMillions(avgBenchmark)}/{isEn ? "rel" : "rilis"})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 border-t-2 border-dashed border-[var(--chart-neutral)]"
                aria-hidden="true"
              />
              <span>
                {isEn ? "Median volume" : "Median volume"} ({formatInteger(medianCountBenchmark)}{" "}
                {isEn ? "releases" : "rilis"})
              </span>
            </span>
          </div>
        )}

        <div className="h-[285px] w-full">
          {publisherData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 28, right: 36, bottom: 20, left: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis
                  type="number"
                  dataKey="count"
                  name={isEn ? "Releases" : "Jumlah Rilis"}
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-muted)" }}
                  label={{
                    value: isEn ? "Number of Titles Released" : "Jumlah Judul Dirilis",
                    position: "insideBottom",
                    offset: -10,
                    style: { fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "IM Fell English, Georgia, serif" },
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="avgSales"
                  name={isEn ? "Mean / Title" : "Rata-rata / Judul"}
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={46}
                  tickFormatter={(val) => `${formatNumber(val, 1)}`}
                  label={{
                    value: isEn ? "Mean (M)" : "Rata-rata (jt)",
                    angle: -90,
                    position: "insideLeft",
                    offset: 10,
                    style: {
                      fontSize: 12,
                      fill: "var(--chart-neutral)",
                      textAnchor: "middle",
                      fontFamily: "IM Fell English, Georgia, serif",
                    },
                  }}
                />
                <ZAxis type="number" dataKey="globalSales" range={[70, 520]} name="Total Global" />
                <ReferenceLine
                  y={avgBenchmark}
                  stroke="var(--chart-green)"
                  strokeDasharray="4 4"
                  label={{
                    value: `Avg ${formatMillions(avgBenchmark)}`,
                    position: "insideTopRight",
                    style: {
                      fontSize: 11,
                      fill: "var(--chart-green)",
                      fontWeight: 600,
                      fontFamily: "Fira Code, monospace",
                    },
                  }}
                />
                <ReferenceLine
                  x={medianCountBenchmark}
                  stroke="var(--chart-neutral)"
                  strokeDasharray="3 3"
                  label={{
                    value: `Median ${formatInteger(medianCountBenchmark)}`,
                    position: "insideTopLeft",
                    style: {
                      fontSize: 11,
                      fill: "var(--chart-neutral)",
                      fontWeight: 600,
                      fontFamily: "Fira Code, monospace",
                    },
                  }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3", stroke: "var(--chart-gold)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const d = payload[0].payload;
                    return (
                      <ChartTooltip
                        title={d.name}
                        rows={[
                          { label: isEn ? "Global Sales" : "Total Global", value: `${formatMillions(d.globalSales)} ${unitWord}` },
                          { label: isEn ? "Releases" : "Jumlah Rilis", value: `${formatInteger(d.count)} game` },
                          { label: isEn ? "Mean / Release" : "Rata-rata / Rilis", value: `${formatMillions(d.avgSales)} ${unitWord}` },
                        ]}
                        footer={
                          isEn
                            ? "Click bubble to toggle publisher filter"
                            : "Klik titik untuk tambah/lepas filter publisher"
                        }
                      />
                    );
                  }}
                />
                <Scatter
                  data={publisherData}
                  isAnimationActive="auto"
                  animationBegin={0}
                  animationDuration={550}
                  animationEasing="ease-out"
                  activeShape={(props) => (
                    <Symbols
                      cx={props.cx}
                      cy={props.cy}
                      size={(props.size || 120) * 1.35}
                      fill={props.fill}
                      stroke="var(--chart-highlight)"
                      strokeWidth={2}
                    />
                  )}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    const name = entry?.name ?? entry?.payload?.name;
                    if (name) togglePublisher(name);
                  }}
                >
                  {publisherData.map((entry) => {
                    const isSelected = selectedPublishers.includes(entry.name);
                    const dimmed = selectedPublishers.length > 0 && !isSelected;
                    return (
                      <Cell
                        key={entry.name}
                        fill={
                          isSelected
                            ? "var(--chart-purple)"
                            : dimmed
                            ? "var(--chart-muted)"
                            : "var(--chart-gold)"
                        }
                        fillOpacity={isSelected ? 0.95 : dimmed ? 0.72 : 0.85}
                        stroke={isSelected ? "var(--chart-highlight)" : "var(--bg-surface)"}
                        strokeWidth={isSelected ? 2 : 1.5}
                      />
                    );
                  })}
                  <LabelList
                    dataKey="shortLabel"
                    position="top"
                    offset={8}
                    style={{
                      fontSize: 11,
                      fill: "var(--chart-highlight)",
                      fontWeight: 600,
                      fontFamily: "IM Fell English, Georgia, serif",
                    }}
                  />
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
              {isEn
                ? "No publishers available for active filters."
                : "Tidak ada publisher untuk filter aktif."}
            </div>
          )}
        </div>

        {publisherData.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label={isEn ? "Top 5 Publisher shortcuts" : "Pintasan filter Top 5 Publisher"}
            >
              <span className="font-fell text-[11px] font-semibold text-[var(--text-muted)] mr-1">
                Top 5:
              </span>
              {topFive.map((pub) => {
                const active = selectedPublishers.includes(pub.name);
                return (
                  <button
                    key={pub.name}
                    type="button"
                    onClick={() => togglePublisher(pub.name)}
                    aria-pressed={active}
                    className={`min-h-[44px] sm:min-h-[30px] px-2.5 py-1 font-fell text-xs font-medium rounded-md border transition-colors ${
                      active
                        ? "bg-[var(--accent-purple-fill)] border-[var(--accent-purple-text)] text-white font-semibold"
                        : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-muted)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {pub.name}
                  </button>
                );
              })}
            </div>

            <div className="shrink-0">
              <label htmlFor="publisher-top15-select" className="sr-only">
                {isEn ? "Toggle Top 15 Publisher filter" : "Tambah atau lepas filter Top 15 Publisher"}
              </label>
              <select
                id="publisher-top15-select"
                value=""
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "ALL") {
                    setSelectedPublishers([]);
                  } else if (val) {
                    togglePublisher(val);
                  }
                }}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-[32px] px-2.5 py-1 text-xs text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)]"
              >
                <option value="" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {selectedPublishers.length > 0
                    ? `${isEn ? "Toggle Top 15" : "Tambah/Lepas Top 15"} (${selectedPublishers.length})`
                    : isEn
                    ? "Pick from Top 15..."
                    : "Pilih dari Top 15..."}
                </option>
                {selectedPublishers.length > 0 && (
                  <option value="ALL" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    {isEn ? "Clear publisher filter" : "Lepas semua filter publisher"}
                  </option>
                )}
                {publisherData.map((pub, idx) => {
                  const isPicked = selectedPublishers.includes(pub.name);
                  return (
                    <option
                      key={pub.name}
                      value={pub.name}
                      className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    >
                      {isPicked ? "[v] " : ""}#{idx + 1} {pub.name}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        )}
      </div>
    </ChartCard>
  );
}
