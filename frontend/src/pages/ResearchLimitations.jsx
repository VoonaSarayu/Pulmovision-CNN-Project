import React from 'react';
import { BookOpen, Compass, FileWarning, Lightbulb, ShieldAlert } from 'lucide-react';

export default function ResearchLimitations() {
  return (
    <div className="space-y-6">
      {/* Academic Research Disclosure Banner */}
      <section className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-amber-200">
              Academic Research Prototype &amp; Clinical Scope Disclosure
            </h3>
            <p className="text-sm leading-relaxed text-amber-100/90">
              PulmoVision AI is an academic deep learning research prototype developed for educational and engineering
              evaluation. It is <strong>not a medical device</strong> and is <strong>not intended for clinical diagnosis,
              triage, or treatment decisions</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Methodology Grid */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[
          {
            title: 'Research Objective',
            body: 'Design, train, and deploy a custom PyTorch CNN from scratch for 3-class chest X-ray classification (Normal, Bacterial Pneumonia, Viral Pneumonia) with visual Grad-CAM explainability.',
          },
          {
            title: 'Dataset Source & Splits',
            body: 'Kaggle Pediatric Pneumonia Chest X-ray Dataset (andrewmvd/pediatric-pneumonia-chest-xray, 5,856 images, CC BY 4.0), stratified into 4,230 Train, 747 Validation, and 879 Test images.',
          },
          {
            title: 'Model Design',
            body: '4-block CNN (32→64→128→256 filters) with BatchNorm2d, ReLU, MaxPool2d(2,2), Flatten(50,176), Linear(512), Dropout(0.5), and 3-class Linear output (26,080,963 parameters, no pretrained weights).',
          },
          {
            title: 'Training Methodology',
            body: 'Trained for 10 epochs on a Tesla T4 GPU with Adam (lr=0.0001), batch size 32, and balanced CrossEntropyLoss weights [1.2336, 0.7022, 1.3068]; best checkpoint selected by Validation Macro F1.',
          },
          {
            title: 'Evaluation Approach',
            body: 'Evaluated on 879 held-out test images using Accuracy (79.64%), Macro F1 (79.31%), Weighted F1 (79.88%), per-class Precision/Recall/F1, and a 3×3 confusion matrix.',
          },
          {
            title: 'Explainability Approach',
            body: 'Gradient-weighted Class Activation Mapping (Grad-CAM) attached to the 4th convolutional layer (model.features[12]) to visualize approximate spatial attention.',
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
              <BookOpen className="h-4 w-4" />
              {card.title}
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{card.body}</p>
          </div>
        ))}
      </section>

      {/* Main Findings & Explicit Limitations */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-teal-400" />
            <h4 className="text-base font-semibold text-slate-100">Main Research Findings</h4>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li className="rounded-xl border border-slate-800 bg-[#070d18] p-3.5 text-xs leading-relaxed">
              <strong>Strong Normal vs. Pneumonia Separation:</strong> The from-scratch CNN achieved{' '}
              <span className="font-mono text-emerald-300">95.98%</span> precision,{' '}
              <span className="font-mono text-emerald-300">90.34%</span> recall, and{' '}
              <span className="font-mono text-emerald-300">93.07%</span> F1 on Normal X-rays.
            </li>
            <li className="rounded-xl border border-slate-800 bg-[#070d18] p-3.5 text-xs leading-relaxed">
              <strong>Subtype Confusion Bottleneck:</strong> Bacterial Pneumonia achieved{' '}
              <span className="font-mono text-cyan-300">80.91%</span> F1, while Viral Pneumonia achieved{' '}
              <span className="font-mono text-amber-300">63.93%</span> F1, with 147 total cross-subtype errors between
              Bacterial and Viral classes.
            </li>
            <li className="rounded-xl border border-slate-800 bg-[#070d18] p-3.5 text-xs leading-relaxed">
              <strong>Balanced Loss Effectiveness:</strong> Class-weighted CrossEntropyLoss prevented majority-class
              collapse despite Bacterial Pneumonia comprising 47.5% of the dataset.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
          <div className="flex items-center gap-2">
            <FileWarning className="h-4 w-4 text-rose-400" />
            <h4 className="text-base font-semibold text-slate-100">Research Limitations</h4>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-300">
            <li className="rounded-xl border border-slate-800 bg-[#070d18] p-3.5">
              <strong>Pediatric Population Only:</strong> The dataset consists of pediatric chest X-rays; generalization
              to adult patients, different scanners, or external clinical cohorts has not been established.
            </li>
            <li className="rounded-xl border border-slate-800 bg-[#070d18] p-3.5">
              <strong>Dataset-Defined Labels:</strong> Bacterial and Viral categories are derived from Kaggle dataset
              filenames (<code className="text-slate-200">_bacteria_</code> / <code className="text-slate-200">_virus_</code>)
              and do not represent definitive microbiological pathogen confirmation.
            </li>
            <li className="rounded-xl border border-slate-800 bg-[#070d18] p-3.5">
              <strong>Remaining Overfitting &amp; Resolution:</strong> Training accuracy (83.24%) exceeds validation
              accuracy (79.52%) by 3.72 percentage points, and 224 × 224 resizing may blur subtle interstitial markings.
            </li>
            <li className="rounded-xl border border-slate-800 bg-[#070d18] p-3.5">
              <strong>Coarse Explainability:</strong> Grad-CAM maps (14 × 14 upsampled) indicate approximate model
              attention, not verified lesion segmentation.
            </li>
          </ul>
        </div>
      </section>

      {/* Future Improvements */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-cyan-400" />
          <h4 className="text-base font-semibold text-slate-100">Future Engineering &amp; Research Improvements</h4>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Data Augmentation',
              desc: 'Add controlled random affine rotations, slight brightness/contrast jitter, and horizontal flipping during training to reduce the train-val gap.',
            },
            {
              title: 'Global Average Pooling',
              desc: 'Replace Flatten(50,176) → Linear(512) with AdaptiveAvgPool2d(1,1) to drastically cut parameters from 26.08M and reduce overfitting.',
            },
            {
              title: 'Multi-Center Validation',
              desc: 'Evaluate on external adult and pediatric X-ray cohorts to measure cross-hospital and cross-device generalization.',
            },
            {
              title: 'Calibration & Uncertainty',
              desc: 'Incorporate temperature scaling and predictive entropy thresholds to flag low-confidence bacterial/viral borderline cases.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-slate-800 bg-[#070d18] p-4">
              <div className="text-xs font-semibold text-cyan-300">{item.title}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
