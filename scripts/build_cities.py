import json
from pathlib import Path

RAW = Path(__file__).parent.parent / "data" / "raw" / "cities15000.txt"
OUT = Path(__file__).parent.parent / "data" / "cities.json"


def parse_line(line):
    """GeoNames rows are tab-separated. Pick out the columns we need."""
    parts = line.rstrip("\n").split("\t")
    return {
        "id": parts[0],
        "name": parts[1],
        "ascii": parts[2],
        "lat": float(parts[4]),
        "lng": float(parts[5]),
        "country_code": parts[8],
        "population": int(parts[14]),
    }


def main():
    with open(RAW, encoding="utf-8") as f:
        cities = [parse_line(line) for line in f if line.strip()]
    cities.sort(key=lambda c: c["population"], reverse=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(cities, f, ensure_ascii=False)
    print(f"Wrote {len(cities)} cities to {OUT}")


if __name__ == "__main__":
    main()