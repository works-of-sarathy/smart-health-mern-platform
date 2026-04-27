import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score
import joblib

print("📂 Loading dataset...")
df = pd.read_csv("diabetes_prediction_dataset.csv")

print(f"   Shape: {df.shape}")
print(f"   Diabetes positive: {df['diabetes'].sum()} ({df['diabetes'].mean()*100:.1f}%)")

# ── Clean ─────────────────────────────────────────────────────────────────────
df = df.dropna()

# Normalise gender casing
df["gender"] = df["gender"].str.strip().str.capitalize()

# Remove rare "Other" gender rows (tiny count, causes encoding issues)
df = df[df["gender"].isin(["Male", "Female"])]

# Normalise smoking history
df["smoking_history"] = df["smoking_history"].str.strip().str.lower()

# ── One-hot encode categoricals ───────────────────────────────────────────────
df = pd.get_dummies(df, columns=["gender", "smoking_history"])

# ── Features / Target ─────────────────────────────────────────────────────────
X = df.drop(columns=["diabetes"])
y = df["diabetes"]

print(f"\n📊 Features: {X.shape[1]} columns")

# ── Train/Test split ──────────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# ── Scale ─────────────────────────────────────────────────────────────────────
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled  = scaler.transform(X_test)

# ── Train model ───────────────────────────────────────────────────────────────
print("\n🤖 Training RandomForestClassifier...")
model = RandomForestClassifier(
    n_estimators=200,
    max_depth=12,
    min_samples_split=5,
    class_weight="balanced",   # handles class imbalance
    random_state=42,
    n_jobs=-1,
)
model.fit(X_train_scaled, y_train)

# ── Evaluate ──────────────────────────────────────────────────────────────────
y_pred      = model.predict(X_test_scaled)
y_prob      = model.predict_proba(X_test_scaled)[:, 1]
auc         = roc_auc_score(y_test, y_prob)

print("\n📈 Evaluation Results:")
print(classification_report(y_test, y_pred))
print(f"   ROC-AUC Score: {auc:.4f}")

# ── Save artifacts ────────────────────────────────────────────────────────────
joblib.dump(model,          "diabetes_model.pkl")
joblib.dump(scaler,         "scaler.pkl")
joblib.dump(list(X.columns),"columns.pkl")

print("\n✅ Saved: diabetes_model.pkl, scaler.pkl, columns.pkl")
print("🚀 Now run: python app.py")