import cv2
from ultralytics import YOLO
import os
import RPi.GPIO as GPIO
import time

# Servo motor setup
SERVO_PIN = 18  # GPIO pin for the servo motor (modify as needed)
GPIO.setmode(GPIO.BCM)
GPIO.setup(SERVO_PIN, GPIO.OUT)

# Create PWM instance for the servo motor
servo = GPIO.PWM(SERVO_PIN, 50)  # 50Hz PWM frequency
servo.start(7.5)  # Neutral position (7.5% duty cycle)

# Open the default camera (0 for the first camera)
cap = cv2.VideoCapture(0)

# Check if the camera is opened correctly
if not cap.isOpened():
    print("Failed to open the camera.")
    GPIO.cleanup()
    exit()

# Get the frame dimensions
ret, frame = cap.read()
H, W, _ = frame.shape

# Create a VideoWriter object for the output video file
output_path = 'camera_output.mp4'
fourcc = cv2.VideoWriter_fourcc(*'mp4v')
fps = cap.get(cv2.CAP_PROP_FPS) or 30  # Default to 30 FPS if not available
out = cv2.VideoWriter(output_path, fourcc, fps, (W, H))

# Load the YOLOv8 model
model_path = os.path.join('.', 'runs', 'detect', 'train6', 'weights', 'best.pt')
model = YOLO(model_path)
threshold = 0.5

# Servo control variables
servo_position = 7.5  # Neutral position
step = 0.5  # Step size for servo movement
frame_center = (W // 2, H // 2)  # Center of the frame

try:
    while True:
        # Read a frame from the camera
        ret, frame = cap.read()

        if not ret:
            print("Failed to read a frame from the camera.")
            break

        # Perform object detection
        results = model(frame)[0]

        # Track the largest object in the frame
        largest_area = 0
        target_box = None

        for result in results.boxes.data.tolist():
            x1, y1, x2, y2, score, class_id = result
            if score > threshold:
                width = int(x2 - x1)
                height = int(y2 - y1)
                area = width * height

                if area > largest_area:
                    largest_area = area
                    target_box = (x1, y1, x2, y2)

        if target_box:
            # Calculate object center
            x1, y1, x2, y2 = map(int, target_box)
            object_center = ((x1 + x2) // 2, (y1 + y2) // 2)

            # Draw bounding box and center point
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
            cv2.circle(frame, object_center, 5, (0, 0, 255), -1)

            # Adjust servo position based on object position
            if object_center[0] < frame_center[0] - 50:  # Object is left of center
                servo_position = max(2.5, servo_position - step)  # Limit to 2.5% duty cycle
            elif object_center[0] > frame_center[0] + 50:  # Object is right of center
                servo_position = min(12.5, servo_position + step)  # Limit to 12.5% duty cycle

            # Update servo position
            servo.ChangeDutyCycle(servo_position)

        # Write the processed frame to the output video
        out.write(frame)

        # Display the processed frame
        cv2.imshow('Object Detection and Tracking', frame)

        # Press 'q' to exit the loop
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

except KeyboardInterrupt:
    print("Interrupted by user.")

finally:
    # Release resources
    cap.release()
    out.release()
    cv2.destroyAllWindows()
    servo.stop()
    GPIO.cleanup()

print("Tracking stopped. Resources released.")
