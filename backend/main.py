import base64
import io
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Dict, List

import cv2
import numpy as np
import torch
import torch.nn as nn
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from PIL import Image, UnidentifiedImageError
from torchvision import transforms


# ---------------- CONFIGURATION ----------------

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "pulmovision_5class_inference.pth"
RESULTS_DIR = BASE_DIR / "results"

DEFAULT_CLASS_NAMES = [
    "Normal",
    "Bacterial Pneumonia",
    "Viral Pneumonia",
    "COVID-19",
    "Tuberculosis",
]

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/bmp",
    "image/tiff",
}
ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".bmp", ".webp", ".tif", ".tiff"}
MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024  # 20 MB

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


# ---------------- CNN ARCHITECTURE ----------------

class PulmoVisionCNN(nn.Module):
    """Custom 4-block CNN built from scratch for 5-class chest X-ray classification."""

    def __init__(self, num_classes: int = 5):
        super().__init__()

        self.features = nn.Sequential(
            # Block 1: 1 x 224 x 224 -> 32 x 112 x 112
            nn.Conv2d(1, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),

            # Block 2: 32 x 112 x 112 -> 64 x 56 x 56
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),

            # Block 3: 64 x 56 x 56 -> 128 x 28 x 28
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),

            # Block 4: 128 x 28 x 28 -> 256 x 14 x 14
            nn.Conv2d(128, 256, kernel_size=3, padding=1),
            nn.BatchNorm2d(256),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
        )

        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(256 * 14 * 14, 512),
            nn.ReLU(),
            nn.Dropout(0.5),
            nn.Linear(512, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.features(x)
        x = self.classifier(x)
        return x


# ---------------- LOAD TRAINED 5-CLASS MODEL ----------------

if not MODEL_PATH.exists():
    raise RuntimeError(f"Trained 5-class checkpoint not found at {MODEL_PATH}")

checkpoint = torch.load(
    MODEL_PATH,
    map_location=DEVICE,
    weights_only=False,
)

CLASS_NAMES: List[str] = list(checkpoint.get("class_names", DEFAULT_CLASS_NAMES))
NUM_CLASSES: int = int(checkpoint.get("num_classes", len(CLASS_NAMES)))
IMAGE_SIZE: int = int(checkpoint.get("image_size", 224))
NORM_MEAN: float = float(checkpoint.get("normalization_mean", 0.5))
NORM_STD: float = float(checkpoint.get("normalization_std", 0.5))

model = PulmoVisionCNN(num_classes=NUM_CLASSES).to(DEVICE)
model.load_state_dict(checkpoint["model_state_dict"])
model.eval()

TOTAL_PARAMETERS = sum(p.numel() for p in model.parameters())

CHECKPOINT_METADATA = {
    "checkpoint_file": MODEL_PATH.name,
    "architecture": str(checkpoint.get("architecture", "PulmoVisionCNN")),
    "num_classes": NUM_CLASSES,
    "class_names": CLASS_NAMES,
    "input_size": IMAGE_SIZE,
    "input_channels": 1,
    "normalization_mean": NORM_MEAN,
    "normalization_std": NORM_STD,
    "total_parameters": TOTAL_PARAMETERS,
    "documented_metrics": {
        "test_accuracy": 0.7386,
        "test_macro_f1": 0.7917,
        "best_val_macro_f1": 0.8369,
    },
}


# ---------------- IMAGE TRANSFORM ----------------

transform = transforms.Compose([
    transforms.Grayscale(num_output_channels=1),
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[NORM_MEAN], std=[NORM_STD]),
])


# ---------------- RESEARCH METADATA ----------------

RESEARCH_DATA = {
    "checkpoint": CHECKPOINT_METADATA,
    "dataset": {
        "total_images": 6614,
        "splits": {"train": 5053, "validation": 861, "test": 700},
        "sources": [
            "Kaggle Pediatric Chest X-ray Pneumonia (Normal, Bacterial, Viral)",
            "Kaggle CoronaHack Chest X-Ray Dataset (58 metadata-confirmed COVID-19)",
            "Kaggle TB Chest Radiography Database (700 Tuberculosis)",
        ],
        "classes": [
            {"name": "Normal", "train": 1147, "val": 202, "test": 234, "total": 1583},
            {"name": "Bacterial Pneumonia", "train": 2157, "val": 381, "test": 242, "total": 2780},
            {"name": "Viral Pneumonia", "train": 1143, "val": 202, "test": 148, "total": 1493},
            {"name": "COVID-19", "train": 46, "val": 6, "test": 6, "total": 58},
            {"name": "Tuberculosis", "train": 560, "val": 70, "test": 70, "total": 700},
        ],
    },
    "training": {
        "epochs": 10,
        "batch_size": 32,
        "optimizer": "Adam (lr=0.0001)",
        "loss": "Class-Weighted CrossEntropyLoss",
        "best_epoch": 9,
        "best_val_macro_f1": 0.8369,
        "history": [
            {"epoch": 1, "train_loss": 1.0523, "train_acc": 0.6370, "val_loss": 0.6272, "val_acc": 0.7805, "val_f1": 0.7335},
            {"epoch": 2, "train_loss": 0.5542, "train_acc": 0.7370, "val_loss": 0.5776, "val_acc": 0.7584, "val_f1": 0.7197},
            {"epoch": 3, "train_loss": 0.4612, "train_acc": 0.7586, "val_loss": 0.5108, "val_acc": 0.8037, "val_f1": 0.7945},
            {"epoch": 4, "train_loss": 0.4726, "train_acc": 0.7687, "val_loss": 0.5718, "val_acc": 0.7770, "val_f1": 0.7393},
            {"epoch": 5, "train_loss": 0.3941, "train_acc": 0.7776, "val_loss": 0.5132, "val_acc": 0.8084, "val_f1": 0.8112},
            {"epoch": 6, "train_loss": 0.3910, "train_acc": 0.7801, "val_loss": 0.4863, "val_acc": 0.7933, "val_f1": 0.7776},
            {"epoch": 7, "train_loss": 0.3781, "train_acc": 0.7825, "val_loss": 0.4976, "val_acc": 0.8130, "val_f1": 0.8129},
            {"epoch": 8, "train_loss": 0.3628, "train_acc": 0.7948, "val_loss": 0.4769, "val_acc": 0.8037, "val_f1": 0.7984},
            {"epoch": 9, "train_loss": 0.3256, "train_acc": 0.8015, "val_loss": 0.4839, "val_acc": 0.8177, "val_f1": 0.8369},
            {"epoch": 10, "train_loss": 0.3199, "train_acc": 0.8039, "val_loss": 0.4704, "val_acc": 0.8165, "val_f1": 0.8294},
        ],
    },
    "evaluation": {
        "test_samples": 700,
        "test_accuracy": 0.7386,
        "macro_f1": 0.7917,
        "weighted_f1": 0.72,
        "per_class": [
            {"class": "Normal", "precision": 0.94, "recall": 0.41, "f1": 0.57, "support": 234},
            {"class": "Bacterial Pneumonia", "precision": 0.75, "recall": 0.96, "f1": 0.85, "support": 242},
            {"class": "Viral Pneumonia", "precision": 0.53, "recall": 0.77, "f1": 0.63, "support": 148},
            {"class": "COVID-19", "precision": 0.86, "recall": 1.00, "f1": 0.92, "support": 6},
            {"class": "Tuberculosis", "precision": 1.00, "recall": 0.99, "f1": 0.99, "support": 70},
        ],
        "confusion_matrix": {
            "labels": DEFAULT_CLASS_NAMES,
            "matrix": [
                [95, 43, 95, 1, 0],
                [5, 233, 4, 0, 0],
                [1, 33, 114, 0, 0],
                [0, 0, 0, 6, 0],
                [0, 0, 1, 0, 69],
            ],
        },
    },
    "plots": {
        "confusion_matrix": "5class_confusion_matrix.png",
        "gradcam": "5class_gradcam.png",
    },
}


# ---------------- LIFESPAN PRE-WARMING ----------------

@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Pre-warm PulmoVisionCNN with a dummy forward pass to eliminate cold-start latency."""
    with torch.no_grad():
        dummy = torch.zeros(1, 1, IMAGE_SIZE, IMAGE_SIZE, device=DEVICE)
        _ = model(dummy)
    print(
        f"PulmoVision AI 5-class model pre-warmed from {MODEL_PATH} "
        f"({TOTAL_PARAMETERS:,} params, norm=({NORM_MEAN}, {NORM_STD})) on {DEVICE}"
    )
    yield


# ---------------- FASTAPI APP ----------------

app = FastAPI(
    title="PulmoVision AI API (5-Class)",
    description=(
        "FastAPI inference and Grad-CAM explainability service for the custom 4-block 5-class PyTorch CNN "
        "(Normal, Bacterial Pneumonia, Viral Pneumonia, COVID-19, Tuberculosis). "
        "Academic research prototype only — not a clinical diagnostic system."
    ),
    version="2.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

if RESULTS_DIR.exists():
    app.mount("/results", StaticFiles(directory=str(RESULTS_DIR)), name="results")


# ---------------- HELPERS ----------------

def safe_to_grayscale_pil(pil_image: Image.Image) -> Image.Image:
    """Safely convert RGBA, palette (P), or 16-bit medical PNGs to 8-bit grayscale ('L')."""
    mode = pil_image.mode
    if mode in ("I;16", "I;16B", "I;16L", "I", "F"):
        arr = np.array(pil_image, dtype=np.float32)
        arr_min, arr_max = float(arr.min()), float(arr.max())
        if arr_max > arr_min:
            arr = (arr - arr_min) / (arr_max - arr_min) * 255.0
        else:
            arr = np.zeros_like(arr)
        return Image.fromarray(arr.astype(np.uint8), mode="L")
    if mode in ("RGBA", "LA", "P"):
        return pil_image.convert("RGB").convert("L")
    return pil_image.convert("L")


def generate_gradcam(input_tensor: torch.Tensor, predicted_class: int) -> np.ndarray:
    """Compute normalized 224x224 Grad-CAM map from model.features[12] with guaranteed hook cleanup."""
    activations: List[torch.Tensor] = []
    gradients: List[torch.Tensor] = []

    target_layer = model.features[12]

    def forward_hook(_module, _inputs, output):
        activations.append(output)

    def backward_hook(_module, _grad_input, grad_output):
        gradients.append(grad_output[0])

    hook_fwd = target_layer.register_forward_hook(forward_hook)
    hook_bwd = target_layer.register_full_backward_hook(backward_hook)

    try:
        model.zero_grad(set_to_none=True)
        output = model(input_tensor)
        output[0, predicted_class].backward()

        activation = activations[0]
        gradient = gradients[0]

        weights = gradient.mean(dim=(2, 3), keepdim=True)
        cam = (weights * activation).sum(dim=1)
        cam = torch.relu(cam)

        cam_np = cam[0].detach().cpu().numpy()
        cam_np = cam_np / (cam_np.max() + 1e-8)
        cam_resized = cv2.resize(cam_np, (IMAGE_SIZE, IMAGE_SIZE))
        return cam_resized
    finally:
        hook_fwd.remove()
        hook_bwd.remove()
        model.zero_grad(set_to_none=True)


def encode_rgb_png_base64(rgb_array: np.ndarray) -> str:
    """Encode an RGB uint8 numpy array to a base64 PNG string."""
    buffer = io.BytesIO()
    Image.fromarray(rgb_array.astype(np.uint8)).save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


# ---------------- ENDPOINTS ----------------

@app.get("/", tags=["Health"])
@app.get("/health", tags=["Health"])
def health_check():
    return {
        "project": "PulmoVision AI",
        "status": "Backend running",
        "device": str(DEVICE),
        "model": "PulmoVisionCNN (Custom 4-block 5-class CNN built from scratch)",
        "pretrained": False,
        "classes": CLASS_NAMES,
        "checkpoint": CHECKPOINT_METADATA,
        "disclaimer": "Experimental academic AI prototype only. Not medical advice or a clinical diagnostic system.",
    }


@app.get("/api/research-data", tags=["Research Metadata"])
def get_research_data():
    """Return verified 5-class checkpoint metadata, dataset counts, training history, and evaluation metrics."""
    return RESEARCH_DATA


@app.post("/predict", tags=["Inference"])
async def predict(file: UploadFile = File(...)):
    """Run real 5-class CNN inference and Grad-CAM explainability on an uploaded chest X-ray image."""
    filename = file.filename or "uploaded_xray"
    ext = Path(filename).suffix.lower()

    is_allowed_mime = bool(file.content_type and file.content_type.lower() in ALLOWED_MIME_TYPES)
    is_allowed_ext = ext in ALLOWED_EXTENSIONS

    if not is_allowed_mime and not is_allowed_ext:
        raise HTTPException(
            status_code=400,
            detail="Invalid or unsupported file type. Please upload a chest X-ray PNG, JPG, or WEBP.",
        )

    contents = await file.read()
    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image file. Uploaded file is empty.",
        )

    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds the 20 MB limit.",
        )

    # Verify image integrity before preprocessing
    try:
        verify_img = Image.open(io.BytesIO(contents))
        verify_img.verify()

        pil_image = Image.open(io.BytesIO(contents))
        orig_width, orig_height = pil_image.size
        original_gray = safe_to_grayscale_pil(pil_image)
    except (UnidentifiedImageError, Exception):
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image file. Please upload a chest X-ray PNG/JPG.",
        )

    start_time = time.perf_counter()

    input_tensor = transform(original_gray).unsqueeze(0).to(DEVICE)

    model.eval()
    with torch.no_grad():
        logits = model(input_tensor)
        probabilities = torch.softmax(logits, dim=1)[0]

    probs_list = [float(probabilities[i].item()) for i in range(NUM_CLASSES)]
    ranked_indices = sorted(range(NUM_CLASSES), key=lambda idx: probs_list[idx], reverse=True)
    top_1_idx = ranked_indices[0]
    top_2_idx = ranked_indices[1]
    confidence_margin = round(probs_list[top_1_idx] - probs_list[top_2_idx], 4)

    cam = generate_gradcam(input_tensor, top_1_idx)

    resized_gray = np.array(original_gray.resize((IMAGE_SIZE, IMAGE_SIZE)))
    original_rgb = cv2.cvtColor(resized_gray, cv2.COLOR_GRAY2RGB)

    heatmap_bgr = cv2.applyColorMap(np.uint8(255 * cam), cv2.COLORMAP_JET)
    heatmap_rgb = cv2.cvtColor(heatmap_bgr, cv2.COLOR_BGR2RGB)
    overlay_rgb = cv2.addWeighted(original_rgb, 0.6, heatmap_rgb, 0.4, 0)

    inference_ms = round((time.perf_counter() - start_time) * 1000, 2)

    probs_dict: Dict[str, float] = {
        CLASS_NAMES[i]: round(probs_list[i], 4)
        for i in range(NUM_CLASSES)
    }

    return {
        "filename": filename,
        "original_dimensions": {"width": orig_width, "height": orig_height},
        "processed_dimensions": {"width": IMAGE_SIZE, "height": IMAGE_SIZE},
        "prediction": CLASS_NAMES[top_1_idx],
        "predicted_index": top_1_idx,
        "top_1_class": CLASS_NAMES[top_1_idx],
        "top_2_class": CLASS_NAMES[top_2_idx],
        "confidence": round(probs_list[top_1_idx], 4),
        "confidence_margin": confidence_margin,
        "probabilities": probs_dict,
        "inference_ms": inference_ms,
        "inference_time_ms": inference_ms,
        "target_layer": "model.features[12]",
        "gradcam_layer": "model.features[12] (Conv2d 128->256)",
        "original_image": encode_rgb_png_base64(original_rgb),
        "gradcam_heatmap": encode_rgb_png_base64(heatmap_rgb),
        "gradcam": encode_rgb_png_base64(overlay_rgb),
        "message": "Experimental academic AI prototype only. Not medical advice. Grad-CAM reflects approximate model attention, not verified clinical lesion segmentation.",
    }
