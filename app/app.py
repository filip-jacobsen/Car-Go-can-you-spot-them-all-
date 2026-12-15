import json
from pathlib import Path
from flask import Flask, jsonify, render_template, request
from stats import calculate_stats
from sources import build_sources
from badges import check_badges

app = Flask(__name__)


DATA_FILE = Path(__file__).parent.parent / "data" / "cars.json"

SORTABLE_FIELDS = ("brand", "model", "year", "top_speed_kmh")

def load_cars():
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/cars")
def get_cars():
    cars = load_cars()

    brand = request.args.get("brand")
    if brand:
        cars = [car for car in cars if car["brand"].lower() == brand.lower()]

    sort_by = request.args.get("sort")
    if sort_by in SORTABLE_FIELDS:
            reverse = request.args.get("order") == "desc"
            with_value = [car for car in cars if car.get(sort_by) is not None]
            without_value = [car for car in cars if car.get(sort_by) is None]
            with_value.sort(key=lambda x: x[sort_by], reverse=reverse)
            cars = with_value + without_value   

    return jsonify(cars)

@app.route("/api/cars/<car_id>")
def get_Car(car_id):
    for car in load_cars():
        if car["id"] == car_id:
            return jsonify(car)
    return jsonify({"error": "Car not found"}), 404


@app.route("/api/stats", methods=["POST"])
def get_stats():
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or not isinstance(body.get("spotted"), list):
        return jsonify({'error": "expected JSON like {"spotted": ["car-id"]}'}), 400
    if not all(isinstance(i, str) for i in body["spotted"]):
        return jsonify({"error": "All ids must be strings"}), 400
    return jsonify(calculate_stats(load_cars(), body["spotted"]))




CITIES_FILE = Path(__file__).parent.parent / "data" / "cities.json"

def load_cities():
    with open(CITIES_FILE, encoding="utf-8") as f:
        return json.load(f)

CITIES = load_cities()

def find_cities(query, cities, limit=8):
    query = query.strip().lower()
    if len(query) < 2:
        return []
    matches = [
        city for city in cities if city["name"].lower().startswith(query) or city["ascii"].lower().startswith(query)
    ]
    return matches[:limit]

@app.route("/api/cities")
def search_cities():
    return jsonify(find_cities(request.args.get("q", ""), CITIES))


SOURCES_FILE = Path(__file__).parent.parent / "data" / "sources.json"

@app.route("/api/sources")
def get_sources():
    with open(SOURCES_FILE, encoding="utf-8") as f:
        general = json.load(f)
        return jsonify(build_sources(load_cars(), general))


BADGES_FILE = Path(__file__).parent.parent / "data" / "badges.json"

@app.route("/api/badges", methods=["POST"])
def get_badges():
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or not isinstance(body.get("spots"), list):
        return jsonify({"error": 'Expected JSON like {"spots": [{"carId": "..."}]}'}), 400
    if not all(isinstance(s, dict) for s in body["spots"]):
        return jsonify({"error": "Every spot must be an object"}), 400
    with open(BADGES_FILE, encoding="utf-8") as f:
        badges = json.load(f)
        return jsonify(check_badges(badges, load_cars(), body["spots"]))
     

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)