const intFormatter = new Intl.NumberFormat("id-ID");

export function formatInteger(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "0";
  }
  return intFormatter.format(Math.round(Number(value)));
}

export function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "0";
  }
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(value));
}

export function formatMillions(value, decimals = 2) {
  return `${formatNumber(value, decimals)} jt`;
}

export function formatCompactMillions(value) {
  const num = Number(value) || 0;
  if (num > 0 && num < 10) return `${formatNumber(num, 2)} jt`;
  if (num >= 10 && num < 100) return `${formatNumber(num, 1)} jt`;
  return `${formatNumber(num, 0)} jt`;
}

export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "0%";
  }
  return `${formatNumber(value, decimals)}%`;
}

export function formatSignedPercent(value, decimals = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "-";
  }
  const num = Number(value);
  const sign = num > 0 ? "+" : "";
  return `${sign}${formatNumber(num, decimals)}%`;
}

export function computeMedian(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

export function summarizeDataset(records, baselineTotals) {
  const count = records.length;
  if (count === 0) {
    return {
      count: 0,
      uniqueTitles: 0,
      uniquePlatforms: 0,
      totalGlobal: 0,
      totalNA: 0,
      totalEU: 0,
      totalJP: 0,
      totalOther: 0,
      avgSales: 0,
      medianSales: 0,
      globalShareOfAll: 0,
      countShareOfAll: 0,
      topGenre: null,
      topRegion: null,
    };
  }

  let totalGlobal = 0;
  let totalNA = 0;
  let totalEU = 0;
  let totalJP = 0;
  let totalOther = 0;
  const titleSet = new Set();
  const platformSet = new Set();
  const genreTotals = new Map();
  const salesList = new Array(count);

  for (let i = 0; i < count; i += 1) {
    const row = records[i];
    const g = Number(row.Global_Sales) || 0;
    totalGlobal += g;
    totalNA += Number(row.NA_Sales) || 0;
    totalEU += Number(row.EU_Sales) || 0;
    totalJP += Number(row.JP_Sales) || 0;
    totalOther += Number(row.Other_Sales) || 0;
    salesList[i] = g;
    titleSet.add(row.Name);
    platformSet.add(row.Platform);
    genreTotals.set(row.Genre, (genreTotals.get(row.Genre) || 0) + g);
  }

  let topGenre = null;
  for (const [name, sales] of genreTotals.entries()) {
    if (!topGenre || sales > topGenre.sales) {
      topGenre = {
        name,
        sales,
        share: totalGlobal > 0 ? (sales / totalGlobal) * 100 : 0,
      };
    }
  }

  const regions = [
    { key: "NA", label: "Amerika Utara (NA)", sales: totalNA },
    { key: "EU", label: "Eropa (EU)", sales: totalEU },
    { key: "JP", label: "Jepang (JP)", sales: totalJP },
    { key: "Other", label: "Wilayah Lainnya", sales: totalOther },
  ].sort((a, b) => b.sales - a.sales);

  const topRegion = {
    ...regions[0],
    share: totalGlobal > 0 ? (regions[0].sales / totalGlobal) * 100 : 0,
  };

  return {
    count,
    uniqueTitles: titleSet.size,
    uniquePlatforms: platformSet.size,
    totalGlobal,
    totalNA,
    totalEU,
    totalJP,
    totalOther,
    avgSales: totalGlobal / count,
    medianSales: computeMedian(salesList),
    globalShareOfAll:
      baselineTotals.totalGlobal > 0 ? (totalGlobal / baselineTotals.totalGlobal) * 100 : 0,
    countShareOfAll:
      baselineTotals.count > 0 ? (count / baselineTotals.count) * 100 : 0,
    topGenre,
    topRegion,
  };
}

export function computePeriodComparison(recordsWithoutYearFilter, yearFrom, yearTo) {
  if (!recordsWithoutYearFilter || recordsWithoutYearFilter.length === 0) return null;

  let minY = Infinity;
  let maxY = -Infinity;
  for (const row of recordsWithoutYearFilter) {
    const y = Number(row.Year);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const hasCustomRange = yearFrom !== "ALL" || yearTo !== "ALL";
  let curStart = yearFrom !== "ALL" ? Number(yearFrom) : minY;
  let curEnd = yearTo !== "ALL" ? Number(yearTo) : maxY;
  let prevStart;
  let prevEnd;
  let comparisonMode;

  if (!hasCustomRange) {
    // Compare last 5 full calendar years (2011-2015) against peak era (2006-2010),
    // excluding partial-year 2016 so the comparison is fair.
    curStart = 2011;
    curEnd = 2015;
    prevStart = 2006;
    prevEnd = 2010;
    comparisonMode = "era";
  } else {
    if (curStart > curEnd) {
      [curStart, curEnd] = [curEnd, curStart];
    }
    const span = curEnd - curStart + 1;
    prevStart = curStart - span;
    prevEnd = curStart - 1;
    comparisonMode = "previous";
  }

  let curSales = 0;
  let curCount = 0;
  let prevSales = 0;
  let prevCount = 0;

  for (const row of recordsWithoutYearFilter) {
    const y = Number(row.Year);
    const g = Number(row.Global_Sales) || 0;
    if (y >= curStart && y <= curEnd) {
      curSales += g;
      curCount += 1;
    } else if (y >= prevStart && y <= prevEnd) {
      prevSales += g;
      prevCount += 1;
    }
  }

  if (prevCount === 0 || prevSales <= 0) {
    return null;
  }

  const salesDeltaPct = ((curSales - prevSales) / prevSales) * 100;
  const countDeltaPct = ((curCount - prevCount) / prevCount) * 100;

  const curLabel = curStart === curEnd ? `${curStart}` : `${curStart}-${curEnd}`;
  const prevLabel = prevStart === prevEnd ? `${prevStart}` : `${prevStart}-${prevEnd}`;

  return {
    comparisonMode,
    label: comparisonMode === "era" ? `${curLabel} vs ${prevLabel}` : `vs ${prevLabel}`,
    curSales,
    prevSales,
    salesDeltaPct,
    curCount,
    prevCount,
    countDeltaPct,
  };
}

export function aggregateByYear(records) {
  const map = new Map();
  for (const row of records) {
    const year = Number(row.Year);
    if (!map.has(year)) {
      map.set(year, {
        year,
        NA_Sales: 0,
        EU_Sales: 0,
        JP_Sales: 0,
        Other_Sales: 0,
        Global_Sales: 0,
        count: 0,
      });
    }
    const bucket = map.get(year);
    bucket.NA_Sales += Number(row.NA_Sales) || 0;
    bucket.EU_Sales += Number(row.EU_Sales) || 0;
    bucket.JP_Sales += Number(row.JP_Sales) || 0;
    bucket.Other_Sales += Number(row.Other_Sales) || 0;
    bucket.Global_Sales += Number(row.Global_Sales) || 0;
    bucket.count += 1;
  }

  const sorted = Array.from(map.values()).sort((a, b) => a.year - b.year);
  return sorted.map((entry, index) => {
    const prev = index > 0 ? sorted[index - 1] : null;
    const yoyPct =
      prev && prev.Global_Sales > 0
        ? Number((((entry.Global_Sales - prev.Global_Sales) / prev.Global_Sales) * 100).toFixed(1))
        : null;

    return {
      ...entry,
      NA_Sales: Number(entry.NA_Sales.toFixed(2)),
      EU_Sales: Number(entry.EU_Sales.toFixed(2)),
      JP_Sales: Number(entry.JP_Sales.toFixed(2)),
      Other_Sales: Number(entry.Other_Sales.toFixed(2)),
      Global_Sales: Number(entry.Global_Sales.toFixed(2)),
      yoyPct,
    };
  });
}

export function aggregateByGenre(records) {
  const map = new Map();
  let totalGlobal = 0;

  for (const row of records) {
    const genre = row.Genre || "Unknown";
    const g = Number(row.Global_Sales) || 0;
    totalGlobal += g;
    if (!map.has(genre)) {
      map.set(genre, {
        name: genre,
        globalSales: 0,
        naSales: 0,
        euSales: 0,
        jpSales: 0,
        otherSales: 0,
        count: 0,
      });
    }
    const bucket = map.get(genre);
    bucket.globalSales += g;
    bucket.naSales += Number(row.NA_Sales) || 0;
    bucket.euSales += Number(row.EU_Sales) || 0;
    bucket.jpSales += Number(row.JP_Sales) || 0;
    bucket.otherSales += Number(row.Other_Sales) || 0;
    bucket.count += 1;
  }

  return Array.from(map.values())
    .map((item) => {
      const regTotal = item.naSales + item.euSales + item.jpSales + item.otherSales;
      const denom = regTotal > 0 ? regTotal : 1;
      return {
        name: item.name,
        globalSales: Number(item.globalSales.toFixed(2)),
        naSales: Number(item.naSales.toFixed(2)),
        euSales: Number(item.euSales.toFixed(2)),
        jpSales: Number(item.jpSales.toFixed(2)),
        otherSales: Number(item.otherSales.toFixed(2)),
        naPct: Number(((item.naSales / denom) * 100).toFixed(1)),
        euPct: Number(((item.euSales / denom) * 100).toFixed(1)),
        jpPct: Number(((item.jpSales / denom) * 100).toFixed(1)),
        otherPct: Number(((item.otherSales / denom) * 100).toFixed(1)),
        count: item.count,
        avgSales: Number((item.globalSales / item.count).toFixed(2)),
        share: totalGlobal > 0 ? Number(((item.globalSales / totalGlobal) * 100).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.globalSales - a.globalSales);
}

export function aggregateByPlatformFamily(records) {
  const map = new Map();
  let totalGlobal = 0;

  for (const row of records) {
    const family = row.Platform_Family || "Other";
    const g = Number(row.Global_Sales) || 0;
    totalGlobal += g;
    if (!map.has(family)) {
      map.set(family, { name: family, globalSales: 0, count: 0 });
    }
    const bucket = map.get(family);
    bucket.globalSales += g;
    bucket.count += 1;
  }

  return Array.from(map.values())
    .map((item) => ({
      name: item.name,
      globalSales: Number(item.globalSales.toFixed(2)),
      count: item.count,
      share: totalGlobal > 0 ? Number(((item.globalSales / totalGlobal) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.globalSales - a.globalSales);
}

export function aggregateTopPlatforms(records, limit = 10) {
  const map = new Map();
  let totalGlobal = 0;

  for (const row of records) {
    const platform = row.Platform || "Other";
    const g = Number(row.Global_Sales) || 0;
    totalGlobal += g;
    if (!map.has(platform)) {
      map.set(platform, {
        name: platform,
        family: row.Platform_Family || "Other",
        globalSales: 0,
        count: 0,
      });
    }
    const bucket = map.get(platform);
    bucket.globalSales += g;
    bucket.count += 1;
  }

  const allSorted = Array.from(map.values())
    .map((item) => ({
      ...item,
      globalSales: Number(item.globalSales.toFixed(2)),
      avgSales: Number((item.globalSales / item.count).toFixed(2)),
      share: totalGlobal > 0 ? Number(((item.globalSales / totalGlobal) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.globalSales - a.globalSales);

  return {
    items: allSorted.slice(0, limit),
    totalPlatforms: allSorted.length,
    topShareSum: Number(
      allSorted
        .slice(0, limit)
        .reduce((acc, item) => acc + item.share, 0)
        .toFixed(1)
    ),
  };
}

export function aggregateTopPublishers(records, limit = 15) {
  const map = new Map();

  for (const row of records) {
    const publisher = row.Publisher;
    if (!publisher || publisher === "Unknown") continue;
    if (!map.has(publisher)) {
      map.set(publisher, { name: publisher, globalSales: 0, count: 0 });
    }
    const bucket = map.get(publisher);
    bucket.globalSales += Number(row.Global_Sales) || 0;
    bucket.count += 1;
  }

  return Array.from(map.values())
    .sort((a, b) => b.globalSales - a.globalSales)
    .slice(0, limit)
    .map((item) => ({
      name: item.name,
      globalSales: Number(item.globalSales.toFixed(2)),
      count: item.count,
      avgSales: Number((item.globalSales / item.count).toFixed(2)),
    }));
}

export function aggregateAllTitleRollups(records) {
  const map = new Map();

  for (const row of records) {
    const title = row.Name || "Untitled";
    const g = Number(row.Global_Sales) || 0;
    if (!map.has(title)) {
      map.set(title, {
        Name: title,
        Rank: Number(row.Rank) || 0,
        platformsSet: new Set(),
        minYear: Number(row.Year) || 9999,
        maxYear: Number(row.Year) || 0,
        Genre: row.Genre,
        Publisher: row.Publisher,
        NA_Sales: 0,
        EU_Sales: 0,
        JP_Sales: 0,
        Other_Sales: 0,
        Global_Sales: 0,
        releaseCount: 0,
      });
    }
    const bucket = map.get(title);
    if ((Number(row.Rank) || 999999) < bucket.Rank) {
      bucket.Rank = Number(row.Rank);
      bucket.Publisher = row.Publisher;
      bucket.Genre = row.Genre;
    }
    bucket.platformsSet.add(row.Platform);
    const y = Number(row.Year);
    if (y < bucket.minYear) bucket.minYear = y;
    if (y > bucket.maxYear) bucket.maxYear = y;
    bucket.NA_Sales += Number(row.NA_Sales) || 0;
    bucket.EU_Sales += Number(row.EU_Sales) || 0;
    bucket.JP_Sales += Number(row.JP_Sales) || 0;
    bucket.Other_Sales += Number(row.Other_Sales) || 0;
    bucket.Global_Sales += g;
    bucket.releaseCount += 1;
  }

  return Array.from(map.values())
    .map((item) => {
      const regPairs = [
        ["NA", item.NA_Sales],
        ["EU", item.EU_Sales],
        ["JP", item.JP_Sales],
        ["Other", item.Other_Sales],
      ].sort((a, b) => b[1] - a[1]);

      const platforms = Array.from(item.platformsSet);
      const platformsLabel =
        platforms.length <= 3
          ? platforms.join(", ")
          : `${platforms.slice(0, 2).join(", ")} +${platforms.length - 2}`;

      return {
        Name: item.Name,
        Rank: item.Rank,
        Platform: platformsLabel,
        platformCount: platforms.length,
        platforms,
        Year: item.minYear === item.maxYear ? String(item.minYear) : `${item.minYear}-${item.maxYear}`,
        yearSort: item.minYear,
        Genre: item.Genre,
        Publisher: item.Publisher,
        Dominant_Region: regPairs[0][0],
        NA_Sales: Number(item.NA_Sales.toFixed(2)),
        EU_Sales: Number(item.EU_Sales.toFixed(2)),
        JP_Sales: Number(item.JP_Sales.toFixed(2)),
        Other_Sales: Number(item.Other_Sales.toFixed(2)),
        Global_Sales: Number(item.Global_Sales.toFixed(2)),
        releaseCount: item.releaseCount,
      };
    })
    .sort((a, b) => b.Global_Sales - a.Global_Sales);
}

export function aggregateTopTitles(records, limit = 10) {
  return aggregateAllTitleRollups(records).slice(0, limit);
}

export const SALES_TIERS = [
  { key: "mega", tier: "> 5 jt (Mega Hits)", shortLabel: "> 5 jt", min: 5, max: Infinity },
  { key: "hits", tier: "1 - 5 jt (Hits)", shortLabel: "1 - 5 jt", min: 1, max: 5 },
  { key: "mid", tier: "0,25 - 1 jt (Menengah)", shortLabel: "0,25 - 1 jt", min: 0.25, max: 1 },
  { key: "tail", tier: "< 0,25 jt (Long Tail)", shortLabel: "< 0,25 jt", min: 0, max: 0.25 },
];

export function matchesSalesTier(salesValueOrRow, tierKey) {
  if (!tierKey || tierKey === "ALL") return true;
  const def = SALES_TIERS.find((t) => t.key === tierKey);
  if (!def) return true;
  const raw =
    salesValueOrRow && typeof salesValueOrRow === "object"
      ? salesValueOrRow.Global_Sales
      : salesValueOrRow;
  const v = Number(raw) || 0;
  return v >= def.min && v < def.max;
}

export function aggregateParetoTiers(records) {
  if (!records || records.length === 0) {
    return { tiers: [], top10PctShare: 0, totalCount: 0, totalSales: 0 };
  }

  const buckets = SALES_TIERS.map((t) => ({ ...t, count: 0, sales: 0 }));

  let totalSales = 0;
  const sortedSales = new Array(records.length);

  for (let i = 0; i < records.length; i += 1) {
    const g = Number(records[i].Global_Sales) || 0;
    totalSales += g;
    sortedSales[i] = g;
    for (const b of buckets) {
      if (g >= b.min && g < b.max) {
        b.count += 1;
        b.sales += g;
        break;
      }
    }
  }

  sortedSales.sort((a, b) => a - b);
  const top10Idx = Math.floor(sortedSales.length * 0.9);
  const top10Sum = sortedSales.slice(top10Idx).reduce((acc, v) => acc + v, 0);
  const totalCount = records.length;

  const tiers = buckets.map((b) => ({
    key: b.key,
    tier: b.tier,
    shortLabel: b.shortLabel,
    count: b.count,
    countShare: totalCount > 0 ? Number(((b.count / totalCount) * 100).toFixed(1)) : 0,
    sales: Number(b.sales.toFixed(2)),
    salesShare: totalSales > 0 ? Number(((b.sales / totalSales) * 100).toFixed(1)) : 0,
  }));

  return {
    tiers,
    top10PctShare: totalSales > 0 ? Number(((top10Sum / totalSales) * 100).toFixed(1)) : 0,
    totalCount,
    totalSales: Number(totalSales.toFixed(2)),
  };
}

export function computeComparisonData(records, dimensionKey, entityA, entityB) {
  const summarizeEntity = (rows) => {
    const count = rows.length;
    if (count === 0) {
      return {
        count: 0,
        totalGlobal: 0,
        totalNA: 0,
        totalEU: 0,
        totalJP: 0,
        totalOther: 0,
        avgSales: 0,
        medianSales: 0,
        topGenre: "-",
      };
    }
    let totalGlobal = 0;
    let totalNA = 0;
    let totalEU = 0;
    let totalJP = 0;
    let totalOther = 0;
    const genreMap = new Map();
    const salesArr = new Array(count);

    for (let i = 0; i < count; i += 1) {
      const r = rows[i];
      const g = Number(r.Global_Sales) || 0;
      totalGlobal += g;
      totalNA += Number(r.NA_Sales) || 0;
      totalEU += Number(r.EU_Sales) || 0;
      totalJP += Number(r.JP_Sales) || 0;
      totalOther += Number(r.Other_Sales) || 0;
      salesArr[i] = g;
      genreMap.set(r.Genre, (genreMap.get(r.Genre) || 0) + g);
    }

    let topGenre = "-";
    let topGenreSales = -1;
    for (const [gName, val] of genreMap.entries()) {
      if (val > topGenreSales) {
        topGenreSales = val;
        topGenre = gName;
      }
    }

    return {
      count,
      totalGlobal: Number(totalGlobal.toFixed(2)),
      totalNA: Number(totalNA.toFixed(2)),
      totalEU: Number(totalEU.toFixed(2)),
      totalJP: Number(totalJP.toFixed(2)),
      totalOther: Number(totalOther.toFixed(2)),
      avgSales: Number((totalGlobal / count).toFixed(2)),
      medianSales: Number(computeMedian(salesArr).toFixed(2)),
      topGenre,
    };
  };

  const rowsA = records.filter((r) => String(r[dimensionKey]) === String(entityA));
  const rowsB = records.filter((r) => String(r[dimensionKey]) === String(entityB));

  const statsA = summarizeEntity(rowsA);
  const statsB = summarizeEntity(rowsB);

  const regionalChart = [
    { region: "NA", a: statsA.totalNA, b: statsB.totalNA },
    { region: "EU", a: statsA.totalEU, b: statsB.totalEU },
    { region: "JP", a: statsA.totalJP, b: statsB.totalJP },
    { region: "Other", a: statsA.totalOther, b: statsB.totalOther },
  ];

  const yearMap = new Map();
  for (const r of rowsA) {
    const y = Number(r.Year);
    if (!yearMap.has(y)) yearMap.set(y, { year: y, a: 0, b: 0 });
    yearMap.get(y).a += Number(r.Global_Sales) || 0;
  }
  for (const r of rowsB) {
    const y = Number(r.Year);
    if (!yearMap.has(y)) yearMap.set(y, { year: y, a: 0, b: 0 });
    yearMap.get(y).b += Number(r.Global_Sales) || 0;
  }

  const trendChart = Array.from(yearMap.values())
    .sort((x, y) => x.year - y.year)
    .map((entry) => ({
      year: entry.year,
      a: Number(entry.a.toFixed(2)),
      b: Number(entry.b.toFixed(2)),
    }));

  return { statsA, statsB, regionalChart, trendChart };
}

export function inspectDatasetMeta(rawData) {
  if (!rawData || rawData.length === 0) return null;

  const rowCount = rawData.length;
  const columns = Object.keys(rawData[0]);
  const years = new Set();
  const titles = new Set();
  const publishers = new Set();
  const platforms = new Set();
  const genres = new Set();
  const salesList = new Array(rowCount);

  let totalGlobal = 0;
  let regionSum = 0;
  let maxRoundingDiff = 0;
  let unknownPublisherCount = 0;
  let missingCount = 0;
  let maxRank = 0;

  for (let i = 0; i < rowCount; i += 1) {
    const row = rawData[i];
    const g = Number(row.Global_Sales) || 0;
    const reg =
      (Number(row.NA_Sales) || 0) +
      (Number(row.EU_Sales) || 0) +
      (Number(row.JP_Sales) || 0) +
      (Number(row.Other_Sales) || 0);
    totalGlobal += g;
    regionSum += reg;
    maxRoundingDiff = Math.max(maxRoundingDiff, Math.abs(g - reg));
    salesList[i] = g;

    if (row.Year) years.add(Number(row.Year));
    if (row.Name) titles.add(row.Name);
    if (row.Platform) platforms.add(row.Platform);
    if (row.Genre) genres.add(row.Genre);
    if (row.Publisher) publishers.add(row.Publisher);
    if (row.Publisher === "Unknown") unknownPublisherCount += 1;
    if (Number(row.Rank) > maxRank) maxRank = Number(row.Rank);

    for (const col of columns) {
      if (row[col] === null || row[col] === undefined || row[col] === "") {
        missingCount += 1;
      }
    }
  }

  const sortedYears = Array.from(years).sort((a, b) => a - b);
  const sortedSales = [...salesList].sort((a, b) => a - b);
  const top10Idx = Math.floor(rowCount * 0.9);
  const top10Sum = sortedSales.slice(top10Idx).reduce((acc, v) => acc + v, 0);

  return {
    rowCount,
    columnCount: columns.length,
    columns,
    minYear: sortedYears[0],
    maxYear: sortedYears[sortedYears.length - 1],
    yearSpanCount: sortedYears.length,
    uniqueTitles: titles.size,
    uniquePlatforms: platforms.size,
    uniqueGenres: genres.size,
    uniquePublishers: publishers.size,
    totalGlobal: Number(totalGlobal.toFixed(2)),
    regionSum: Number(regionSum.toFixed(2)),
    maxRoundingDiff: Number(maxRoundingDiff.toFixed(2)),
    meanSales: Number((totalGlobal / rowCount).toFixed(2)),
    medianSales: Number(computeMedian(salesList).toFixed(2)),
    maxSale: sortedSales[rowCount - 1],
    top10PctShare: totalGlobal > 0 ? Number(((top10Sum / totalGlobal) * 100).toFixed(1)) : 0,
    unknownPublisherCount,
    missingCount,
    maxRank,
    removedFromRankSpan: Math.max(0, maxRank - rowCount),
  };
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (str.includes('"') || str.includes(",") || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRowsToCsv(rows, filename = "vgsales_filtered.csv") {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];

  for (const row of rows) {
    lines.push(headers.map((h) => escapeCsvCell(row[h])).join(","));
  }

  // Prefix UTF-8 BOM so Windows Excel preserves non-ASCII game titles.
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const DECADE_SEQUENCE = ["1980s", "1990s", "2000s", "2010s"];

export function aggregateGenreDecadeMatrix(records) {
  if (!records || records.length === 0) {
    return { genres: [], decades: [], cells: [], maxCellSales: 0, totalGlobal: 0 };
  }

  const genreTotals = new Map();
  const decadeSet = new Set();
  const cellMap = new Map();
  let totalGlobal = 0;

  for (let i = 0; i < records.length; i += 1) {
    const r = records[i];
    const genre = r.Genre || "Unknown";
    const decade = r.Decade || "Unknown";
    const g = Number(r.Global_Sales) || 0;
    const na = Number(r.NA_Sales) || 0;
    const eu = Number(r.EU_Sales) || 0;
    const jp = Number(r.JP_Sales) || 0;
    const other = Number(r.Other_Sales) || 0;

    totalGlobal += g;
    genreTotals.set(genre, (genreTotals.get(genre) || 0) + g);
    decadeSet.add(decade);

    const key = `${genre}::${decade}`;
    let cell = cellMap.get(key);
    if (!cell) {
      cell = {
        genre,
        decade,
        globalSales: 0,
        naSales: 0,
        euSales: 0,
        jpSales: 0,
        otherSales: 0,
        count: 0,
      };
      cellMap.set(key, cell);
    }
    cell.globalSales += g;
    cell.naSales += na;
    cell.euSales += eu;
    cell.jpSales += jp;
    cell.otherSales += other;
    cell.count += 1;
  }

  const genres = Array.from(genreTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  const decades = DECADE_SEQUENCE.filter((d) => decadeSet.has(d));
  for (const d of Array.from(decadeSet).sort()) {
    if (!decades.includes(d)) decades.push(d);
  }

  let maxCellSales = 0;
  const cells = [];

  genres.forEach((genre, xIdx) => {
    decades.forEach((decade, zIdx) => {
      const raw = cellMap.get(`${genre}::${decade}`);
      if (!raw) return;
      const gRounded = Number(raw.globalSales.toFixed(2));
      if (gRounded > maxCellSales) maxCellSales = gRounded;

      const regionPairs = [
        ["NA", raw.naSales],
        ["EU", raw.euSales],
        ["JP", raw.jpSales],
        ["Other", raw.otherSales],
      ];
      regionPairs.sort((a, b) => b[1] - a[1]);

      cells.push({
        genre,
        decade,
        xIdx,
        zIdx,
        globalSales: gRounded,
        naSales: Number(raw.naSales.toFixed(2)),
        euSales: Number(raw.euSales.toFixed(2)),
        jpSales: Number(raw.jpSales.toFixed(2)),
        otherSales: Number(raw.otherSales.toFixed(2)),
        count: raw.count,
        dominantRegion: regionPairs[0][0],
      });
    });
  });

  return {
    genres,
    decades,
    cells,
    maxCellSales,
    totalGlobal: Number(totalGlobal.toFixed(2)),
  };
}

const REGION_GLOBE_COORDS = [
  { key: "NA", field: "NA_Sales", labelId: "Amerika Utara", labelEn: "North America", lat: 39.8, lon: -98.5 },
  { key: "EU", field: "EU_Sales", labelId: "Eropa", labelEn: "Europe", lat: 50.1, lon: 10.4 },
  { key: "JP", field: "JP_Sales", labelId: "Jepang", labelEn: "Japan", lat: 36.2, lon: 138.2 },
  { key: "Other", field: "Other_Sales", labelId: "Wilayah Lainnya", labelEn: "Other Regions", lat: -25.3, lon: 133.8 },
];

export function aggregateRegionalGlobeNodes(records) {
  if (!records || records.length === 0) {
    return {
      nodes: REGION_GLOBE_COORDS.map((meta) => ({
        ...meta,
        sales: 0,
        share: 0,
        dominantCount: 0,
        topGenre: "-",
      })),
      maxRegionSales: 0,
      totalRegionSales: 0,
    };
  }

  const acc = REGION_GLOBE_COORDS.map((meta) => ({
    ...meta,
    sales: 0,
    dominantCount: 0,
    genreTotals: new Map(),
  }));

  for (let i = 0; i < records.length; i += 1) {
    const r = records[i];
    const genre = r.Genre || "Unknown";
    for (let j = 0; j < acc.length; j += 1) {
      const bucket = acc[j];
      const val = Number(r[bucket.field]) || 0;
      bucket.sales += val;
      if (r.Dominant_Region === bucket.key) {
        bucket.dominantCount += 1;
      }
      bucket.genreTotals.set(genre, (bucket.genreTotals.get(genre) || 0) + val);
    }
  }

  const totalRegionSales = acc.reduce((sum, n) => sum + n.sales, 0);
  let maxRegionSales = 0;

  const nodes = acc.map((bucket) => {
    const sales = Number(bucket.sales.toFixed(2));
    if (sales > maxRegionSales) maxRegionSales = sales;
    let topGenre = "-";
    let topVal = -1;
    for (const [gName, gVal] of bucket.genreTotals.entries()) {
      if (gVal > topVal) {
        topVal = gVal;
        topGenre = gName;
      }
    }
    return {
      key: bucket.key,
      labelId: bucket.labelId,
      labelEn: bucket.labelEn,
      lat: bucket.lat,
      lon: bucket.lon,
      sales,
      share: totalRegionSales > 0 ? Number(((sales / totalRegionSales) * 100).toFixed(1)) : 0,
      dominantCount: bucket.dominantCount,
      topGenre,
    };
  });

  return {
    nodes,
    maxRegionSales,
    totalRegionSales: Number(totalRegionSales.toFixed(2)),
  };
}
