import asyncio
import websockets
import cv2
import base64
import json
from ultralytics import YOLO
import joblib
import pandas as pd
import numpy as np

# Load YOLO segmentation model and regression model
model = YOLO('Segmentation/runs/train1/weights/best.pt')
reg_model = joblib.load('G:/project/Segmentation/area_regression_model.pkl')

# Default config values
default_threshold = 0.0
default_focal_length = 0
default_altitude = 0

async def video_stream(websocket):
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("❌ Cannot open camera")
        return

    # Get config from frontend
    config_msg = await websocket.recv()
    config = json.loads(config_msg)

    raw_threshold = float(config.get("threshold", default_threshold))
    threshold = round(min(max(raw_threshold, 0.0), 1.0), 1)
    focal_length = float(config.get("focalLength", default_focal_length))
    altitude = float(config.get("altitude", default_altitude))

    print(f"🎯 Threshold: {threshold}, 🔭 Focal Length: {focal_length}, 🛫 Altitude: {altitude}")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        height, width = frame.shape[:2]
        total_frame_area = height * width
        overlay = frame.copy()
        data_to_send = []

        # Run YOLO segmentation
        results = model.predict(frame, save=False, conf=threshold)
        if results[0].masks is None or results[0].boxes is None:
            await asyncio.sleep(0.03)
            continue

        masks = results[0].masks.data.cpu().numpy()
        boxes = results[0].boxes.xyxy.cpu().numpy()
        confs = results[0].boxes.conf.cpu().numpy()
        class_ids = results[0].boxes.cls.cpu().numpy().astype(int)
        names = results[0].names

        # Collect elephant detections
        elephant_detections = []
        for mask, box, conf, cls_id in zip(masks, boxes, confs, class_ids):
            class_name = names[cls_id].upper()
            if class_name == "ELEPHANT":
                mask_resized = cv2.resize(mask, (width, height), interpolation=cv2.INTER_NEAREST)
                mask_bin = (mask_resized > 0).astype(np.uint8)
                area_pixels = int(mask_bin.sum())
                area_percentage = (area_pixels / total_frame_area) * 100
                elephant_detections.append((mask_bin, box, conf, area_pixels, area_percentage))

        if not elephant_detections:
            await asyncio.sleep(0.03)
            continue

        # Select largest elephant
        elephant_detections.sort(key=lambda x: x[3], reverse=True)
        mask_bin, box, conf, area_pixels, area_percentage = elephant_detections[0]

        # Predict weight from segmentation area %
        X_input = pd.DataFrame([{
            'Threshold': threshold,
            'Focal_Length': focal_length,
            'Altitude': altitude,
            'Area': area_percentage
        }])
        predicted_weight = reg_model.predict(X_input)[0]

        # Apply green mask overlay
        overlay[mask_bin > 0] = (0, 255, 0)
        cv2.addWeighted(overlay, 0.5, frame, 0.5, 0, frame)

        # Draw bounding box and text
        x1, y1, x2, y2 = map(int, box[:4])
        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 2)
        cv2.putText(frame, f"Conf: {conf:.2f}", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 0, 0), 2)
        cv2.putText(frame, f"Area: {area_percentage:.2f}%", (x1 + 5, y1 + 25), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
        cv2.putText(frame, f"Weight: {round(predicted_weight, 2)} kg", (x1 + 5, y2 + 20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)

        # Send to frontend
        data_to_send.append({
            'area': float(round(area_percentage, 2)),         # ✅ Total mask area percentage
            'weight': float(round(predicted_weight, 2)),
            'confidence': float(round(conf, 2)),
            'class_name': "ELEPHANT"
        })

        _, buffer = cv2.imencode('.jpg', frame)
        frame_b64 = base64.b64encode(buffer).decode('utf-8')

        await websocket.send(json.dumps({
            'frame': frame_b64,
            'detections': data_to_send
        }))

        await asyncio.sleep(0.03)

    cap.release()

async def main():
    async with websockets.serve(video_stream, "localhost", 8001):
        print("✅ WebSocket server running at ws://localhost:8001")
        await asyncio.Future()

asyncio.run(main())
