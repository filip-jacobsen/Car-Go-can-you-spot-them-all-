import json
from pathlib import Path
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# Load car data from JSON file
def load_cars():
    with open(Path("data/cars.json")) as f:
        return json.load(f)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/cars")
def get_cars():
    return jsonify(load_cars())


if __name__ == "__main__":
    app.run(debug=True)

