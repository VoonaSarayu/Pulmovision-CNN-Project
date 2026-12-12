import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Cpu, Layers, Sparkles } from 'lucide-react';
import { ARCHITECTURE_BLOCKS } from '../data/researchData';

export default function ModelArchitecture({ researchData }) {
  const [selectedBlock, setSelectedBlock] = useState(ARCHITECTURE_BLOCKS[4]); // Default to Block 4 (Grad-CAM)
  const totalParams = researchData.checkpoint.total_parameters;

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
              <Cpu className="h-3.5 w-3.5" />
              Custom PyTorch CNN · Built From Scratch
            </div>
            <h3 className="mt-3 text-xl font-bold text-slate-100">
              PulmoVisionCNN Architecture ({totalParams.toLocaleString()} Parameters)
            </h3>
            <p className="mt-1 max-w-3xl text-sm text-slate-400">
              Designed and trained from random weight initialization without any pretrained backbone (no ImageNet,
              ResNet, or VGG transfer learning). Click any block below to inspect tensor shapes, operations, and
              parameter counts.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-xl border border-slate-800 bg-[#070d18] px-4 py-3">
              <div className="text-[11px] text-slate-400">Input Tensor</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-cyan-300">1 × 224 × 224</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#070d18] px-4 py-3">
              <div className="text-[11px] text-slate-400">Total Parameters</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-emerald-300">~26.08M</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Layer Flow */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6">
        <h4 className="text-sm font-semibold text-slate-100">
          Interactive Layer-by-Layer Architecture Diagram
        </h4>
        <p className="mt-0.5 text-xs text-slate-400">
          Select a layer or convolutional block to view its internal operations and feature extraction role.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_BLOCKS.map((block, index) => {
            const active = selectedBlock.id === block.id;
            return (
              <div key={block.id} className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedBlock(block)}
                  className={`flex h-full w-full flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    active
                      ? 'border-cyan-400/60 bg-cyan-500/12 shadow-[0_0_24px_rgba(34,211,238,0.12)]'
                      : 'border-slate-800 bg-[#070d18] hover:border-slate-700 hover:bg-slate-900/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {block.type}
                    </span>
                    <span className="font-mono text-[11px] text-cyan-300">{block.outputShape}</span>
                  </div>

                  <div className="mt-3">
                    <div className="text-sm font-semibold text-slate-100">{block.name}</div>
                    <div className="mt-1 font-mono text-[11px] text-slate-400">
                      Params: {block.params}
                    </div>
                  </div>
                </button>
                {index < ARCHITECTURE_BLOCKS.length - 1 && (index + 1) % 4 !== 0 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-600 lg:block" />
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Block Details */}
        <div className="mt-5 rounded-xl border border-cyan-500/25 bg-[#070d18] p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-cyan-400" />
                <h5 className="text-base font-semibold text-slate-100">{selectedBlock.name}</h5>
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
                  Output: {selectedBlock.outputShape}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">{selectedBlock.details}</p>
            </div>

            <div className="shrink-0 space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                PyTorch Operations
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedBlock.ops.map((op) => (
                  <code
                    key={op}
                    className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-teal-300"
                  >
                    {op}
                  </code>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hierarchical Feature Extraction & Regularization */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
          <h4 className="text-base font-semibold text-slate-100">
            Hierarchical Feature Extraction
          </h4>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <span>
                <strong>Block 1 (32 filters, 112×112):</strong> Detects primitive edges, rib boundaries, and clavicle contours.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <span>
                <strong>Block 2 (64 filters, 56×56):</strong> Combines edges into local pulmonary textures and vascular markings.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <span>
                <strong>Block 3 (128 filters, 28×28):</strong> Captures regional density variations and patchy infiltrate patterns.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <span>
                <strong>Block 4 (256 filters, 14×14):</strong> Encodes high-level semantic thoracic representations used by both the classifier and Grad-CAM.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-400" />
            <h4 className="text-base font-semibold text-slate-100">
              Regularization &amp; Parameter Distribution
            </h4>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Each convolutional block pairs <code className="text-cyan-300">3×3</code> convolutions (padding=1) with{' '}
            <code className="text-cyan-300">BatchNorm2d</code> to stabilize internal covariate shift,{' '}
            <code className="text-cyan-300">ReLU</code> non-linearity, and{' '}
            <code className="text-cyan-300">2×2 MaxPool2d</code> for spatial downsampling.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Of the <strong>26,080,963</strong> total trainable parameters, <strong>388,800</strong> (1.49%) reside in the
            4 convolutional blocks, while <strong>25,692,163</strong> (98.51%) reside in the dense{' '}
            <code className="text-cyan-300">50,176 → 512 → 3</code> classifier, regularized with{' '}
            <code className="text-cyan-300">Dropout(0.5)</code>.
          </p>
        </div>
      </section>
    </div>
  );
}
