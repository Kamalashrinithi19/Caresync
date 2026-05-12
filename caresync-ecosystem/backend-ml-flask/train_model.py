import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib
import os

def train():
    # Correct path to dataset in monorepo
    dataset_path = os.path.join('..', 'dataset', 'diabetes.csv')
    
    if not os.path.exists(dataset_path):
        print(f"Dataset not found at {dataset_path}")
        return

    # Load dataset
    df = pd.read_csv(dataset_path)
    
    # Handle missing values as requested (imputing zeros with median where biological 0 is impossible)
    cols_to_fix = ['Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI']
    for col in cols_to_fix:
        df[col] = df[col].replace(0, df[col].median())

    # Features and Target
    X = df.drop('Outcome', axis=1)
    y = df['Outcome']

    # Train Random Forest (Scale invariant as discussed)
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)

    # Save the model
    joblib.dump(model, 'model.pkl')
    print("Model trained and saved as model.pkl")

if __name__ == '__main__':
    train()
