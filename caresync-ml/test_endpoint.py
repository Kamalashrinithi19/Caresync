import requests
import json
import os

URL = os.environ.get('ML_URL', 'http://localhost:5000/predict')

sample = {
    "age": 58, "sex": 1, "cp": 2, "trestbps": 140, "chol": 211, "fbs": 0,
    "restecg": 1, "thalach": 165, "exang": 0, "oldpeak": 1.0, "slope": 2, "ca": 0, "thal": 3
}

def main():
    r = requests.post(URL, json=sample, timeout=5)
    print(r.status_code, r.json())

if __name__ == '__main__':
    main()

