"""
PulmoVision AI — Improved 5-Class Training Script (Run on Google Colab T4 GPU)

Fixes the Normal/Bacterial/Viral misclassification issues from Untitled13 (1).ipynb:
1. Includes Normal X-rays from TB_Chest_Radiography_Database/Normal (eliminates pediatric-vs-adult Normal domain shift).
2. Uses square-root smoothed class weights + label_smoothing=0.05 instead of extreme 22x weights.
3. Adds medical-safe data augmentation (small rotation, translation, brightness/contrast jitter, horizontal flip).
4. Trains for 18 epochs with AdamW + CosineAnnealingLR, keeping the exact PulmoVisionCNN architecture
   so the exported pulmovision_5class_inference.pth drops directly into models/ with zero backend changes.
"""

import os
from pathlib import Path
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score, classification_report, confusion_matrix, ConfusionMatrixDisplay
import matplotlib.pyplot as plt


CLASS_NAMES = [
    "Normal",
    "Bacterial Pneumonia",
    "Viral Pneumonia",
    "COVID-19",
    "Tuberculosis",
]


class PulmoVisionCNN(nn.Module):
    def __init__(self, num_classes: int = 5):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 32, 3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(),
            nn.MaxPool2d(2),

            nn.Conv2d(32, 64, 3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(),
            nn.MaxPool2d(2),

            nn.Conv2d(64, 128, 3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(),
            nn.MaxPool2d(2),

            nn.Conv2d(128, 256, 3, padding=1),
            nn.BatchNorm2d(256),
            nn.ReLU(),
            nn.MaxPool2d(2),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(256 * 14 * 14, 512),
            nn.ReLU(),
            nn.Dropout(0.5),
            nn.Linear(512, num_classes),
        )

    def forward(self, x):
        return self.classifier(self.features(x))


class ChestXrayDataset(Dataset):
    def __init__(self, df: pd.DataFrame, transform=None):
        self.data = df.reset_index(drop=True)
        self.transform = transform

    def __len__(self):
        return len(self.data)

    def __getitem__(self, idx):
        row = self.data.iloc[idx]
        image = Image.open(row["image_path"]).convert("L")
        label = int(row["class_id"])
        if self.transform:
            image = self.transform(image)
        return image, label


def build_balanced_manifest(
    pediatric_dir="/content/datasets/pediatric/Pediatric Chest X-ray Pneumonia",
    covid_dir="/content/datasets/covid/Coronahack-Chest-XRay-Dataset/Coronahack-Chest-XRay-Dataset",
    covid_csv="/content/datasets/covid/Chest_xray_Corona_Metadata.csv",
    tb_dir="/content/datasets/tb/TB_Chest_Radiography_Database",
    max_adult_normal=1500,
):
    rows = []
    class_to_id = {c: i for i, c in enumerate(CLASS_NAMES)}

    # 1. Pediatric Normal, Bacterial, Viral (pooled and stratified 75/12.5/12.5)
    ped_base = Path(pediatric_dir)
    for split in ["train", "test"]:
        for img in (ped_base / split / "NORMAL").glob("*"):
            rows.append([str(img), "Normal"])
        for img in (ped_base / split / "PNEUMONIA").glob("*"):
            name = img.name.lower()
            if "_bacteria_" in name:
                rows.append([str(img), "Bacterial Pneumonia"])
            elif "_virus_" in name:
                rows.append([str(img), "Viral Pneumonia"])

    # 2. Adult Normal from TB database (fixes pediatric-vs-adult Normal domain shift)
    tb_base = Path(tb_dir)
    adult_normals = sorted([str(img) for img in (tb_base / "Normal").glob("*")])[:max_adult_normal]
    for img in adult_normals:
        rows.append([img, "Normal"])

    # 3. Tuberculosis
    for img in (tb_base / "Tuberculosis").glob("*"):
        rows.append([str(img), "Tuberculosis"])

    # 4. Metadata-confirmed COVID-19
    meta = pd.read_csv(covid_csv)
    covid_df = meta[meta["Label_2_Virus_category"] == "COVID-19"]
    c_base = Path(covid_dir)
    for _, r in covid_df.iterrows():
        matches = list(c_base.rglob(r["X_ray_image_name"]))
        if matches:
            rows.append([str(matches[0]), "COVID-19"])

    full_df = pd.DataFrame(rows, columns=["image_path", "label"])
    full_df["class_id"] = full_df["label"].map(class_to_id)

    # Stratified Train (75%) / Val (12.5%) / Test (12.5%)
    train_df, temp_df = train_test_split(
        full_df, test_size=0.25, random_state=42, stratify=full_df["label"]
    )
    val_df, test_df = train_test_split(
        temp_df, test_size=0.50, random_state=42, stratify=temp_df["label"]
    )
    return train_df, val_df, test_df


def main():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print("Training on device:", device)

    train_df, val_df, test_df = build_balanced_manifest()
    print("Train:", len(train_df), "Val:", len(val_df), "Test:", len(test_df))
    print("\nTrain distribution:\n", train_df["label"].value_counts())

    train_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=7),
        transforms.RandomAffine(degrees=0, translate=(0.04, 0.04)),
        transforms.ColorJitter(brightness=0.1, contrast=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.5], std=[0.5]),
    ])

    eval_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.5], std=[0.5]),
    ])

    train_loader = DataLoader(ChestXrayDataset(train_df, train_transform), batch_size=32, shuffle=True, num_workers=2)
    val_loader = DataLoader(ChestXrayDataset(val_df, eval_transform), batch_size=32, shuffle=False, num_workers=2)
    test_loader = DataLoader(ChestXrayDataset(test_df, eval_transform), batch_size=32, shuffle=False, num_workers=2)

    model = PulmoVisionCNN(num_classes=5).to(device)

    # Square-root smoothed class weights (prevents extreme over-penalization of Normal/Bacterial/Viral)
    counts = train_df["class_id"].value_counts().sort_index().values.astype(np.float32)
    raw_weights = 1.0 / np.sqrt(counts)
    norm_weights = raw_weights / raw_weights.mean()
    weights_tensor = torch.tensor(norm_weights, dtype=torch.float32).to(device)
    print("Smoothed class weights:", norm_weights.round(4))

    criterion = nn.CrossEntropyLoss(weight=weights_tensor, label_smoothing=0.05)
    optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=1e-4)
    epochs = 18
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    save_dir = Path("/content/gdrive/MyDrive/PulmoVision_AI/5class_improved")
    save_dir.mkdir(parents=True, exist_ok=True)
    best_f1 = 0.0

    for epoch in range(epochs):
        model.train()
        train_loss, correct, total = 0.0, 0, 0
        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            out = model(images)
            loss = criterion(out, labels)
            loss.backward()
            optimizer.step()
            train_loss += loss.item()
            correct += (out.argmax(1) == labels).sum().item()
            total += labels.size(0)
        scheduler.step()

        model.eval()
        val_preds, val_labels = [], []
        with torch.no_grad():
            for images, labels in val_loader:
                out = model(images.to(device))
                val_preds.extend(out.argmax(1).cpu().numpy())
                val_labels.extend(labels.numpy())

        val_acc = accuracy_score(val_labels, val_preds)
        val_f1 = f1_score(val_labels, val_preds, average="macro", zero_division=0)
        print(f"Epoch {epoch+1:02d}/{epochs} | Train Acc: {correct/total:.4f} | Val Acc: {val_acc:.4f} | Val Macro F1: {val_f1:.4f}")

        if val_f1 > best_f1:
            best_f1 = val_f1
            torch.save({
                "model_state_dict": model.state_dict(),
                "class_names": CLASS_NAMES,
                "num_classes": 5,
                "image_size": 224,
                "normalization_mean": 0.5,
                "normalization_std": 0.5,
                "architecture": "PulmoVisionCNN",
                "best_val_macro_f1": best_f1,
                "epoch": epoch + 1,
            }, save_dir / "pulmovision_5class_inference.pth")
            print("  -> Saved new best pulmovision_5class_inference.pth")

    # Test evaluation
    ckpt = torch.load(save_dir / "pulmovision_5class_inference.pth", map_location=device, weights_only=False)
    model.load_state_dict(ckpt["model_state_dict"])
    model.eval()
    test_preds, test_labels = [], []
    with torch.no_grad():
        for images, labels in test_loader:
            out = model(images.to(device))
            test_preds.extend(out.argmax(1).cpu().numpy())
            test_labels.extend(labels.numpy())

    print("\nTEST ACCURACY:", round(accuracy_score(test_labels, test_preds) * 100, 2), "%")
    print("TEST MACRO F1:", round(f1_score(test_labels, test_preds, average="macro", zero_division=0) * 100, 2), "%")
    print(classification_report(test_labels, test_preds, target_names=CLASS_NAMES, zero_division=0))

    cm = confusion_matrix(test_labels, test_preds)
    disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=CLASS_NAMES)
    fig, ax = plt.subplots(figsize=(9, 7))
    disp.plot(ax=ax, cmap="Blues", xticks_rotation=45)
    plt.title("PulmoVision AI - Improved 5-Class Test Confusion Matrix")
    plt.tight_layout()
    plt.savefig(save_dir / "5class_confusion_matrix.png", dpi=300)


if __name__ == "__main__":
    main()
