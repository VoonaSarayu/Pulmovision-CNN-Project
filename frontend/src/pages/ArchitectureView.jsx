import React, { useState } from 'react';
import { motion } from 'motion/react';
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
import { ArrowRight, Cpu, Database, Layers } from 'lucide-react';
import { ARCHITECTURE_BLOCKS_5 } from '../data/researchData';

export default function ArchitectureView({ researchData }) {
  const [selectedBlock, setSelectedBlock] = useState(ARCHITECTURE_BLOCKS_5[4]);
  const { checkpoint, dataset } = researchData;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Architecture Header */}
      <section className="liquid-glass rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-[#A4F4FD]">
              <Cpu className="h-3.5 w-3.5" />
              Custom 5-Class PyTorch CNN · Built From Scratch
            </div>
            <h2 className="mt-3 text-xl font-bold text-white">
              PulmoVisionCNN ({checkpoint.total_parameters.toLocaleString()} Parameters)
            </h2>
            <p className="mt-1 text-xs text-white/60">
              4 Conv blocks (32→64→128→256) · BatchNorm · ReLU · MaxPool · Flatten(50,176) · FC 512 · Dropout 0.5 · 5-class output · Grayscale 224×224 (Norm 0.5, 0.5)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0 font-mono">
            <div className="rounded-xl border border-white/10 bg-black/40 px-4 py-3">
              <div className="text-[11px] text-white/50">Input Tensor</div>
              <div className="mt-0.5 text-sm font-bold text-[#A4F4FD]">1 × 224 × 224</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/40 px-4 py-3">
              <div className="text-[11px] text-white/50">Output Classes</div>
              <div className="mt-0.5 text-sm font-bold text-[#00d2ff]">5 Classes</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Layer Explorer */}
      <section className="liquid-glass rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-white">Interactive Layer-by-Layer Architecture</h3>
        <p className="mt-0.5 text-xs text-white/50">
          Click any block to inspect its output shape, PyTorch operations, and parameter count.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_BLOCKS_5.map((block, idx) => {
            const active = selectedBlock.id === block.id;
            return (
              <div key={block.id} className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedBlock(block)}
                  className={`flex h-full w-full flex-col justify-between rounded-xl border p-4 text-left transition ${
                    active
                      ? 'border-[#00d2ff]/60 bg-[#00d2ff]/10'
                      : 'border-white/10 bg-black/30 hover:border-white/25 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white/70">
                      {block.type}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#A4F4FD]">
                      {block.outputShape}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="text-sm font-semibold text-white">{block.name}</div>
                    <div className="mt-1 font-mono text-[11px] text-white/50">Params: {block.params}</div>
                  </div>
                </button>
                {idx < ARCHITECTURE_BLOCKS_5.length - 1 && (idx + 1) % 4 !== 0 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-white/30 lg:block" />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 rounded-xl border border-[#00d2ff]/25 bg-black/40 p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#00d2ff]" />
                <h4 className="text-sm font-bold text-white">{selectedBlock.name}</h4>
                <span className="rounded-full border border-[#00d2ff]/30 bg-[#00d2ff]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#A4F4FD]">
                  {selectedBlock.outputShape}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-white/70">{selectedBlock.details}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {selectedBlock.ops.map((op) => (
                <code
                  key={op}
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#A4F4FD]"
                >
                  {op}
                </code>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Dataset & Class Distribution (6,614 Images from Untitled13 (1).ipynb) */}
      <section className="liquid-glass rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Database className="h-4 w-4 text-[#00d2ff]" />
              5-Class Dataset Distribution ({dataset.total_images.toLocaleString()} Images)
            </div>
            <p className="mt-1 text-xs text-white/55">
              Held-Out Test &amp; Split Distribution (n = {dataset.total_images.toLocaleString()} · Train: {dataset.splits.train.toLocaleString()} · Validation: {dataset.splits.validation} · Test: {dataset.splits.test})
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-64 lg:col-span-7">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataset.classes} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.55)" fontSize={11} />
                <YAxis stroke="rgba(255,255,255,0.55)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0e1014',
                    borderColor: 'rgba(255,255,255,0.15)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="train" stackId="a" name="Train (5,053)" fill="#00d2ff" />
                <Bar dataKey="val" stackId="a" name="Val (861)" fill="#3D81E3" />
                <Bar dataKey="test" stackId="a" name="Test (700)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-white/50">
                  <th className="py-2 pr-2">Class</th>
                  <th className="py-2 px-2 text-right">Train</th>
                  <th className="py-2 px-2 text-right">Val</th>
                  <th className="py-2 px-2 text-right">Test</th>
                  <th className="py-2 pl-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 font-mono">
                {dataset.classes.map((c) => (
                  <tr key={c.name} className="text-white/85">
                    <td className="py-2.5 pr-2 font-sans font-medium">{c.name}</td>
                    <td className="py-2.5 px-2 text-right">{c.train}</td>
                    <td className="py-2.5 px-2 text-right">{c.val}</td>
                    <td className="py-2.5 px-2 text-right">{c.test}</td>
                    <td className="py-2.5 pl-2 text-right text-[#A4F4FD]">{c.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
