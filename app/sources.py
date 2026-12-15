from urllib.parse import urlparse


def site_of(url):
    if not url:
        return ""
    host = urlparse(url).netloc.lower()
    return host.removeprefix("www.")


def site_summary(cars):
    counts = {}
    for car in cars:
        site = site_of(car.get("source"))
        if site:
            counts[site] = counts.get(site, 0) + 1
    ranked = sorted(counts.items(), key=lambda item: (-item[1], item[0]))
    return [{"site": site, "cars": n} for site, n in ranked]


def build_sources(cars, general):
    entries = []
    for car in sorted(cars, key=lambda c: (c.get("brand", ""), c.get("model", ""))):
        entries.append({
            "id": car["id"],
            "name": f"{car.get('brand', '')} {car.get('model', '')}".strip(),
            "data_url": car.get("source") or None,
            "verified": bool(car.get("verified", False)),
            "photo_credit": car.get("image_credit") or None,
            "photo_url": car.get("image_page") or None,
        })
    return {
        "general": general,
        "sites": site_summary(cars),
        "cars": entries,
    }