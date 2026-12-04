import { useEffect, useId, useRef, useState } from "react";
import { CircleAlert, Download, X } from "lucide-react";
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
  const insightRef = useRef(null);
  const insightBtnRef = useRef(null);
  const insightPopoverId = useId();
  const [exporting, setExporting] = useState(false);
  const [insightOpen, setInsightOpen] = useState(false);

  useEffect(() => {
    if (!insightOpen) return undefined;

    function handlePointerDown(event) {
      if (insightRef.current && !insightRef.current.contains(event.target)) {
        setInsightOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setInsightOpen(false);
        insightBtnRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [insightOpen]);

  const handleExportPng = async () => {
    if (!chartContainerRef.current || !exportFilename || exporting) return;
    setExporting(true);
    try {
      await exportChartAsPng(chartContainerRef.current, exportFilename, title);
    } finally {
      setExporting(false);
    }
  };

  const isEn = language === "en";

  return (
    <article
      className={`h-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between min-w-0 transition-colors duration-300 hover:border-[var(--border-control)] ${className}`}
    >
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-start justify-between gap-2 mb-2.5 shrink-0">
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

          {(headerAction || activeBadge || exportFilename || insight) && (
            <div className="no-print flex items-center gap-1.5 shrink-0">
              {headerAction}
              {exportFilename && (
                <button
                  type="button"
                  onClick={handleExportPng}
                  disabled={exporting}
                  aria-label={`${isEn ? "Export chart PNG" : "Unduh grafik PNG"}: ${title}`}
                  title={isEn ? "Export as PNG" : "Unduh PNG"}
                  className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] sm:min-h-[28px] sm:min-w-[28px] px-1.5 py-0.5 font-fell text-xs bg-[var(--bg-inset)] text-[var(--text-muted)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)] disabled:opacity-50 transition-colors shrink-0"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              )}
              {insight && (
                <div ref={insightRef} className="relative">
                  <button
                    ref={insightBtnRef}
                    type="button"
                    aria-expanded={insightOpen}
                    aria-controls={insightOpen ? insightPopoverId : undefined}
                    onClick={() => setInsightOpen((prev) => !prev)}
                    aria-label={`${isEn ? "Show insight finding" : "Tampilkan temuan analisis"}: ${title}`}
                    title={isEn ? "Show insight" : "Tampilkan temuan"}
                    className={`inline-flex items-center justify-center min-h-[34px] min-w-[34px] sm:min-h-[28px] sm:min-w-[28px] px-1.5 py-0.5 font-fell text-xs border rounded-lg transition-colors shrink-0 ${
                      insightOpen
                        ? "border-[var(--accent-gold)] bg-[var(--bg-elevated)] text-[var(--accent-gold-text)]"
                        : "bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-control)] hover:border-[var(--accent-gold)] hover:text-[var(--accent-gold-text)]"
                    }`}
                  >
                    <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>

                  {insightOpen && (
                    <div
                      id={insightPopoverId}
                      role="region"
                      aria-label={isEn ? "Chart insight" : "Temuan grafik"}
                      className="absolute right-0 top-full mt-1.5 z-40 w-64 sm:w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--accent-gold)]/55 bg-[var(--bg-elevated)] shadow-2xl p-3 text-xs text-[var(--text-primary)] leading-relaxed"
                    >
                      <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[var(--border-subtle)]">
                        <span className="font-fell font-semibold text-[var(--accent-gold-text)]">
                          {copy.findingLabel.replace(/:\s*$/, "")}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setInsightOpen(false);
                            insightBtnRef.current?.focus();
                          }}
                          aria-label={isEn ? "Close insight" : "Tutup temuan"}
                          className="min-h-[24px] min-w-[24px] inline-flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <p>{insight}</p>
                    </div>
                  )}
                </div>
              )}
              {activeBadge && (
                <button
                  type="button"
                  onClick={onClearBadge}
                  aria-label={`${isEn ? "Clear cross-filter" : "Lepas cross-filter"} ${activeBadge}`}
                  className="inline-flex items-center gap-1 min-h-[32px] sm:min-h-[26px] px-2 py-0.5 font-fell text-[11px] font-semibold bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] rounded-md hover:bg-[var(--accent-gold-hover)] shrink-0"
                >
                  <span>{activeBadge}</span>
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        <div ref={chartContainerRef} className="w-full min-w-0 flex-1 flex flex-col min-h-0">
          {children}
        </div>
      </div>
    </article>
  );
}
