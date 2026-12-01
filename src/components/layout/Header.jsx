import { useState } from "react";
import { BookOpen, Check, Languages, Link2, Moon, Printer, Sun } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import { formatInteger } from "../../utils/formatters";
import { getCopy } from "../../utils/i18n";

export default function Header({ onOpenMethodology }) {
  const {
    rawData,
    filteredData,
    loading,
    theme,
    toggleTheme,
    language,
    toggleLanguage,
  } = useFilters();
  const [copied, setCopied] = useState(false);
  const copy = getCopy(language);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <header className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-divider)]">
          <div className="flex flex-wrap items-center gap-2 text-xs font-cinzel font-semibold text-[var(--accent-gold-text)]">
            <span>Business Intelligence</span>
            <span className="text-[var(--text-muted)]" aria-hidden="true">
              /
            </span>
            <span className="text-[var(--text-muted)] font-spectral font-normal">
              {copy.brandSub}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {!loading && rawData.length > 0 && (
              <div className="text-xs text-[var(--text-muted)] bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 font-fira tabular-nums">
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
              onClick={toggleLanguage}
              aria-label={
                language === "id"
                  ? "Ubah bahasa ke English"
                  : "Switch language to Indonesian"
              }
              className="no-print inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-2.5 py-1 font-cinzel text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)] transition-colors"
            >
              <Languages
                className="w-3.5 h-3.5 text-[var(--accent-gold-text)] shrink-0"
                aria-hidden="true"
              />
              <span>{language === "id" ? "ID" : "EN"}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? copy.themeLight : copy.themeDark}
              className="no-print inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-2.5 py-1 font-cinzel text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)] transition-colors"
            >
              {theme === "dark" ? (
                <Sun
                  className="w-3.5 h-3.5 text-[var(--accent-gold-text)] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Moon
                  className="w-3.5 h-3.5 text-[var(--accent-gold-text)] shrink-0"
                  aria-hidden="true"
                />
              )}
              <span className="hidden sm:inline">
                {theme === "dark" ? copy.themeLight : copy.themeDark}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              aria-label={
                language === "id"
                  ? "Salin tautan kondisi filter aktif"
                  : "Copy active filter state link"
              }
              className="no-print inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-2.5 py-1 font-cinzel text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)] transition-colors"
            >
              {copied ? (
                <Check
                  className="w-3.5 h-3.5 text-[var(--accent-green-text)] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Link2
                  className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{copied ? copy.copied : copy.copyLink}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              aria-label={
                language === "id"
                  ? "Cetak atau simpan laporan ke PDF"
                  : "Print or save report as PDF"
              }
              className="no-print inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-2.5 py-1 font-cinzel text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)] transition-colors"
            >
              <Printer
                className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0"
                aria-hidden="true"
              />
              <span>{copy.printPdf}</span>
            </button>
          </div>
        </div>

        <div className="pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="font-cinzel text-2xl sm:text-[28px] lg:text-[32px] font-bold leading-[1.18] text-[var(--text-primary)]">
            {copy.appTitle}
          </h1>

          <button
            type="button"
            onClick={onOpenMethodology}
            className="no-print self-start sm:self-auto shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[40px] px-4 py-2 font-cinzel text-xs sm:text-sm font-semibold text-[var(--accent-gold-text)] bg-transparent border border-[var(--accent-gold)] rounded-xl hover:bg-[var(--bg-elevated)] transition-colors duration-300"
          >
            <BookOpen
              className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
              aria-hidden="true"
            />
            <span>{copy.methodology}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
