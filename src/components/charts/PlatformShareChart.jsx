import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from "recharts";
import { useFilters } from "../../context/FilterContext";
import {
  aggregateByPlatformFamily,
  formatCompactMillions,
  formatInteger,
  formatMillions,
  formatPercent,
} from "../../utils/formatters";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";

const FAMILY_COLORS = {
  Sony: "var(--chart-gold)",
  Nintendo: "var(--chart-red)",
  Microsoft: "var(--chart-green)",
  PC: "var(--chart-purple)",
  Sega: "var(--chart-highlight)",
  Other: "var(--chart-neutral)",
};

const FAMILY_MUTED_DARK = {
  Sony: "#9A7018",
  Nintendo: "#C84646",
  Microsoft: "#2B8A4E",
  PC: "#8E57C7",
  Sega: "#A69B8D",
  Other: "#8B6F56",
};

const FAMILY_MUTED_LIGHT = {
  Sony: "#A6771E",
  Nintendo: "#B94848",
  Microsoft: "#2F7D4E",
  PC: "#7D4BB0",
  Sega: "#7D6048",
  Other: "#8C7055",
};

export default function PlatformShareChart() {
  const {
    dataForPlatformChart,
    selectedPlatformFamilies,
    setSelectedPlatformFamilies,
    togglePlatformFamily,
    theme,
    language,
  } = useFilters();
  const isEn = language === "en";

  const familyData = useMemo(
    () => aggregateByPlatformFamily(dataForPlatformChart),
    [dataForPlatformChart]
  );

  const totalSales = useMemo(
    () => familyData.reduce((sum, item) => sum + item.globalSales, 0),
    [familyData]
  );

  const selectedEntries = useMemo(
    () => familyData.filter((item) => selectedPlatformFamilies.includes(item.name)),
    [familyData, selectedPlatformFamilies]
  );

  const centerDisplay = useMemo(() => {
    if (selectedPlatformFamilies.length === 1 && selectedEntries[0]) {
      return {
        label: selectedEntries[0].name,
        value: formatPercent(selectedEntries[0].share),
      };
    }
    if (selectedPlatformFamilies.length > 1 && selectedEntries.length > 0) {
      const shareSum = selectedEntries.reduce((s, e) => s + e.share, 0);
      return {
        label: `${selectedEntries.length} ${isEn ? "sel." : "eko"}`,
        value: formatPercent(shareSum),
      };
    }
    return {
      label: "Total",
      value: formatCompactMillions(totalSales),
    };
  }, [selectedPlatformFamilies, selectedEntries, totalSales, isEn]);

  const badgeLabel =
    selectedPlatformFamilies.length === 0
      ? null
      : selectedPlatformFamilies.length === 1
      ? `${selectedPlatformFamilies[0]}`
      : `${selectedPlatformFamilies.length} Eko`;

  const insight = useMemo(() => {
    if (familyData.length === 0) {
      return isEn
        ? "No console ecosystem matches active filters."
        : "Tidak ada ekosistem platform pada filter saat ini.";
    }
    if (selectedPlatformFamilies.length > 0) {
      if (selectedEntries.length === 0) {
        return isEn
          ? "Selected ecosystems have no entries under active filters."
          : "Ekosistem terpilih kosong pada kombinasi filter lain.";
      }
      const salesSum = selectedEntries.reduce((s, e) => s + e.globalSales, 0);
      const shareSum = selectedEntries.reduce((s, e) => s + e.share, 0);
      const names = selectedEntries.map((e) => e.name).join(" + ");
      return isEn
        ? `${names}: ${formatMillions(salesSum)} units (${formatPercent(shareSum)}).`
        : `${names}: ${formatMillions(salesSum)} unit (${formatPercent(shareSum)}).`;
    }

    if (familyData.length >= 2) {
      const topTwo = familyData[0].share + familyData[1].share;
      return isEn
        ? `${familyData[0].name} (${formatPercent(familyData[0].share)}) & ${
            familyData[1].name
          } (${formatPercent(familyData[1].share)}) hold ${formatPercent(topTwo)}.`
        : `${familyData[0].name} (${formatPercent(familyData[0].share)}) & ${
            familyData[1].name
          } (${formatPercent(familyData[1].share)}) kuasai ${formatPercent(topTwo)} pasar.`;
    }
    return `${familyData[0].name}: ${formatPercent(familyData[0].share)}.`;
  }, [familyData, selectedPlatformFamilies, selectedEntries, isEn]);

  const mutedPalette = theme === "light" ? FAMILY_MUTED_LIGHT : FAMILY_MUTED_DARK;

  return (
    <ChartCard
      title={isEn ? "Platform Ecosystem Share" : "Pangsa Ekosistem Platform"}
      subtitle={isEn ? "Click donut or chips to filter" : "Klik donat atau tombol untuk filter"}
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedPlatformFamilies([])}
      exportFilename="pangsa_ekosistem_platform.png"
      insight={insight}
    >
      {familyData.length > 0 ? (
        <div className="flex-1 min-h-[210px] grid grid-cols-12 items-center gap-2.5">
          <div className="col-span-5 h-full min-h-[195px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={familyData}
                  dataKey="globalSales"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="56%"
                  outerRadius="88%"
                  paddingAngle={2}
                  isAnimationActive="auto"
                  animationBegin={0}
                  animationDuration={650}
                  animationEasing="ease-out"
                  activeShape={(props) => (
                    <Sector
                      cx={props.cx}
                      cy={props.cy}
                      innerRadius={props.innerRadius}
                      outerRadius={(props.outerRadius || 62) + 4}
                      startAngle={props.startAngle}
                      endAngle={props.endAngle}
                      fill={props.fill}
                      stroke="var(--chart-highlight)"
                      strokeWidth={2}
                    />
                  )}
                  onClick={(entry) => {
                    const name = entry?.name ?? entry?.payload?.name;
                    if (name) togglePlatformFamily(name);
                  }}
                  className="cursor-pointer"
                >
                  {familyData.map((entry) => {
                    const isExplicit = selectedPlatformFamilies.includes(entry.name);
                    const isSelected =
                      selectedPlatformFamilies.length === 0 || isExplicit;
                    const fillColor = isSelected
                      ? FAMILY_COLORS[entry.name] || "var(--chart-neutral)"
                      : mutedPalette[entry.name] || "var(--chart-muted)";
                    return (
                      <Cell
                        key={entry.name}
                        fill={fillColor}
                        stroke={isExplicit ? "var(--chart-highlight)" : "var(--bg-surface)"}
                        strokeWidth={isExplicit ? 2 : 1.2}
                      />
                    );
                  })}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const d = payload[0].payload;
                    return (
                      <ChartTooltip
                        title={`${isEn ? "Ecosystem" : "Ekosistem"} ${d.name}`}
                        rows={[
                          {
                            label: isEn ? "Sales" : "Penjualan",
                            value: `${formatMillions(d.globalSales)} ${isEn ? "units" : "unit"}`,
                          },
                          {
                            label: isEn ? "Share" : "Pangsa",
                            value: formatPercent(d.share),
                          },
                          {
                            label: isEn ? "Releases" : "Rilis",
                            value: `${formatInteger(d.count)} game`,
                          },
                        ]}
                        footer={isEn ? "Click to toggle filter" : "Klik untuk filter ekosistem"}
                      />
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span className="font-fell text-[10px] font-medium text-[var(--text-muted)] max-w-[66px] truncate">
                {centerDisplay.label}
              </span>
              <span className="font-fira text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                {centerDisplay.value}
              </span>
            </div>
          </div>

          <div
            className="col-span-7 space-y-1.5 max-h-full overflow-y-auto pr-0.5"
            role="group"
            aria-label={isEn ? "Select platform ecosystems" : "Pilih ekosistem platform"}
          >
            {familyData.map((entry) => {
              const active = selectedPlatformFamilies.includes(entry.name);
              const dimmed = selectedPlatformFamilies.length > 0 && !active;
              const dotColor = FAMILY_COLORS[entry.name] || "var(--chart-neutral)";
              return (
                <button
                  key={entry.name}
                  type="button"
                  onClick={() => togglePlatformFamily(entry.name)}
                  aria-pressed={active}
                  className={`w-full min-h-[30px] flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-lg border text-left text-[11px] transition-colors ${
                    active
                      ? "bg-[var(--bg-elevated)] border-[var(--accent-gold)] text-[var(--text-primary)] font-semibold"
                      : dimmed
                      ? "bg-[var(--bg-inset)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-control)]"
                      : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-sm shrink-0 border border-[var(--border-subtle)]"
                      style={{ backgroundColor: dotColor }}
                      aria-hidden="true"
                    />
                    <span className="truncate font-fell font-medium">{entry.name}</span>
                  </span>
                  <span className="font-fira tabular-nums text-[var(--text-muted)] shrink-0">
                    {formatPercent(entry.share)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-[210px] flex items-center justify-center text-xs text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
          {isEn
            ? "No ecosystem data for active filters."
            : "Tidak ada data ekosistem untuk filter aktif."}
        </div>
      )}
    </ChartCard>
  );
}
