import { useRef, useState } from "react";
import { BookOpen, Settings } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import { formatInteger } from "../../utils/formatters";
import { getCopy } from "../../utils/i18n";
import SettingsDrawer from "./SettingsDrawer";

export default function Header({ onOpenMethodology }) {
  const {
    rawData,
    filteredData,
    loading,
    language,
    activeView,
    setActiveView,
  } = useFilters();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsBtnRef = useRef(null);
  const copy = getCopy(language);
  const isEn = language === "en";

  const viewTabs = [
    { id: "charts", label: copy.navCharts },
    { id: "compare", label: copy.navCompare },
    { id: "table", label: copy.navTable },
    { id: "ideas", label: copy.navIdeas },
  ];

  const headerTitleByView = {
    compare: copy.navCompare,
    table: copy.navTable,
    ideas: copy.navIdeas,
  };
  const headerTitle = headerTitleByView[activeView] || copy.appTitle;

  return (
    <>
      <header className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
        <div className="w-full px-3 sm:px-5 lg:px-6 py-5 sm:py-6 min-h-[88px] sm:min-h-[96px] flex flex-col gap-3 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:items-center xl:gap-4">
          <h1 className="font-fell text-2xl sm:text-[28px] lg:text-[30px] font-bold leading-tight text-[var(--text-primary)] text-center xl:col-start-2 xl:row-start-1 xl:justify-self-center">
            {headerTitle}
          </h1>

          <div className="flex justify-center xl:justify-start xl:col-start-1 xl:row-start-1 xl:justify-self-start min-w-0">
            <nav
              aria-label={isEn ? "Dashboard view switcher" : "Pengalih tampilan dashboard"}
              role="tablist"
              className="no-print inline-flex flex-wrap justify-center items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-0.5"
            >
              {viewTabs.map((tab) => {
                const isActive =
                  activeView === tab.id ||
                  (tab.id === "charts" &&
                    (activeView === "all" || activeView === "overview" || activeView === "segments"));
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveView(tab.id)}
                    className={`min-h-[38px] sm:min-h-[32px] px-2 sm:px-2.5 py-1 rounded-lg font-fell text-xs font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-wrap items-center justify-center xl:justify-end xl:col-start-3 xl:row-start-1 xl:justify-self-end gap-1.5 shrink-0">
            {!loading && rawData.length > 0 && (
              <div className="text-xs text-[var(--text-muted)] bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1 font-fira tabular-nums shrink-0">
                <span className="font-semibold text-[var(--text-primary)]">
                  {formatInteger(filteredData.length)}
                </span>{" "}
                <span>
                  / {formatInteger(rawData.length)} {copy.releases}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenMethodology}
              className="no-print inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[34px] px-3 py-1 font-fell text-xs font-semibold text-[var(--accent-gold-text)] bg-transparent border border-[var(--accent-gold)] rounded-xl hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <BookOpen
                className="w-3.5 h-3.5 text-[var(--accent-gold-text)] shrink-0"
                aria-hidden="true"
              />
              <span>{isEn ? "Methodology" : "Metodologi"}</span>
            </button>

            <button
              ref={settingsBtnRef}
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={settingsOpen}
              aria-label={copy.settings}
              className="no-print inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[34px] px-3 py-1 font-fell text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <Settings
                className="w-3.5 h-3.5 text-[var(--accent-gold-text)] shrink-0"
                aria-hidden="true"
              />
              <span>{copy.settings}</span>
            </button>
          </div>
        </div>
      </header>

      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        returnFocusRef={settingsBtnRef}
      />
    </>
  );
}
