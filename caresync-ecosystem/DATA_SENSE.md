# CareSync: Data Sense & Clinical Intelligence

This document provides the theoretical foundation for the statistical and machine learning methodologies implemented in the CareSync ecosystem.

## 1. Pearson Correlation Coefficient
We use the **Pearson Correlation Coefficient (r)** to analyze the relationships between patient vitals. It measures the linear correlation between two variables, returning a value between -1 and +1.

### Mathematical Formula:
$$r = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum (x_i - \bar{x})^2 \sum (y_i - \bar{y})^2}}$$

- **+1**: Perfect positive correlation (e.g., as Glucose rises, Risk rises).
- **0**: No linear correlation.
- **-1**: Perfect negative correlation (e.g., as Adherence rises, Risk falls).

In our **Correlation Matrix**, this helps clinicians identify hidden comorbid indicators (e.g., the relationship between BMI and Glucose levels).

## 2. Feature Importance (Explainable AI)
The CareSync 'Clinical Intelligence' layer is powered by a **Random Forest Classifier**. To ensure our AI is not a "black box," we extract **Feature Importances** to explain clinical decisions.

### How it Works:
1. **Gini Importance**: We calculate the "Gini impurity" reduction for each node in the decision trees.
2. **Clinical Weight**: If a specific feature (like **Glucose**) is consistently used to effectively split patients into "Normal" vs. "Critical" categories across 100+ trees, it receives a higher Importance Score.
3. **Clinical Interpretation**: By visualizing these scores, clinicians can understand that while 8 factors are considered, the AI prioritizes high-impact vitals (Glucose/BMI) for the final risk assessment.

## 3. Anomaly Detection
We implement a dynamic anomaly engine that calculates the **Standard Deviation ($\sigma$)** of risk scores across populations. If an age group's mean risk exceeds the population mean by a specific threshold, a **Clinical Anomaly** is flagged for expert review.
