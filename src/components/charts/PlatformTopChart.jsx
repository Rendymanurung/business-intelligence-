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
      ? `${selectedPlatforms[0]}`
      : `${selectedPlatforms.length} Plat`;

  const insight = useMemo(() => {
    if (platformData.length === 0) {
      return isEn
        ? "No platforms match active filters."
        : "Tidak ada platform pada kombinasi filter aktif.";
    }
    if (selectedPlatforms.length > 0) {
      if (selectedEntries.length > 0) {
        const salesSum = selectedEntries.reduce((s, p) => s + p.globalSales, 0);
        const shareSum = selectedEntries.reduce((s, p) => s + p.share, 0);
        const names = selectedEntries.map((p) => p.name).join(" + ");
        return isEn
          ? `${names}: ${formatMillions(salesSum)} units (${formatPercent(shareSum)}).`
          : `${names}: ${formatMillions(salesSum)} unit (${formatPercent(shareSum)}).`;
      }
      return `Filter: ${selectedPlatforms.join(", ")}.`;
    }

    const leader = platformData[0];
    const top3Share = platformData.slice(0, 3).reduce((acc, p) => acc + p.share, 0);
    return isEn
      ? `${leader.name} leads (${formatMillions(leader.globalSales)}, ${formatPercent(
          leader.share
        )}); Top 3 hold ${formatPercent(top3Share)}.`
      : `${leader.name} terlaris (${formatMillions(leader.globalSales)}, ${formatPercent(
          leader.share
        )}); Top 3 kuasai ${formatPercent(top3Share)}.`;
  }, [platformData, selectedPlatforms, selectedEntries, isEn]);

  const unitWord = isEn ? "units" : "unit";

  return (
    <ChartCard
      title={isEn ? "Top 10 Selling Consoles" : "Top 10 Konsol Terlaris"}
      subtitle={
        isEn
          ? `${formatPercent(topShareSum)} of ${formatInteger(totalPlatforms)} active platforms`
          : `${formatPercent(topShareSum)} dari ${formatInteger(totalPlatforms)} platform aktif`
      }
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedPlatforms([])}
      exportFilename="konsol_terlaris.png"
      insight={insight}
    >
      <div className="flex-1 min-h-[215px] w-full">
        {platformData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={platformData}
              layout="vertical"
              margin={{ top: 2, right: 44, left: -4, bottom: 0 }}
              barSize={15}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                tickLine={false}
                axisLine={{ stroke: "var(--chart-muted)" }}
                tickFormatter={(val) => `${formatNumber(val, val > 0 && val < 10 ? 1 : 0)}`}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={46}
                interval={0}
                tick={{ fontSize: 10.5, fill: "var(--chart-highlight)", fontFamily: "Fira Code, monospace" }}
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
                      title={`${d.name} (${d.family})`}
                      rows={[
                        { label: "Global", value: `${formatMillions(d.globalSales)} ${unitWord}` },
                        { label: isEn ? "Share" : "Pangsa", value: formatPercent(d.share) },
                        { label: isEn ? "Releases" : "Rilis", value: `${formatInteger(d.count)} game` },
                        { label: isEn ? "Mean" : "Rata-rata", value: `${formatMillions(d.avgSales)}` },
                      ]}
                      footer={isEn ? "Click bar to filter" : "Klik batang untuk filter"}
                    />
                  );
                }}
              />
              <Bar
                dataKey="globalSales"
                radius={[0, 4, 4, 0]}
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
                    fontSize: 9.5,
                    fill: "var(--chart-highlight)",
                    fontWeight: 600,
                    fontFamily: "Fira Code, monospace",
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
            {isEn ? "No platforms for active filters." : "Tidak ada platform untuk filter aktif."}
          </div>
        )}
      </div>
    </ChartCard>
  );
}
