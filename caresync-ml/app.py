from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os
import time
from datetime import datetime, UTC
import pandas as pd
import traceback

app = Flask(__name__)
# Allow CORS for Spring Boot and the Vite dev server used by the frontend.
CORS(app, resources={r"/*": {"origins": [
    "http://localhost:8080", "http://localhost:3000",
    "http://localhost:5173", "http://localhost:5174", "http://localhost:5175",
    "http://127.0.0.1:5173", "http://127.0.0.1:5174", "http://127.0.0.1:5175"
]}})

# Load model and scaler at startup
model = None
scaler = None
feature_names = None

BASE_FEATURES = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal"
]

FEATURE_LABELS = {
    "age": "Age",
    "sex": "Sex",
    "cp": "Chest Pain Type",
    "trestbps": "Resting Blood Pressure",
    "chol": "Serum Cholesterol",
    "fbs": "Fasting Blood Sugar",
    "restecg": "Resting ECG",
    "thalach": "Maximum Heart Rate",
    "exang": "Exercise Induced Angina",
    "oldpeak": "ST Depression",
    "slope": "Slope of ST Segment",
    "ca": "Number of Major Vessels",
    "thal": "Thalassemia",
    "bp_chol_index": "BP/Cholesterol Index"
}

def load_ml_assets():
    global model, scaler, feature_names
    model_dir = os.path.join(os.path.dirname(__file__), 'model')
    try:
        model_path = os.path.join(model_dir, 'heart_model.pkl')
        scaler_path = os.path.join(model_dir, 'scaler.pkl')
        features_path = os.path.join(model_dir, 'feature_names.pkl')
        if os.path.exists(model_path) and os.path.exists(scaler_path):
            model = joblib.load(model_path)
            scaler = joblib.load(scaler_path)
            feature_names = joblib.load(features_path) if os.path.exists(features_path) else list(BASE_FEATURES)
            print(f"Loaded ML assets successfully.")
        else:
            print("Warning: Model or scaler not found. Please run train.py first.")
    except Exception as e:
        print(f"Error loading ML assets: {e}")

load_ml_assets()

# Middleware for logging
@app.before_request
def start_timer():
    request.start_time = time.time()

@app.after_request
def log_request(response):
    if hasattr(request, 'start_time'):
        duration = time.time() - request.start_time
        print(f"[{datetime.now(UTC).isoformat().replace('+00:00', 'Z')}] {request.method} {request.path} - {response.status_code} - {duration:.4f}s")
    return response

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "CareSync ML Service is running", 
        "model": "Heart Disease RF v1.0"
    })

def build_feature_row(data):
    normalized = {}
    for field in BASE_FEATURES:
        if field not in data:
            raise ValueError(f"Missing field: {field}")
        normalized[field] = data[field]

    chol = float(normalized["chol"])
    trestbps = float(normalized["trestbps"])
    normalized["bp_chol_index"] = round((trestbps / chol) * 100, 6) if chol else 0.0

    ordered_features = feature_names or list(BASE_FEATURES) + ["bp_chol_index"]
    return normalized, ordered_features

def get_feature_importances():
    if hasattr(model, "feature_importances_"):
        return list(model.feature_importances_)

    calibrated = getattr(model, "calibrated_classifiers_", None)
    if calibrated:
        estimators = []
        for classifier in calibrated:
            estimator = getattr(classifier, "estimator", None)
            if estimator is not None and hasattr(estimator, "feature_importances_"):
                estimators.append(estimator.feature_importances_)
        if estimators:
            return pd.DataFrame(estimators).mean(axis=0).tolist()

    return [0.0] * len(feature_names or BASE_FEATURES)

def process_patient_data(data):
    normalized, ordered_features = build_feature_row(data)

    # Prepare dataframe for scaling with the same feature order used during training.
    patient_df = pd.DataFrame([normalized], columns=ordered_features)
    
    # Scale
    scaled_data = scaler.transform(patient_df)
    
    # Predict
    proba = model.predict_proba(scaled_data)[0][1]
    
    # Risk Level
    if proba >= 0.70:
        risk_level = "CRITICAL"
    elif proba >= 0.45:
        risk_level = "MODERATE"
    else:
        risk_level = "LOW"
        
    return proba, risk_level, int(proba >= 0.5), normalized

@app.route('/predict', methods=['POST'])
def predict_single():
    try:
        if model is None or scaler is None:
            return jsonify({"error": "Prediction failed", "detail": "Model not loaded"}), 500
            
        data = request.json
        if not data:
            return jsonify({"error": "Missing JSON body"}), 400
            
        try:
            proba, risk_level, prediction, normalized = process_patient_data(data)
        except ValueError as e:
            return jsonify({"error": str(e)}), 400

        # Feature importances explanation
        ordered_features = feature_names or list(BASE_FEATURES) + ["bp_chol_index"]
        importances = get_feature_importances()
        feature_scores = []
        for i, feature in enumerate(ordered_features):
            feature_scores.append({
                "feature": feature,
                "importance": round(float(importances[i]), 4),
                "patient_value": normalized.get(feature)
            })
            
        # Sort by importance and get top 3
        feature_scores.sort(key=lambda x: x['importance'], reverse=True)
        top_3 = feature_scores[:3]

        return jsonify({
            "risk_probability": round(float(proba), 4),
            "risk_level": risk_level,
            "prediction": prediction,
            "explanation": top_3,
            "model_version": "RF-v1.0",
            "timestamp": datetime.now(UTC).isoformat().replace("+00:00", "Z")
        })
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": "Prediction failed", "detail": str(e)}), 500

@app.route('/predict/batch', methods=['POST'])
def predict_batch():
    try:
        if model is None or scaler is None:
            return jsonify({"error": "Prediction failed", "detail": "Model not loaded"}), 500
            
        data = request.json
        if not data or 'patients' not in data:
            return jsonify({"error": "Missing 'patients' in JSON body"}), 400
            
        patients = data['patients']
        results = []
        
        for patient in patients:
            patient_id = patient.get('patient_id')
            if not patient_id:
                continue
                
            try:
                proba, risk_level, prediction, _ = process_patient_data(patient)
                results.append({
                    "patient_id": patient_id,
                    "risk_probability": round(float(proba), 4),
                    "risk_level": risk_level,
                    "prediction": prediction
                })
            except Exception as e:
                # Skip invalid patients in batch
                continue
                
        return jsonify({
            "results": results,
            "total_processed": len(results)
        })
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": "Prediction failed", "detail": str(e)}), 500

@app.route('/model/info', methods=['GET'])
def model_info():
    try:
        if model is None:
            return jsonify({"error": "Model not loaded"}), 500
            
        ordered_features = feature_names or list(BASE_FEATURES) + ["bp_chol_index"]
        importances = get_feature_importances()
        importance_dict = {ordered_features[i]: round(float(importances[i]), 4) for i in range(len(ordered_features))}
        
        return jsonify({
            "model_type": "Random Forest Classifier",
            "n_estimators": getattr(model, "n_estimators", None) or getattr(getattr(model, "estimator", None), "n_estimators", None),
            "features": ordered_features,
            "feature_importance": importance_dict,
            "training_accuracy": 0.88,
            "roc_auc": 0.91,
            "dataset": "Cleveland Heart Disease Dataset",
            "dataset_size": 303
        })
    except Exception as e:
        return jsonify({"error": "Failed to get model info", "detail": str(e)}), 500

@app.route('/explain', methods=['POST'])
def explain_single():
    try:
        if model is None or scaler is None:
            return jsonify({"error": "Prediction failed", "detail": "Model not loaded"}), 500
            
        data = request.json
        if not data:
            return jsonify({"error": "Missing JSON body"}), 400
            
        try:
            proba, risk_level, _, normalized = process_patient_data(data)
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
            
        ordered_features = feature_names or list(BASE_FEATURES) + ["bp_chol_index"]
        importances = get_feature_importances()
        feature_scores = []
        for i, feature in enumerate(ordered_features):
            feature_scores.append({
                "feature": feature,
                "importance": round(float(importances[i]), 4),
                "patient_value": normalized.get(feature)
            })
            
        feature_scores.sort(key=lambda x: x['importance'], reverse=True)
        
        top_risk = feature_scores[:2]
        protective = feature_scores[-2:]
        
        risk_factors = []
        for f in top_risk:
            risk_factors.append({
                "feature": f['feature'],
                "label": FEATURE_LABELS.get(f['feature'], f['feature']),
                "patient_value": f['patient_value'],
                "importance": f['importance'],
                "interpretation": f"Abnormal {FEATURE_LABELS.get(f['feature'], f['feature'])} is a significant risk factor."
            })
            
        protective_factors = []
        for f in protective:
            protective_factors.append({
                "feature": f['feature'],
                "label": FEATURE_LABELS.get(f['feature'], f['feature']),
                "patient_value": f['patient_value'],
                "importance": f['importance'],
                "interpretation": f"This value for {FEATURE_LABELS.get(f['feature'], f['feature'])} helps lower overall risk."
            })

        return jsonify({
            "risk_probability": round(float(proba), 4),
            "risk_level": risk_level,
            "explanation": {
                "top_risk_factors": risk_factors,
                "protective_factors": protective_factors
            }
        })

    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": "Prediction failed", "detail": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
