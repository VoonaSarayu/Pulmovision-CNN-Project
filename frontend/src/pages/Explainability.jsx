import React from 'react';
import { ArrowUpRight, Eye, Layers, ShieldAlert } from 'lucide-react';
import { API_BASE_URL } from '../data/researchData';

export default function Explainability({ onNavigate }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Eye className="h-3.5 w-3.5" />
              Gradient-weighted Class Activation Mapping (Grad-CAM)
            </div>
            <h3 className="mt-3 text-xl font-bold text-slate-100">
              Visual Model Explainability &amp; Attention Localization
            </h3>
            <p className="mt-1 max-w-3xl text-sm text-slate-400">
              Grad-CAM inspects the spatial activations of the final convolutional layer (<code className="text-cyan-300">model.features[12]</code>)
              to visualize which regions of a 224 × 224 chest X-ray most strongly influenced the predicted class score.
            </p>
          </div>
          <button
            onClick={() => onNavigate('analyze')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            Test Grad-CAM Live
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Actual Notebook Grad-CAM Example */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h4 className="text-base font-semibold text-slate-100">
              Verified Test-Set Grad-CAM Example (from Untitled13.ipynb)
            </h4>
            <p className="mt-0.5 text-xs text-slate-400">
              Actual: Viral Pneumonia | Predicted: Viral Pneumonia — Original X-ray, Grad-CAM Heatmap, and 60/40 Overlay
            </p>
          </div>
          <span className="font-mono text-xs text-teal-300">results/3class_gradcam.png</span>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-white p-3">
          <img
            src={`${API_BASE_URL}/results/3class_gradcam.png`}
            alt="PulmoVision AI 3-class Grad-CAM example"
            className="mx-auto w-full max-w-4xl object-contain"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#070d18] p-4">
            <div className="text-xs font-semibold text-slate-100">1. Original X-ray</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Preprocessed 224 × 224 single-channel grayscale radiograph showing the pediatric thoracic cavity, ribs, and lung fields.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#070d18] p-4">
            <div className="text-xs font-semibold text-slate-100">2. Grad-CAM Heatmap</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              14 × 14 spatial gradient-weighted activation map upsampled to 224 × 224 using the JET colormap (warmer colors indicate higher positive gradient weight).
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#070d18] p-4">
            <div className="text-xs font-semibold text-slate-100">3. Overlay Interpretation</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Highlights lung-field and mediastinal/border regions that contributed to the CNN&apos;s Viral Pneumonia logit; note that peripheral activations can also reflect dataset framing cues.
            </p>
          </div>
        </div>
      </section>

      {/* How Grad-CAM Works */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-cyan-400" />
          <h4 className="text-base font-semibold text-slate-100">
            How Grad-CAM Works in PulmoVision AI
          </h4>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: 'Step 1 · Forward Hook',
              text: 'Capture the 256 × 14 × 14 feature map activations A^k from model.features[12] during forward pass.',
            },
            {
              step: 'Step 2 · Backward Hook',
              text: 'Backpropagate the predicted class logit y^c to record gradients ∂y^c / ∂A^k at the same layer.',
            },
            {
              step: 'Step 3 · Channel Weights',
              text: 'Global-average-pool the gradients across height and width (14 × 14) to obtain importance weights α_k^c.',
            },
            {
              step: 'Step 4 · ReLU & Upsample',
              text: 'Compute ReLU(Σ α_k^c A^k), normalize to [0, 1], resize to 224 × 224, and blend (60% X-ray / 40% JET).',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl border border-slate-800 bg-[#070d18] p-4">
              <div className="font-mono text-xs font-semibold text-cyan-300">{item.step}</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mandatory Disclaimer */}
      <section className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 text-sm leading-relaxed text-amber-200/90">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div>
          <strong className="text-amber-200">Important Explainability Limitation:</strong>{' '}
          Grad-CAM represents approximate, coarse (14 × 14 upsampled) model attention for the predicted class. It does{' '}
          <strong>not</strong> provide verified anatomical lesion segmentation, bounding-box localization, or clinical
          diagnostic evidence.
        </div>
      </section>
    </div>
  );
}
