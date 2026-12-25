# Data processing and target identification

This part of the drone wildlife project finds animals in video. It uses YOLOv8 (Ultralytics) with OpenCV to detect two classes, deer and elephant, and draws a labelled box around each one.

## What's here

Everything is in the `Wildlife` folder.

| File | What it does |
| --- | --- |
| `config.yaml` | Dataset paths and class names |
| `main.py` | Trains a YOLOv8n model |
| `predict.py` | Runs the model on a video file and saves an annotated copy |
| `live.py` | Runs the model on a live camera feed and records the output, press q to stop |
| `runs/detect` | Outputs from earlier training attempts |

## How data flows

Frames are read one at a time from a video or camera, passed to the model, and any detection with a confidence above 0.5 is drawn on the frame before it's written to the output video.

## Running it

Install the two libraries with `pip install ultralytics opencv-python`. The paths in `config.yaml` and `predict.py` point to the original computer, so change them first. The training images aren't included in this repo.

Run the scripts from inside the `Wildlife` folder. `predict.py` loads the weights from `train8`. `live.py` expects a `train17` run which isn't in the repo, so point it at a run you have.

## Where the model stands

This is an early prototype. The saved results (`train7` and `train8`) cover one epoch only.

| Precision | Recall | mAP50 | mAP50-95 |
| --- | --- | --- | --- |
| 0.004 | 0.87 | 0.12 | 0.04 |

Very low precision means almost all of its guesses are wrong, so it can't yet be relied on to identify animals. These figures were also measured on the training images, because `config.yaml` uses the same folder for training and validation.

## Next steps

Set aside a separate validation set, start from pretrained `yolov8n.pt` weights and train for many more epochs.
