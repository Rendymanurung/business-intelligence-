import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ExternalLink } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import {
  SALES_TIERS,
  aggregateParetoTiers,
  aggregateTopTitles,
  formatInteger,
  formatMillions,
  formatPercent,
} from "../../utils/formatters";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

export default function TopHitsParetoCard() {
  const {
    filteredData,
    dataForParetoCard,
    selectedSalesTier,
    setSelectedSalesTier,
    toggleSalesTier,
    openGameDetail,
    language,
  } = useFilters();
  const [viewMode, setViewMode] = useState("hits");
  const isEn = language === "en";

  const topTitles = useMemo(
    () => aggregateTopTitles(filteredData, 10),
    [filteredData]
  );

  const pareto = useMemo(
    () => aggregateParetoTiers(dataForParetoCard),
    [dataForParetoCard]
  );

  const maxTitleSales = topTitles[0]?.Global_Sales || 1;

  const activeTierMeta = useMemo(
    () => SALES_TIERS.find((t) => t.key === selectedSalesTier) || null,
    [selectedSalesTier]
  );

  const badgeLabel = activeTierMeta ? `${activeTierMeta.shortLabel}` : null;

  const insight = useMemo(() => {
    if (viewMode === "pareto") {
      if (dataForParetoCard.length === 0) {
        return isEn
          ? "No games match active filters."
          : "Tidak ada judul game untuk filter aktif.";
      }
      if (selectedSalesTier !== "ALL") {
        const activeRow = pareto.tiers.find((t) => t.key === selectedSalesTier);
        if (activeRow) {
          return `${activeRow.shortLabel}: ${formatInteger(activeRow.count)} game (${formatPercent(
            activeRow.countShare
          )}), ${formatMillions(activeRow.sales)} (${formatPercent(activeRow.salesShare)}).`;
        }
      }
      const longTail = pareto.tiers[pareto.tiers.length - 1];
      return isEn
        ? `Top 10% capture ${formatPercent(pareto.top10PctShare)} of sales; Long Tail holds ${formatPercent(
            longTail.countShare
          )} titles / ${formatPercent(longTail.salesShare)} sales.`
        : `10% rilis teratas kuasai ${formatPercent(
            pareto.top10PctShare
          )} penjualan; Long Tail ${formatPercent(longTail.countShare)} rilis hanya ${formatPercent(
            longTail.salesShare
          )}.`;
    }

    if (filteredData.length === 0) {
      return isEn ? "No games match active filters." : "Tidak ada judul pada filter aktif.";
    }
    const leader = topTitles[0];
    if (!leader) return "";
    return isEn
      ? `${leader.Name} leads combined sales at ${formatMillions(
          leader.Global_Sales
        )} (${formatInteger(leader.releaseCount)} releases).`
      : `${leader.Name} tertinggi (${formatMillions(leader.Global_Sales)} lintas ${formatInteger(
          leader.releaseCount
        )} rilis).`;
  }, [filteredData.length, dataForParetoCard.length, viewMode, pareto, topTitles, selectedSalesTier, isEn]);

  const modeSwitcher = (
    <div
      role="group"
      aria-label={isEn ? "Top Hits or Pareto view mode" : "Mode tampilan Top Hits atau Pareto"}
      className="inline-flex rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] p-0.5"
    >
      <button
        type="button"
        onClick={() => setViewMode("hits")}
        aria-pressed={viewMode === "hits"}
        className={`min-h-[28px] px-2 py-0.5 font-fell text-[11px] font-semibold rounded-md transition-colors ${
          viewMode === "hits"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        Top 10
      </button>
      <button
        type="button"
        onClick={() => setViewMode("pareto")}
        aria-pressed={viewMode === "pareto"}
        className={`min-h-[28px] px-2 py-0.5 font-fell text-[11px] font-semibold rounded-md transition-colors ${
          viewMode === "pareto"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        Pareto
      </button>
    </div>
  );

  return (
    <ChartCard
      title={
        viewMode === "hits"
          ? isEn
            ? "Top 10 Highest-Grossing Titles"
            : "Top 10 Judul Penjualan Tertinggi"
          : isEn
          ? "Pareto Sales Concentration"
          : "Konsentrasi Pasar Pareto"
      }
      subtitle={
        viewMode === "hits"
          ? isEn
            ? "Click any title for platform breakdown"
            : "Klik judul untuk rincian multi-platform"
          : isEn
          ? "Click bars or tiers below to filter dashboard"
          : "Klik batang atau tombol tier untuk filter"
      }
      headerAction={modeSwitcher}
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedSalesTier("ALL")}
      exportFilename={viewMode === "pareto" ? "konsentrasi_pareto.png" : undefined}
      insight={insight}
    >
      {viewMode === "hits" ? (
        topTitles.length > 0 ? (
          <div className="relative flex-1 min-h-[215px]">
            <div className="xl:absolute xl:inset-0 h-[230px] xl:h-auto overflow-y-auto space-y-1.5 pr-0.5">
              {topTitles.map((game, idx) => {
              const widthPct = Math.max(4, (game.Global_Sales / maxTitleSales) * 100);
              return (
                <button
                  key={game.Name}
                  type="button"
                  onClick={() => openGameDetail(game.Name)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] hover:bg-[var(--bg-elevated)] transition-colors text-left flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <span className="font-fira text-[var(--accent-gold-text)] font-semibold shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="font-medium text-[var(--text-primary)] truncate">
                        {game.Name}
                      </span>
                      <ExternalLink
                        className="w-3 h-3 text-[var(--text-muted)] shrink-0"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-fira font-semibold text-[var(--accent-gold-text)] shrink-0 tabular-nums">
                      {formatMillions(game.Global_Sales)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-[var(--bg-surface)] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent-gold)] rounded-sm"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="font-fira text-[10px] text-[var(--text-muted)] shrink-0 tabular-nums truncate max-w-[125px]">
                      {game.Platform} ({game.Year})
                    </span>
                  </div>
                </button>
              );
            })}
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-[215px] flex items-center justify-center text-xs text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
            {isEn ? "No matching titles." : "Tidak ada judul untuk filter aktif."}
          </div>
        )
      ) : (
        <div className="flex-1 min-h-[215px] flex flex-col justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10.5px] text-[var(--text-primary)]">
            <span className="inline-flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-sm"
                style={{ backgroundColor: "var(--chart-purple)" }}
                aria-hidden="true"
              />
              <span>{isEn ? "Releases (%)" : "Rilis (%)"}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-sm"
                style={{ backgroundColor: "var(--chart-gold)" }}
                aria-hidden="true"
              />
              <span>{isEn ? "Sales (%)" : "Penjualan (%)"}</span>
            </span>
          </div>

          <div className="flex-1 min-h-[160px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pareto.tiers}
                margin={{ top: 4, right: 8, left: -8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 10, fill: "var(--chart-highlight)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-muted)" }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip
                  cursor={{ fill: "var(--bg-elevated)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const d = payload[0].payload;
                    return (
                      <ChartTooltip
                        title={`Tier: ${d.tier}`}
                        rows={[
                          {
                            label: isEn ? "Releases" : "Rilis",
                            value: `${formatInteger(d.count)} (${formatPercent(d.countShare)})`,
                            color: "var(--chart-purple)",
                          },
                          {
                            label: isEn ? "Sales" : "Penjualan",
                            value: `${formatMillions(d.sales)} (${formatPercent(d.salesShare)})`,
                            color: "var(--chart-gold)",
                          },
                        ]}
                        footer={isEn ? "Click bar to filter" : "Klik batang untuk filter tier"}
                      />
                    );
                  }}
                />
                <Bar
                  dataKey="countShare"
                  name={isEn ? "Releases" : "Porsi Rilis"}
                  fill="var(--chart-purple)"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive="auto"
                  animationDuration={550}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    const key = entry?.key ?? entry?.payload?.key;
                    if (key) toggleSalesTier(key);
                  }}
                >
                  {pareto.tiers.map((entry) => {
                    const isActive =
                      selectedSalesTier === "ALL" || selectedSalesTier === entry.key;
                    return (
                      <Cell
                        key={`count-${entry.key}`}
                        fill="var(--chart-purple)"
                        fillOpacity={isActive ? 0.96 : 0.35}
                      />
                    );
                  })}
                </Bar>
                <Bar
                  dataKey="salesShare"
                  name={isEn ? "Sales" : "Porsi Penjualan"}
                  fill="var(--chart-gold)"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive="auto"
                  animationDuration={550}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    const key = entry?.key ?? entry?.payload?.key;
                    if (key) toggleSalesTier(key);
                  }}
                >
                  {pareto.tiers.map((entry) => {
                    const isActive =
                      selectedSalesTier === "ALL" || selectedSalesTier === entry.key;
                    return (
                      <Cell
                        key={`sales-${entry.key}`}
                        fill="var(--chart-gold)"
                        fillOpacity={isActive ? 0.96 : 0.35}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            className="grid grid-cols-4 gap-1"
            role="group"
            aria-label={isEn ? "Filter by tier" : "Filter menurut tier"}
          >
            {pareto.tiers.map((tier) => {
              const active = selectedSalesTier === tier.key;
              return (
                <button
                  key={tier.key}
                  type="button"
                  onClick={() => toggleSalesTier(tier.key)}
                  aria-pressed={active}
                  className={`min-h-[26px] px-1 py-0.5 rounded-md border text-[10px] font-fira truncate transition-colors ${
                    active
                      ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)] font-semibold"
                      : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-muted)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tier.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </ChartCard>
  );
}
