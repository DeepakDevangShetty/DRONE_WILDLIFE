import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
import joblib
import matplotlib.pyplot as plt

# Load the dataset
df = pd.read_csv("G:\project\Detection\synthetic_elephant_weight_data_v2.csv")  # Use forward slashes or raw string

# Define input features and target
X = df[['Threshold', 'Focal_Length', 'Altitude', 'Area']]
y = df['weight']

# Split the dataset
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Initialize and train the model
model = LinearRegression()
model.fit(X_train, y_train)

# Make predictions
y_pred = model.predict(X_test)

# Evaluate the model
mse = mean_squared_error(y_test, y_pred)
r2 = r2_score(y_test, y_pred)

print("Mean Squared Error:", mse)
print("R^2 Score:", r2)

# Save the trained model
joblib.dump(model, "area_regression_model.pkl")

# Plot actual vs predicted weights
plt.figure(figsize=(10, 6))
plt.scatter(y_test, y_pred, alpha=0.7, color='blue', label='Predicted vs Actual')
plt.plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], color='red', linestyle='--', label='Ideal Fit')
plt.xlabel('Actual Weight')
plt.ylabel('Predicted Weight')
plt.title('Actual vs Predicted Elephant Weight (V1 – Length&Width-Based)')
plt.legend()
plt.grid(True)
plt.show()

print("✅ V1 model trained, evaluated, saved as 'area_regression_model.pkl', and plotted.")
