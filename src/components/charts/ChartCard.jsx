import { useRef, useState } from "react";
import { Download, X } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import { exportChartAsPng } from "../../utils/exportChart";
import { getCopy } from "../../utils/i18n";

export default function ChartCard({
  title,
  subtitle,
  headerAction,
  activeBadge,
  onClearBadge,
  insight,
  exportFilename,
  children,
  className = "",
}) {
  const { language } = useFilters();
  const copy = getCopy(language);
  const chartContainerRef = useRef(null);
  const [exporting, setExporting] = useState(false);

  const handleExportPng = async () => {
    if (!chartContainerRef.current || !exportFilename || exporting) return;
    setExporting(true);
    try {
      await exportChartAsPng(chartContainerRef.current, exportFilename, title);
    } finally {
      setExporting(false);
    }
  };

  return (
    <article
      className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between min-w-0 transition-colors duration-300 hover:border-[var(--border-control)] ${className}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <h3
              title={title}
              className="font-fell text-sm sm:text-[15px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-1"
            >
              {title}
            </h3>
            {subtitle && (
              <p
                title={subtitle}
                className="mt-0.5 text-[11px] text-[var(--text-muted)] leading-tight line-clamp-1"
              >
                {subtitle}
              </p>
            )}
          </div>

          {(headerAction || activeBadge || exportFilename) && (
            <div className="no-print flex items-center gap-1.5 shrink-0">
              {headerAction}
              {exportFilename && (
                <button
                  type="button"
                  onClick={handleExportPng}
                  disabled={exporting}
                  aria-label={`${language === "en" ? "Export chart PNG" : "Unduh grafik PNG"}: ${title}`}
                  title={language === "en" ? "Export as PNG" : "Unduh PNG"}
                  className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] sm:min-h-[28px] sm:min-w-[28px] px-1.5 py-0.5 font-fell text-xs bg-[var(--bg-inset)] text-[var(--text-muted)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)] disabled:opacity-50 transition-colors shrink-0"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              )}
              {activeBadge && (
                <button
                  type="button"
                  onClick={onClearBadge}
                  aria-label={`${language === "en" ? "Clear cross-filter" : "Lepas cross-filter"} ${activeBadge}`}
                  className="inline-flex items-center gap-1 min-h-[32px] sm:min-h-[26px] px-2 py-0.5 font-fell text-[11px] font-semibold bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] rounded-md hover:bg-[var(--accent-gold-hover)] shrink-0"
                >
                  <span>{activeBadge}</span>
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        <div ref={chartContainerRef} className="w-full min-w-0">
          {children}
        </div>
      </div>

      {insight && (
        <div
          title={insight}
          className="mt-2 bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 text-[11px] text-[var(--text-primary)] leading-snug line-clamp-2"
        >
          <span className="font-fell font-semibold text-[var(--accent-gold-text)]">
            {copy.findingLabel}
          </span>
          {insight}
        </div>
      )}
    </article>
  );
}
