import { useMemo, useState } from "react";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Gamepad2,
  Globe2,
  Layers,
  Lightbulb,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import {
  computeBusinessIdeas,
  evaluateNicheOpportunity,
  formatInteger,
  formatMillions,
  formatNumber,
  formatPercent,
} from "../../utils/formatters";

export default function BusinessIdeasPanel() {
  const {
    rawData,
    filteredData,
    genres,
    platformFamilies,
    setSelectedGenres,
    setSelectedPlatformFamilies,
    setSelectedPlatforms,
    setSelectedPublishers,
    setSelectedDominantRegion,
    setActiveView,
    openGameDetail,
    language,
  } = useFilters();
  const isEn = language === "en";

  const [scope, setScope] = useState("filtered");
  const [simGenre, setSimGenre] = useState("ALL");
  const [simFamily, setSimFamily] = useState("ALL");
  const [simRegion, setSimRegion] = useState("ALL");

  const sourceRecords = useMemo(
    () => (scope === "filtered" && filteredData.length > 0 ? filteredData : rawData),
    [scope, filteredData, rawData]
  );

  const insights = useMemo(() => computeBusinessIdeas(sourceRecords), [sourceRecords]);

  const nicheResult = useMemo(
    () =>
      evaluateNicheOpportunity(sourceRecords, {
        genre: simGenre,
        family: simFamily,
        region: simRegion,
      }),
    [sourceRecords, simGenre, simFamily, simRegion]
  );

  const verdictMeta = useMemo(() => {
    const map = {
      strong: {
        id: "Peluang Kuat",
        en: "High Potential",
        cls: "bg-[var(--bg-surface)] text-[var(--accent-green-text)] border-[var(--accent-green-text)]",
      },
      moderate: {
        id: "Kompetitif Seimbang",
        en: "Balanced Opportunity",
        cls: "bg-[var(--bg-surface)] text-[var(--accent-gold-text)] border-[var(--accent-gold)]",
      },
      niche: {
        id: "Ceruk Spesialis / Ketat",
        en: "Tight Niche",
        cls: "bg-[var(--bg-surface)] text-[var(--accent-purple-text)] border-[var(--accent-purple-text)]",
      },
      empty: {
        id: "Belum Ada Data Historis",
        en: "No Historical Match",
        cls: "bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)]",
      },
    };
    return map[nicheResult.verdictKey] || map.empty;
  }, [nicheResult.verdictKey]);

  const applyNicheToFilters = () => {
    if (simGenre !== "ALL") setSelectedGenres([simGenre]);
    if (simFamily !== "ALL") setSelectedPlatformFamilies([simFamily]);
    if (simRegion !== "ALL") setSelectedDominantRegion(simRegion);
    setActiveView("charts");
  };

  if (!insights) {
    return (
      <section
        aria-label={isEn ? "Business ideas and market opportunities" : "Ide bisnis dan peluang pasar"}
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]"
      >
        {isEn
          ? "Dataset is still loading or empty."
          : "Dataset masih dimuat atau belum tersedia."}
      </section>
    );
  }

  const unitWord = isEn ? "units" : "unit";

  return (
    <section
      aria-label={isEn ? "Business ideas and market opportunities" : "Ide bisnis dan peluang pasar"}
      className="space-y-4"
    >
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--accent-gold)]/50 flex items-center justify-center shrink-0 mt-0.5">
            <Lightbulb className="w-4 h-4 text-[var(--accent-gold-text)]" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-fell text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-tight">
              {isEn
                ? "Strategic Business Ideas & Market Opportunity Simulator"
                : "Rekomendasi Ide Bisnis & Simulator Peluang Pasar"}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[var(--text-muted)]">
              {isEn
                ? `Actionable product, platform, and localization strategies derived directly from ${formatInteger(
                    insights.totalRecords
                  )} historical releases.`
                : `Rekomendasi strategi produk, konsol, dan lokalisasi pasar yang dihitung langsung dari ${formatInteger(
                    insights.totalRecords
                  )} catatan rilis historis.`}
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label={isEn ? "Analysis dataset scope" : "Cakupan dataset analisis"}
          className="inline-flex rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] p-0.5 self-start md:self-auto shrink-0"
        >
          <button
            type="button"
            onClick={() => setScope("filtered")}
            aria-pressed={scope === "filtered"}
            className={`min-h-[34px] px-3 py-1 font-fell text-xs font-semibold rounded-lg transition-colors ${
              scope === "filtered"
                ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {isEn
              ? `Active Filter (${formatInteger(filteredData.length)})`
              : `Data Terfilter (${formatInteger(filteredData.length)})`}
          </button>
          <button
            type="button"
            onClick={() => setScope("all")}
            aria-pressed={scope === "all"}
            className={`min-h-[34px] px-3 py-1 font-fell text-xs font-semibold rounded-lg transition-colors ${
              scope === "all"
                ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {isEn ? "Full Dataset" : "Semua Data"}
          </button>
        </div>
      </div>

      {/* Interactive Niche Concept Simulator */}
      <div className="bg-[var(--bg-elevated)] border border-[var(--accent-gold)]/55 rounded-2xl p-4 sm:p-5 space-y-4 shadow-[var(--gold-glow)]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-fell text-base font-semibold text-[var(--text-primary)]">
              {isEn
                ? "Game Concept Benchmark Simulator"
                : "Simulator Validasi Konsep Game Baru"}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {isEn
                ? "Combine Genre + Console Ecosystem + Target Region to benchmark historical success rate."
                : "Kombinasikan Genre + Ekosistem Konsol + Target Wilayah untuk menguji peluang berbasis rekam jejak historis."}
            </p>
          </div>
          <span
            className={`self-start sm:self-auto inline-flex items-center px-2.5 py-1 rounded-md border font-fell text-xs font-semibold ${verdictMeta.cls}`}
          >
            {isEn ? verdictMeta.en : verdictMeta.id}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label
              htmlFor="sim-genre"
              className="block font-fell text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              {isEn ? "Target Genre" : "Target Genre"}
            </label>
            <select
              id="sim-genre"
              value={simGenre}
              onChange={(e) => setSimGenre(e.target.value)}
              className="w-full min-h-[40px] px-3 py-1.5 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)]"
            >
              <option value="ALL" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {isEn ? "All Genres" : "Semua Genre"}
              </option>
              {genres.map((g) => (
                <option key={g} value={g} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sim-family"
              className="block font-fell text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              {isEn ? "Console Ecosystem" : "Ekosistem Konsol"}
            </label>
            <select
              id="sim-family"
              value={simFamily}
              onChange={(e) => setSimFamily(e.target.value)}
              className="w-full min-h-[40px] px-3 py-1.5 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)]"
            >
              <option value="ALL" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {isEn ? "All Ecosystems" : "Semua Ekosistem"}
              </option>
              {platformFamilies.map((fam) => (
                <option key={fam} value={fam} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {fam}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sim-region"
              className="block font-fell text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              {isEn ? "Primary Market Focus" : "Fokus Pasar Utama"}
            </label>
            <select
              id="sim-region"
              value={simRegion}
              onChange={(e) => setSimRegion(e.target.value)}
              className="w-full min-h-[40px] px-3 py-1.5 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-xl hover:border-[var(--accent-gold)]"
            >
              <option value="ALL" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {isEn ? "Global (All Regions)" : "Global (Semua Wilayah)"}
              </option>
              <option value="NA" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                NA (Amerika Utara)
              </option>
              <option value="EU" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                EU (Eropa)
              </option>
              <option value="JP" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                JP (Jepang)
              </option>
              <option value="Other" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {isEn ? "Other Regions" : "Wilayah Lainnya"}
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={applyNicheToFilters}
            disabled={simGenre === "ALL" && simFamily === "ALL" && simRegion === "ALL"}
            className="min-h-[40px] px-4 py-2 rounded-xl font-fell text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)] hover:bg-[var(--accent-gold-hover)] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>{isEn ? "Inspect in Charts" : "Buka di Dashboard Grafik"}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
            <p className="text-[11px] text-[var(--text-muted)]">
              {isEn ? "Historical Releases" : "Kompetitor / Rilis"}
            </p>
            <p className="mt-1 font-fira text-lg font-semibold text-[var(--text-primary)] tabular-nums">
              {formatInteger(nicheResult.count)}
            </p>
            <p className="text-[11px] font-fira text-[var(--text-muted)]">
              {formatInteger(nicheResult.uniqueTitles)} {isEn ? "unique titles" : "judul unik"}
            </p>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
            <p className="text-[11px] text-[var(--text-muted)]">
              {isEn ? "Total Niche Volume" : "Total Volume Ceruk"}
            </p>
            <p className="mt-1 font-fira text-lg font-semibold text-[var(--accent-gold-text)] tabular-nums">
              {formatMillions(nicheResult.totalGlobal)}
            </p>
            <p className="text-[11px] font-fira text-[var(--text-muted)]">
              {simRegion !== "ALL"
                ? `${simRegion}: ${formatPercent(nicheResult.regionSharePct)}`
                : unitWord}
            </p>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
            <p className="text-[11px] text-[var(--text-muted)]">
              {isEn ? "Mean / Median Sales" : "Rata-rata / Median"}
            </p>
            <p className="mt-1 font-fira text-lg font-semibold text-[var(--text-primary)] tabular-nums">
              {formatMillions(nicheResult.meanGlobal)}
            </p>
            <p className="text-[11px] font-fira text-[var(--accent-green-text)] tabular-nums">
              Median: {formatNumber(nicheResult.medianGlobal, 2)} {isEn ? "M" : "jt"}
            </p>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
            <p className="text-[11px] text-[var(--text-muted)]">
              {isEn ? "Million-Seller Rate (>= 1M)" : "Rasio Judul Hits (>= 1 jt)"}
            </p>
            <p className="mt-1 font-fira text-lg font-semibold text-[var(--accent-purple-text)] tabular-nums">
              {formatPercent(nicheResult.hitRatePct)}
            </p>
            <p className="text-[11px] font-fira text-[var(--text-muted)] tabular-nums">
              {formatInteger(nicheResult.hitCount)} {isEn ? "hit releases" : "rilis tembus 1 jt"}
            </p>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3">
            <p className="text-[11px] text-[var(--text-muted)] mb-1">
              {isEn ? "Top Benchmark Titles" : "Referensi Judul Teratas"}
            </p>
            {nicheResult.topTitles.length > 0 ? (
              <div className="space-y-1">
                {nicheResult.topTitles.map((item) => (
                  <button
                    key={item.Name}
                    type="button"
                    onClick={() => openGameDetail(item.Name)}
                    className="w-full text-left flex items-center justify-between gap-1 text-[11px] hover:text-[var(--accent-gold-text)] transition-colors"
                  >
                    <span className="truncate inline-flex items-center gap-1 min-w-0">
                      <ExternalLink className="w-2.5 h-2.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                      <span className="truncate">{item.Name}</span>
                    </span>
                    <span className="font-fira shrink-0 text-[var(--accent-gold-text)] tabular-nums">
                      {formatNumber(item.Global_Sales, 1)}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">-</p>
            )}
          </div>
        </div>
      </div>

      {/* 5 Data-Driven Strategic Business Idea Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {insights.highYieldGenre && (
          <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-fell text-xs font-semibold text-[var(--accent-gold-text)]">
                  <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? "1. High-Yield Genre Focus" : "1. Fokus Genre Efisiensi Tinggi"}</span>
                </span>
                <span className="font-fira text-xs text-[var(--accent-green-text)] font-semibold">
                  {formatMillions(insights.highYieldGenre.avgSales)}/{isEn ? "title" : "rilis"}
                </span>
              </div>
              <h3 className="font-fell text-base font-semibold text-[var(--text-primary)]">
                {isEn
                  ? `Prioritize ${insights.highYieldGenre.name} Over Oversupplied Niches`
                  : `Prioritaskan Genre ${insights.highYieldGenre.name} Dibanding Segmen Jenuh`}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {isEn
                  ? `${insights.highYieldGenre.name} delivers ${formatMillions(
                      insights.highYieldGenre.avgSales
                    )} per release (${formatMillions(
                      insights.highYieldGenre.globalSales
                    )} total). ${
                      insights.saturatedGenre && insights.saturatedGenre.name !== insights.highYieldGenre.name
                        ? `By contrast, ${insights.saturatedGenre.name} has ${formatInteger(
                            insights.saturatedGenre.count
                          )} titles averaging only ${formatMillions(
                            insights.saturatedGenre.avgSales
                          )}.`
                        : ""
                    }`
                  : `Genre ${insights.highYieldGenre.name} menghasilkan rata-rata ${formatMillions(
                      insights.highYieldGenre.avgSales
                    )} per rilis (total ${formatMillions(insights.highYieldGenre.globalSales)}). ${
                      insights.saturatedGenre && insights.saturatedGenre.name !== insights.highYieldGenre.name
                        ? `Sebaliknya, ${insights.saturatedGenre.name} padat hingga ${formatInteger(
                            insights.saturatedGenre.count
                          )} rilis namun rata-ratanya hanya ${formatMillions(
                            insights.saturatedGenre.avgSales
                          )} per judul.`
                        : ""
                    }`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedGenres([insights.highYieldGenre.name]);
                setActiveView("charts");
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center justify-between gap-2 transition-colors"
            >
              <span>
                {isEn
                  ? `Filter dashboard to ${insights.highYieldGenre.name}`
                  : `Filter dashboard ke ${insights.highYieldGenre.name}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
            </button>
          </article>
        )}

        <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-fell text-xs font-semibold text-[var(--accent-purple-text)]">
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? "2. Multi-Platform Scaling" : "2. Rilis Multi-Platform"}</span>
              </span>
              <span className="font-fira text-xs text-[var(--accent-gold-text)] font-semibold">
                {formatNumber(insights.multiPlatform.upliftMultiplier, 1)}x{" "}
                {isEn ? "lift" : "lebih tinggi"}
              </span>
            </div>
            <h3 className="font-fell text-base font-semibold text-[var(--text-primary)]">
              {isEn
                ? "Cross-Platform Launches Multiply Combined Lifetime Revenue"
                : "Porting Lintas Konsol Menggandakan Total Penjualan IP"}
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {isEn
                ? `${formatInteger(
                    insights.multiPlatform.multiCount
                  )} multi-platform titles average ${formatMillions(
                    insights.multiPlatform.multiAvg
                  )} combined, versus ${formatMillions(
                    insights.multiPlatform.singleAvg
                  )} across ${formatInteger(insights.multiPlatform.singleCount)} single-console titles.`
                : `Sebanyak ${formatInteger(
                    insights.multiPlatform.multiCount
                  )} judul multi-platform rata-rata meraih ${formatMillions(
                    insights.multiPlatform.multiAvg
                  )}, jauh melampaui ${formatInteger(
                    insights.multiPlatform.singleCount
                  )} judul eksklusif satu konsol (${formatMillions(
                    insights.multiPlatform.singleAvg
                  )}).`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView("table")}
            className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center justify-between gap-2 transition-colors"
          >
            <span>
              {isEn ? "Inspect Rollup in Data Table" : "Buka Rollup Multi-Platform di Tabel"}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
          </button>
        </article>

        {insights.topJpGenre && insights.topEuGenre && (
          <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-fell text-xs font-semibold text-[var(--accent-red-text)]">
                  <Globe2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? "3. Regional Localization Strategy" : "3. Strategi Lokalisasi Wilayah"}</span>
                </span>
                <span className="font-fira text-xs text-[var(--text-muted)]">
                  JP {formatPercent(insights.topJpGenre.jpPct)} / EU {formatPercent(insights.topEuGenre.euPct)}
                </span>
              </div>
              <h3 className="font-fell text-base font-semibold text-[var(--text-primary)]">
                {isEn
                  ? `Tailor ${insights.topJpGenre.name} to Japan & ${insights.topEuGenre.name} to Europe`
                  : `Sesuaikan Pemasaran: ${insights.topJpGenre.name} (JP) & ${insights.topEuGenre.name} (EU)`}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {isEn
                  ? `Regional taste varies sharply: Japan accounts for ${formatPercent(
                      insights.topJpGenre.jpPct
                    )} of ${insights.topJpGenre.name} sales, while Europe contributes ${formatPercent(
                      insights.topEuGenre.euPct
                    )} of ${insights.topEuGenre.name} revenue. Bundle localization budgets by genre.`
                  : `Selera regional kontras: pasar Jepang menyerap ${formatPercent(
                      insights.topJpGenre.jpPct
                    )} penjualan ${insights.topJpGenre.name}, sementara Eropa berkontribusi ${formatPercent(
                      insights.topEuGenre.euPct
                    )} untuk ${insights.topEuGenre.name}. Fokuskan anggaran lokalisasi sesuai target wilayah.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedGenres([insights.topJpGenre.name]);
                setSelectedDominantRegion("JP");
                setActiveView("charts");
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center justify-between gap-2 transition-colors"
            >
              <span>
                {isEn
                  ? `Explore ${insights.topJpGenre.name} in Japan`
                  : `Eksplorasi ${insights.topJpGenre.name} di Pasar JP`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
            </button>
          </article>
        )}

        {insights.topConsole && insights.efficientConsole && (
          <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-fell text-xs font-semibold text-[var(--accent-gold-text)]">
                  <Gamepad2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? "4. Platform Targeting Playbook" : "4. Pemilihan Target Konsol"}</span>
                </span>
                <span className="font-fira text-xs text-[var(--text-muted)]">
                  {insights.topConsole.name} vs {insights.efficientConsole.name}
                </span>
              </div>
              <h3 className="font-fell text-base font-semibold text-[var(--text-primary)]">
                {isEn
                  ? `Balance ${insights.topConsole.name} Reach with ${insights.efficientConsole.name} Yield`
                  : `Seimbangkan Jangkauan ${insights.topConsole.name} dan Efisiensi ${insights.efficientConsole.name}`}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {isEn
                  ? `${insights.topConsole.name} commands the largest installed sales pool (${formatMillions(
                      insights.topConsole.globalSales
                    )}), whereas ${insights.efficientConsole.name} achieves the strongest revenue per title (${formatMillions(
                      insights.efficientConsole.avgSales
                    )}). Target flagship SKUs where yield peaks.`
                  : `${insights.topConsole.name} memimpin volume total pasar (${formatMillions(
                      insights.topConsole.globalSales
                    )}), sedangkan ${insights.efficientConsole.name} mencetak rata-rata tertinggi per judul (${formatMillions(
                      insights.efficientConsole.avgSales
                    )}). Prioritaskan konsol bernilai tinggi untuk judul utama.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedPlatforms([insights.efficientConsole.name]);
                setActiveView("charts");
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center justify-between gap-2 transition-colors"
            >
              <span>
                {isEn
                  ? `Inspect platform ${insights.efficientConsole.name}`
                  : `Lihat performa platform ${insights.efficientConsole.name}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
            </button>
          </article>
        )}

        {insights.topEfficiencyPublisher && (
          <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-fell text-xs font-semibold text-[var(--accent-green-text)]">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEn ? "5. Publisher Business Model" : "5. Model Bisnis Publisher"}</span>
                </span>
                <span className="font-fira text-xs text-[var(--accent-green-text)] font-semibold">
                  {formatMillions(insights.topEfficiencyPublisher.avgSales)}/{isEn ? "title" : "judul"}
                </span>
              </div>
              <h3 className="font-fell text-base font-semibold text-[var(--text-primary)]">
                {isEn
                  ? `Study ${insights.topEfficiencyPublisher.name}'s Boutique IP Quality Edge`
                  : `Pelajari Strategi Kualitas IP ala ${insights.topEfficiencyPublisher.name}`}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {isEn
                  ? `${insights.topEfficiencyPublisher.name} averages ${formatMillions(
                      insights.topEfficiencyPublisher.avgSales
                    )} per release across ${formatInteger(
                      insights.topEfficiencyPublisher.count
                    )} titles${
                      insights.topVolumePublisher &&
                      insights.topVolumePublisher.name !== insights.topEfficiencyPublisher.name
                        ? `, proving curated flagship polish can outperform high-volume catalogs (${insights.topVolumePublisher.name}: ${formatInteger(
                            insights.topVolumePublisher.count
                          )} releases).`
                        : "."
                    }`
                  : `${insights.topEfficiencyPublisher.name} mencetak ${formatMillions(
                      insights.topEfficiencyPublisher.avgSales
                    )} per judul dari ${formatInteger(
                      insights.topEfficiencyPublisher.count
                    )} rilis${
                      insights.topVolumePublisher &&
                      insights.topVolumePublisher.name !== insights.topEfficiencyPublisher.name
                        ? `, membuktikan pendekatan IP terkurasi lebih efisien dibanding strategi rilis massal (${insights.topVolumePublisher.name}: ${formatInteger(
                            insights.topVolumePublisher.count
                          )} rilis).`
                        : "."
                    }`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedPublishers([insights.topEfficiencyPublisher.name]);
                setActiveView("charts");
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center justify-between gap-2 transition-colors"
            >
              <span>
                {isEn
                  ? `Analyze ${insights.topEfficiencyPublisher.name}`
                  : `Analisis ${insights.topEfficiencyPublisher.name}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
            </button>
          </article>
        )}

        <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-fell text-xs font-semibold text-[var(--accent-red-text)]">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isEn ? "6. Portfolio Risk & Pareto Hedge" : "6. Mitigasi Risiko Pareto"}</span>
              </span>
              <span className="font-fira text-xs text-[var(--accent-gold-text)] font-semibold">
                Top 10% = {formatPercent(insights.pareto.top10PctShare)}
              </span>
            </div>
            <h3 className="font-fell text-base font-semibold text-[var(--text-primary)]">
              {isEn
                ? "Hedge Against Long-Tail Skew With Mid-Tier Franchise Bundles"
                : "Lindungi Portofolio dari Risiko Long Tail Lewat Bundling & Sekuel"}
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {isEn
                ? `Only ${formatPercent(
                    insights.pareto.hitRatePct
                  )} of releases exceed 1M units, while ${formatPercent(
                    insights.pareto.longTailCountShare
                  )} sit in the <0.25M tail (${formatPercent(
                    insights.pareto.longTailSalesShare
                  )} of revenue). Pair experimental titles with proven franchise sequels.`
                : `Hanya ${formatPercent(
                    insights.pareto.hitRatePct
                  )} judul yang tembus >= 1 jt unit, sementara ${formatPercent(
                    insights.pareto.longTailCountShare
                  )} rilis berada di tier < 0,25 jt (hanya ${formatPercent(
                    insights.pareto.longTailSalesShare
                  )} pendapatan). Seimbangkan risiko R&D dengan sekuel IP mapan.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView("compare")}
            className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center justify-between gap-2 transition-colors"
          >
            <span>
              {isEn ? "Compare Segments A vs B" : "Bandingkan Segmen di Komparasi"}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
          </button>
        </article>
      </div>
    </section>
  );
}
