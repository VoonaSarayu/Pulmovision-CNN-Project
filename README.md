# PulmoVision AI

**Intelligent Pneumonia Detection and Lung Abnormality Localization Using Chest X-rays**

PulmoVision AI is an end-to-end academic deep learning research application built around a custom 4-block PyTorch Convolutional Neural Network (`PulmoVisionCNN`) trained **from scratch** (no pretrained backbone) for **5-class** chest X-ray classification (`Normal`, `Bacterial Pneumonia`, `Viral Pneumonia`, `COVID-19`, `Tuberculosis`) with **Grad-CAM** visual explainability.

> **Disclaimer:** Experimental academic AI research prototype only. Predictions are not medical advice and are not intended for clinical diagnosis.

---

## Project Structure

```text
pulmovision (cnn)/
├── backend/
│   ├── main.py                         # FastAPI 5-class inference & Grad-CAM API
│   └── requirements.txt                # Python backend dependencies
├── frontend/                           # React + Vite + Tailwind + Recharts + Motion UI
│   └── public/
│       ├── bg/                         # Local hero & backdrop images
│       └── samples/                    # Real sample chest X-rays for testing
├── models/
│   └── pulmovision_5class_inference.pth # Exported 5-class PyTorch checkpoint (26,081,989 params)
├── notebooks/
│   ├── Untitled12.ipynb                # Initial RSNA Pneumonia exploration
│   ├── Untitled13.ipynb                # 3-class Pediatric Pneumonia baseline
│   └── Untitled13 (1).ipynb            # Final 5-class CNN training & evaluation
└── results/                            # Extracted evaluation plots
    ├── 5class_confusion_matrix.png
    ├── 5class_gradcam.png
    ├── 3class_confusion_matrix.png
    ├── 3class_gradcam.png
    ├── accuracy_graph.png
    └── loss_graph.png
```

---

## Verified 5-Class Model & Evaluation Summary

- **Dataset (6,614 Images across 3 Kaggle Sources):**
  - `Normal`: 1,583 (Train 1,147 · Val 202 · Test 234)
  - `Bacterial Pneumonia`: 2,780 (Train 2,157 · Val 381 · Test 242)
  - `Viral Pneumonia`: 1,493 (Train 1,143 · Val 202 · Test 148)
  - `COVID-19`: 58 (Train 46 · Val 6 · Test 6)
  - `Tuberculosis`: 700 (Train 560 · Val 70 · Test 70)
- **Preprocessing:** Grayscale (`1ch`) → Resize `224 × 224` → `ToTensor()` → `Normalize(mean=0.5, std=0.5)`
- **Architecture:** `PulmoVisionCNN` — 4 Conv-BN-ReLU-MaxPool blocks (`32 → 64 → 128 → 256`) → `Flatten(50,176)` → `Linear(512)` → `Dropout(0.5)` → `Linear(5)` (`26,081,989` parameters)
- **Held-Out Test Metrics (`n = 700`):**
  - **Test Accuracy:** `73.86%`
  - **Test Macro F1:** `79.17%`
  - **Best Validation Macro F1:** `83.69%` (Epoch 9)

---

## Running the Application

### 1. Start the FastAPI Backend

```powershell
# Install Python dependencies (if not already installed)
pip install -r backend/requirements.txt

# Start FastAPI server (port 8001)
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8001
```

- Health check: `http://127.0.0.1:8001/health`
- Swagger API Docs: `http://127.0.0.1:8001/docs`

### 2. Start the React Frontend

```powershell
cd frontend
npm.cmd install
npm.cmd run dev -- --host 127.0.0.1 --port 5173
```

Open **http://127.0.0.1:5173** in your browser. The Vite dev server proxies `/api`, `/predict`, `/health`, and `/results` directly to `http://127.0.0.1:8001`.
