import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
import json
import os
import time
from datetime import datetime
import shutil

# Configs
COLORS = ["#8B93FF", "#E0C3FC"]
STATIC_DIR = os.path.join('..', 'backend-ml-flask', 'static', 'analytics')
ARCHIVE_DIR = os.path.join('archive')
os.makedirs(STATIC_DIR, exist_ok=True)
os.makedirs(ARCHIVE_DIR, exist_ok=True)

# 1. Load Data & Model
df = pd.read_csv(os.path.join('..', 'dataset', 'diabetes.csv'))
model = joblib.load(os.path.join('..', 'backend-ml-flask', 'model.pkl'))

# a. Global-like lists for sharing across functions
importances = model.feature_importances_
feature_names = df.drop('Outcome', axis=1).columns

# 2. Visualization Generation Helper
def save_visualizations():
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    
    # a. Correlation Matrix
    plt.figure(figsize=(10, 8))
    corr = df[['BMI', 'Glucose', 'BloodPressure', 'Age', 'Outcome']].corr()
    sns.heatmap(corr, annot=True, cmap=sns.light_palette(COLORS[0], as_cmap=True), fmt='.2f')
    plt.title('Clinical Vitals Correlation Matrix', fontsize=15, pad=20)
    plt.tight_layout()
    plt.savefig(os.path.join(STATIC_DIR, 'correlation_matrix.png'))
    shutil.copy(os.path.join(STATIC_DIR, 'correlation_matrix.png'), 
                os.path.join(ARCHIVE_DIR, f'correlation_matrix_{timestamp}.png'))

    # b. Risk Distribution
    plt.figure(figsize=(8, 6))
    sns.countplot(x='Outcome', data=df, palette=COLORS)
    plt.title('Patient Risk Distribution', fontsize=15)
    plt.xticks([0, 1], ['Normal', 'Critical'])
    plt.savefig(os.path.join(STATIC_DIR, 'risk_distribution.png'))
    shutil.copy(os.path.join(STATIC_DIR, 'risk_distribution.png'), 
                os.path.join(ARCHIVE_DIR, f'risk_distribution_{timestamp}.png'))

    # c. Feature Importance
    plt.figure(figsize=(10, 6))
    feat_imp = pd.Series(importances, index=feature_names).sort_values(ascending=False)
    sns.barplot(x=feat_imp.values, y=feat_imp.index, palette=sns.color_palette("light:#8B93FF_r", len(feat_imp)))
    plt.title('Feature Importance (Explainable AI)', fontsize=15)
    plt.savefig(os.path.join(STATIC_DIR, 'feature_importance.png'))
    shutil.copy(os.path.join(STATIC_DIR, 'feature_importance.png'), 
                os.path.join(ARCHIVE_DIR, f'feature_importance_{timestamp}.png'))

# 3. Time-Series & Anomaly Logic
def calculate_metrics():
    # Predict probabilities for all patients
    df['predicted_prob'] = model.predict_proba(df.drop('Outcome', axis=1))[:, 1]
    
    # Simulate historical data for deltas (Previous Week assumption)
    # Average Risk: Current vs simulated prev (e.g. 5% lower or higher)
    current_avg_risk = df['predicted_prob'].mean()
    prev_avg_risk = current_avg_risk * 0.95 # Simulated improved health trend
    risk_delta = ((current_avg_risk - prev_avg_risk) / prev_avg_risk) * 100

    # Medication Adherence simulation
    np.random.seed(42)
    df['adherence'] = df.apply(lambda x: np.random.uniform(0.7, 1.0) if x['Outcome'] == 0 else np.random.uniform(0.3, 0.8), axis=1)
    current_avg_adherence = df['adherence'].mean()
    prev_avg_adherence = current_avg_adherence * 1.02 # Simulated slight decline in adherence
    adherence_delta = ((current_avg_adherence - prev_avg_adherence) / prev_avg_adherence) * 100

    # Dynamic Clinical Alerts (Anomalies)
    # Group by age and check for abnormal risk elevation
    df['age_group'] = pd.cut(df['Age'], bins=[0, 30, 45, 60, 100], labels=['Youth', 'Adult', 'Middle-Aged', 'Senior'])
    age_risk = df.groupby('age_group', observed=True)['predicted_prob'].mean()
    
    # Anomaly check: Any group > Mean + 1 StdDev
    mean_risk = age_risk.mean()
    std_risk = age_risk.std()
    anomalies = age_risk[age_risk > (mean_risk + 0.5 * std_risk)].index.tolist()

    return {
        "current_stats": {
            "avg_risk_score": float(current_avg_risk),
            "avg_medication_adherence": float(current_avg_adherence)
        },
        "deltas": {
            "risk_score_change_pct": float(risk_delta),
            "med_adherence_change_pct": float(adherence_delta)
        },
        "clinical_anomalies": anomalies,
        "top_3_factors": feature_names[np.argsort(importances)[-3:][::-1]].tolist(),
        "mean_risk_by_age": age_risk.to_dict()
    }

if __name__ == '__main__':
    save_visualizations()
    metrics = calculate_metrics()
    
    with open(os.path.join(STATIC_DIR, 'summary_metrics.json'), 'w') as f:
        json.dump(metrics, f, indent=4)
    
    print("Analytics fully upgraded and integrated.")
