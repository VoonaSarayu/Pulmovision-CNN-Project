import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Database, FolderTree, Scale } from 'lucide-react';

export default function DatasetExplorer({ researchData }) {
  const { dataset } = researchData;

  return (
    <div className="space-y-6">
      {/* Dataset Source Header */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
              <Database className="h-3.5 w-3.5" />
              Kaggle Dataset · {dataset.license}
            </div>
            <h3 className="mt-3 text-xl font-bold text-slate-100">
              {dataset.name} ({dataset.total_images.toLocaleString()} Images)
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Source: <code className="text-cyan-300">{dataset.kaggle_slug}</code> — exceeds the 1,000-image faculty
              requirement by 5.85× and supports 3-class pneumonia subtyping.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0 font-mono">
            <div className="rounded-xl border border-slate-800 bg-[#070d18] px-3.5 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Train</div>
              <div className="mt-0.5 text-base font-bold text-cyan-300">{dataset.splits.train}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#070d18] px-3.5 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Validation</div>
              <div className="mt-0.5 text-base font-bold text-blue-300">{dataset.splits.validation}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#070d18] px-3.5 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Test</div>
              <div className="mt-0.5 text-base font-bold text-emerald-300">{dataset.splits.test}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stacked Split Chart + Class Weights Table */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 lg:col-span-7">
          <h4 className="text-base font-semibold text-slate-100">
            Stratified Train / Validation / Test Split by Class
          </h4>
          <p className="mt-0.5 text-xs text-slate-400">
            {dataset.splits.strategy}
          </p>

          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataset.classes} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="train" stackId="a" name="Train (4,230)" fill="#22d3ee" />
                <Bar dataKey="val" stackId="a" name="Validation (747)" fill="#3b82f6" />
                <Bar dataKey="test" stackId="a" name="Test (879)" fill="#10b981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-cyan-400" />
            <h4 className="text-base font-semibold text-slate-100">
              Class Counts &amp; Balanced Loss Weights
            </h4>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Computed via <code className="text-cyan-300">compute_class_weight(&quot;balanced&quot;)</code> on training labels.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 pr-3 font-medium">Class</th>
                  <th className="py-2.5 px-2 font-medium text-right">Total</th>
                  <th className="py-2.5 px-2 font-medium text-right">Share</th>
                  <th className="py-2.5 pl-2 font-medium text-right">Loss Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {dataset.classes.map((c) => (
                  <tr key={c.name} className="text-slate-200">
                    <td className="py-3 pr-3 font-sans font-medium">{c.name}</td>
                    <td className="py-3 px-2 text-right">{c.count.toLocaleString()}</td>
                    <td className="py-3 px-2 text-right text-slate-400">
                      {((c.count / dataset.total_images) * 100).toFixed(1)}%
                    </td>
                    <td className="py-3 pl-2 text-right text-cyan-300">{c.class_weight.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 rounded-xl border border-slate-800 bg-[#070d18] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <FolderTree className="h-4 w-4 text-teal-400" />
              3-Class Filename Extraction Logic
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              The original Kaggle folders contain <code className="text-slate-200">NORMAL</code> and{' '}
              <code className="text-slate-200">PNEUMONIA</code>. In <code className="text-cyan-300">Untitled13.ipynb</code>,
              all 5,856 images were pooled and labeled by filename: <code className="text-slate-200">NORMAL → 0</code>,{' '}
              <code className="text-slate-200">*_bacteria_* → 1</code>, and <code className="text-slate-200">*_virus_* → 2</code>.
            </p>
          </div>
        </div>
      </section>

      {/* Preprocessing Procedure */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
        <h4 className="text-base font-semibold text-slate-100">
          Image Preprocessing Pipeline
        </h4>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01. Grayscale Conversion',
              detail: 'Image.open(path).convert("L") and Grayscale(num_output_channels=1) standardize channel depth.',
            },
            {
              step: '02. Spatial Resizing',
              detail: 'transforms.Resize((224, 224)) maps variable-resolution chest X-rays to uniform 224×224 inputs.',
            },
            {
              step: '03. Tensor Normalization',
              detail: 'transforms.ToTensor() scales 8-bit pixel intensities from [0, 255] to float32 [0.0, 1.0].',
            },
            {
              step: '04. Batching',
              detail: 'DataLoader groups images into mini-batches of shape [32, 1, 224, 224] for GPU training.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl border border-slate-800 bg-[#070d18] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {item.step}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
