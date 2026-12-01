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
      className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between min-w-0 transition-colors duration-300 hover:border-[var(--border-control)] ${className}`}
    >
      <div>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 mb-4">
          <div className="min-w-0">
            <h3 className="font-cinzel text-base sm:text-lg font-semibold text-[var(--text-primary)] leading-[1.3]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)]">
                {subtitle}
              </p>
            )}
          </div>

          {(headerAction || activeBadge || exportFilename) && (
            <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
              {headerAction}
              {exportFilename && (
                <button
                  type="button"
                  onClick={handleExportPng}
                  disabled={exporting}
                  aria-label={`${language === "en" ? "Export chart PNG" : "Unduh grafik PNG"}: ${title}`}
                  title={language === "en" ? "Export as PNG" : "Simpan sebagai PNG"}
                  className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 font-cinzel text-xs font-medium bg-[var(--bg-inset)] text-[var(--text-muted)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)] disabled:opacity-50 transition-colors shrink-0"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{copy.downloadPng}</span>
                </button>
              )}
              {activeBadge && (
                <button
                  type="button"
                  onClick={onClearBadge}
                  aria-label={`${language === "en" ? "Clear cross-filter" : "Lepas cross-filter"} ${activeBadge}`}
                  className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 font-cinzel text-xs font-semibold bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] rounded-md hover:bg-[var(--accent-gold-hover)] shrink-0"
                >
                  <span>{activeBadge}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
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
        <div className="mt-4 bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
          <span className="font-cinzel font-semibold text-[var(--accent-gold-text)]">
            {copy.findingLabel}
          </span>
          {insight}
        </div>
      )}
    </article>
  );
}
