import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from fetch_helpers import license_ok, strip_tags

ROOT = Path(__file__).parent.parent
CARS_FILE = ROOT / "data" / "cars.json"
IMAGE_DIR = ROOT / "app" / "static" / "cars"
API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": "Car-Go-school-project/1.0 (student exam project)"}


def get(url, tries=4):
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == tries - 1:
                raise
            wait = int(e.headers.get("Retry-After", 5 * (attempt + 1)))
            print(f"   rate limited, waiting {wait}s...")
            time.sleep(wait)


def file_info(title):
    params = {
        "action": "query", "format": "json", "titles": title,
        "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 800,
    }
    data = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
    page = next(iter(data["query"]["pages"].values()))
    info = page.get("imageinfo", [None])[0]
    if info is None:
        return None
    meta = info.get("extmetadata", {})
    return {
        "thumb": info["thumburl"],
        "page": info["descriptionurl"],
        "artist": strip_tags(meta.get("Artist", {}).get("value", "Unknown")),
        "license": meta.get("LicenseShortName", {}).get("value", ""),
    }


def main():
    cars = json.loads(CARS_FILE.read_text(encoding="utf-8"))
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    for car in cars:
        title = car.get("image_file")
        if not title or car.get("image"):
            continue
        try:
            info = file_info(title)
            if info is None:
                print(f"MISSING {car['id']}: '{title}' not found on Commons (check the title)")
            elif not license_ok(info["license"]):
                print(f"LICENSE {car['id']}: '{info['license']}' is not an open license, pick another")
            else:
                filename = f"{car['id']}.jpg"
                (IMAGE_DIR / filename).write_bytes(get(info["thumb"]))
                car["image"] = filename
                car["image_credit"] = f"{info['artist']}, {info['license']}, via Wikimedia Commons"
                car["image_page"] = info["page"]
                print(f"OK      {car['id']}")
        except Exception as e:
            print(f"ERROR   {car['id']}: {e}")
        time.sleep(2)

    CARS_FILE.write_text(json.dumps(cars, indent=4, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()