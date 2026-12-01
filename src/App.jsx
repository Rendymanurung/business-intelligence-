import { lazy, Suspense, useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { FilterProvider, useFilters } from "./context/FilterContext";
import Header from "./components/layout/Header";
import FilterBar from "./components/layout/FilterBar";
import SectionNav from "./components/layout/SectionNav";
import KpiSection from "./components/kpi/KpiSection";
import SalesTrendChart from "./components/charts/SalesTrendChart";
import PlatformShareChart from "./components/charts/PlatformShareChart";
import GenreSalesChart from "./components/charts/GenreSalesChart";
import PublisherPerformanceChart from "./components/charts/PublisherPerformanceChart";
import PlatformTopChart from "./components/charts/PlatformTopChart";
import TopHitsParetoCard from "./components/charts/TopHitsParetoCard";
import { getCopy } from "./utils/i18n";

const DataTable = lazy(() => import("./components/table/DataTable"));
const ComparisonPanel = lazy(() => import("./components/compare/ComparisonPanel"));
const MethodologyModal = lazy(() => import("./components/modals/MethodologyModal"));
const GameDetailModal = lazy(() => import("./components/modals/GameDetailModal"));

function DashboardContent() {
  const {
    loading,
    error,
    retryLoad,
    rawData,
    filteredData,
    resetFilters,
    activeFilters,
    activeGameTitle,
    closeGameDetail,
    activeView,
    language,
  } = useFilters();
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const copy = getCopy(language);
  const isEn = language === "en";

  const showOverview = activeView === "all" || activeView === "overview";
  const showSegments = activeView === "all" || activeView === "segments";
  const showCompare = activeView === "compare";
  const showTable = activeView === "all" || activeView === "table";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-200">
      <Header onOpenMethodology={() => setMethodologyOpen(true)} />
      <FilterBar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-10 flex flex-col items-center justify-center text-center gap-3"
          >
            <div
              className="w-8 h-8 rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--accent-gold)] animate-spin"
              aria-hidden="true"
            />
            <p className="font-cinzel text-sm font-semibold text-[var(--text-primary)]">
              {copy.loadingTitle}
            </p>
            <p className="text-xs text-[var(--text-muted)]">{copy.loadingSub}</p>
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="bg-[#7F1D1D] border border-[#F87171]/60 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#F5E6D3] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-cinzel text-sm font-bold text-[#F5E6D3]">
                  {copy.errorTitle}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#F5E6D3]/90">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={retryLoad}
              className="min-h-[44px] sm:min-h-[40px] px-4 py-2 font-cinzel text-sm font-semibold text-[#1A0F0A] bg-[#CA8A04] border border-[#DAA520] rounded-lg hover:bg-[#B8780A] shrink-0"
            >
              {copy.retry}
            </button>
          </div>
        )}

        {!loading && !error && rawData.length > 0 && <SectionNav />}

        {!loading && !error && rawData.length > 0 && showCompare && (
          <Suspense
            fallback={
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 text-sm text-[var(--text-muted)]">
                {isEn ? "Preparing comparison studio..." : "Menyiapkan studio komparasi..."}
              </div>
            }
          >
            <ComparisonPanel />
          </Suspense>
        )}

        {!loading && !error && rawData.length > 0 && filteredData.length === 0 && !showCompare && (
          <div
            role="status"
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-8 text-center space-y-3"
          >
            <h2 className="font-cinzel text-base font-bold text-[var(--text-primary)]">
              {copy.noDataFilter}
            </h2>
            <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto">
              {isEn
                ? `No releases satisfy all active filters (${activeFilters
                    .map((f) => `${f.label}: ${f.value}`)
                    .join(", ")}). Adjust a filter above or reset to full dataset.`
                : `Tidak ada game yang memenuhi seluruh filter aktif (${activeFilters
                    .map((f) => `${f.label}: ${f.value}`)
                    .join(", ")}). Ubah salah satu pilihan di atas atau kembalikan ke seluruh dataset.`}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-2 px-5 py-2 font-cinzel text-sm font-semibold text-[var(--accent-gold-ink)] bg-[var(--accent-gold)] border border-[var(--accent-gold)] rounded-xl hover:bg-[var(--accent-gold-hover)]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{copy.resetAll}</span>
              </button>
            </div>
          </div>
        )}

        {!loading && !error && rawData.length > 0 && filteredData.length > 0 && !showCompare && (
          <>
            {showOverview && (
              <>
                <KpiSection />

                <section
                  id="sec-trend"
                  aria-label={isEn ? "Market dynamics and ecosystem share" : "Dinamika pasar dan pangsa ekosistem"}
                  className="space-y-3 print-break-avoid scroll-mt-24"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-cinzel text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                      {copy.sec02}
                    </h2>
                    <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
                      {isEn
                        ? "Click year points or ecosystem slices to cross-filter"
                        : "Klik titik tahun atau segmen ekosistem untuk cross-filter"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <SalesTrendChart />
                    <PlatformShareChart />
                  </div>
                </section>
              </>
            )}

            {showSegments && (
              <>
                <section
                  id="sec-genre"
                  aria-label={isEn ? "Genre performance and publisher strategy" : "Performa genre dan strategi publisher"}
                  className="space-y-3 print-break-avoid scroll-mt-24"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-cinzel text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                      {copy.sec03}
                    </h2>
                    <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
                      {isEn
                        ? "Multi-select genres, regional tastes, and publisher efficiency"
                        : "Multi-select genre, preferensi wilayah, dan efisiensi rata-rata publisher"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <GenreSalesChart />
                    <PublisherPerformanceChart />
                  </div>
                </section>

                <section
                  id="sec-platform"
                  aria-label={isEn ? "Top consoles, top hits, and Pareto skew" : "Konsol teratas, top hits, dan konsentrasi pareto"}
                  className="space-y-3 print-break-avoid scroll-mt-24"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-cinzel text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                      {copy.sec04}
                    </h2>
                    <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
                      {isEn
                        ? "Top 10 platforms, combined game hits, and interactive Pareto tier cross-filter"
                        : "Peringkat 10 platform utama, judul terlaris lintas konsol, dan cross-filter tier Pareto"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <PlatformTopChart />
                    <TopHitsParetoCard />
                  </div>
                </section>
              </>
            )}

            {showTable && (
              <Suspense
                fallback={
                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 text-sm text-[var(--text-muted)]">
                    {isEn ? "Preparing data table..." : "Menyiapkan tabel eksplorasi data..."}
                  </div>
                }
              >
                <DataTable />
              </Suspense>
            )}
          </>
        )}
      </main>

      <footer className="bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[var(--text-muted)]">
          <p className="font-cinzel text-[var(--text-primary)]">
            {isEn
              ? "Global Video Game Sales Business Intelligence Dashboard (1980 to 2016)"
              : "Dashboard Business Intelligence Penjualan Video Game Global (1980 sampai 2016)"}
          </p>
          <p className="font-fira">
            {isEn
              ? "Dataset source: public/data/dataset.json (16,322 validated rows)"
              : "Sumber dataset: public/data/dataset.json (16.322 baris tervalidasi)"}
          </p>
        </div>
      </footer>

      {methodologyOpen && (
        <Suspense fallback={null}>
          <MethodologyModal
            isOpen={methodologyOpen}
            onClose={() => setMethodologyOpen(false)}
          />
        </Suspense>
      )}

      {activeGameTitle && (
        <Suspense fallback={null}>
          <GameDetailModal
            title={activeGameTitle}
            onClose={closeGameDetail}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <FilterProvider>
      <DashboardContent />
    </FilterProvider>
  );
}
