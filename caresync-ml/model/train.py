import pandas as pd
import numpy as np
import os
from sklearn.model_selection import StratifiedKFold, GridSearchCV, train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.decomposition import PCA
from sklearn.metrics import accuracy_score, classification_report, roc_auc_score, f1_score
import joblib

def train_model():
    # 1. Load data/heart.csv
    data_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', 'heart.csv')
    try:
        df = pd.read_csv(data_path)
    except FileNotFoundError:
        print(f"Error: Dataset not found at {data_path}")
        print("Please download heart.csv and place it in the 'data' directory.")
        return

    # 2. Basic audit and feature engineering
    df = df.drop_duplicates()
    if df.isnull().sum().any():
        df = df.fillna(df.median(numeric_only=True))
    if 'trestbps' in df.columns and 'chol' in df.columns:
        df['bp_chol_index'] = (df['trestbps'] / df['chol']) * 100
    y = df['target']
    X = df.drop(columns=['target'])

    # 3. Preprocessing
    # Handle missing values (replace with column median)
    X = X.fillna(X.median())

    # Apply StandardScaler
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    feature_names = list(X.columns)
    
    # Ensure model directory exists
    model_dir = os.path.dirname(__file__)
    os.makedirs(model_dir, exist_ok=True)

    # Save the scaler
    scaler_path = os.path.join(model_dir, 'scaler.pkl')
    joblib.dump(scaler, scaler_path)

    # 3b. PCA for visualization (not used for training)
    pca = PCA(n_components=2, random_state=42)
    _ = pca.fit_transform(X_scaled)

    # 4. Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, stratify=y, random_state=42
    )

    # 5. Grid search for RandomForest
    param_grid = {
        'n_estimators': [150, 200, 300],
        'max_depth': [8, 10, 12],
        'min_samples_split': [2, 5, 10],
    }
    base_rf = RandomForestClassifier(class_weight='balanced', random_state=42)
    grid = GridSearchCV(base_rf, param_grid, cv=3, scoring='roc_auc', n_jobs=-1)
    grid.fit(X_train, y_train)
    best_rf = grid.best_estimator_

    # 5b. Calibrate
    model = CalibratedClassifierCV(best_rf, method='isotonic', cv=3)
    model.fit(X_train, y_train)

    # 6. Cross-validated metrics
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    accs, rocs, f1s = [], [], []
    for train_idx, val_idx in skf.split(X_scaled, y):
        X_tr, X_val = X_scaled[train_idx], X_scaled[val_idx]
        y_tr, y_val = y.iloc[train_idx], y.iloc[val_idx]
        m = CalibratedClassifierCV(best_rf, method='isotonic', cv=3)
        m.fit(X_tr, y_tr)
        proba = m.predict_proba(X_val)[:, 1]
        pred = (proba >= 0.5).astype(int)
        accs.append(accuracy_score(y_val, pred))
        rocs.append(roc_auc_score(y_val, proba))
        f1s.append(f1_score(y_val, pred))
    print('CV Accuracy:', [round(a, 4) for a in accs])
    print('CV ROC-AUC:', [round(r, 4) for r in rocs])
    print('CV F1:', [round(f, 4) for f in f1s])

    # 7. Save artifacts
    model_path = os.path.join(model_dir, 'heart_model.pkl')
    scaler_path = os.path.join(model_dir, 'scaler.pkl')
    feature_path = os.path.join(model_dir, 'feature_names.pkl')
    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)
    joblib.dump(feature_names, feature_path)

    print("\nArtifacts saved:", model_path, scaler_path, feature_path)

if __name__ == "__main__":
    train_model()
