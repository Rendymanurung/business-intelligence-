import { useRef, useState } from "react";
import { BookOpen, Settings } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import { formatInteger } from "../../utils/formatters";
import { getCopy } from "../../utils/i18n";
import SettingsDrawer from "./SettingsDrawer";

export default function Header({ onOpenMethodology }) {
  const { rawData, filteredData, loading, language } = useFilters();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsBtnRef = useRef(null);
  const copy = getCopy(language);

  return (
    <>
      <header className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="font-fell text-2xl sm:text-[26px] xl:text-[32px] font-bold leading-[1.18] text-[var(--text-primary)] min-w-0">
            {copy.appTitle}
          </h1>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!loading && rawData.length > 0 && (
              <div className="text-xs sm:text-sm text-[var(--text-muted)] bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 font-fira tabular-nums">
                {copy.coverage}:{" "}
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
              className="no-print inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 font-fell text-xs sm:text-sm font-semibold text-[var(--accent-gold-text)] bg-transparent border border-[var(--accent-gold)] rounded-xl hover:bg-[var(--bg-elevated)] transition-colors duration-300"
            >
              <BookOpen
                className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
                aria-hidden="true"
              />
              <span>{copy.methodology}</span>
            </button>

            <button
              ref={settingsBtnRef}
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={settingsOpen}
              aria-label={copy.settings}
              className="no-print inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 font-fell text-xs sm:text-sm font-semibold text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <Settings
                className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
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
