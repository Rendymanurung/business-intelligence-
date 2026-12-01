import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

/**
 * Accessible multi-select checkbox popover with optional internal search
 * and Escape / outside-click dismissal.
 */
export function MultiSelectFilter({
  label,
  placeholder = "Semua",
  options = [],
  selectedValues = [],
  onToggle,
  onClear,
  clearLabel = "Kosongkan",
  selectedSuffix = "dipilih",
  searchable = false,
  searchPlaceholder = "Cari opsi...",
  emptyLabel = "Opsi tidak ditemukan",
  compact = false,
  inlinePrefix = "",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listId = useId();
  const labelId = useId();

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q)
    );
  }, [normalizedOptions, query]);

  const selectedLabels = useMemo(() => {
    const map = new Map(normalizedOptions.map((o) => [o.value, o.label]));
    return selectedValues.map((v) => map.get(v) || v);
  }, [normalizedOptions, selectedValues]);

  const buttonSummary =
    selectedValues.length === 0
      ? placeholder
      : selectedValues.length === 1
      ? selectedLabels[0]
      : `${selectedValues.length} ${selectedSuffix}`;

  const hasSelection = selectedValues.length > 0;

  return (
    <div ref={rootRef} className={`relative flex flex-col ${compact ? "" : "gap-1.5"} min-w-0`}>
      <span
        id={labelId}
        className={compact ? "sr-only" : "text-xs font-semibold text-[var(--text-muted)]"}
      >
        {label}
      </span>

      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`${
          compact ? "min-h-[40px] sm:min-h-[36px] text-xs px-2.5 py-1" : "min-h-[44px] sm:min-h-[40px] text-sm px-3 py-1.5"
        } w-full rounded-xl border flex items-center justify-between gap-1.5 transition-colors ${
          hasSelection
            ? "border-[var(--accent-gold)] bg-[var(--bg-elevated)] text-[var(--accent-gold-text)] font-semibold"
            : "border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
        }`}
      >
        <span className="truncate text-left flex items-center gap-1 min-w-0">
          {inlinePrefix ? (
            <span className="text-[var(--text-muted)] font-normal shrink-0">
              {inlinePrefix}
            </span>
          ) : null}
          <span className="truncate">{buttonSummary}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          } ${
            hasSelection
              ? "text-[var(--accent-gold-text)]"
              : "text-[var(--text-muted)]"
          }`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          aria-labelledby={labelId}
          className="absolute left-0 top-full mt-1.5 z-50 w-full min-w-[230px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xl p-2"
        >
          {searchable ? (
            <div className="relative mb-2">
              <Search
                className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full min-h-[36px] rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] pl-8 pr-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)]"
              />
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-2 px-1 pb-1.5 mb-1 border-b border-[var(--border-divider)]">
            <span className="text-[11px] font-fira text-[var(--text-muted)]">
              {hasSelection
                ? `${selectedValues.length} ${selectedSuffix}`
                : placeholder}
            </span>
            {hasSelection ? (
              <button
                type="button"
                onClick={() => onClear?.()}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-gold-text)] hover:bg-[var(--bg-inset)] transition-colors"
              >
                <X className="w-3 h-3" aria-hidden="true" />
                {clearLabel}
              </button>
            ) : null}
          </div>

          <div className="max-h-56 overflow-y-auto space-y-0.5 pr-0.5">
            {filteredOptions.length === 0 ? (
              <p className="px-2 py-3 text-xs text-[var(--text-muted)] text-center">
                {emptyLabel}
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const checked = selectedValues.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={checked}
                    onClick={() => onToggle(opt.value)}
                    className={`w-full min-h-[36px] sm:min-h-[32px] rounded-lg px-2.5 py-1 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                      checked
                        ? "bg-[var(--bg-inset)] text-[var(--accent-gold-text)] font-semibold border border-[var(--accent-gold)]/50"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-inset)]"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? "border-[var(--accent-gold)] bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                            : "border-[var(--border-control)] bg-[var(--bg-inset)]"
                        }`}
                      >
                        {checked ? <Check className="w-3 h-3" /> : null}
                      </span>
                      <span className="truncate">{opt.label}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default MultiSelectFilter;
