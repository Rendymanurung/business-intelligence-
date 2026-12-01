import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { matchesSalesTier, SALES_TIERS } from "../utils/formatters";

const FilterContext = createContext(null);

const REGION_LABELS = {
  NA: "Amerika Utara (NA)",
  EU: "Eropa (EU)",
  JP: "Jepang (JP)",
  Other: "Wilayah Lainnya",
};

function parseListParam(raw) {
  return raw
    ? raw
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
    : [];
}

function readInitialFiltersFromUrl() {
  if (typeof window === "undefined") {
    return {
      decade: "ALL",
      from: "ALL",
      to: "ALL",
      genres: [],
      platforms: [],
      families: [],
      pubs: [],
      region: "ALL",
      tier: "ALL",
      q: "",
      view: "charts",
    };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    decade: params.get("decade") || "ALL",
    from: params.get("from") || "ALL",
    to: params.get("to") || "ALL",
    genres: parseListParam(params.get("genres")),
    platforms: parseListParam(params.get("platforms")),
    families: parseListParam(params.get("families")),
    pubs: parseListParam(params.get("pubs")),
    region: params.get("region") || "ALL",
    tier: params.get("tier") || "ALL",
    q: params.get("q") || "",
    view: params.get("view") || "charts",
  };
}

function readStoredPref(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function FilterProvider({ children }) {
  const initial = useMemo(() => readInitialFiltersFromUrl(), []);

  const [theme, setTheme] = useState(() => readStoredPref("vgsales_theme", "dark"));
  const [language, setLanguage] = useState(() => readStoredPref("vgsales_lang", "id"));
  const [activeView, setActiveView] = useState(initial.view);

  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedDecade, setSelectedDecadeState] = useState(initial.decade);
  const [yearFrom, setYearFrom] = useState(initial.from);
  const [yearTo, setYearTo] = useState(initial.to);
  const [selectedGenres, setSelectedGenres] = useState(initial.genres);
  const [selectedPlatforms, setSelectedPlatforms] = useState(initial.platforms);
  const [selectedPlatformFamilies, setSelectedPlatformFamilies] = useState(initial.families);
  const [selectedPublishers, setSelectedPublishers] = useState(initial.pubs);
  const [selectedDominantRegion, setSelectedDominantRegion] = useState(initial.region);
  const [selectedSalesTier, setSelectedSalesTier] = useState(initial.tier);
  const [searchQuery, setSearchQuery] = useState(initial.q);
  const [debouncedSearch, setDebouncedSearch] = useState(initial.q.trim().toLowerCase());
  const [activeGameTitle, setActiveGameTitle] = useState(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = theme;
    }
    try {
      window.localStorage.setItem("vgsales_theme", theme);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  }, [theme]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
    try {
      window.localStorage.setItem("vgsales_lang", language);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  }, [language]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setDebouncedSearch("");
      return undefined;
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim().toLowerCase());
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Keep URL query parameters synchronized for bookmarking and sharing views.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (selectedDecade !== "ALL") params.set("decade", selectedDecade);
    if (yearFrom !== "ALL") params.set("from", yearFrom);
    if (yearTo !== "ALL") params.set("to", yearTo);
    if (selectedGenres.length > 0) params.set("genres", selectedGenres.join(","));
    if (selectedPlatforms.length > 0) params.set("platforms", selectedPlatforms.join(","));
    if (selectedPlatformFamilies.length > 0) {
      params.set("families", selectedPlatformFamilies.join(","));
    }
    if (selectedPublishers.length > 0) params.set("pubs", selectedPublishers.join(","));
    if (selectedDominantRegion !== "ALL") params.set("region", selectedDominantRegion);
    if (selectedSalesTier !== "ALL") params.set("tier", selectedSalesTier);
    if (debouncedSearch) params.set("q", searchQuery.trim());
    if (activeView !== "charts") params.set("view", activeView);

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [
    selectedDecade,
    yearFrom,
    yearTo,
    selectedGenres,
    selectedPlatforms,
    selectedPlatformFamilies,
    selectedPublishers,
    selectedDominantRegion,
    selectedSalesTier,
    debouncedSearch,
    searchQuery,
    activeView,
  ]);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);

    fetch("/data/dataset.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: gagal mengunduh dataset`);
        }
        return res.json();
      })
      .then((data) => {
        setRawData(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Terjadi kesalahan saat memuat dataset.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const setSelectedDecade = useCallback((decade) => {
    setSelectedDecadeState(decade);
    if (decade !== "ALL") {
      const start = Number(decade.slice(0, 4));
      const end = start + 9;
      setYearFrom((prev) => {
        if (prev === "ALL") return prev;
        const n = Number(prev);
        return n >= start && n <= end ? prev : "ALL";
      });
      setYearTo((prev) => {
        if (prev === "ALL") return prev;
        const n = Number(prev);
        return n >= start && n <= end ? prev : "ALL";
      });
    }
  }, []);

  const decades = useMemo(() => {
    const unique = new Set();
    for (const row of rawData) {
      if (row.Decade) unique.add(row.Decade);
    }
    return ["ALL", ...Array.from(unique).sort((a, b) => b.localeCompare(a))];
  }, [rawData]);

  const years = useMemo(() => {
    const unique = new Set();
    for (const row of rawData) {
      if (!row.Year) continue;
      if (selectedDecade !== "ALL" && row.Decade !== selectedDecade) continue;
      unique.add(Number(row.Year));
    }
    return ["ALL", ...Array.from(unique).sort((a, b) => a - b).map(String)];
  }, [rawData, selectedDecade]);

  const genres = useMemo(() => {
    const unique = new Set();
    for (const row of rawData) {
      if (row.Genre) unique.add(row.Genre);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [rawData]);

  const platforms = useMemo(() => {
    const salesByPlatform = new Map();
    for (const row of rawData) {
      if (!row.Platform) continue;
      salesByPlatform.set(
        row.Platform,
        (salesByPlatform.get(row.Platform) || 0) + (Number(row.Global_Sales) || 0)
      );
    }
    return Array.from(salesByPlatform.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([platform]) => platform);
  }, [rawData]);

  const platformFamilies = useMemo(() => {
    const salesByFamily = new Map();
    for (const row of rawData) {
      if (!row.Platform_Family) continue;
      salesByFamily.set(
        row.Platform_Family,
        (salesByFamily.get(row.Platform_Family) || 0) + (Number(row.Global_Sales) || 0)
      );
    }
    return Array.from(salesByFamily.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([family]) => family);
  }, [rawData]);

  const topPublisherOptions = useMemo(() => {
    const salesByPub = new Map();
    for (const row of rawData) {
      if (!row.Publisher || row.Publisher === "Unknown") continue;
      salesByPub.set(
        row.Publisher,
        (salesByPub.get(row.Publisher) || 0) + (Number(row.Global_Sales) || 0)
      );
    }
    return Array.from(salesByPub.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30)
      .map(([pub]) => pub);
  }, [rawData]);

  const dominantRegions = useMemo(() => {
    const order = ["NA", "EU", "JP", "Other"];
    const present = new Set(rawData.map((r) => r.Dominant_Region).filter(Boolean));
    return ["ALL", ...order.filter((key) => present.has(key))];
  }, [rawData]);

  const baselineTotals = useMemo(() => {
    let totalGlobal = 0;
    for (const row of rawData) {
      totalGlobal += Number(row.Global_Sales) || 0;
    }
    return {
      count: rawData.length,
      totalGlobal,
    };
  }, [rawData]);

  const normalizedRange = useMemo(() => {
    if (yearFrom === "ALL" && yearTo === "ALL") {
      return { from: null, to: null };
    }
    const min = yearFrom !== "ALL" ? Number(yearFrom) : -Infinity;
    const max = yearTo !== "ALL" ? Number(yearTo) : Infinity;
    if (min <= max) return { from: min, to: max };
    return { from: max, to: min };
  }, [yearFrom, yearTo]);

  const matchesExcept = useCallback(
    (item, excludeDimensions = []) => {
      const excluded = Array.isArray(excludeDimensions)
        ? excludeDimensions
        : excludeDimensions
        ? [excludeDimensions]
        : [];

      if (
        !excluded.includes("decade") &&
        selectedDecade !== "ALL" &&
        item.Decade !== selectedDecade
      ) {
        return false;
      }
      if (!excluded.includes("year") && (normalizedRange.from !== null || normalizedRange.to !== null)) {
        const y = Number(item.Year);
        if (normalizedRange.from !== null && y < normalizedRange.from) return false;
        if (normalizedRange.to !== null && y > normalizedRange.to) return false;
      }
      if (
        !excluded.includes("genre") &&
        selectedGenres.length > 0 &&
        !selectedGenres.includes(item.Genre)
      ) {
        return false;
      }
      if (
        !excluded.includes("platform") &&
        selectedPlatforms.length > 0 &&
        !selectedPlatforms.includes(item.Platform)
      ) {
        return false;
      }
      if (
        !excluded.includes("platformFamily") &&
        selectedPlatformFamilies.length > 0 &&
        !selectedPlatformFamilies.includes(item.Platform_Family)
      ) {
        return false;
      }
      if (
        !excluded.includes("dominantRegion") &&
        selectedDominantRegion !== "ALL" &&
        item.Dominant_Region !== selectedDominantRegion
      ) {
        return false;
      }
      if (
        !excluded.includes("publisher") &&
        selectedPublishers.length > 0 &&
        !selectedPublishers.includes(item.Publisher)
      ) {
        return false;
      }
      if (
        !excluded.includes("salesTier") &&
        selectedSalesTier !== "ALL" &&
        !matchesSalesTier(item.Global_Sales, selectedSalesTier)
      ) {
        return false;
      }
      if (debouncedSearch) {
        const hit =
          String(item.Name || "").toLowerCase().includes(debouncedSearch) ||
          String(item.Publisher || "").toLowerCase().includes(debouncedSearch) ||
          String(item.Platform || "").toLowerCase().includes(debouncedSearch) ||
          String(item.Genre || "").toLowerCase().includes(debouncedSearch);
        if (!hit) return false;
      }
      return true;
    },
    [
      selectedDecade,
      normalizedRange,
      selectedGenres,
      selectedPlatforms,
      selectedPlatformFamilies,
      selectedDominantRegion,
      selectedPublishers,
      selectedSalesTier,
      debouncedSearch,
    ]
  );

  const filteredData = useMemo(
    () => rawData.filter((item) => matchesExcept(item, [])),
    [rawData, matchesExcept]
  );

  const dataForGenreChart = useMemo(
    () => rawData.filter((item) => matchesExcept(item, ["genre"])),
    [rawData, matchesExcept]
  );

  const dataForPlatformChart = useMemo(
    () => rawData.filter((item) => matchesExcept(item, ["platformFamily"])),
    [rawData, matchesExcept]
  );

  const dataForPlatformTopChart = useMemo(
    () => rawData.filter((item) => matchesExcept(item, ["platform"])),
    [rawData, matchesExcept]
  );

  const dataForPublisherChart = useMemo(
    () => rawData.filter((item) => matchesExcept(item, ["publisher"])),
    [rawData, matchesExcept]
  );

  const dataForYearChart = useMemo(
    () => rawData.filter((item) => matchesExcept(item, ["year"])),
    [rawData, matchesExcept]
  );

  const dataForParetoCard = useMemo(
    () => rawData.filter((item) => matchesExcept(item, ["salesTier"])),
    [rawData, matchesExcept]
  );

  const dataForPeriodComparison = useMemo(
    () => rawData.filter((item) => matchesExcept(item, ["year", "decade"])),
    [rawData, matchesExcept]
  );

  const toggleItemInArray = useCallback((setter, value) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  }, []);

  const toggleGenre = useCallback(
    (genre) => toggleItemInArray(setSelectedGenres, genre),
    [toggleItemInArray]
  );

  const togglePlatform = useCallback(
    (platform) => toggleItemInArray(setSelectedPlatforms, platform),
    [toggleItemInArray]
  );

  const togglePlatformFamily = useCallback(
    (family) => toggleItemInArray(setSelectedPlatformFamilies, family),
    [toggleItemInArray]
  );

  const togglePublisher = useCallback(
    (publisher) => toggleItemInArray(setSelectedPublishers, publisher),
    [toggleItemInArray]
  );

  const toggleSalesTier = useCallback((tierKey) => {
    setSelectedSalesTier((prev) => (prev === tierKey ? "ALL" : tierKey));
  }, []);

  const toggleYear = useCallback(
    (year) => {
      const strYear = String(year);
      if (yearFrom === strYear && yearTo === strYear) {
        setYearFrom("ALL");
        setYearTo("ALL");
      } else {
        setYearFrom(strYear);
        setYearTo(strYear);
      }
    },
    [yearFrom, yearTo]
  );

  const resetFilters = useCallback(() => {
    setSelectedDecadeState("ALL");
    setYearFrom("ALL");
    setYearTo("ALL");
    setSelectedGenres([]);
    setSelectedPlatforms([]);
    setSelectedPlatformFamilies([]);
    setSelectedPublishers([]);
    setSelectedDominantRegion("ALL");
    setSelectedSalesTier("ALL");
    setSearchQuery("");
    setDebouncedSearch("");
  }, []);

  const applyPreset = useCallback(
    (presetId) => {
      resetFilters();
      if (presetId === "peak_era") {
        setYearFrom("2006");
        setYearTo("2011");
      } else if (presetId === "japan_focus") {
        setSelectedDominantRegion("JP");
      } else if (presetId === "classic_era") {
        setYearFrom("1980");
        setYearTo("1995");
      }
    },
    [resetFilters]
  );

  const activeFilters = useMemo(() => {
    const items = [];
    if (selectedDecade !== "ALL") {
      items.push({
        key: "decade",
        label: "Dekade",
        value: selectedDecade,
        clear: () => setSelectedDecadeState("ALL"),
      });
    }
    if (yearFrom !== "ALL" || yearTo !== "ALL") {
      const rangeLabel =
        yearFrom !== "ALL" && yearTo !== "ALL"
          ? yearFrom === yearTo
            ? yearFrom
            : `${Math.min(Number(yearFrom), Number(yearTo))}-${Math.max(
                Number(yearFrom),
                Number(yearTo)
              )}`
          : yearFrom !== "ALL"
          ? `Mulai ${yearFrom}`
          : `Sampai ${yearTo}`;
      items.push({
        key: "yearRange",
        label: "Periode",
        value: rangeLabel,
        clear: () => {
          setYearFrom("ALL");
          setYearTo("ALL");
        },
      });
    }
    for (const genre of selectedGenres) {
      items.push({
        key: `genre-${genre}`,
        label: "Genre",
        value: genre,
        clear: () => setSelectedGenres((prev) => prev.filter((g) => g !== genre)),
      });
    }
    for (const platform of selectedPlatforms) {
      items.push({
        key: `platform-${platform}`,
        label: "Platform",
        value: platform,
        clear: () => setSelectedPlatforms((prev) => prev.filter((p) => p !== platform)),
      });
    }
    for (const family of selectedPlatformFamilies) {
      items.push({
        key: `family-${family}`,
        label: "Ekosistem",
        value: family,
        clear: () => setSelectedPlatformFamilies((prev) => prev.filter((f) => f !== family)),
      });
    }
    for (const pub of selectedPublishers) {
      items.push({
        key: `pub-${pub}`,
        label: "Publisher",
        value: pub,
        clear: () => setSelectedPublishers((prev) => prev.filter((p) => p !== pub)),
      });
    }
    if (selectedDominantRegion !== "ALL") {
      items.push({
        key: "dominantRegion",
        label: "Wilayah",
        value: REGION_LABELS[selectedDominantRegion] || selectedDominantRegion,
        clear: () => setSelectedDominantRegion("ALL"),
      });
    }
    if (selectedSalesTier !== "ALL") {
      const tierMeta = SALES_TIERS.find((t) => t.key === selectedSalesTier);
      items.push({
        key: "salesTier",
        label: "Tier",
        value: tierMeta ? tierMeta.shortLabel : selectedSalesTier,
        clear: () => setSelectedSalesTier("ALL"),
      });
    }
    if (searchQuery.trim()) {
      items.push({
        key: "search",
        label: "Cari",
        value: `"${searchQuery.trim()}"`,
        clear: () => {
          setSearchQuery("");
          setDebouncedSearch("");
        },
      });
    }
    return items;
  }, [
    selectedDecade,
    yearFrom,
    yearTo,
    selectedGenres,
    selectedPlatforms,
    selectedPlatformFamilies,
    selectedPublishers,
    selectedDominantRegion,
    selectedSalesTier,
    searchQuery,
  ]);

  const effectiveComparisonRange = useMemo(() => {
    if (yearFrom !== "ALL" || yearTo !== "ALL") {
      return { from: yearFrom, to: yearTo };
    }
    if (selectedDecade !== "ALL") {
      const start = Number(selectedDecade.slice(0, 4));
      return { from: String(start), to: String(start + 9) };
    }
    return { from: "ALL", to: "ALL" };
  }, [yearFrom, yearTo, selectedDecade]);

  const value = {
    theme,
    toggleTheme: () => setTheme((prev) => (prev === "dark" ? "light" : "dark")),
    language,
    toggleLanguage: () => setLanguage((prev) => (prev === "id" ? "en" : "id")),
    activeView,
    setActiveView,
    rawData,
    filteredData,
    dataForGenreChart,
    dataForPlatformChart,
    dataForPlatformTopChart,
    dataForPublisherChart,
    dataForYearChart,
    dataForParetoCard,
    dataForPeriodComparison,
    effectiveComparisonRange,
    loading,
    error,
    retryLoad: loadData,
    baselineTotals,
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
    selectedPlatforms,
    setSelectedPlatforms,
    selectedPlatformFamilies,
    setSelectedPlatformFamilies,
    selectedPublishers,
    setSelectedPublishers,
    selectedDominantRegion,
    setSelectedDominantRegion,
    selectedSalesTier,
    setSelectedSalesTier,
    searchQuery,
    setSearchQuery,
    toggleGenre,
    toggleYear,
    togglePlatform,
    togglePlatformFamily,
    togglePublisher,
    toggleSalesTier,
    resetFilters,
    applyPreset,
    activeFilters,
    hasActiveFilters: activeFilters.length > 0,
    activeGameTitle,
    openGameDetail: (title) => setActiveGameTitle(title),
    closeGameDetail: () => setActiveGameTitle(null),
  };

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) {
    throw new Error("useFilters must be used inside FilterProvider");
  }
  return ctx;
}
