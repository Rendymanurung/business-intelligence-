import { useMemo, useState } from "react";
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
  aggregateByGenre,
  formatCompactMillions,
  formatInteger,
  formatMillions,
  formatNumber,
  formatPercent,
} from "../../utils/formatters";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

export default function GenreSalesChart() {
  const {
    dataForGenreChart,
    selectedGenres,
    setSelectedGenres,
    toggleGenre,
    language,
  } = useFilters();
  const [viewMode, setViewMode] = useState("global");
  const isEn = language === "en";

  const regionBars = useMemo(
    () => [
      { key: "naPct", label: "NA", color: "var(--chart-gold)" },
      { key: "euPct", label: "EU", color: "var(--chart-purple)" },
      { key: "jpPct", label: "JP", color: "var(--chart-red)" },
      { key: "otherPct", label: isEn ? "Other" : "Lain", color: "var(--chart-neutral)" },
    ],
    [isEn]
  );

  const genreData = useMemo(() => aggregateByGenre(dataForGenreChart), [dataForGenreChart]);

  const insight = useMemo(() => {
    if (genreData.length === 0) {
      return isEn
        ? "No genre data matches active filters."
        : "Tidak ada data genre untuk filter saat ini.";
    }
    if (viewMode === "regional") {
      const topJp = genreData.reduce(
        (best, cur) => (cur.jpPct > best.jpPct ? cur : best),
        genreData[0]
      );
      const topNa = genreData.reduce(
        (best, cur) => (cur.naPct > best.naPct ? cur : best),
        genreData[0]
      );
      return isEn
        ? `${topJp.name} skews toward Japan (${formatPercent(
            topJp.jpPct
          )}), while ${topNa.name} leads in NA (${formatPercent(topNa.naPct)}).`
        : `${topJp.name} paling kuat di Jepang (${formatPercent(
            topJp.jpPct
          )}), sedangkan ${topNa.name} terkuat di NA (${formatPercent(topNa.naPct)}).`;
    }

    const leader = genreData[0];
    if (selectedGenres.length > 0) {
      const activeSubset = genreData.filter((g) => selectedGenres.includes(g.name));
      if (activeSubset.length === 0) {
        return isEn
          ? "Selected genres have no releases under other filters."
          : "Genre terpilih kosong pada kombinasi filter lain.";
      }
      const sumSales = activeSubset.reduce((s, g) => s + g.globalSales, 0);
      const sumShare = activeSubset.reduce((s, g) => s + g.share, 0);
      return `${activeSubset.map((g) => g.name).join(" + ")}: ${formatMillions(
        sumSales
      )} (${formatPercent(sumShare)}).`;
    }
    if (genreData.length === 1) {
      return `${leader.name}: ${formatMillions(leader.globalSales)} ${isEn ? "units" : "unit"}.`;
    }
    const runnerUp = genreData[1];
    return isEn
      ? `${leader.name} leads at ${formatMillions(leader.globalSales)} (${formatPercent(
          leader.share
        )}), followed by ${runnerUp.name} (${formatMillions(runnerUp.globalSales)}).`
      : `${leader.name} memimpin ${formatMillions(leader.globalSales)} (${formatPercent(
          leader.share
        )}), diikuti ${runnerUp.name} (${formatMillions(runnerUp.globalSales)}).`;
  }, [genreData, selectedGenres, viewMode, isEn]);

  const modeSwitcher = (
    <div
      role="group"
      aria-label={isEn ? "Genre visualization mode" : "Mode visualisasi genre"}
      className="inline-flex rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] p-0.5"
    >
      <button
        type="button"
        onClick={() => setViewMode("global")}
        aria-pressed={viewMode === "global"}
        className={`min-h-[28px] px-2 py-0.5 font-fell text-[11px] font-semibold rounded-md transition-colors ${
          viewMode === "global"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "Global" : "Global"}
      </button>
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
    </div>
  );

  const badgeLabel =
    selectedGenres.length === 0
      ? null
      : selectedGenres.length === 1
      ? `${selectedGenres[0]}`
      : `${selectedGenres.length} Genre`;

  const unitWord = isEn ? "units" : "unit";

  return (
    <ChartCard
      title={isEn ? "Genre Sales & Regional Mix" : "Performa Genre & Proporsi Wilayah"}
      subtitle={isEn ? "Click bars to multi-select genres" : "Klik batang untuk filter multi-select"}
      headerAction={modeSwitcher}
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedGenres([])}
      exportFilename="performa_genre.png"
      insight={insight}
    >
      <div className="h-[195px] flex flex-col justify-between">
        {viewMode === "regional" && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--text-primary)]">
            {regionBars.map((r) => (
              <span key={r.key} className="inline-flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-sm shrink-0"
                  style={{ backgroundColor: r.color }}
                  aria-hidden="true"
                />
                <span>{r.label}</span>
              </span>
            ))}
          </div>
        )}

        <div className={`${viewMode === "regional" ? "h-[174px]" : "h-[195px]"} w-full`}>
          {genreData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              {viewMode === "global" ? (
                <BarChart
                  data={genreData}
                  layout="vertical"
                  margin={{ top: 2, right: 44, left: -4, bottom: 0 }}
                  barSize={10}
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
                    width={78}
                    interval={0}
                    tick={{ fontSize: 10.5, fill: "var(--chart-highlight)", fontFamily: "IM Fell English, Georgia, serif" }}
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
                          title={`Genre: ${d.name}`}
                          rows={[
                            { label: isEn ? "Global" : "Global", value: `${formatMillions(d.globalSales)} ${unitWord}` },
                            { label: isEn ? "Share" : "Pangsa", value: formatPercent(d.share) },
                            { label: isEn ? "Releases" : "Rilis", value: `${formatInteger(d.count)} game` },
                            { label: isEn ? "Mean" : "Rata-rata", value: `${formatMillions(d.avgSales)}` },
                          ]}
                          footer={isEn ? "Click to toggle filter" : "Klik untuk filter genre"}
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
                      const genre = entry?.name ?? entry?.payload?.name;
                      if (genre) toggleGenre(genre);
                    }}
                  >
                    {genreData.map((entry) => {
                      const isActive =
                        selectedGenres.length === 0 || selectedGenres.includes(entry.name);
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
              ) : (
                <BarChart
                  data={genreData}
                  layout="vertical"
                  margin={{ top: 2, right: 8, left: -4, bottom: 0 }}
                  barSize={10}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                    tickLine={false}
                    axisLine={{ stroke: "var(--chart-muted)" }}
                    tickFormatter={(val) => `${val}%`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={78}
                    interval={0}
                    tick={{ fontSize: 10.5, fill: "var(--chart-highlight)", fontFamily: "IM Fell English, Georgia, serif" }}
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
                          title={d.name}
                          rows={[
                            { label: "NA", value: `${formatMillions(d.naSales)} (${formatPercent(d.naPct)})`, color: "var(--chart-gold)" },
                            { label: "EU", value: `${formatMillions(d.euSales)} (${formatPercent(d.euPct)})`, color: "var(--chart-purple)" },
                            { label: "JP", value: `${formatMillions(d.jpSales)} (${formatPercent(d.jpPct)})`, color: "var(--chart-red)" },
                            { label: isEn ? "Other" : "Lain", value: `${formatMillions(d.otherSales)} (${formatPercent(d.otherPct)})`, color: "var(--chart-neutral)" },
                          ]}
                          footer={isEn ? "Click bar to filter" : "Klik batang untuk filter"}
                        />
                      );
                    }}
                  />
                  {regionBars.map((r) => (
                    <Bar
                      key={r.key}
                      dataKey={r.key}
                      stackId="region"
                      fill={r.color}
                      isAnimationActive="auto"
                      animationBegin={0}
                      animationDuration={550}
                      animationEasing="ease-out"
                      className="cursor-pointer"
                      onClick={(entry) => {
                        const genre = entry?.name ?? entry?.payload?.name;
                        if (genre) toggleGenre(genre);
                      }}
                    >
                      {genreData.map((entry) => {
                        const isActive =
                          selectedGenres.length === 0 || selectedGenres.includes(entry.name);
                        return (
                          <Cell
                            key={`${r.key}-${entry.name}`}
                            fill={r.color}
                            fillOpacity={isActive ? 0.92 : 0.35}
                          />
                        );
                      })}
                    </Bar>
                  ))}
                </BarChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
              {isEn ? "No genres for active filters." : "Tidak ada genre untuk filter aktif."}
            </div>
          )}
        </div>
      </div>
    </ChartCard>
  );
}
