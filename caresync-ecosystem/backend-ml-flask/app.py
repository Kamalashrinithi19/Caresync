from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import joblib
import os

app = Flask(__name__)
frontend_origins = [
    origin.strip()
    for origin in os.environ.get(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]
CORS(app, resources={r"/api/*": {"origins": frontend_origins}, r"/static/*": {"origins": frontend_origins}})

HEART_MODEL_PATH = 'model/heart_model.pkl'
LEGACY_MODEL_PATH = 'model/model.pkl'
HEART_FEATURES_PATH = 'model/heart_features.pkl'

def load_model():
    if os.path.exists(HEART_MODEL_PATH):
        model = joblib.load(HEART_MODEL_PATH)
        features = joblib.load(HEART_FEATURES_PATH) if os.path.exists(HEART_FEATURES_PATH) else [
            "age", "sex", "cp", "trestbps", "chol", "fbs", "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal"
        ]
        return model, features, "heart"
    if os.path.exists(LEGACY_MODEL_PATH):
        return joblib.load(LEGACY_MODEL_PATH), None, "legacy"
    print("Model file not found. Run train_heart_model.py first.")
    return None, None, None

model, heart_features, model_type = load_model()

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'model_type': model_type
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({'error': 'Prediction model not loaded'}), 500
    
    try:
        data = request.get_json()
        if model_type == "heart":
            payload = {k: data.get(k, 0) for k in heart_features}
            if "bp_chol_index" in heart_features:
                payload["bp_chol_index"] = data.get("trestbps", 0) * data.get("chol", 0) / 100.0
            features_df = pd.DataFrame([payload])[heart_features]
            prediction_prob = float(model.predict_proba(features_df)[0][1])
            predicted_label = int(model.predict(features_df)[0])
            explanation = {}
            if hasattr(model, "named_steps") and "model" in model.named_steps and hasattr(model.named_steps["model"], "feature_importances_"):
                importances = model.named_steps["model"].feature_importances_
                ranked = sorted(
                    [{"feature": f, "importance": float(i)} for f, i in zip(heart_features[: len(importances)], importances)],
                    key=lambda x: x["importance"],
                    reverse=True
                )[:5]
                explanation = {"topFeatures": ranked}
        else:
            features = [
                data.get('pregnancies', 0),
                data.get('glucose', 100),
                data.get('bloodPressure', 70),
                data.get('skinThickness', 20),
                data.get('insulin', 80),
                data.get('bmi', 25.0),
                data.get('dpf', 0.5),
                data.get('age', 30)
            ]
            prediction_prob = float(model.predict_proba([features])[0][1])
            predicted_label = int(model.predict([features])[0])
            explanation = {}
        
        risk_int = 0
        risk_level = "Normal"
        if prediction_prob > 0.7:
            risk_int = 2
            risk_level = "CRITICAL"
        elif prediction_prob > 0.3:
            risk_int = 1
            risk_level = "MODERATE"
        else:
            risk_level = "LOW"
            
        return jsonify({
            'risk_probability': float(prediction_prob),
            'risk_level': risk_level,
            'risk_int': risk_int,
            'riskProbability': float(prediction_prob),
            'riskLevel': risk_level,
            'prediction': predicted_label,
            'explanation': explanation
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/analytics/summary', methods=['GET'])
def get_analytics_summary():
    summary_path = os.path.join('static', 'analytics', 'summary_metrics.json')
    if not os.path.exists(summary_path):
        return jsonify({'error': 'Summary metrics not found'}), 404
    
    with open(summary_path, 'r') as f:
        import json
        return jsonify(json.load(f))

# Explicitly serve static analytics
@app.route('/static/analytics/<path:filename>')
def serve_analytics(filename):
    return send_from_directory('static/analytics', filename)

if __name__ == '__main__':
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")))
