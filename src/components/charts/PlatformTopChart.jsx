import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFilters } from "../../context/FilterContext";
import {
  aggregateTopPlatforms,
  formatCompactMillions,
  formatInteger,
  formatMillions,
  formatNumber,
  formatPercent,
} from "../../utils/formatters";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

export default function PlatformTopChart() {
  const {
    dataForPlatformTopChart,
    selectedPlatforms,
    setSelectedPlatforms,
    togglePlatform,
    language,
  } = useFilters();
  const isEn = language === "en";

  const { items: platformData, totalPlatforms, topShareSum } = useMemo(
    () => aggregateTopPlatforms(dataForPlatformTopChart, 10),
    [dataForPlatformTopChart]
  );

  const selectedEntries = useMemo(
    () => platformData.filter((p) => selectedPlatforms.includes(p.name)),
    [platformData, selectedPlatforms]
  );

  const badgeLabel =
    selectedPlatforms.length === 0
      ? null
      : selectedPlatforms.length === 1
      ? `Platform: ${selectedPlatforms[0]}`
      : `${selectedPlatforms.length} Platform`;

  const insight = useMemo(() => {
    if (platformData.length === 0) {
      return isEn
        ? "No platforms satisfy the active filters."
        : "Tidak ada platform yang memenuhi kombinasi filter aktif.";
    }
    if (selectedPlatforms.length > 0) {
      if (selectedEntries.length > 0) {
        const salesSum = selectedEntries.reduce((s, p) => s + p.globalSales, 0);
        const shareSum = selectedEntries.reduce((s, p) => s + p.share, 0);
        const countSum = selectedEntries.reduce((s, p) => s + p.count, 0);
        const names = selectedEntries.map((p) => p.name).join(" + ");
        return isEn
          ? `${names} recorded ${formatMillions(salesSum)} units (${formatPercent(
              shareSum
            )}) across ${formatInteger(countSum)} releases.`
          : `Platform ${names} mencatat ${formatMillions(salesSum)} unit (${formatPercent(
              shareSum
            )}) dari ${formatInteger(countSum)} rilis.`;
      }
      return isEn
        ? `Filter active on platforms: ${selectedPlatforms.join(", ")}.`
        : `Filter aktif pada platform ${selectedPlatforms.join(", ")}.`;
    }

    const leader = platformData[0];
    const top3Share = platformData.slice(0, 3).reduce((acc, p) => acc + p.share, 0);
    return isEn
      ? `${leader.name} is the top-selling console with ${formatMillions(
          leader.globalSales
        )} units (${formatPercent(leader.share)}), while the Top 3 capture ${formatPercent(
          top3Share
        )} across ${formatInteger(totalPlatforms)} active platforms.`
      : `${leader.name} menjadi konsol terlaris dengan ${formatMillions(
          leader.globalSales
        )} unit (${formatPercent(leader.share)}), sementara Top 3 platform menguasai ${formatPercent(
          top3Share
        )} dari ${formatInteger(totalPlatforms)} platform aktif.`;
  }, [platformData, totalPlatforms, selectedPlatforms, selectedEntries, isEn]);

  const unitWord = isEn ? "units" : "unit";

  return (
    <ChartCard
      title={
        isEn
          ? "Which specific consoles generated the highest volume?"
          : "Konsol atau platform spesifik mana yang paling menguntungkan?"
      }
      subtitle={
        isEn
          ? `Top ${platformData.length} of ${formatInteger(totalPlatforms)} platforms (${formatPercent(
              topShareSum
            )} of sales). Click bars to multi-select.`
          : `Top ${platformData.length} dari ${formatInteger(totalPlatforms)} platform (${formatPercent(
              topShareSum
            )} total penjualan). Klik batang untuk multi-select.`
      }
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedPlatforms([])}
      exportFilename="konsol_terlaris.png"
      insight={insight}
      className="lg:col-span-6"
    >
      <div className="h-[340px] w-full">
        {platformData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={platformData}
              layout="vertical"
              margin={{ top: 4, right: 66, left: 2, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                tickLine={false}
                axisLine={{ stroke: "var(--chart-muted)" }}
                tickFormatter={(val) => `${formatNumber(val, val > 0 && val < 10 ? 1 : 0)}`}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={58}
                tick={{ fontSize: 12, fill: "var(--chart-highlight)", fontFamily: "Fira Code, monospace" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "var(--bg-elevated)" }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const d = payload[0].payload;
                  return (
                    <ChartTooltip
                      title={`Platform ${d.name} (${d.family})`}
                      rows={[
                        { label: isEn ? "Global Sales" : "Penjualan Global", value: `${formatMillions(d.globalSales)} ${unitWord}` },
                        { label: isEn ? "Market Share" : "Pangsa Pasar", value: formatPercent(d.share) },
                        { label: isEn ? "Releases" : "Jumlah Rilis", value: `${formatInteger(d.count)} game` },
                        { label: isEn ? "Mean / Release" : "Rata-rata / Rilis", value: `${formatMillions(d.avgSales)}` },
                      ]}
                      footer={
                        isEn
                          ? "Click bar to toggle multi-select platform"
                          : "Klik batang untuk tambah/lepas cross-filter platform"
                      }
                    />
                  );
                }}
              />
              <Bar
                dataKey="globalSales"
                radius={[0, 6, 6, 0]}
                isAnimationActive="auto"
                animationBegin={0}
                animationDuration={550}
                animationEasing="ease-out"
                activeBar={{ stroke: "var(--chart-highlight)", strokeWidth: 1.5 }}
                className="cursor-pointer"
                onClick={(entry) => {
                  const name = entry?.name ?? entry?.payload?.name;
                  if (name) togglePlatform(name);
                }}
              >
                {platformData.map((entry) => {
                  const isActive =
                    selectedPlatforms.length === 0 || selectedPlatforms.includes(entry.name);
                  return (
                    <Cell
                      key={entry.name}
                      fill={isActive ? "var(--chart-gold)" : "var(--chart-muted)"}
                    />
                  );
                })}
                <LabelList
                  dataKey="globalSales"
                  position="right"
                  formatter={(value) => formatCompactMillions(value)}
                  style={{
                    fontSize: 11,
                    fill: "var(--chart-highlight)",
                    fontWeight: 600,
                    fontFamily: "Fira Code, monospace",
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
            {isEn ? "No platforms for active filters." : "Tidak ada platform untuk filter aktif."}
          </div>
        )}
      </div>
    </ChartCard>
  );
}
