import json
import os
import warnings
from dataclasses import asdict, dataclass

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, AdaBoostClassifier
from sklearn.feature_selection import SelectKBest, f_classif, RFE
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score, classification_report
from sklearn.model_selection import StratifiedKFold, cross_validate, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings('ignore')

HEART_FEATURES = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal"
]

@dataclass
class ModelResult:
    name: str
    cv_accuracy: float
    cv_f1: float
    cv_auc: float
    test_accuracy: float
    test_f1: float
    test_auc: float
    generalization_gap: float

def _resolve_dataset() -> str:
    candidates = [
        os.path.join("..", "dataset", "heart.csv"),
        os.path.join("dataset", "heart.csv"),
        "heart.csv",
        "caresync-ecosystem/dataset/heart.csv",
        "../../caresync-ml/data/heart.csv",
        "../../../caresync-ml/data/heart.csv"
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    raise FileNotFoundError("heart.csv not found.")

def _add_noise(X, noise_level=0.01):
    """Add Gaussian noise to continuous features to improve robustness."""
    X_noisy = X.copy()
    continuous_cols = ["age", "trestbps", "chol", "thalach", "oldpeak"]
    for col in continuous_cols:
        if col in X_noisy.columns:
            noise = np.random.normal(0, noise_level * X_noisy[col].std(), X_noisy.shape[0])
            X_noisy[col] = X_noisy[col] + noise
    return X_noisy

def train():
    dataset_path = _resolve_dataset()
    df = pd.read_csv(dataset_path)
    
    X = df[HEART_FEATURES].copy()
    y = df["target"].astype(int)

    # Inject slight noise to training data to prevent overfitting
    X_train_orig, X_test, y_train_orig, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    X_train = _add_noise(X_train_orig)
    y_train = y_train_orig

    models = {
        "logistic_regression": LogisticRegression(max_iter=3000, C=0.5, random_state=42),
        "random_forest": RandomForestClassifier(
            n_estimators=500, max_depth=8, min_samples_leaf=4, max_features='sqrt', random_state=42
        ),
        "gradient_boosting": GradientBoostingClassifier(
            n_estimators=200, learning_rate=0.05, max_depth=4, subsample=0.8, random_state=42
        ),
        "svm": SVC(probability=True, kernel='rbf', C=1.0, random_state=42),
        "adaboost": AdaBoostClassifier(n_estimators=100, random_state=42)
    }

    kfold = StratifiedKFold(n_splits=10, shuffle=True, random_state=42)
    results = []
    trained = {}

    for name, estimator in models.items():
        pipeline = Pipeline([
            ("scale", StandardScaler()),
            ("select", SelectKBest(score_func=f_classif, k=10)),
            ("model", estimator),
        ])
        
        scores = cross_validate(
            pipeline, X_train, y_train, cv=kfold,
            scoring={"accuracy": "accuracy", "f1": "f1", "auc": "roc_auc"},
            n_jobs=-1
        )
        
        pipeline.fit(X_train, y_train)
        pred = pipeline.predict(X_test)
        prob = pipeline.predict_proba(X_test)[:, 1]

        result = ModelResult(
            name=name,
            cv_accuracy=float(np.mean(scores["test_accuracy"])),
            cv_f1=float(np.mean(scores["test_f1"])),
            cv_auc=float(np.mean(scores["test_auc"])),
            test_accuracy=float(accuracy_score(y_test, pred)),
            test_f1=float(f1_score(y_test, pred)),
            test_auc=float(roc_auc_score(y_test, prob)),
            generalization_gap=float(abs(np.mean(scores["test_accuracy"]) - accuracy_score(y_test, pred))),
        )
        results.append(result)
        trained[name] = pipeline

    # Select best model based on AUC and low generalization gap
    best = sorted(results, key=lambda r: (r.cv_auc, -r.generalization_gap), reverse=True)[0]
    best_model = trained[best.name]

    print(f"--- Training Summary ---")
    print(f"Best Model: {best.name}")
    print(f"CV AUC: {best.cv_auc:.4f}, Test AUC: {best.test_auc:.4f}")
    print(f"Test Accuracy: {best.test_accuracy:.4f}, F1: {best.test_f1:.4f}")
    
    # Save artifacts
    artifacts_dir = "model"
    if not os.path.exists(artifacts_dir):
        os.makedirs(artifacts_dir)
        
    joblib.dump(best_model, os.path.join(artifacts_dir, "heart_model.pkl"))
    joblib.dump(HEART_FEATURES, os.path.join(artifacts_dir, "heart_features.pkl"))
    
    with open(os.path.join(artifacts_dir, "heart_model_metrics.json"), "w") as f:
        json.dump({"best_model": best.name, "results": [asdict(r) for r in results]}, f, indent=2)

if __name__ == "__main__":
    train()
