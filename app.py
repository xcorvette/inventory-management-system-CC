from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path
import json

app = Flask(__name__, static_folder="static")
DATA_DIR = Path(__file__).parent / "data"

DEFAULT_DATA = {
    "products": [
        {"id": 1, "name": "Wireless Mouse", "category_id": 1, "supplier_id": 1, "price": 125000, "stock": 25},
        {"id": 2, "name": "Mechanical Keyboard", "category_id": 1, "supplier_id": 2, "price": 450000, "stock": 12},
        {"id": 3, "name": "Notebook A5", "category_id": 2, "supplier_id": 3, "price": 18000, "stock": 40}
    ],
    "categories": [
        {"id": 1, "name": "Electronics"},
        {"id": 2, "name": "Stationery"}
    ],
    "suppliers": [
        {"id": 1, "name": "TechCorp", "email": "techcorp@example.com"},
        {"id": 2, "name": "GadgetHub", "email": "gadgethub@example.com"},
        {"id": 3, "name": "PaperPlus", "email": "paperplus@example.com"}
    ]
}

def load_data(entity):
    path = DATA_DIR / f"{entity}.json"
    if not path.exists():
        path.write_text(json.dumps(DEFAULT_DATA[entity], indent=2), encoding="utf-8")
    return json.loads(path.read_text(encoding="utf-8"))

def save_data(entity, records):
    path = DATA_DIR / f"{entity}.json"
    path.write_text(json.dumps(records, indent=2), encoding="utf-8")

def next_id(records):
    return max((item["id"] for item in records), default=0) + 1

@app.get("/")
def home():
    return send_from_directory("static", "index.html")

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "message": "Inventory API is running"})

@app.get("/api/<entity>")
def list_records(entity):
    if entity not in DEFAULT_DATA:
        return jsonify({"error": "Entity tidak ditemukan"}), 404
    records = load_data(entity)
    return jsonify(records)

@app.post("/api/<entity>")
def create_record(entity):
    if entity not in DEFAULT_DATA:
        return jsonify({"error": "Entity tidak ditemukan"}), 404
    payload = request.get_json(silent=True) or {}
    required = {
        "products": ["name", "category_id", "supplier_id", "price", "stock"],
        "categories": ["name"],
        "suppliers": ["name", "email"]
    }[entity]
    missing = [field for field in required if payload.get(field) in (None, "")]
    if missing:
        return jsonify({"error": "Field wajib belum diisi", "fields": missing}), 400
    records = load_data(entity)
    payload["id"] = next_id(records)
    records.append(payload)
    save_data(entity, records)
    return jsonify(payload), 201

@app.put("/api/<entity>/<int:record_id>")
def update_record(entity, record_id):
    if entity not in DEFAULT_DATA:
        return jsonify({"error": "Entity tidak ditemukan"}), 404
    payload = request.get_json(silent=True) or {}
    records = load_data(entity)
    for index, record in enumerate(records):
        if record["id"] == record_id:
            updated = {**record, **payload, "id": record_id}
            records[index] = updated
            save_data(entity, records)
            return jsonify(updated)
    return jsonify({"error": "Data tidak ditemukan"}), 404

@app.delete("/api/<entity>/<int:record_id>")
def delete_record(entity, record_id):
    if entity not in DEFAULT_DATA:
        return jsonify({"error": "Entity tidak ditemukan"}), 404
    records = load_data(entity)
    filtered = [record for record in records if record["id"] != record_id]
    if len(filtered) == len(records):
        return jsonify({"error": "Data tidak ditemukan"}), 404
    save_data(entity, filtered)
    return jsonify({"message": "Data berhasil dihapus"})

if __name__ == "__main__":
    for entity in DEFAULT_DATA:
        load_data(entity)
    app.run(host="127.0.0.1", port=5000, debug=True)
