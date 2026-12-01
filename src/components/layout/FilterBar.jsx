import { useEffect, useRef, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import MultiSelectFilter from "./MultiSelectFilter";

const REGION_LABELS = {
  id: {
    ALL: "Semua Wilayah",
    NA: "NA (Amerika Utara)",
    EU: "EU (Eropa)",
    JP: "JP (Jepang)",
    Other: "Wilayah Lainnya",
  },
  en: {
    ALL: "All Regions",
    NA: "NA (North America)",
    EU: "EU (Europe)",
    JP: "JP (Japan)",
    Other: "Other Regions",
  },
};

export default function FilterBar() {
  const {
    decades,
    years,
    genres,
    platforms,
    platformFamilies,
    topPublisherOptions,
    dominantRegions,
    selectedDecade,
    setSelectedDecade,
    yearFrom,
    setYearFrom,
    yearTo,
    setYearTo,
    selectedGenres,
    setSelectedGenres,
    toggleGenre,
    selectedPlatforms,
    setSelectedPlatforms,
    togglePlatform,
    selectedPlatformFamilies,
    setSelectedPlatformFamilies,
    togglePlatformFamily,
    selectedPublishers,
    setSelectedPublishers,
    togglePublisher,
    selectedDominantRegion,
    setSelectedDominantRegion,
    searchQuery,
    setSearchQuery,
    activeFilters,
    hasActiveFilters,
    resetFilters,
    language,
  } = useFilters();

  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const moreBtnRef = useRef(null);
  const isEn = language === "en";
  const regionMap = REGION_LABELS[language] || REGION_LABELS.id;

  useEffect(() => {
    if (!moreOpen) return undefined;
    const handleOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        moreBtnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [moreOpen]);

  const advancedActiveCount =
    (selectedDecade !== "ALL" ? 1 : 0) +
    (selectedPlatformFamilies.length > 0 ? 1 : 0) +
    (selectedPublishers.length > 0 ? 1 : 0) +
    (selectedDominantRegion !== "ALL" ? 1 : 0);

  return (
    <section
      aria-label={isEn ? "Global dashboard filters" : "Filter global dashboard"}
      className="no-print relative z-30 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-2 space-y-1.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 items-center">
          <div className="sm:col-span-2 lg:col-span-3 relative min-w-0">
            <label htmlFor="filter-search" className="sr-only">
              {isEn ? "Search Title or Publisher" : "Cari Judul atau Publisher"}
            </label>
            <Search
              className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="filter-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn ? "Search title, publisher..." : "Cari judul, publisher..."
              }
              className="w-full min-h-[40px] sm:min-h-[36px] pl-8 pr-8 py-1 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={isEn ? "Clear search query" : "Hapus teks pencarian"}
                className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="lg:col-span-3 grid grid-cols-2 gap-1.5 min-w-0">
            <label htmlFor="filter-year-from" className="sr-only">
              {isEn ? "From Year" : "Dari Tahun"}
            </label>
            <select
              id="filter-year-from"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
              className="w-full min-h-[40px] sm:min-h-[36px] px-2 py-1 font-fira text-xs text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)]"
            >
              {years.map((y) => (
                <option
                  key={`from-${y}`}
                  value={y}
                  className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {y === "ALL" ? (isEn ? "From: All" : "Dari: Semua") : y}
                </option>
              ))}
            </select>

            <label htmlFor="filter-year-to" className="sr-only">
              {isEn ? "To Year" : "Sampai Tahun"}
            </label>
            <select
              id="filter-year-to"
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
              className="w-full min-h-[40px] sm:min-h-[36px] px-2 py-1 font-fira text-xs text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)]"
            >
              {years.map((y) => (
                <option
                  key={`to-${y}`}
                  value={y}
                  className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                >
                  {y === "ALL" ? (isEn ? "To: All" : "Sampai: Semua") : y}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 min-w-0">
            <MultiSelectFilter
              compact
              inlinePrefix="Genre:"
              label="Genre"
              placeholder={isEn ? "All" : "Semua"}
              options={genres}
              selectedValues={selectedGenres}
              onToggle={toggleGenre}
              onClear={() => setSelectedGenres([])}
              clearLabel={isEn ? "Clear" : "Kosongkan"}
              selectedSuffix={isEn ? "sel." : "dipilih"}
            />
          </div>

          <div className="lg:col-span-2 min-w-0">
            <MultiSelectFilter
              compact
              inlinePrefix="Platform:"
              label="Platform"
              placeholder={isEn ? "All" : "Semua"}
              options={platforms}
              selectedValues={selectedPlatforms}
              onToggle={togglePlatform}
              onClear={() => setSelectedPlatforms([])}
              clearLabel={isEn ? "Clear" : "Kosongkan"}
              selectedSuffix={isEn ? "sel." : "dipilih"}
              searchable
              searchPlaceholder={isEn ? "Find console..." : "Cari konsol..."}
              emptyLabel={isEn ? "No matching platform" : "Platform tidak ditemukan"}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2 flex items-center gap-1.5 min-w-0">
            <div ref={moreRef} className="relative flex-1 min-w-0">
              <button
                ref={moreBtnRef}
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-expanded={moreOpen}
                aria-haspopup="dialog"
                className={`w-full min-h-[40px] sm:min-h-[36px] px-2.5 py-1 rounded-xl border font-fell text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  advancedActiveCount > 0 || moreOpen
                    ? "border-[var(--accent-gold)] bg-[var(--bg-surface)] text-[var(--accent-gold-text)]"
                    : "border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{isEn ? "More Filters" : "Filter Lain"}</span>
                {advancedActiveCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-fira font-semibold bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] rounded-sm tabular-nums">
                    {advancedActiveCount}
                  </span>
                )}
              </button>

              {moreOpen && (
                <div
                  role="dialog"
                  aria-label={isEn ? "Additional filters" : "Filter lanjutan"}
                  className="absolute right-0 top-full mt-1.5 z-50 w-72 sm:w-80 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xl p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-divider)] pb-2">
                    <span className="font-fell text-xs font-semibold text-[var(--text-primary)]">
                      {isEn ? "Additional Filters" : "Filter Lanjutan"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMoreOpen(false)}
                      aria-label={isEn ? "Close" : "Tutup"}
                      className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="filter-decade"
                      className="block font-fell text-xs font-semibold text-[var(--text-muted)] mb-1"
                    >
                      {isEn ? "Decade" : "Dekade"}
                    </label>
                    <select
                      id="filter-decade"
                      value={selectedDecade}
                      onChange={(e) => setSelectedDecade(e.target.value)}
                      className="w-full min-h-[38px] px-2.5 py-1.5 text-xs text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)]"
                    >
                      {decades.map((decade) => (
                        <option
                          key={decade}
                          value={decade}
                          className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        >
                          {decade === "ALL" ? (isEn ? "All Decades" : "Semua Dekade") : decade}
                        </option>
                      ))}
                    </select>
                  </div>

                  <MultiSelectFilter
                    label={isEn ? "Ecosystem (Multi)" : "Ekosistem (Multi)"}
                    placeholder={isEn ? "All Families" : "Semua Ekosistem"}
                    options={platformFamilies}
                    selectedValues={selectedPlatformFamilies}
                    onToggle={togglePlatformFamily}
                    onClear={() => setSelectedPlatformFamilies([])}
                    clearLabel={isEn ? "Clear" : "Kosongkan"}
                    selectedSuffix={isEn ? "selected" : "dipilih"}
                  />

                  <MultiSelectFilter
                    label={isEn ? "Publisher (Top 30)" : "Publisher (Top 30)"}
                    placeholder={isEn ? "All Publishers" : "Semua Publisher"}
                    options={topPublisherOptions}
                    selectedValues={selectedPublishers}
                    onToggle={togglePublisher}
                    onClear={() => setSelectedPublishers([])}
                    clearLabel={isEn ? "Clear" : "Kosongkan"}
                    selectedSuffix={isEn ? "selected" : "dipilih"}
                    searchable
                    searchPlaceholder={isEn ? "Find publisher..." : "Cari publisher..."}
                    emptyLabel={isEn ? "No matching publisher" : "Publisher tidak ditemukan"}
                  />

                  <div>
                    <label
                      htmlFor="filter-region"
                      className="block font-fell text-xs font-semibold text-[var(--text-muted)] mb-1"
                    >
                      {isEn ? "Dominant Region" : "Wilayah Dominan"}
                    </label>
                    <select
                      id="filter-region"
                      value={selectedDominantRegion}
                      onChange={(e) => setSelectedDominantRegion(e.target.value)}
                      className="w-full min-h-[38px] px-2.5 py-1.5 text-xs text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)]"
                    >
                      {dominantRegions.map((reg) => (
                        <option
                          key={reg}
                          value={reg}
                          className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        >
                          {regionMap[reg] || reg}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
              aria-label="Reset"
              title="Reset"
              className={`min-h-[40px] sm:min-h-[36px] px-2.5 py-1 inline-flex items-center justify-center gap-1 font-fell text-xs font-semibold rounded-xl border transition-colors shrink-0 ${
                hasActiveFilters
                  ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] border-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)]"
                  : "bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-45 cursor-not-allowed"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-fell text-xs font-medium text-[var(--text-muted)]">
              {isEn ? "Active:" : "Aktif:"}
            </span>
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={filter.clear || filter.onClear}
                aria-label={`${isEn ? "Remove filter" : "Hapus filter"} ${filter.label} ${filter.value}`}
                className="inline-flex items-center gap-1 min-h-[32px] sm:min-h-[26px] px-2 py-0.5 font-fell text-[11px] font-semibold bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] rounded-md hover:bg-[var(--accent-gold-hover)] transition-colors"
              >
                <span>
                  {filter.label}: {filter.value}
                </span>
                <X className="w-3 h-3 shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
