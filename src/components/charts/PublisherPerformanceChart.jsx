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

  const { publisherData, avgBenchmark, medianCountBenchmark } = useMemo(() => {
    if (rawTopPublishers.length === 0) {
      return { publisherData: [], avgBenchmark: 0, medianCountBenchmark: 0 };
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

    const labeled = rawTopPublishers.map((pub) => {
      let shortLabel = "";
      if (pub.name === highestAvg.name || pub.name === mostProlific.name) {
        shortLabel = pub.name.length > 18 ? `${pub.name.slice(0, 16)}..` : pub.name;
      }
      return { ...pub, shortLabel };
    });

    return {
      publisherData: labeled,
      avgBenchmark: weightedAvg,
      medianCountBenchmark: medianCount,
    };
  }, [rawTopPublishers]);

  const badgeLabel =
    selectedPublishers.length === 0
      ? null
      : selectedPublishers.length === 1
      ? `${selectedPublishers[0]}`
      : `${selectedPublishers.length} Pub`;

  const insight = useMemo(() => {
    if (publisherData.length === 0) {
      return isEn
        ? "No publisher has valid records under active filters."
        : "Tidak ada publisher pada kombinasi filter saat ini.";
    }
    if (selectedPublishers.length > 0) {
      const pickedList = publisherData.filter((p) => selectedPublishers.includes(p.name));
      if (pickedList.length === 1) {
        const picked = pickedList[0];
        return isEn
          ? `${picked.name}: ${formatInteger(picked.count)} titles, ${formatMillions(
              picked.globalSales
            )} total (${formatMillions(picked.avgSales)} avg).`
          : `${picked.name}: ${formatInteger(picked.count)} game, ${formatMillions(
              picked.globalSales
            )} total (${formatMillions(picked.avgSales)}/judul).`;
      }
      if (pickedList.length > 1) {
        const totalCount = pickedList.reduce((s, p) => s + p.count, 0);
        const totalSales = pickedList.reduce((s, p) => s + p.globalSales, 0);
        return `${pickedList.map((p) => p.name).join(" + ")}: ${formatInteger(
          totalCount
        )} game, ${formatMillions(totalSales)}.`;
      }
      return `Filter: ${selectedPublishers.join(", ")}.`;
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
        ? `${mostProlific.name} leads volume & efficiency (${formatInteger(
            mostProlific.count
          )} titles, ${formatMillions(mostProlific.avgSales)}/title).`
        : `${mostProlific.name} unggul di volume & efisiensi (${formatInteger(
            mostProlific.count
          )} judul, ${formatMillions(mostProlific.avgSales)}/judul).`;
    }
    return isEn
      ? `${mostProlific.name} leads volume (${formatInteger(
          mostProlific.count
        )}), while ${highestAvg.name} leads efficiency (${formatMillions(highestAvg.avgSales)}/title).`
      : `${mostProlific.name} terbanyak (${formatInteger(
          mostProlific.count
        )} judul), ${highestAvg.name} tertinggi efisiensi (${formatMillions(highestAvg.avgSales)}/judul).`;
  }, [publisherData, selectedPublishers, isEn]);

  const unitWord = isEn ? "units" : "unit";

  return (
    <ChartCard
      title={isEn ? "Publisher Volume vs Efficiency" : "Volume vs Efisiensi Publisher"}
      subtitle={isEn ? "Top 15 Publishers. Click dots to filter" : "Top 15 Publisher. Klik gelembung untuk filter"}
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedPublishers([])}
      exportFilename="strategi_publisher.png"
      insight={insight}
    >
      <div className="flex-1 min-h-[210px] flex flex-col gap-1.5">
        {publisherData.length > 0 && (
          <div className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--text-muted)]">
            <div className="flex items-center gap-2.5 min-w-0 truncate">
              <span className="inline-flex items-center gap-1 shrink-0">
                <span
                  className="w-2.5 border-t-2 border-dashed border-[var(--chart-green)]"
                  aria-hidden="true"
                />
                <span>Avg {formatMillions(avgBenchmark)}</span>
              </span>
              <span className="inline-flex items-center gap-1 shrink-0">
                <span
                  className="w-2.5 border-t-2 border-dashed border-[var(--chart-neutral)]"
                  aria-hidden="true"
                />
                <span>Med {formatInteger(medianCountBenchmark)}</span>
              </span>
            </div>

            <div className="shrink-0">
              <label htmlFor="publisher-top15-select" className="sr-only">
                {isEn ? "Pick Top 15 Publisher" : "Pilih dari Top 15 Publisher"}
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
                className="min-h-[26px] max-w-[130px] px-1.5 py-0.5 text-[11px] text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-md hover:border-[var(--accent-gold)]"
              >
                <option value="" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {selectedPublishers.length > 0
                    ? `Top 15 (${selectedPublishers.length})`
                    : isEn
                    ? "Pick Top 15..."
                    : "Pilih Top 15..."}
                </option>
                {selectedPublishers.length > 0 && (
                  <option value="ALL" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    {isEn ? "Clear filter" : "Lepas filter"}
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

        <div className="flex-1 min-h-[180px] w-full">
          {publisherData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 22, right: 26, bottom: 4, left: -6 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis
                  type="number"
                  dataKey="count"
                  name={isEn ? "Releases" : "Rilis"}
                  tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-muted)" }}
                />
                <YAxis
                  type="number"
                  dataKey="avgSales"
                  domain={[0, (dataMax) => Number(((Number(dataMax) || 1) * 1.15).toFixed(2))]}
                  name={isEn ? "Mean" : "Rata-rata"}
                  tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  tickFormatter={(val) => `${formatNumber(val, 1)}`}
                />
                <ZAxis type="number" dataKey="globalSales" range={[45, 320]} name="Global" />
                <ReferenceLine y={avgBenchmark} stroke="var(--chart-green)" strokeDasharray="4 4" />
                <ReferenceLine x={medianCountBenchmark} stroke="var(--chart-neutral)" strokeDasharray="3 3" />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3", stroke: "var(--chart-gold)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const d = payload[0].payload;
                    return (
                      <ChartTooltip
                        title={d.name}
                        rows={[
                          { label: "Global", value: `${formatMillions(d.globalSales)} ${unitWord}` },
                          { label: isEn ? "Releases" : "Rilis", value: `${formatInteger(d.count)} game` },
                          { label: isEn ? "Mean" : "Rata-rata", value: `${formatMillions(d.avgSales)}` },
                        ]}
                        footer={isEn ? "Click bubble to filter" : "Klik titik untuk filter"}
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
                      size={(props.size || 90) * 1.3}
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
                        strokeWidth={isSelected ? 2 : 1.2}
                      />
                    );
                  })}
                  <LabelList
                    dataKey="shortLabel"
                    position="top"
                    offset={6}
                    style={{
                      fontSize: 9.5,
                      fill: "var(--chart-highlight)",
                      fontWeight: 600,
                      fontFamily: "IM Fell English, Georgia, serif",
                    }}
                  />
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
              {isEn
                ? "No publishers for active filters."
                : "Tidak ada publisher untuk filter aktif."}
            </div>
          )}
        </div>
      </div>
    </ChartCard>
  );
}
