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

  const badgeLabel = activeTierMeta
    ? `Tier: ${activeTierMeta.shortLabel}`
    : null;

  const insight = useMemo(() => {
    if (viewMode === "pareto") {
      if (dataForParetoCard.length === 0) {
        return isEn
          ? "No games match the active filters."
          : "Tidak ada judul game yang cocok dengan filter aktif.";
      }
      if (selectedSalesTier !== "ALL") {
        const activeRow = pareto.tiers.find((t) => t.key === selectedSalesTier);
        if (activeRow) {
          return isEn
            ? `Filtered to tier ${activeRow.tier}: ${formatInteger(
                activeRow.count
              )} releases (${formatPercent(activeRow.countShare)} of count) generating ${formatMillions(
                activeRow.sales
              )} units (${formatPercent(activeRow.salesShare)} of sales).`
            : `Filter tier ${activeRow.tier}: mencakup ${formatInteger(
                activeRow.count
              )} rilis (${formatPercent(activeRow.countShare)} jumlah) dengan penjualan ${formatMillions(
                activeRow.sales
              )} unit (${formatPercent(activeRow.salesShare)} total pasar).`;
        }
      }
      const longTail = pareto.tiers[pareto.tiers.length - 1];
      return isEn
        ? `The top 10% of releases capture ${formatPercent(
            pareto.top10PctShare
          )} of global sales, while the Long Tail (${longTail.shortLabel}) represents ${formatPercent(
            longTail.countShare
          )} of releases but only ${formatPercent(longTail.salesShare)} of sales.`
        : `Sebanyak 10% rilis teratas menyumbang ${formatPercent(
            pareto.top10PctShare
          )} penjualan global, sedangkan segmen Long Tail (${longTail.shortLabel}) mengisi ${formatPercent(
            longTail.countShare
          )} jumlah rilis namun hanya ${formatPercent(longTail.salesShare)} penjualan.`;
    }

    if (filteredData.length === 0) {
      return isEn
        ? "No games match the active filters."
        : "Tidak ada judul game yang cocok dengan filter aktif.";
    }
    const leader = topTitles[0];
    if (!leader) return "";
    return isEn
      ? `${leader.Name} tops combined multi-platform sales with ${formatMillions(
          leader.Global_Sales
        )} units across ${formatInteger(
          leader.releaseCount
        )} releases. Click any title for platform breakdown.`
      : `${leader.Name} memuncaki peringkat gabungan dengan ${formatMillions(
          leader.Global_Sales
        )} unit lintas ${formatInteger(
          leader.releaseCount
        )} rilis. Klik judul mana saja untuk rincian per platform.`;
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
        className={`min-h-[34px] px-2.5 py-1 font-cinzel text-xs font-semibold rounded-md transition-colors ${
          viewMode === "hits"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "Top 10 Titles" : "Top 10 Judul"}
      </button>
      <button
        type="button"
        onClick={() => setViewMode("pareto")}
        aria-pressed={viewMode === "pareto"}
        className={`min-h-[34px] px-2.5 py-1 font-cinzel text-xs font-semibold rounded-md transition-colors ${
          viewMode === "pareto"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "Pareto Share" : "Konsentrasi Pareto"}
      </button>
    </div>
  );

  return (
    <ChartCard
      title={
        viewMode === "hits"
          ? isEn
            ? "Which game titles recorded the highest combined sales?"
            : "Judul game apa yang mencatat penjualan tertinggi?"
          : isEn
          ? "How skewed are sales between mega blockbusters and the long tail?"
          : "Seberapa timpang konsentrasi penjualan antara hits dan long tail?"
      }
      subtitle={
        viewMode === "hits"
          ? isEn
            ? "Aggregated across platforms. Click any game to open platform breakdown."
            : "Agregasi gabungan lintas platform. Klik judul untuk membuka rincian per konsol."
          : isEn
          ? "Release share vs sales share across 4 tiers. Click any bar to filter by tier."
          : "Perbandingan porsi rilis vs penjualan pada 4 tier. Klik batang untuk filter tier."
      }
      headerAction={modeSwitcher}
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedSalesTier("ALL")}
      exportFilename={viewMode === "pareto" ? "konsentrasi_pareto.png" : undefined}
      insight={insight}
      className="lg:col-span-6"
    >
      {viewMode === "hits" ? (
        topTitles.length > 0 ? (
          <div className="space-y-1.5 h-[340px] overflow-y-auto pr-1">
            {topTitles.map((game, idx) => {
              const widthPct = Math.max(4, (game.Global_Sales / maxTitleSales) * 100);
              return (
                <button
                  key={game.Name}
                  type="button"
                  onClick={() => openGameDetail(game.Name)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] hover:bg-[var(--bg-elevated)] transition-colors text-left flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="font-fira text-[var(--accent-gold-text)] font-semibold shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="font-medium text-[var(--text-primary)] truncate">
                        {game.Name}
                      </span>
                      <ExternalLink
                        className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-fira font-semibold text-[var(--accent-gold-text)] shrink-0 tabular-nums">
                      {formatMillions(game.Global_Sales)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-[var(--bg-surface)] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent-gold)] rounded-sm"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="font-fira text-[11px] text-[var(--text-muted)] shrink-0 tabular-nums">
                      {game.Platform} ({game.Year})
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="h-[340px] flex items-center justify-center text-sm text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
            {isEn ? "No matching titles for active filters." : "Tidak ada judul untuk filter aktif."}
          </div>
        )
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-primary)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: "var(--chart-purple)" }}
                  aria-hidden="true"
                />
                <span>{isEn ? "Release Count Share (%)" : "Porsi Jumlah Rilis (%)"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: "var(--chart-gold)" }}
                  aria-hidden="true"
                />
                <span>{isEn ? "Total Sales Share (%)" : "Porsi Total Penjualan (%)"}</span>
              </span>
            </div>
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pareto.tiers}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 12, fill: "var(--chart-highlight)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-muted)" }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={44}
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
                            label: isEn ? "Releases" : "Jumlah Rilis",
                            value: `${formatInteger(d.count)} (${formatPercent(d.countShare)})`,
                            color: "var(--chart-purple)",
                          },
                          {
                            label: isEn ? "Total Sales" : "Total Penjualan",
                            value: `${formatMillions(d.sales)} (${formatPercent(d.salesShare)})`,
                            color: "var(--chart-gold)",
                          },
                        ]}
                        footer={
                          isEn
                            ? "Click bar to filter entire dashboard by tier"
                            : "Klik batang untuk cross-filter dashboard per tier"
                        }
                      />
                    );
                  }}
                />
                <Bar
                  dataKey="countShare"
                  name={isEn ? "Release Share" : "Porsi Rilis"}
                  fill="var(--chart-purple)"
                  radius={[6, 6, 0, 0]}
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
                  name={isEn ? "Sales Share" : "Porsi Penjualan"}
                  fill="var(--chart-gold)"
                  radius={[6, 6, 0, 0]}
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
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={isEn ? "Filter by commercial tier" : "Filter menurut tier penjualan"}
          >
            {pareto.tiers.map((tier) => {
              const active = selectedSalesTier === tier.key;
              return (
                <button
                  key={tier.key}
                  type="button"
                  onClick={() => toggleSalesTier(tier.key)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-2.5 py-1 rounded-md border text-xs font-fira transition-colors ${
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
