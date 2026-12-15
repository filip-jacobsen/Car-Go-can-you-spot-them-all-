def _price_over(badge, ctx):
    count = sum(1 for c in ctx["cars"] if (c.get("price_usd") or 0) > badge["value"])
    return count, 1


def _countries_at_least(badge, ctx):
    return len(ctx["countries"]), badge["value"]


def _requires_all(badge, ctx):
    required = set(badge["requires"])
    return len(required & ctx["ids"]), len(required)


def _same_brand_at_least(badge, ctx):
    per_brand = {}
    for car in ctx["cars"]:
        per_brand[car["brand"]] = per_brand.get(car["brand"], 0) + 1
    return max(per_brand.values(), default=0), badge["value"]


def _rarity_is(badge, ctx):
    count = sum(1 for c in ctx["cars"] if c.get("rarity") == badge["value"])
    return count, 1


# To add a new kind of rule: write one function above and add it here.
RULES = {
    "price_over": _price_over,
    "countries_at_least": _countries_at_least,
    "requires_all": _requires_all,
    "same_brand_at_least": _same_brand_at_least,
    "rarity_is": _rarity_is,
}


def check_badges(badges, cars, spots):
    cars_by_id = {c["id"]: c for c in cars}
    spotted_ids = {s["carId"] for s in spots if s.get("carId") in cars_by_id}
    ctx = {
        "ids": spotted_ids,
        "cars": [cars_by_id[i] for i in spotted_ids],
        "countries": {s["country"] for s in spots if s.get("country") and s.get("carId") in cars_by_id},
    }

    results = []
    for badge in badges:
        rule = RULES.get(badge.get("rule"))
        current, target = rule(badge, ctx) if rule else (0, 1)  # unknown rule: stays locked
        current = min(current, target)
        results.append({
            "id": badge["id"],
            "name": badge["name"],
            "description": badge["description"],
            "current": current,
            "target": target,
            "unlocked": rule is not None and current >= target,
        })
    return results