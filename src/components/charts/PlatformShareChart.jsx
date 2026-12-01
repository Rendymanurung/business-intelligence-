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
        label: `${selectedEntries.length} ${isEn ? "selected" : "ekosistem"}`,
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
      ? `${isEn ? "Ecosystem" : "Ekosistem"}: ${selectedPlatformFamilies[0]}`
      : `${selectedPlatformFamilies.length} ${isEn ? "Ecosystems" : "Ekosistem"}`;

  const insight = useMemo(() => {
    if (familyData.length === 0) {
      return isEn
        ? "No console ecosystem matches the active filters."
        : "Tidak ada ekosistem platform yang cocok dengan filter saat ini.";
    }
    if (selectedPlatformFamilies.length > 0) {
      if (selectedEntries.length === 0) {
        return isEn
          ? "Selected ecosystems have no entries under the other active filters."
          : "Ekosistem terpilih tidak memiliki entri pada filter lain yang aktif.";
      }
      const salesSum = selectedEntries.reduce((s, e) => s + e.globalSales, 0);
      const shareSum = selectedEntries.reduce((s, e) => s + e.share, 0);
      const countSum = selectedEntries.reduce((s, e) => s + e.count, 0);
      const names = selectedEntries.map((e) => e.name).join(" + ");
      return isEn
        ? `${names} account for ${formatMillions(salesSum)} units (${formatPercent(
            shareSum
          )}) across ${formatInteger(countSum)} releases.`
        : `Ekosistem ${names} menyumbang ${formatMillions(salesSum)} unit (${formatPercent(
            shareSum
          )}) dari ${formatInteger(countSum)} rilis pada cakupan ini.`;
    }

    if (familyData.length >= 2) {
      const topTwo = familyData[0].share + familyData[1].share;
      return isEn
        ? `${familyData[0].name} (${formatPercent(familyData[0].share)}) and ${
            familyData[1].name
          } (${formatPercent(familyData[1].share)}) capture ${formatPercent(
            topTwo
          )} of ecosystem sales.`
        : `${familyData[0].name} (${formatPercent(familyData[0].share)}) dan ${
            familyData[1].name
          } (${formatPercent(familyData[1].share)}) menguasai ${formatPercent(
            topTwo
          )} dari total penjualan ekosistem.`;
    }
    return isEn
      ? `${familyData[0].name} leads with ${formatPercent(familyData[0].share)} of active sales.`
      : `${familyData[0].name} mendominasi ${formatPercent(
          familyData[0].share
        )} penjualan pada filter aktif.`;
  }, [familyData, selectedPlatformFamilies, selectedEntries, isEn]);

  const mutedPalette = theme === "light" ? FAMILY_MUTED_LIGHT : FAMILY_MUTED_DARK;

  return (
    <ChartCard
      title={
        isEn
          ? "How concentrated is market share across platform ecosystems?"
          : "Seberapa terpusat pangsa pasar ekosistem platform?"
      }
      subtitle={
        isEn
          ? "Click donut segments or legend chips to multi-select ecosystems."
          : "Klik segmen donat atau tombol ekosistem untuk multi-select filter."
      }
      activeBadge={badgeLabel}
      onClearBadge={() => setSelectedPlatformFamilies([])}
      exportFilename="pangsa_ekosistem_platform.png"
      insight={insight}
      className="lg:col-span-4"
    >
      {familyData.length > 0 ? (
        <div className="space-y-3">
          <div className="h-[235px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={familyData}
                  dataKey="globalSales"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="86%"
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
                      outerRadius={(props.outerRadius || 84) + 5}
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
                        strokeWidth={isExplicit ? 2.5 : 1.5}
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
                            label: isEn ? "Global Sales" : "Penjualan Global",
                            value: `${formatMillions(d.globalSales)} ${isEn ? "units" : "unit"}`,
                          },
                          {
                            label: isEn ? "Market Share" : "Pangsa Pasar",
                            value: formatPercent(d.share),
                          },
                          {
                            label: isEn ? "Releases" : "Jumlah Rilis",
                            value: `${formatInteger(d.count)} game`,
                          },
                        ]}
                        footer={
                          isEn
                            ? "Click to toggle multi-select ecosystem"
                            : "Klik untuk tambah/lepas filter ekosistem"
                        }
                      />
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
              <span className="font-cinzel text-[11px] font-medium text-[var(--text-muted)] max-w-[96px] truncate">
                {centerDisplay.label}
              </span>
              <span className="font-fira text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                {centerDisplay.value}
              </span>
            </div>
          </div>

          <div
            className="grid grid-cols-2 lg:grid-cols-1 gap-1.5"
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
                  className={`relative overflow-hidden w-full min-h-[44px] sm:min-h-[34px] flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg border text-left text-xs transition-colors duration-200 ${
                    active
                      ? "bg-[var(--bg-elevated)] border-[var(--accent-gold)] text-[var(--text-primary)] font-semibold"
                      : dimmed
                      ? "bg-[var(--bg-inset)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-control)]"
                      : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0 border border-[var(--border-subtle)]"
                      style={{ backgroundColor: dotColor }}
                      aria-hidden="true"
                    />
                    <span className="truncate font-cinzel font-medium">{entry.name}</span>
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
        <div className="h-[310px] flex items-center justify-center text-sm text-[var(--text-muted)] bg-[var(--bg-inset)] rounded-xl border border-dashed border-[var(--border-subtle)]">
          {isEn
            ? "No ecosystem data for active filters."
            : "Tidak ada data ekosistem untuk filter aktif."}
        </div>
      )}
    </ChartCard>
  );
}
