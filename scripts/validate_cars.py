import json
import re
import sys
from pathlib import Path

CARS_FILE = Path(__file__).parent.parent / "data" / "cars.json"
REQUIRED = ("id", "brand", "model", "year", "type", "source", "rarity")
ID_PATTERN = re.compile(r"^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$")
RARITIES = ("common", "uncommon", "rare", "epic", "legendary", "mythical")


def check_range(problems, label, name, value, low, high):
    if value is None:
        return
    if not isinstance(value, (int, float)) or not low <= value <= high:
        problems.append(f"{label}: {name} = {value!r} looks wrong (expected {low}-{high})")


def validate_cars(cars):
    problems = []
    seen_ids = set()
    for index, car in enumerate(cars):
        label = car.get("id", f"entry #{index}")

        for field in REQUIRED:
            if car.get(field) in (None, ""):
                problems.append(f"{label}: missing {field}")

        car_id = car.get("id")
        if car_id:
            if not ID_PATTERN.match(car_id):
                problems.append(f"{label}: id must use letters, numbers and hyphens only")
            if car_id.lower() in seen_ids:
                problems.append(f"{label}: duplicate id")
            seen_ids.add(car_id.lower())

        source = car.get("source", "")
        if source and not source.startswith("https://"):
            problems.append(f"{label}: source must be an https:// link")

        if car.get("rarity") and car["rarity"] not in RARITIES:
            problems.append(f"{label}: rarity '{car['rarity']}' is not one of {RARITIES}")

        if car.get("image") and not car.get("image_page"):
            problems.append(f"{label}: has an image but no image_page link")

        specs = car.get("specs", {})
        check_range(problems, label, "year", car.get("year"), 1886, 2030)
        check_range(problems, label, "horsepower", specs.get("horsepower"), 1, 3000)
        check_range(problems, label, "top_speed_kmh", specs.get("top_speed_kmh"), 1, 500)
        check_range(problems, label, "acceleration_0-100", specs.get("acceleration_0-100"), 0.5, 30)
        check_range(problems, label, "price_usd", car.get("price_usd"), 1, 50_000_000)
    return problems


if __name__ == "__main__":
    with open(CARS_FILE, encoding="utf-8") as f:
        problems = validate_cars(json.load(f))
    for p in problems:
        print("PROBLEM:", p)
    print(f"{len(problems)} problem(s) found.")
    sys.exit(1 if problems else 0)