import fs from "node:fs";
import assert from "node:assert/strict";
import {
  SALES_TIERS,
  aggregateAllTitleRollups,
  aggregateByGenre,
  aggregateByPlatformFamily,
  aggregateByYear,
  aggregateParetoTiers,
  aggregateTopPlatforms,
  aggregateTopPublishers,
  aggregateTopTitles,
  computeBusinessIdeas,
  computeComparisonData,
  computePeriodComparison,
  evaluateNicheOpportunity,
  formatCompactMillions,
  inspectDatasetMeta,
  matchesSalesTier,
  summarizeDataset,
} from "../src/utils/formatters.js";

const data = JSON.parse(fs.readFileSync("public/data/dataset.json", "utf8"));
assert.equal(data.length, 16322, "Dataset row count must be 16322");

const meta = inspectDatasetMeta(data);
assert.equal(meta.minYear, 1980);
assert.equal(meta.maxYear, 2016);
assert.equal(meta.missingCount, 0);
assert.equal(meta.unknownPublisherCount, 136);
assert.ok(Math.abs(meta.totalGlobal - 8820.01) < 0.05);
assert.ok(Math.abs(meta.medianSales - 0.17) < 0.01);

const baseline = {
  count: data.length,
  totalGlobal: meta.totalGlobal,
};

const fullSummary = summarizeDataset(data, baseline);
assert.equal(fullSummary.count, 16322);
assert.equal(fullSummary.uniqueTitles, 11357);
assert.equal(fullSummary.uniquePlatforms, 31);
assert.equal(fullSummary.topGenre.name, "Action");
assert.equal(fullSummary.topRegion.key, "NA");

const emptySummary = summarizeDataset([], baseline);
assert.equal(emptySummary.count, 0);
assert.equal(emptySummary.topGenre, null);

const byYear = aggregateByYear(data);
assert.equal(byYear.length, 37);
assert.equal(byYear[0].yoyPct, null);
assert.ok(typeof byYear[1].yoyPct === "number");
const peakYear = byYear.reduce((best, cur) =>
  cur.Global_Sales > best.Global_Sales ? cur : best
);
assert.equal(peakYear.year, 2008);

const byGenre = aggregateByGenre(data);
assert.equal(byGenre.length, 12);
assert.equal(byGenre[0].name, "Action");
const rolePlaying = byGenre.find((g) => g.name === "Role-Playing");
assert.ok(rolePlaying.jpPct > 30, "Role-Playing must show strong Japan share");

const byFamily = aggregateByPlatformFamily(data);
assert.equal(byFamily.length, 6);
assert.equal(byFamily[0].name, "Sony");

const topPlatforms = aggregateTopPlatforms(data, 10);
assert.equal(topPlatforms.items.length, 10);
assert.equal(topPlatforms.items[0].name, "PS2");

const topPubs = aggregateTopPublishers(data, 15);
assert.equal(topPubs.length, 15);
assert.equal(topPubs[0].name, "Nintendo");
assert.ok(topPubs.every((p) => p.name !== "Unknown"));

const rollups = aggregateAllTitleRollups(data);
assert.equal(rollups.length, 11357);
const topTitles = aggregateTopTitles(data, 10);
assert.equal(topTitles[0].Name, "Wii Sports");

const pareto = aggregateParetoTiers(data);
assert.equal(pareto.tiers.length, 4);
assert.ok(Math.abs(pareto.top10PctShare - 58.9) < 0.2);
assert.equal(SALES_TIERS.length, 4);

const tierCountsSum = pareto.tiers.reduce((sum, t) => sum + t.count, 0);
assert.equal(tierCountsSum, data.length, "All 4 Pareto tiers must partition the dataset");
assert.equal(
  data.filter((r) => matchesSalesTier(r, "mega")).length,
  pareto.tiers.find((t) => t.key === "mega").count
);
assert.equal(
  data.filter((r) => matchesSalesTier(r, "ALL")).length,
  data.length
);

const comp = computeComparisonData(data, "Platform_Family", "Sony", "Nintendo");
assert.ok(comp.statsA.totalGlobal > 3000);
assert.ok(comp.statsB.totalGlobal > 3000);
assert.equal(comp.regionalChart.length, 4);
assert.ok(comp.trendChart.length > 10);

const eraComp = computePeriodComparison(data, "ALL", "ALL");
assert.equal(eraComp.comparisonMode, "era");
assert.ok(eraComp.salesDeltaPct < 0);

const rangeComp = computePeriodComparison(data, "2006", "2009");
assert.equal(rangeComp.label, "vs 2002-2005");
assert.ok(rangeComp.salesDeltaPct > 0);

const ideas = computeBusinessIdeas(data);
assert.equal(ideas.totalRecords, 16322);
assert.ok(ideas.highYieldGenre && ideas.highYieldGenre.avgSales > 0.7);
assert.ok(ideas.saturatedGenre && ideas.saturatedGenre.count > 0);
assert.equal(ideas.topJpGenre.name, "Role-Playing");
assert.ok(ideas.topEuGenre && ideas.topEuGenre.euPct > 25);
assert.equal(
  ideas.multiPlatform.singleCount + ideas.multiPlatform.multiCount,
  11357
);
assert.ok(ideas.multiPlatform.upliftMultiplier > 2);
assert.equal(ideas.topConsole.name, "PS2");
assert.ok(ideas.efficientConsole && ideas.efficientConsole.avgSales > 0);
assert.equal(ideas.topEfficiencyPublisher.name, "Nintendo");
assert.ok(ideas.topVolumePublisher && ideas.topVolumePublisher.count > 0);
assert.ok(Math.abs(ideas.pareto.top10PctShare - 58.9) < 0.2);

const nicheRpg = evaluateNicheOpportunity(data, {
  genre: "Role-Playing",
  family: "Nintendo",
  region: "JP",
});
assert.ok(nicheRpg.count > 100);
assert.ok(nicheRpg.hitRatePct > 15);
assert.equal(nicheRpg.topTitles.length, 3);
assert.ok(["strong", "moderate", "niche"].includes(nicheRpg.verdictKey));

const emptyNiche = evaluateNicheOpportunity([], {
  genre: "Sports",
  family: "PC",
  region: "JP",
});
assert.equal(emptyNiche.verdictKey, "empty");

assert.equal(formatCompactMillions(0.42), "0,42 jt");
assert.equal(formatCompactMillions(42.5), "42,5 jt");
assert.equal(formatCompactMillions(1722.87), "1.723 jt");

console.log(
  `Verified formatters.js on ${data.length} records: 37 years, 12 genres, 6 families, 10 platforms, 15 publishers, 11357 title rollups, Pareto tiers, Comparison A vs B & period deltas.`
);
