# Drone Wildlife: data processing and target identification

This is the computer vision side of a wildlife management drone. It finds elephants (and, in the first model, deer) in camera footage, outlines them, estimates body weight from their apparent size, and shows the results in a web dashboard. Everything lives in `DATA PROCESSING AND TARGET IDENTIFICATION/Wildlife`.

## How it fits together

A camera or video feeds frames into a YOLOv8 model. For weight estimation, the segmentation model traces the outline of the largest elephant and measures how much of the frame it covers. A linear regression then turns that area, along with the confidence threshold, focal length and altitude, into a weight in kg. The result goes to the React dashboard over a WebSocket.

## What's in the folder

| Path | What it does |
| --- | --- |
| `main.py`, `config.yaml` | Trains the first YOLOv8n detector (deer and elephant) |
| `predict.py`, `live.py` | Runs that detector on a video file or a live camera |
| `final_detection.py` | Live detection that counts animals and prints box sizes. There's a copy in `Detection/`, which is the one to run because the weights are there |
| `Detection/` | Trained detector, synthetic elephant data and a regression script for weight |
| `Segmentation/final_v2.py` | WebSocket server on port 8001 that sends outline, area and weight to the dashboard |
| `Segmentation/test.py` | Runs the segmentation model over a video file |
| `Segmentation/area_regression.py` | Trains the area to weight regression |
| `Segmentation/servo/` | Raspberry Pi script that turns a servo to keep the largest detection centred, with a wiring guide |
| `PSYC 3 UI APP/` | React, TypeScript and Vite dashboard |

## Running it

You'll need Python with `ultralytics`, `opencv-python`, `websockets`, `joblib`, `pandas`, `scikit-learn` and `matplotlib`. Start the server from inside `Wildlife` with `python Segmentation/final_v2.py`, then run `npm install` and `npm run dev` inside `PSYC 3 UI APP/PSYC UI APP`.

Several scripts still point at paths on the original computers (`G:/project/...` and Google Drive), so change those first. The training images and test videos aren't in the repo.

## Where it stands

This is a prototype. The segmentation model's saved run (`train1`, 100 epochs) ends at these figures.

| Output | Precision | Recall | mAP50 | mAP50-95 |
| --- | --- | --- | --- | --- |
| Boxes | 0.46 | 0.29 | 0.30 | 0.15 |
| Masks | 0.38 | 0.28 | 0.27 | 0.12 |

In practice it misses most elephants in validation and many of its detections are wrong. The saved results for the first detector (`train7`, `train8`) cover one epoch only and are weaker still.

The weight figures should be treated as illustrative. The data in `Detection/` is labelled synthetic, and area in the frame changes with distance, lens and the animal's posture. Nothing here shows the estimates checked against real weighed animals, so they shouldn't be used to decide a tranquilliser dose.

The dashboard is partly a mock-up. The counting page shows fixed sample numbers, the darting page has placeholders where the pose and camera feeds will go, and the first weight view expects a server on port 8000 that isn't in the repo.

## Next steps

Check the split in `Segmentation/data.yaml`, where `train` points to the test images, `val` to the training images and `test` to the validation images. Then retrain, validate weights against real measurements, and replace the hard coded paths.

## Pictures

Predictions from the segmentation model on a validation batch. The overlapping boxes and repeated low confidence guesses show how far it still has to go.

![Segmentation predictions on validation images](DATA%20PROCESSING%20AND%20TARGET%20IDENTIFICATION/Wildlife/Segmentation/runs/train1/val_batch0_pred.jpg)

Loss and accuracy over the 100 training epochs.

![Training curves for the segmentation model](DATA%20PROCESSING%20AND%20TARGET%20IDENTIFICATION/Wildlife/Segmentation/runs/train1/results.png)
