import { useEffect, useRef, useState } from "react";
import { Check, Languages, Link2, Moon, Printer, Settings, Sun, X } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import { getCopy } from "../../utils/i18n";

/**
 * Right-to-left slide-over settings drawer holding language, theme,
 * share link, and print actions to keep the main header clean.
 */
export default function SettingsDrawer({ isOpen, onClose, returnFocusRef }) {
  const { language, toggleLanguage, theme, toggleTheme } = useFilters();
  const [copied, setCopied] = useState(false);
  const closeBtnRef = useRef(null);
  const copy = getCopy(language);
  const isEn = language === "en";

  useEffect(() => {
    if (!isOpen) return undefined;

    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        returnFocusRef?.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, returnFocusRef]);

  const handleClose = () => {
    onClose();
    returnFocusRef?.current?.focus();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    onClose();
    setTimeout(() => {
      window.print();
    }, 280);
  };

  const tabIndex = isOpen ? 0 : -1;

  return (
    <div
      className={`no-print fixed inset-0 z-50 transition-opacity duration-300 ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      <div
        className="absolute inset-0 bg-[#1A0F0A]/70 backdrop-blur-xs"
        onClick={handleClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-drawer-title"
        className={`absolute top-0 right-0 bottom-0 w-full max-w-sm bg-[var(--bg-elevated)] border-l border-[var(--border-subtle)] sm:rounded-l-2xl shadow-2xl flex flex-col transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] sm:rounded-tl-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Settings
              className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="settings-drawer-title"
                className="font-fell text-lg font-semibold text-[var(--text-primary)] leading-tight"
              >
                {copy.settings}
              </h2>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {copy.settingsDesc}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            tabIndex={tabIndex}
            onClick={handleClose}
            aria-label={isEn ? "Close settings bar" : "Tutup panel setting"}
            className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent-gold)] transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-fell font-semibold text-[var(--text-primary)]">
              <Languages
                className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
                aria-hidden="true"
              />
              <span>{isEn ? "Language" : "Bahasa Antarmuka"}</span>
            </div>

            <div
              className="grid grid-cols-2 gap-2"
              role="group"
              aria-label={isEn ? "Select language" : "Pilih bahasa"}
            >
              <button
                type="button"
                tabIndex={tabIndex}
                onClick={() => {
                  if (language !== "id") toggleLanguage();
                }}
                aria-pressed={language === "id"}
                className={`min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-lg border font-fell text-xs font-semibold transition-colors ${
                  language === "id"
                    ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                    : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                Indonesia (ID)
              </button>
              <button
                type="button"
                tabIndex={tabIndex}
                onClick={() => {
                  if (language !== "en") toggleLanguage();
                }}
                aria-pressed={language === "en"}
                className={`min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-lg border font-fell text-xs font-semibold transition-colors ${
                  language === "en"
                    ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                    : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                English (EN)
              </button>
            </div>
          </section>

          <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-fell font-semibold text-[var(--text-primary)]">
              {theme === "dark" ? (
                <Moon
                  className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Sun
                  className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{isEn ? "Appearance Theme" : "Tema Tampilan"}</span>
            </div>

            <div
              className="grid grid-cols-2 gap-2"
              role="group"
              aria-label={isEn ? "Select theme" : "Pilih tema tampilan"}
            >
              <button
                type="button"
                tabIndex={tabIndex}
                onClick={() => {
                  if (theme !== "dark") toggleTheme();
                }}
                aria-pressed={theme === "dark"}
                className={`min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-lg border font-fell text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  theme === "dark"
                    ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                    : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.themeDark}</span>
              </button>
              <button
                type="button"
                tabIndex={tabIndex}
                onClick={() => {
                  if (theme !== "light") toggleTheme();
                }}
                aria-pressed={theme === "light"}
                className={`min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-lg border font-fell text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  theme === "light"
                    ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                    : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.themeLight}</span>
              </button>
            </div>
          </section>

          <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 space-y-2.5">
            <h3 className="font-fell text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? "Share & Report Export" : "Berbagi & Cetak Laporan"}
            </h3>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={handleCopyLink}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-control)] hover:border-[var(--accent-gold)] flex items-center justify-between gap-3 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {copied ? (
                  <Check
                    className="w-4 h-4 text-[var(--accent-green-text)] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Link2
                    className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="min-w-0">
                  <span className="block font-fell text-sm font-semibold text-[var(--text-primary)]">
                    {copied ? copy.copied : copy.copyLink}
                  </span>
                  <span className="block text-[11px] text-[var(--text-muted)]">
                    {isEn
                      ? "Copy URL including all active filters"
                      : "Salin tautan beserta filter yang aktif"}
                  </span>
                </span>
              </span>
            </button>

            <button
              type="button"
              tabIndex={tabIndex}
              onClick={handlePrint}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-control)] hover:border-[var(--accent-gold)] flex items-center justify-between gap-3 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Printer
                  className="w-4 h-4 text-[var(--accent-gold-text)] shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block font-fell text-sm font-semibold text-[var(--text-primary)]">
                    {copy.printPdf}
                  </span>
                  <span className="block text-[11px] text-[var(--text-muted)]">
                    {isEn
                      ? "High-contrast light paper report layout"
                      : "Tata letak kertas terang siap cetak / PDF"}
                  </span>
                </span>
              </span>
            </button>
          </section>
        </div>
      </aside>
    </div>
  );
}
