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
      { key: "otherPct", label: isEn ? "Other" : "Lainnya", color: "var(--chart-neutral)" },
    ],
    [isEn]
  );

  const genreData = useMemo(() => aggregateByGenre(dataForGenreChart), [dataForGenreChart]);

  const insight = useMemo(() => {
    if (genreData.length === 0) {
      return isEn
        ? "No genre data matches the active filters."
        : "Tidak ada data genre yang cocok dengan filter saat ini.";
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
        ? `Regional tastes diverge sharply: ${topJp.name} skews strongly toward Japan (${formatPercent(
            topJp.jpPct
          )}), whereas ${topNa.name} leads in North America (${formatPercent(topNa.naPct)}).`
        : `Preferensi wilayah berbeda tajam: ${topJp.name} paling condong ke pasar Jepang (${formatPercent(
            topJp.jpPct
          )}), sedangkan ${topNa.name} paling kuat di Amerika Utara (${formatPercent(topNa.naPct)}).`;
    }

    const leader = genreData[0];
    if (selectedGenres.length > 0) {
      const activeSubset = genreData.filter((g) => selectedGenres.includes(g.name));
      if (activeSubset.length === 0) {
        return isEn
          ? "Selected genres have no releases under the other active filters."
          : "Genre terpilih tidak memiliki rilis pada kombinasi filter lain.";
      }
      const sumSales = activeSubset.reduce((s, g) => s + g.globalSales, 0);
      const sumShare = activeSubset.reduce((s, g) => s + g.share, 0);
      return isEn
        ? `${activeSubset.map((g) => g.name).join(" + ")} generate ${formatMillions(
            sumSales
          )} units (${formatPercent(sumShare)} of active genres).`
        : `${activeSubset.map((g) => g.name).join(" + ")} menyumbang ${formatMillions(
            sumSales
          )} unit (${formatPercent(sumShare)} dari cakupan genre aktif).`;
    }
    if (genreData.length === 1) {
      return isEn
        ? `${leader.name} generated ${formatMillions(leader.globalSales)} units.`
        : `Genre ${leader.name} menghasilkan ${formatMillions(leader.globalSales)} unit.`;
    }
    const runnerUp = genreData[1];
    const lowest = genreData[genreData.length - 1];
    return isEn
      ? `${leader.name} leads at ${formatMillions(leader.globalSales)} units (${formatPercent(
          leader.share
        )}), followed by ${runnerUp.name} (${formatMillions(
          runnerUp.globalSales
        )}), while ${lowest.name} trails (${formatMillions(lowest.globalSales)}).`
      : `${leader.name} memimpin dengan ${formatMillions(
          leader.globalSales
        )} unit (${formatPercent(leader.share)}), diikuti ${runnerUp.name} (${formatMillions(
          runnerUp.globalSales
        )}), sedangkan ${lowest.name} terendah (${formatMillions(lowest.globalSales)}).`;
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
        className={`min-h-[34px] px-2.5 py-1 font-fell text-xs font-semibold rounded-md transition-colors ${
          viewMode === "global"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "Global Total" : "Total Global"}
      </button>
      <button
        type="button"
        onClick={() => setViewMode("regional")}
        aria-pressed={viewMode === "regional"}
        className={`min-h-[34px] px-2.5 py-1 font-fell text-xs font-semibold rounded-md transition-colors ${
          viewMode === "regional"
            ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        {isEn ? "Regional Mix" : "Proporsi Wilayah"}
      </button>
    </div>
  );

  const badgeLabel =
    selectedGenres.length === 0
      ? null
      : selectedGenres.length === 1
      ? `Genre: ${selectedGenres[0]}`
      : `${selectedGenres.length} Genre`;

  const unitWord = isEn ? "units" : "unit";

  return (
    <ChartCard
      title={
        isEn
          ? "Which genres sell the most, and how do regions differ?"
          : "Genre mana yang paling laku, dan bagaimana sebaran wilayahnya?"
      }
      subtitle={
        isEn
          ? "Click bars to multi-select genre filters, or inspect NA/EU/JP share."
          : "Klik batang untuk multi-select cross-filter genre, atau lihat proporsi selera NA/EU/JP."
      }
      headerAction={modeSwitcher}
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedGenres([])}
      exportFilename="performa_genre.png"
      insight={insight}
      className="lg:col-span-6"
    >
      {viewMode === "regional" && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-2.5 text-xs text-[var(--text-primary)]">
          {regionBars.map((r) => (
            <span key={r.key} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: r.color }}
                aria-hidden="true"
              />
              <span>{r.label}</span>
            </span>
          ))}
        </div>
      )}

      <div className={`${viewMode === "regional" ? "h-[324px]" : "h-[350px]"} w-full`}>
        {genreData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {viewMode === "global" ? (
              <BarChart
                data={genreData}
                layout="vertical"
                margin={{ top: 4, right: 64, left: 2, bottom: 4 }}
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
                  width={92}
                  tick={{ fontSize: 12, fill: "var(--chart-highlight)", fontFamily: "IM Fell English, Georgia, serif" }}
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
                          { label: isEn ? "Global Sales" : "Penjualan Global", value: `${formatMillions(d.globalSales)} ${unitWord}` },
                          { label: isEn ? "Genre Share" : "Pangsa Genre", value: formatPercent(d.share) },
                          { label: isEn ? "Releases" : "Jumlah Rilis", value: `${formatInteger(d.count)} game` },
                          { label: isEn ? "Mean / Release" : "Rata-rata / Rilis", value: `${formatMillions(d.avgSales)}` },
                        ]}
                        footer={isEn ? "Click bar to toggle genre filter" : "Klik batang untuk tambah/lepas filter genre"}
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
                      fontSize: 11,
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
                margin={{ top: 4, right: 16, left: 2, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: "var(--chart-neutral)", fontFamily: "Fira Code, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--chart-muted)" }}
                  tickFormatter={(val) => `${val}%`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={92}
                  tick={{ fontSize: 12, fill: "var(--chart-highlight)", fontFamily: "IM Fell English, Georgia, serif" }}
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
                        title={`${isEn ? "Genre Mix" : "Komposisi Genre"}: ${d.name}`}
                        rows={[
                          { label: "NA", value: `${formatMillions(d.naSales)} (${formatPercent(d.naPct)})`, color: "var(--chart-gold)" },
                          { label: "EU", value: `${formatMillions(d.euSales)} (${formatPercent(d.euPct)})`, color: "var(--chart-purple)" },
                          { label: "JP", value: `${formatMillions(d.jpSales)} (${formatPercent(d.jpPct)})`, color: "var(--chart-red)" },
                          { label: isEn ? "Other" : "Lainnya", value: `${formatMillions(d.otherSales)} (${formatPercent(d.otherPct)})`, color: "var(--chart-neutral)" },
                        ]}
                        footer={isEn ? "Click bar to filter genre" : "Klik batang untuk filter genre"}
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
          <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
            {isEn
              ? "No genres available for active filters."
              : "Tidak ada genre untuk filter aktif."}
          </div>
        )}
      </div>
    </ChartCard>
  );
}
