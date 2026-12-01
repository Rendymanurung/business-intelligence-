import { useEffect, useMemo, useRef } from "react";
import { X } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import {
  formatInteger,
  formatMillions,
  formatNumber,
  formatPercent,
} from "../../utils/formatters";

export default function GameDetailModal({ title, onClose }) {
  const { rawData, language } = useFilters();
  const isEn = language === "en";
  const closeBtnRef = useRef(null);

  const releases = useMemo(() => {
    if (!title) return [];
    return rawData
      .filter((row) => row.Name === title)
      .sort((a, b) => (Number(b.Global_Sales) || 0) - (Number(a.Global_Sales) || 0));
  }, [rawData, title]);

  const totals = useMemo(() => {
    if (releases.length === 0) return null;
    let na = 0;
    let eu = 0;
    let jp = 0;
    let other = 0;
    let global = 0;
    for (const r of releases) {
      na += Number(r.NA_Sales) || 0;
      eu += Number(r.EU_Sales) || 0;
      jp += Number(r.JP_Sales) || 0;
      other += Number(r.Other_Sales) || 0;
      global += Number(r.Global_Sales) || 0;
    }
    const denom = na + eu + jp + other || 1;
    return {
      global,
      na,
      eu,
      jp,
      other,
      segments: [
        { key: "NA", label: "NA", value: na, pct: (na / denom) * 100, color: "var(--chart-gold)" },
        { key: "EU", label: "EU", value: eu, pct: (eu / denom) * 100, color: "var(--chart-purple)" },
        { key: "JP", label: "JP", value: jp, pct: (jp / denom) * 100, color: "var(--chart-red)" },
        {
          key: "Other",
          label: isEn ? "Other" : "Lainnya",
          value: other,
          pct: (other / denom) * 100,
          color: "var(--chart-neutral)",
        },
      ],
    };
  }, [releases, isEn]);

  useEffect(() => {
    if (!title) return undefined;
    const previouslyFocused = document.activeElement;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [title, onClose]);

  if (!title) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A0F0A]/75 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-detail-title"
        className="bg-[var(--bg-elevated)] border border-[var(--accent-gold)]/50 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-cinzel text-xs font-semibold text-[var(--accent-gold-text)]">
              {isEn ? "Multi-Platform Breakdown" : "Rincian Multi-Platform"}
            </p>
            <h2
              id="game-detail-title"
              className="font-cinzel text-lg sm:text-xl font-bold text-[var(--text-primary)] mt-0.5"
            >
              {title}
            </h2>
            {releases[0] && (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                Genre: <span className="text-[var(--text-primary)]">{releases[0].Genre}</span> ·{" "}
                {isEn ? "Primary publisher:" : "Publisher utama:"}{" "}
                <span className="text-[var(--text-primary)]">{releases[0].Publisher}</span> ·{" "}
                <span className="font-fira">{releases.length}</span>{" "}
                {isEn ? "historical platform releases" : "rilis platform historis"}
              </p>
            )}
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close game detail" : "Tutup rincian game"}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--border-control)] text-[var(--text-primary)] hover:border-[var(--accent-gold)] shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {totals && (
            <>
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-cinzel text-xs font-semibold text-[var(--text-muted)]">
                    {isEn
                      ? "Combined Cross-Platform Global Sales"
                      : "Total Penjualan Gabungan Lintas Platform"}
                  </span>
                  <span className="font-fira text-2xl font-semibold text-[var(--accent-gold-text)] tabular-nums">
                    {formatMillions(totals.global)} {isEn ? "units" : "unit"}
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-sm overflow-hidden flex bg-[var(--bg-inset)] border border-[var(--border-subtle)]">
                  {totals.segments.map((seg) => (
                    <div
                      key={seg.key}
                      style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                      className="h-full"
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                  {totals.segments.map((seg) => (
                    <span
                      key={seg.key}
                      className="inline-flex items-center gap-1.5 text-[var(--text-primary)]"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm"
                        style={{ backgroundColor: seg.color }}
                        aria-hidden="true"
                      />
                      <span>{seg.label}:</span>
                      <span className="font-fira text-[var(--text-muted)]">
                        {formatMillions(seg.value)} ({formatPercent(seg.pct)})
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                <div className="w-full overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-[var(--bg-inset)] border-b border-[var(--border-subtle)] font-cinzel text-xs text-[var(--text-primary)]">
                      <tr>
                        <th className="px-3 py-2.5">Platform</th>
                        <th className="px-3 py-2.5">{isEn ? "Ecosystem" : "Ekosistem"}</th>
                        <th className="px-3 py-2.5 text-right">{isEn ? "Year" : "Tahun"}</th>
                        <th className="px-3 py-2.5 text-right">Rank</th>
                        <th className="px-3 py-2.5 text-right">NA</th>
                        <th className="px-3 py-2.5 text-right">EU</th>
                        <th className="px-3 py-2.5 text-right">JP</th>
                        <th className="px-3 py-2.5 text-right">Other</th>
                        <th className="px-3 py-2.5 text-right text-[var(--accent-gold-text)]">
                          Global
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-divider)] font-fira text-xs tabular-nums">
                      {releases.map((r) => (
                        <tr
                          key={`${r.Rank}-${r.Platform}`}
                          className="hover:bg-[var(--bg-elevated)]"
                        >
                          <td className="px-3 py-2.5 font-cinzel font-semibold text-[var(--text-primary)]">
                            {r.Platform}
                          </td>
                          <td className="px-3 py-2.5 font-spectral text-[var(--text-muted)]">
                            {r.Platform_Family}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[var(--text-muted)]">
                            {r.Year}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[var(--text-muted)]">
                            #{formatInteger(r.Rank)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[var(--text-muted)]">
                            {formatNumber(r.NA_Sales, 2)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[var(--text-muted)]">
                            {formatNumber(r.EU_Sales, 2)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[var(--text-muted)]">
                            {formatNumber(r.JP_Sales, 2)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-[var(--text-muted)]">
                            {formatNumber(r.Other_Sales, 2)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold text-[var(--accent-gold-text)]">
                            {formatNumber(r.Global_Sales, 2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-3.5 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] sm:min-h-[40px] px-5 py-2 font-cinzel text-sm font-semibold text-[var(--accent-gold-ink)] bg-[var(--accent-gold)] border border-[var(--accent-gold)] rounded-lg hover:bg-[var(--accent-gold-hover)]"
          >
            {isEn ? "Close Breakdown" : "Tutup Rincian"}
          </button>
        </div>
      </div>
    </div>
  );
}
