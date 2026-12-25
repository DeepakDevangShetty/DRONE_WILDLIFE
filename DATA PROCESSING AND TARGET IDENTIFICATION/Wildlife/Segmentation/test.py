import os
import cv2
from ultralytics import YOLO

# Define directories
VIDEOS_DIR = os.path.join('.', 'Segmentation')
OUTPUT_DIR = os.path.join('.', 'Segmentation', 'outputs')
os.makedirs(OUTPUT_DIR, exist_ok=True)  # Ensure the output directory exists

# Paths for video and output
video_path = os.path.join(VIDEOS_DIR, 'elephant7.mp4')
output_path = os.path.join(OUTPUT_DIR, 'elephant7.mp4')

# YOLO model path
model_path = os.path.join('.', 'Segmentation', 'runs', 'train1', 'weights', 'best.pt')

# Load the YOLO model
model = YOLO(model_path)

# Open video file
cap = cv2.VideoCapture(video_path)
if not cap.isOpened():
    print(f"Error: Cannot open video {video_path}")
    exit()

# Get video properties
fps = int(cap.get(cv2.CAP_PROP_FPS))
frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

# Video writer
out = cv2.VideoWriter(output_path, cv2.VideoWriter_fourcc(*'mp4v'), fps, (frame_width, frame_height))

# Confidence threshold
threshold = 0.9

# Process frames
while True:
    ret, frame = cap.read()
    if not ret:
        break

    # YOLO inference
    results = model.predict(frame, save=False, conf=threshold)

    # Annotate the frame
    annotated_frame = results[0].plot()  # Draw bounding boxes and masks

    # Write frame to output
    out.write(annotated_frame)

# Release resources
cap.release()
out.release()

print(f"Processed video saved to: {output_path}")
