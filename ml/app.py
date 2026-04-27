from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import os

app = Flask(__name__)

# Allow requests from Express backend and Vite dev server
CORS(app, origins=[
    os.getenv("CLIENT_URL", "http://localhost:5173"),
    os.getenv("SERVER_URL", "http://localhost:5001"),
    "*",  # remove in strict production
])

# ── Load model artifacts ──────────────────────────────────────────────────────
try:
    model   = joblib.load("diabetes_model.pkl")
    scaler  = joblib.load("scaler.pkl")
    columns = joblib.load("columns.pkl")
    print("✅ Model artifacts loaded successfully")
except Exception as e:
    print(f"❌ Failed to load model artifacts: {e}")
    model = scaler = columns = None

# Lower threshold = higher sensitivity (catches more at-risk cases)
THRESHOLD = float(os.getenv("PREDICT_THRESHOLD", "0.2"))

REQUIRED_FIELDS = [
    "age", "hypertension", "heart_disease",
    "bmi", "HbA1c_level", "blood_glucose_level",
    "gender", "smoking_history"
]

VALID_GENDERS  = ["male", "female", "other"]
VALID_SMOKING  = ["never", "former", "current", "not current", "ever", "no info"]


# ── Routes ────────────────────────────────────────────────────────────────────

@app.route("/")
def home():
    return jsonify({
        "message": "SmartHealth ML Service is running",
        "status":  "ready" if model else "model_not_loaded",
        "threshold": THRESHOLD,
    })


@app.route("/health")
def health():
    return jsonify({"status": "ok", "model_loaded": model is not None})


@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return jsonify({"error": "ML model not loaded. Check server logs."}), 503

    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be valid JSON"}), 400

    # ── Validate required fields ──────────────────────────────────────────────
    for field in REQUIRED_FIELDS:
        if field not in data:
            return jsonify({"error": f"Missing required field: '{field}'"}), 400

    try:
        age                  = float(data["age"])
        hypertension         = int(data["hypertension"])
        heart_disease        = int(data["heart_disease"])
        bmi                  = float(data["bmi"])
        HbA1c_level          = float(data["HbA1c_level"])
        blood_glucose_level  = float(data["blood_glucose_level"])
        gender_raw           = str(data["gender"]).strip()
        smoking_raw          = str(data["smoking_history"]).strip()
    except (ValueError, TypeError) as e:
        return jsonify({"error": f"Invalid field value: {e}"}), 400

    # ── Basic range validation ────────────────────────────────────────────────
    if not (1 <= age <= 120):
        return jsonify({"error": "Age must be between 1 and 120"}), 400
    if not (10 <= bmi <= 70):
        return jsonify({"error": "BMI must be between 10 and 70"}), 400
    if not (0 <= blood_glucose_level <= 600):
        return jsonify({"error": "Blood glucose must be between 0 and 600 mg/dL"}), 400
    if not (3 <= HbA1c_level <= 20):
        return jsonify({"error": "HbA1c must be between 3 and 20 %"}), 400

    # ── Build one-hot encoded input ───────────────────────────────────────────
    input_data = dict.fromkeys(columns, 0)
    input_data.update({
        "age":                 age,
        "hypertension":        hypertension,
        "heart_disease":       heart_disease,
        "bmi":                 bmi,
        "HbA1c_level":         HbA1c_level,
        "blood_glucose_level": blood_glucose_level,
    })

    # Case-insensitive one-hot encoding for gender
    gender_col = next((
        col for col in [
            f"gender_{gender_raw}",
            f"gender_{gender_raw.capitalize()}",
            f"gender_{gender_raw.lower()}",
            f"gender_{gender_raw.upper()}",
        ] if col in columns
    ), None)

    # Case-insensitive one-hot encoding for smoking history
    smoke_col = next((
        col for col in [
            f"smoking_history_{smoking_raw}",
            f"smoking_history_{smoking_raw.lower()}",
            f"smoking_history_{smoking_raw.capitalize()}",
        ] if col in columns
    ), None)

    if not gender_col:
        return jsonify({
            "error": f"Invalid gender value: '{gender_raw}'. Valid: {VALID_GENDERS}"
        }), 400

    if not smoke_col:
        return jsonify({
            "error": f"Invalid smoking_history: '{smoking_raw}'. Valid: {VALID_SMOKING}"
        }), 400

    input_data[gender_col] = 1
    input_data[smoke_col]  = 1

    # ── Scale and predict ─────────────────────────────────────────────────────
    df       = pd.DataFrame([input_data])[columns]   # enforce column order
    features = scaler.transform(df)
    prob     = float(model.predict_proba(features)[0][1])
    result   = 1 if prob > THRESHOLD else 0

    return jsonify({
        "prediction":       result,
        "risk_probability": round(prob, 4),
        "risk_level":       "High" if prob > 0.6 else "Moderate" if prob > 0.3 else "Low",
        "threshold_used":   THRESHOLD,
    })


# ── Run ───────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    port  = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_ENV", "production") != "production"
    app.run(host="0.0.0.0", port=port, debug=debug)