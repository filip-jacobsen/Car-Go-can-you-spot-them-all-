import html
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).parent.parent
CARS_FILE = ROOT / "data" / "cars.json"
IMAGE_DIR = ROOT / "app" / "static" / "cars"
API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": "Car-Go-school-project/1.0 (student exam project)"}
BAD_WORDS = ("interior", "engine", "wheel", "logo", "badge", "cockpit", "dashboard", "seat", "detail")


def license_ok(name):
    n = name.lower()
    if "nc" in n.split("-") or "nd" in n.split("-"):
        return False
    return n.startswith(("cc by", "cc0", "public domain", "pd"))


def strip_tags(text):
    return html.unescape(re.sub(r"<[^>]+>", "", text)).strip()


def score(title, car):
    t = title.lower()
    points = sum(1 for word in car["model"].lower().split() if word in t)
    points += 2 if car["brand"].lower() in t else 0
    points -= 5 * sum(1 for bad in BAD_WORDS if bad in t)
    return points


def api_get(params):
    url = API + "?" + urllib.parse.urlencode({**params, "format": "json"})
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=20) as r:
        return json.load(r)


def find_candidates(car):
    query = car.get("image_query") or f"{car['brand']} {car['model']}"
    data = api_get({
        "action": "query", "generator": "search", "gsrnamespace": 6, "gsrlimit": 20,
        "gsrsearch": f"{query} filetype:bitmap",
        "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": 800,
    })
    found = []
    for page in data.get("query", {}).get("pages", {}).values():
        info = page.get("imageinfo", [{}])[0]
        meta = info.get("extmetadata", {})
        licence = meta.get("LicenseShortName", {}).get("value", "")
        if info.get("mime") != "image/jpeg" or info.get("width", 0) < 1000 or not license_ok(licence):
            continue
        found.append({
            "title": page["title"],
            "thumb": info["thumburl"],
            "page": info["descriptionurl"],
            "artist": strip_tags(meta.get("Artist", {}).get("value", "Unknown")),
            "license": licence,
        })
    found.sort(key=lambda c: score(c["title"], car), reverse=True)
    return found


def download(url, path):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=30) as r:
        path.write_bytes(r.read())


def main():
    cars = json.loads(CARS_FILE.read_text(encoding="utf-8"))
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    missing = []

    for car in cars:
        if car.get("image"):
            continue
        try:
            candidates = find_candidates(car)
        except Exception as e:
            print(f"ERROR  {car['id']}: {e}")
            missing.append(car["id"])
            continue
        if not candidates:
            print(f"NONE   {car['id']}: no open-licensed photo found")
            missing.append(car["id"])
            continue
        best = candidates[0]
        filename = f"{car['id']}.jpg"
        download(best["thumb"], IMAGE_DIR / filename)
        car["image"] = filename
        car["image_credit"] = f"{best['artist']}, {best['license']}, via Wikimedia Commons"
        car["image_page"] = best["page"]
        print(f"OK     {car['id']}: {best['title']}")
        time.sleep(1)

    CARS_FILE.write_text(json.dumps(cars, indent=4, ensure_ascii=False), encoding="utf-8")
    print(f"\nDone. {len(missing)} car(s) still without a photo: {missing}")


if __name__ == "__main__":
    main()