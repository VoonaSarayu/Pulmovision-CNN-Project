export const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const CLASS_NAMES_5 = [
  'Normal',
  'Bacterial Pneumonia',
  'Viral Pneumonia',
  'COVID-19',
  'Tuberculosis',
];

export const ARCHITECTURE_BLOCKS_5 = [
  {
    id: 'input',
    name: 'Input Tensor',
    type: 'Input',
    outputShape: '1 × 224 × 224',
    params: '0',
    details: 'Single-channel grayscale chest X-ray resized to 224 × 224 and normalized with mean=0.5, std=0.5.',
    ops: ['Grayscale(1)', 'Resize(224×224)', 'ToTensor()', 'Normalize(0.5, 0.5)'],
  },
  {
    id: 'block1',
    name: 'Conv Block 1',
    type: 'Features',
    outputShape: '32 × 112 × 112',
    params: '384',
    details: 'Extracts low-level rib contours, lung boundaries, and intensity gradients.',
    ops: ['Conv2d(1→32, k=3, p=1)', 'BatchNorm2d(32)', 'ReLU()', 'MaxPool2d(2,2)'],
  },
  {
    id: 'block2',
    name: 'Conv Block 2',
    type: 'Features',
    outputShape: '64 × 56 × 56',
    params: '18,624',
    details: 'Captures local pulmonary textures and fine interstitial opacity patterns.',
    ops: ['Conv2d(32→64, k=3, p=1)', 'BatchNorm2d(64)', 'ReLU()', 'MaxPool2d(2,2)'],
  },
  {
    id: 'block3',
    name: 'Conv Block 3',
    type: 'Features',
    outputShape: '128 × 28 × 28',
    params: '74,112',
    details: 'Learns regional consolidation zones, bilateral haze, and cavitation cues.',
    ops: ['Conv2d(64→128, k=3, p=1)', 'BatchNorm2d(128)', 'ReLU()', 'MaxPool2d(2,2)'],
  },
  {
    id: 'block4',
    name: 'Conv Block 4 (Grad-CAM)',
    type: 'Features',
    outputShape: '256 × 14 × 14',
    params: '295,680',
    details: 'High-level thoracic representations. Grad-CAM hooks attach to model.features[12] (Conv2d 128→256).',
    ops: ['Conv2d(128→256, k=3, p=1)', 'BatchNorm2d(256)', 'ReLU()', 'MaxPool2d(2,2)'],
  },
  {
    id: 'flatten',
    name: 'Flatten Layer',
    type: 'Transition',
    outputShape: '50,176',
    params: '0',
    details: 'Flattens the 256 × 14 × 14 spatial feature volume into a 50,176-dim vector.',
    ops: ['Flatten(256×14×14 → 50,176)'],
  },
  {
    id: 'fc1',
    name: 'Dense + Dropout',
    type: 'Classifier',
    outputShape: '512',
    params: '25,690,624',
    details: 'Fully connected projection with Dropout(0.5) regularization to reduce overfitting.',
    ops: ['Linear(50,176→512)', 'ReLU()', 'Dropout(0.5)'],
  },
  {
    id: 'output',
    name: '5-Class Output',
    type: 'Output',
    outputShape: '5',
    params: '2,565',
    details: 'Outputs 5 logits (Normal, Bacterial, Viral, COVID-19, Tuberculosis) converted via Softmax.',
    ops: ['Linear(512→5)', 'Softmax (Inference)'],
  },
];

export const RESEARCH_FALLBACK_5 = {
  checkpoint: {
    checkpoint_file: 'pulmovision_5class_inference.pth',
    architecture: 'PulmoVisionCNN',
    num_classes: 5,
    class_names: CLASS_NAMES_5,
    input_size: 224,
    input_channels: 1,
    normalization_mean: 0.5,
    normalization_std: 0.5,
    total_parameters: 26081989,
    documented_metrics: {
      test_accuracy: 0.7386,
      test_macro_f1: 0.7917,
      best_val_macro_f1: 0.8369,
    },
  },
  dataset: {
    total_images: 6614,
    splits: { train: 5053, validation: 861, test: 700 },
    sources: [
      'Kaggle Pediatric Chest X-ray Pneumonia (Normal, Bacterial, Viral)',
      'Kaggle CoronaHack Chest X-Ray Dataset (58 metadata-confirmed COVID-19)',
      'Kaggle TB Chest Radiography Database (700 Tuberculosis)',
    ],
    classes: [
      { name: 'Normal', train: 1147, val: 202, test: 234, total: 1583 },
      { name: 'Bacterial Pneumonia', train: 2157, val: 381, test: 242, total: 2780 },
      { name: 'Viral Pneumonia', train: 1143, val: 202, test: 148, total: 1493 },
      { name: 'COVID-19', train: 46, val: 6, test: 6, total: 58 },
      { name: 'Tuberculosis', train: 560, val: 70, test: 70, total: 700 },
    ],
  },
  training: {
    epochs: 10,
    batch_size: 32,
    optimizer: 'Adam (lr=0.0001)',
    loss: 'Class-Weighted CrossEntropyLoss',
    best_epoch: 9,
    best_val_macro_f1: 0.8369,
    history: [
      { epoch: 1, train_loss: 1.0523, train_acc: 0.6370, val_loss: 0.6272, val_acc: 0.7805, val_f1: 0.7335 },
      { epoch: 2, train_loss: 0.5542, train_acc: 0.7370, val_loss: 0.5776, val_acc: 0.7584, val_f1: 0.7197 },
      { epoch: 3, train_loss: 0.4612, train_acc: 0.7586, val_loss: 0.5108, val_acc: 0.8037, val_f1: 0.7945 },
      { epoch: 4, train_loss: 0.4726, train_acc: 0.7687, val_loss: 0.5718, val_acc: 0.7770, val_f1: 0.7393 },
      { epoch: 5, train_loss: 0.3941, train_acc: 0.7776, val_loss: 0.5132, val_acc: 0.8084, val_f1: 0.8112 },
      { epoch: 6, train_loss: 0.3910, train_acc: 0.7801, val_loss: 0.4863, val_acc: 0.7933, val_f1: 0.7776 },
      { epoch: 7, train_loss: 0.3781, train_acc: 0.7825, val_loss: 0.4976, val_acc: 0.8130, val_f1: 0.8129 },
      { epoch: 8, train_loss: 0.3628, train_acc: 0.7948, val_loss: 0.4769, val_acc: 0.8037, val_f1: 0.7984 },
      { epoch: 9, train_loss: 0.3256, train_acc: 0.8015, val_loss: 0.4839, val_acc: 0.8177, val_f1: 0.8369 },
      { epoch: 10, train_loss: 0.3199, train_acc: 0.8039, val_loss: 0.4704, val_acc: 0.8165, val_f1: 0.8294 },
    ],
  },
  evaluation: {
    test_samples: 700,
    test_accuracy: 0.7386,
    macro_f1: 0.7917,
    weighted_f1: 0.72,
    per_class: [
      { class: 'Normal', precision: 0.94, recall: 0.41, f1: 0.57, support: 234 },
      { class: 'Bacterial Pneumonia', precision: 0.75, recall: 0.96, f1: 0.85, support: 242 },
      { class: 'Viral Pneumonia', precision: 0.53, recall: 0.77, f1: 0.63, support: 148 },
      { class: 'COVID-19', precision: 0.86, recall: 1.00, f1: 0.92, support: 6 },
      { class: 'Tuberculosis', precision: 1.00, recall: 0.99, f1: 0.99, support: 70 },
    ],
    confusion_matrix: {
      labels: CLASS_NAMES_5,
      matrix: [
        [95, 43, 95, 1, 0],
        [5, 233, 4, 0, 0],
        [1, 33, 114, 0, 0],
        [0, 0, 0, 6, 0],
        [0, 0, 1, 0, 69],
      ],
    },
  },
  plots: {
    confusion_matrix: '5class_confusion_matrix.png',
    gradcam: '5class_gradcam.png',
  },
};

export const DEMO_SAMPLES = [
  { label: 'Normal', file: 'normal.png' },
  { label: 'Bacterial Pneumonia', file: 'bacterial_pneumonia.png' },
  { label: 'Viral Pneumonia', file: 'viral_pneumonia.png' },
  { label: 'COVID-19', file: 'covid19.png' },
  { label: 'Tuberculosis', file: 'tuberculosis.png' },
];

export const CHALLENGES_5CLASS = [
  {
    title: 'Severe Class Imbalance (COVID-19: 58 vs. Bacterial: 2,780)',
    problem: 'Combining 3 Kaggle datasets resulted in 46 COVID-19 training images vs. 2,157 Bacterial Pneumonia images.',
    solution: 'Applied inverse-frequency class weights in CrossEntropyLoss and RandomHorizontalFlip augmentation during training.',
  },
  {
    title: 'Multi-Source Domain Shift & Normal Recall',
    problem: 'Combining pediatric normal/pneumonia X-rays with adult TB and COVID-19 cohorts caused Normal test recall to drop to 41% despite 94% precision.',
    solution: 'Reported per-class Precision/Recall/F1 transparently alongside Macro F1 (79.17%) and the 5×5 confusion matrix.',
  },
  {
    title: 'Normalization Consistency Across Inference',
    problem: 'The 5-class model was trained with Normalize(mean=0.5, std=0.5), which differs from unnormalized [0,1] tensors.',
    solution: 'Stored normalization_mean and normalization_std inside pulmovision_5class_inference.pth and enforced them in FastAPI.',
  },
  {
    title: 'Visual Explainability Without Pretrained Backbones',
    problem: 'A 26.08M-parameter CNN built from scratch needs transparent spatial verification for faculty review.',
    solution: 'Attached Grad-CAM hooks to model.features[12] (256×14×14) to render interactive heatmaps and overlays.',
  },
];
