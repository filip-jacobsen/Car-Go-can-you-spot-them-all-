def percentage(part, whole):
    if whole == 0:
        return 0
    return round(part / whole * 100)


def calculate_stats(cars, spotted_ids):
    spotted = set(spotted_ids)

    brands = {}
    for car in cars:
        entry = brands.setdefault(car["brand"], {"total": 0, "spotted": 0})
        entry["total"] += 1
        if car["id"] in spotted:
            entry["spotted"] += 1

    total = len(cars)
    spotted_count = sum(b["spotted"] for b in brands.values())

    return {
        "total": total,
        "spotted": spotted_count,
        "percent": percentage(spotted_count, total),
        "brands": [
            {
                "brand": name,
                "total": b["total"],
                "spotted": b["spotted"],
                "percent": percentage(b["spotted"], b["total"]),
            }
            for name, b in sorted(brands.items())
        ],
    }