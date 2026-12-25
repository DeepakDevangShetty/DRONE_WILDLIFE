import cv2
from ultralytics import YOLO
import os

# Open the default camera (0 for the first camera)
cap = cv2.VideoCapture(1)

# Check if the camera is opened correctly
if not cap.isOpened():
    print("Failed to open the camera.")
    exit()

# Get the frame dimensions
ret, frame = cap.read()
H, W, _ = frame.shape

# Create a VideoWriter object for the output video file
output_path = 'camera_output.mp4'
fourcc = cv2.VideoWriter_fourcc(*'mp4v')
fps = cap.get(cv2.CAP_PROP_FPS)
out = cv2.VideoWriter(output_path, fourcc, fps, (W, H))

# Load the YOLOv8 model
model_path = os.path.join('.', 'runs', 'model', 'best.pt')
model = YOLO(model_path)
threshold = 0.75

while True:
    # Read a frame from the camera
    ret, frame = cap.read()

    if not ret:
        print("Failed to read a frame from the camera.")
        break

    # Perform object detection
    results = model(frame)[0]
    
    # Dictionary to keep count of objects detected
    object_counter = {}
    objects_detected = 0

    for result in results.boxes.data.tolist():
        x1, y1, x2, y2, score, class_id = result
        if score > threshold:
            class_name = results.names[int(class_id)].upper()
            
            # Count objects
            objects_detected += 1

            # Update the object count
            if class_name in object_counter:
                object_counter[class_name] += 1
            else:
                object_counter[class_name] = 1
            
            # Calculate dimensions
            width = int(x2 - x1)
            height = int(y2 - y1)
            
            # 👉 Print to terminal
            print(f"[{class_name}{object_counter[class_name]}] Width: {width}, Height: {height}")
            
            # Create label with class, score, and dimensions
            label = f"{class_name}{object_counter[class_name]} {score:.2f}"
            dim_label = f"W: {width}, H: {height}"
            
            # Draw the bounding box
            cv2.rectangle(frame, (int(x1), int(y1)), (int(x2), int(y2)), (0, 255, 0), 2)
            
            # Put labels on the bounding box
            cv2.putText(frame, label, (int(x1), int(y1) - 10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
            cv2.putText(frame, dim_label, (int(x1), int(y2) + 20),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

    # Display coordinates at the bottom-left of the frame
    cv2.putText(frame, f"X: 0-{W}, Y: 0-{H}", (10, H - 20),
                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)

    # Write the processed frame to the output video
    out.write(frame)

    # Display the processed frame
    cv2.imshow('Object Detection', frame)

    # Press 'q' to exit the loop
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# Release resources
cap.release()
out.release()
cv2.destroyAllWindows()
