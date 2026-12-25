import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
import joblib
import matplotlib.pyplot as plt

# Load the CSV dataset
df = pd.read_csv("G:\project\Segmentation\elephant_weight_dataset.csv")  

# Features and target
X = df[["Threshold", "Focal_Length", "Altitude", "Area"]]
y = df["weight"]

# Split data for training/testing
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train the regression model
model = LinearRegression()
model.fit(X_train, y_train)

# Save model to .pkl file
joblib.dump(model, "area_regression_model.pkl")

# Predict on the test set
y_pred = model.predict(X_test)

# Plot actual vs predicted values
plt.figure(figsize=(10, 6))
plt.scatter(y_test, y_pred, alpha=0.7, color='blue', label='Predicted vs Actual')
plt.plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], color='red', linestyle='--', label='Ideal Fit')
plt.xlabel('Actual Weight')
plt.ylabel('Predicted Weight')
plt.title('Actual vs Predicted Elephant Weight (V1 – Area-Based)')
plt.legend()
plt.grid(True)
plt.show()

print("✅ Model trained, saved as 'area_regression_model.pkl', and graph plotted.")