"""Validate vgsales_clean.json and emit minified public/data/dataset.json."""

import json
import os

SOURCE_PATH = os.path.join("public", "data", "vgsales_clean.json")
TARGET_PATH = os.path.join("public", "data", "dataset.json")

INT_FIELDS = ("Rank", "Year")
FLOAT_FIELDS = ("NA_Sales", "EU_Sales", "JP_Sales", "Other_Sales", "Global_Sales")


def main():
    with open(SOURCE_PATH, "r", encoding="utf-8") as handle:
        records = json.load(handle)

    cleaned = []
    for row in records:
        item = dict(row)
        for field in INT_FIELDS:
            item[field] = int(item[field])
        for field in FLOAT_FIELDS:
            item[field] = round(float(item[field]), 2)
        cleaned.append(item)

    with open(TARGET_PATH, "w", encoding="utf-8") as handle:
        json.dump(cleaned, handle, separators=(",", ":"), ensure_ascii=False)

    size_mb = os.path.getsize(TARGET_PATH) / (1024 * 1024)
    print(f"Prepared {len(cleaned)} rows -> {TARGET_PATH} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
