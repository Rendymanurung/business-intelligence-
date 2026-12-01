import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
} from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import {
  aggregateAllTitleRollups,
  exportRowsToCsv,
  formatInteger,
  formatNumber,
} from "../../utils/formatters";
import { getCopy } from "../../utils/i18n";

export default function DataTable() {
  const { filteredData, openGameDetail, language } = useFilters();
  const isEn = language === "en";
  const copy = getCopy(language);

  const columns = useMemo(
    () => [
      { key: "Name", label: isEn ? "Game Title" : "Judul Game", type: "string", align: "left", sticky: true },
      { key: "Rank", label: "Rank", type: "number", align: "right" },
      { key: "Platform", label: "Platform", type: "string", align: "left" },
      { key: "Year", label: isEn ? "Year" : "Tahun", type: "number", align: "right" },
      { key: "Genre", label: "Genre", type: "string", align: "left" },
      { key: "Publisher", label: "Publisher", type: "string", align: "left" },
      { key: "Dominant_Region", label: isEn ? "Dominant" : "Dominan", type: "string", align: "left" },
      { key: "NA_Sales", label: isEn ? "NA (M)" : "NA (jt)", type: "number", align: "right" },
      { key: "EU_Sales", label: isEn ? "EU (M)" : "EU (jt)", type: "number", align: "right" },
      { key: "JP_Sales", label: isEn ? "JP (M)" : "JP (jt)", type: "number", align: "right" },
      { key: "Other_Sales", label: isEn ? "Other (M)" : "Other (jt)", type: "number", align: "right" },
      { key: "Global_Sales", label: isEn ? "Global (M)" : "Global (jt)", type: "number", align: "right" },
    ],
    [isEn]
  );

  const [tableMode, setTableMode] = useState("releases");
  const [sortConfig, setSortConfig] = useState({ key: "Rank", direction: "asc" });
  const [pageSize, setPageSize] = useState(15);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredData, pageSize, tableMode]);

  const activeRows = useMemo(() => {
    if (tableMode === "titles") {
      return aggregateAllTitleRollups(filteredData);
    }
    return filteredData;
  }, [filteredData, tableMode]);

  const sortedRows = useMemo(() => {
    const cloned = [...activeRows];
    const { key, direction } = sortConfig;
    const colMeta = columns.find((c) => c.key === key);
    const isNumeric = colMeta?.type === "number";

    cloned.sort((a, b) => {
      let cmp = 0;
      if (key === "Year" && tableMode === "titles") {
        cmp = (Number(a.yearSort) || 0) - (Number(b.yearSort) || 0);
      } else if (isNumeric) {
        cmp = (Number(a[key]) || 0) - (Number(b[key]) || 0);
      } else {
        cmp = String(a[key] ?? "").localeCompare(
          String(b[key] ?? ""),
          isEn ? "en" : "id"
        );
      }
      return direction === "asc" ? cmp : -cmp;
    });
    return cloned;
  }, [activeRows, sortConfig, tableMode, columns, isEn]);

  const totalRows = sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalRows);
  const pageRows = sortedRows.slice(startIndex, endIndex);

  useEffect(() => {
    setPageInput(String(safePage));
  }, [safePage]);

  const handleModeSwitch = (mode) => {
    setTableMode(mode);
    if (mode === "titles") {
      setSortConfig({ key: "Global_Sales", direction: "desc" });
    } else {
      setSortConfig({ key: "Rank", direction: "asc" });
    }
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      const colMeta = columns.find((c) => c.key === key);
      const defaultDir = colMeta?.type === "number" && key !== "Rank" ? "desc" : "asc";
      return { key, direction: defaultDir };
    });
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    if (tableMode === "titles") {
      const cleanRows = sortedRows.map((row) => ({
        Name: row.Name,
        Best_Rank: row.Rank,
        Release_Count: row.releaseCount,
        Platforms: row.platforms.join(" | "),
        Year_Span: row.Year,
        Genre: row.Genre,
        Publisher: row.Publisher,
        Dominant_Region: row.Dominant_Region,
        NA_Sales: row.NA_Sales,
        EU_Sales: row.EU_Sales,
        JP_Sales: row.JP_Sales,
        Other_Sales: row.Other_Sales,
        Global_Sales: row.Global_Sales,
      }));
      exportRowsToCsv(cleanRows, "vgsales_titles_rollup.csv");
      return;
    }
    exportRowsToCsv(sortedRows, "vgsales_filtered_releases.csv");
  };

  const commitPageJump = () => {
    const parsed = parseInt(pageInput, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(1, Math.min(totalPages, parsed));
      setCurrentPage(clamped);
      setPageInput(String(clamped));
    } else {
      setPageInput(String(safePage));
    }
  };

  return (
    <section
      id="sec-table"
      aria-label={isEn ? "Game sales explorer table" : "Tabel eksplorasi data penjualan game"}
      className="space-y-3 scroll-mt-24"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-cinzel text-base sm:text-lg font-semibold text-[var(--text-primary)]">
          {copy.sec05}
        </h2>
        <span className="text-xs text-[var(--text-muted)]">
          {isEn
            ? "Click any game title for multi-platform details or column headers to sort"
            : "Klik judul game untuk rincian multi-platform atau header kolom untuk mengurutkan"}
        </span>
      </div>

      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-[var(--border-subtle)] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-cinzel text-base sm:text-lg font-semibold text-[var(--text-primary)]">
              {tableMode === "titles"
                ? isEn
                  ? "Combined Sales by Unique Title"
                  : "Gabungan Penjualan per Judul Unik"
                : isEn
                ? "Video Game Release List"
                : "Daftar Rilis Video Game"}
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-[var(--text-muted)] font-fira tabular-nums">
              {totalRows > 0
                ? isEn
                  ? `Showing ${formatInteger(startIndex + 1)} to ${formatInteger(
                      endIndex
                    )} of ${formatInteger(totalRows)} ${
                      tableMode === "titles" ? "unique titles" : "release rows"
                    }`
                  : `Menampilkan ${formatInteger(startIndex + 1)} sampai ${formatInteger(
                      endIndex
                    )} dari ${formatInteger(totalRows)} ${
                      tableMode === "titles" ? "judul unik" : "baris rilis"
                    }`
                : isEn
                ? "No rows match active filters"
                : "Tidak ada baris yang cocok dengan filter saat ini"}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label={isEn ? "Table grouping mode" : "Mode pengelompokan tabel"}
              className="inline-flex rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] p-0.5"
            >
              <button
                type="button"
                onClick={() => handleModeSwitch("releases")}
                aria-pressed={tableMode === "releases"}
                className={`min-h-[38px] sm:min-h-[34px] px-3 py-1 font-cinzel text-xs font-semibold rounded-md transition-colors ${
                  tableMode === "releases"
                    ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {isEn ? "By Release" : "Per Rilis"}
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch("titles")}
                aria-pressed={tableMode === "titles"}
                className={`min-h-[38px] sm:min-h-[34px] px-3 py-1 font-cinzel text-xs font-semibold rounded-md transition-colors ${
                  tableMode === "titles"
                    ? "bg-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {isEn ? "By Title (Rollup)" : "Per Judul (Rollup)"}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="table-page-size"
                className="font-cinzel text-xs font-semibold text-[var(--text-muted)]"
              >
                {isEn ? "Rows:" : "Baris:"}
              </label>
              <select
                id="table-page-size"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 font-fira text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg hover:border-[var(--accent-gold)]"
              >
                <option value={10} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">10</option>
                <option value={15} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">15</option>
                <option value={25} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">25</option>
                <option value={50} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">50</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={totalRows === 0}
              className={`min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-2 px-4 py-2 font-cinzel text-sm font-semibold rounded-lg border transition-colors ${
                totalRows > 0
                  ? "bg-transparent text-[var(--accent-gold-text)] border-[var(--accent-gold)] hover:bg-[var(--bg-elevated)]"
                  : "bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-35 cursor-not-allowed"
              }`}
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Export Filtered CSV</span>
            </button>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
              <tr>
                {columns.map((col) => {
                  const isSorted = sortConfig.key === col.key;
                  const ariaSort = isSorted
                    ? sortConfig.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none";
                  const stickyClass = col.sticky
                    ? "sticky left-0 z-10 bg-[var(--bg-elevated)] border-r border-[var(--border-subtle)]"
                    : "";
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={ariaSort}
                      className={`px-4 py-3 font-cinzel text-xs font-semibold whitespace-nowrap ${stickyClass} ${
                        isSorted
                          ? "bg-[var(--bg-header-sort)] text-[var(--accent-gold-text)]"
                          : "text-[var(--text-primary)]"
                      } ${col.align === "right" ? "text-right" : "text-left"}`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[34px] font-semibold hover:text-[var(--accent-gold-text)] ${
                          col.align === "right" ? "flex-row-reverse" : ""
                        }`}
                      >
                        <span>
                          {col.key === "Rank" && tableMode === "titles"
                            ? "Best Rank"
                            : col.label}
                        </span>
                        {isSorted ? (
                          sortConfig.direction === "asc" ? (
                            <ArrowUp className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                        )}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border-divider)]">
              {pageRows.length > 0 ? (
                pageRows.map((row) => (
                  <tr
                    key={
                      tableMode === "titles"
                        ? `title-${row.Name}`
                        : `${row.Rank}-${row.Name}-${row.Platform}`
                    }
                    className="group hover:bg-[var(--bg-elevated)] transition-colors"
                  >
                    <td className="sticky left-0 z-10 bg-[var(--bg-surface)] group-hover:bg-[var(--bg-elevated)] border-r border-[var(--border-divider)] px-4 py-3.5 font-medium text-[var(--text-primary)] min-w-[180px] max-w-[280px]">
                      <button
                        type="button"
                        onClick={() => openGameDetail(row.Name)}
                        className="text-left hover:text-[var(--accent-gold-text)] underline decoration-[var(--border-control)] underline-offset-4 transition-colors line-clamp-2 leading-snug"
                      >
                        {row.Name}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right text-[var(--text-muted)] font-fira text-[13px] tabular-nums whitespace-nowrap">
                      {formatInteger(row.Rank)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 font-cinzel text-xs font-medium bg-[var(--bg-inset)] text-[var(--text-primary)] rounded-md border border-[var(--border-control)]">
                        {row.Platform}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-[var(--text-muted)] font-fira text-[13px] tabular-nums whitespace-nowrap">
                      {row.Year}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-primary)] whitespace-nowrap">
                      {row.Genre}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--text-muted)] min-w-[140px] max-w-[200px]">
                      <span className="line-clamp-1">{row.Publisher}</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 font-fira text-xs bg-[var(--bg-inset)] text-[var(--text-muted)] rounded-md border border-[var(--border-subtle)]">
                        {row.Dominant_Region}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-[var(--text-muted)] font-fira text-[13px] tabular-nums whitespace-nowrap">
                      {formatNumber(row.NA_Sales, 2)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[var(--text-muted)] font-fira text-[13px] tabular-nums whitespace-nowrap">
                      {formatNumber(row.EU_Sales, 2)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[var(--text-muted)] font-fira text-[13px] tabular-nums whitespace-nowrap">
                      {formatNumber(row.JP_Sales, 2)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[var(--text-muted)] font-fira text-[13px] tabular-nums whitespace-nowrap">
                      {formatNumber(row.Other_Sales, 2)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[var(--accent-gold-text)] font-fira text-[13px] tabular-nums whitespace-nowrap">
                      {formatNumber(row.Global_Sales, 2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-10 text-center text-[var(--text-muted)]"
                  >
                    {isEn
                      ? "No sales records match the active filters."
                      : "Tidak ada catatan penjualan yang sesuai dengan filter aktif."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="no-print px-5 py-3.5 bg-[var(--bg-elevated)] border-t border-[var(--border-subtle)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitPageJump();
            }}
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[var(--text-muted)] font-fira tabular-nums"
          >
            <label htmlFor="table-page-jump">{isEn ? "Page" : "Halaman"}</label>
            <input
              id="table-page-jump"
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={commitPageJump}
              aria-label={isEn ? "Jump to table page" : "Lompat ke halaman tabel"}
              className="w-16 min-h-[38px] sm:min-h-[34px] px-2 py-1 text-center font-fira text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg focus:border-[var(--accent-gold)]"
            />
            <span>
              {isEn ? "of" : "dari"}{" "}
              <span className="font-semibold text-[var(--text-primary)]">
                {formatInteger(totalPages)}
              </span>
            </span>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              disabled={safePage <= 1}
              aria-label={isEn ? "First page" : "Halaman pertama"}
              className={`min-h-[44px] sm:min-h-[40px] min-w-[44px] inline-flex items-center justify-center px-2.5 py-2 rounded-lg border transition-colors ${
                safePage > 1
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-control)] hover:border-[var(--accent-gold)]"
                  : "bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-35 cursor-not-allowed"
              }`}
            >
              <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className={`min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 font-cinzel text-sm font-semibold rounded-lg border transition-colors ${
                safePage > 1
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-control)] hover:border-[var(--accent-gold)]"
                  : "bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-35 cursor-not-allowed"
              }`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>{isEn ? "Previous" : "Sebelumnya"}</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className={`min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 font-cinzel text-sm font-semibold rounded-lg border transition-colors ${
                safePage < totalPages
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-control)] hover:border-[var(--accent-gold)]"
                  : "bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-35 cursor-not-allowed"
              }`}
            >
              <span>{isEn ? "Next" : "Berikutnya"}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage(totalPages)}
              disabled={safePage >= totalPages}
              aria-label={isEn ? "Last page" : "Halaman terakhir"}
              className={`min-h-[44px] sm:min-h-[40px] min-w-[44px] inline-flex items-center justify-center px-2.5 py-2 rounded-lg border transition-colors ${
                safePage < totalPages
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-control)] hover:border-[var(--accent-gold)]"
                  : "bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-35 cursor-not-allowed"
              }`}
            >
              <ChevronsRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
