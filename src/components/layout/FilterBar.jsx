import { useState } from "react";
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

const PRESETS = {
  id: [
    { id: "peak_era", label: "Puncak Industri (2006-2011)" },
    { id: "japan_focus", label: "Pasar Dominan Jepang" },
    { id: "classic_era", label: "Era Klasik (1980-1995)" },
  ],
  en: [
    { id: "peak_era", label: "Industry Peak (2006-2011)" },
    { id: "japan_focus", label: "Japan Dominant Market" },
    { id: "classic_era", label: "Classic Era (1980-1995)" },
  ],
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
    applyPreset,
    language,
  } = useFilters();

  const [mobileOpen, setMobileOpen] = useState(false);
  const isEn = language === "en";
  const regionMap = REGION_LABELS[language] || REGION_LABELS.id;
  const presetList = PRESETS[language] || PRESETS.id;

  return (
    <section
      aria-label={isEn ? "Global dashboard filters" : "Filter global dashboard"}
      className="no-print relative z-30 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-end">
          <div className="lg:col-span-4 flex items-end gap-2 min-w-0">
            <div className="flex-1 min-w-0">
              <label
                htmlFor="filter-search"
                className="block font-cinzel text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {isEn ? "Search Title / Publisher" : "Cari Judul / Publisher"}
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="filter-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Mario, Nintendo, PS2..."
                  className="w-full min-h-[44px] sm:min-h-[40px] pl-9 pr-10 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)] transition-colors duration-200"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={isEn ? "Clear search query" : "Hapus teks pencarian"}
                    className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="filter-dimensions-panel"
              className="lg:hidden min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 font-cinzel text-sm font-semibold text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] shrink-0"
            >
              <SlidersHorizontal
                className="w-4 h-4 text-[var(--accent-gold-text)]"
                aria-hidden="true"
              />
              <span>Filter</span>
              {activeFilters.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-fira font-semibold bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] rounded-md tabular-nums">
                  {activeFilters.length}
                </span>
              )}
            </button>
          </div>

          <div
            id="filter-dimensions-panel"
            className={`${
              mobileOpen ? "grid" : "hidden"
            } lg:contents grid-cols-1 sm:grid-cols-2 gap-2.5 items-end min-w-0`}
          >
            <div className="lg:col-span-2 min-w-0">
              <label
                htmlFor="filter-decade"
                className="block font-cinzel text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {isEn ? "Decade" : "Dekade"}
              </label>
              <select
                id="filter-decade"
                value={selectedDecade}
                onChange={(e) => setSelectedDecade(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-2.5 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)]"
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

            <div className="lg:col-span-2 min-w-0">
              <label
                htmlFor="filter-year-from"
                className="block font-cinzel text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {isEn ? "From Year" : "Dari Tahun"}
              </label>
              <select
                id="filter-year-from"
                value={yearFrom}
                onChange={(e) => setYearFrom(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-2.5 py-2 font-fira text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)]"
              >
                {years.map((y) => (
                  <option
                    key={`from-${y}`}
                    value={y}
                    className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  >
                    {y === "ALL" ? (isEn ? "Start" : "Awal") : y}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 min-w-0">
              <label
                htmlFor="filter-year-to"
                className="block font-cinzel text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {isEn ? "To Year" : "Sampai Tahun"}
              </label>
              <select
                id="filter-year-to"
                value={yearTo}
                onChange={(e) => setYearTo(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-2.5 py-2 font-fira text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)]"
              >
                {years.map((y) => (
                  <option
                    key={`to-${y}`}
                    value={y}
                    className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  >
                    {y === "ALL" ? (isEn ? "End" : "Akhir") : y}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 min-w-0">
              <label
                htmlFor="filter-region"
                className="block font-cinzel text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                {isEn ? "Dominant Region" : "Wilayah Dominan"}
              </label>
              <select
                id="filter-region"
                value={selectedDominantRegion}
                onChange={(e) => setSelectedDominantRegion(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-2.5 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)] focus:border-[var(--accent-gold)]"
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

            <div className="lg:col-span-3 min-w-0">
              <MultiSelectFilter
                label={isEn ? "Genre (Multi)" : "Genre (Multi)"}
                placeholder={isEn ? "All Genres" : "Semua Genre"}
                options={genres}
                selectedValues={selectedGenres}
                onToggle={toggleGenre}
                onClear={() => setSelectedGenres([])}
                clearLabel={isEn ? "Clear" : "Kosongkan"}
                selectedSuffix={isEn ? "selected" : "dipilih"}
              />
            </div>

            <div className="lg:col-span-3 min-w-0">
              <MultiSelectFilter
                label={isEn ? "Platform (Multi)" : "Platform (Multi)"}
                placeholder={isEn ? "All Platforms" : "Semua Platform"}
                options={platforms}
                selectedValues={selectedPlatforms}
                onToggle={togglePlatform}
                onClear={() => setSelectedPlatforms([])}
                clearLabel={isEn ? "Clear" : "Kosongkan"}
                selectedSuffix={isEn ? "selected" : "dipilih"}
                searchable
                searchPlaceholder={isEn ? "Find console..." : "Cari konsol..."}
                emptyLabel={isEn ? "No matching platform" : "Platform tidak ditemukan"}
              />
            </div>

            <div className="lg:col-span-2 min-w-0">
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
            </div>

            <div className="lg:col-span-2 min-w-0">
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
            </div>

            <div className="sm:col-span-2 lg:col-span-2 min-w-0">
              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasActiveFilters}
                className={`w-full min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 font-cinzel text-sm font-semibold rounded-xl border transition-all duration-300 ${
                  hasActiveFilters
                    ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] border-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)]"
                    : "bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-45 cursor-not-allowed"
                }`}
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={isEn ? "Quick analysis presets" : "Preset skenario analisis"}
          >
            <span className="font-cinzel text-xs font-medium text-[var(--text-muted)] mr-1">
              {isEn ? "Quick scenarios:" : "Skenario cepat:"}
            </span>
            {presetList.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className="min-h-[44px] sm:min-h-[30px] px-2.5 py-1 font-cinzel text-xs font-medium bg-[var(--bg-inset)] text-[var(--text-muted)] border border-[var(--border-control)] rounded-md hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-cinzel text-xs font-medium text-[var(--text-muted)]">
                {isEn ? "Active:" : "Aktif:"}
              </span>
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={filter.clear || filter.onClear}
                  aria-label={`${isEn ? "Remove filter" : "Hapus filter"} ${filter.label} ${filter.value}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[30px] px-2.5 py-1 font-cinzel text-xs font-semibold bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] rounded-md hover:bg-[var(--accent-gold-hover)] transition-colors"
                >
                  <span>
                    {filter.label}: {filter.value}
                  </span>
                  <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
