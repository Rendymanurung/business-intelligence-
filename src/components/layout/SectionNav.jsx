import { ArrowUp, Compass } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import { getCopy } from "../../utils/i18n";

export default function SectionNav() {
  const { activeView, setActiveView, language } = useFilters();
  const copy = getCopy(language);
  const isEn = language === "en";

  const viewTabs = [
    { id: "all", label: copy.navAll },
    { id: "overview", label: copy.navOverview },
    { id: "segments", label: copy.navSegments },
    { id: "compare", label: copy.navCompare },
    { id: "table", label: copy.navTable },
  ];

  const sectionAnchors = [
    { href: "#sec-kpi", label: "KPI" },
    { href: "#sec-trend", label: isEn ? "Trends" : "Tren" },
    { href: "#sec-genre", label: isEn ? "Genre & Pub" : "Genre & Pub" },
    { href: "#sec-platform", label: isEn ? "Consoles" : "Konsol & Pareto" },
    { href: "#sec-table", label: isEn ? "Table" : "Tabel" },
  ];

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav
      aria-label={isEn ? "Dashboard view navigation" : "Navigasi tampilan dashboard"}
      className="no-print bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-2.5 sm:px-4 sm:py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5"
    >
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={isEn ? "Dashboard views" : "Mode tampilan"}>
        {viewTabs.map((tab) => {
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveView(tab.id)}
              className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl font-cinzel text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                  : "bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2">
        {activeView === "all" && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1 text-[var(--text-muted)] mr-1">
              <Compass className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
              <span>{isEn ? "Jump:" : "Lompat:"}</span>
            </span>
            {sectionAnchors.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="min-h-[36px] inline-flex items-center px-2.5 py-1 rounded-lg bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent-gold)] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={handleBackToTop}
          aria-label={isEn ? "Scroll back to top" : "Kembali ke bagian atas halaman"}
          className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3 py-1 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-control)] text-xs font-cinzel font-semibold text-[var(--text-primary)] hover:border-[var(--accent-gold)] transition-colors"
        >
          <ArrowUp className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
          <span>{copy.backToTop}</span>
        </button>
      </div>
    </nav>
  );
}
