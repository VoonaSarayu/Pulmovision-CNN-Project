import React from 'react';
import { motion } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info, ShieldAlert } from 'lucide-react';
import { API_BASE_URL } from '../data/researchData';

export default function ModelEvaluationView({ researchData }) {
  const { checkpoint, evaluation, training, plots } = researchData;
  const metrics = checkpoint.documented_metrics;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      {/* Top 5-Class KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: '5-Class Test Accuracy',
            value: `${(metrics.test_accuracy * 100).toFixed(2)}%`,
            sub: `Held-out test set (n = ${evaluation.test_samples})`,
            color: 'text-sky-300',
          },
          {
            label: '5-Class Test Macro F1',
            value: `${(metrics.test_macro_f1 * 100).toFixed(2)}%`,
            sub: 'Unweighted 5-class macro average',
            color: 'text-sky-200',
          },
          {
            label: 'Best Val Macro F1',
            value: `${(metrics.best_val_macro_f1 * 100).toFixed(2)}%`,
            sub: `Selected at Epoch ${training.best_epoch}`,
            color: 'text-emerald-400',
          },
          {
            label: 'Trainable Parameters',
            value: `${(checkpoint.total_parameters / 1_000_000).toFixed(2)}M`,
            sub: 'Custom CNN from scratch (5 classes)',
            color: 'text-white',
          },
        ].map((card) => (
          <div key={card.label} className="liquid-glass rounded-2xl p-5">
            <div className="text-xs font-medium text-slate-400">{card.label}</div>
            <div className={`mt-2 font-mono text-2xl font-bold ${card.color}`}>{card.value}</div>
            <div className="mt-1 text-xs text-slate-400">{card.sub}</div>
          </div>
        ))}
      </section>

      {/* Per-Class Metrics + Real 5-Class Confusion Matrix Image */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="liquid-glass rounded-2xl p-5 lg:col-span-6">
          <h3 className="text-sm font-semibold text-white">Per-Class Precision, Recall &amp; F1 (n = 700)</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Held-Out Test Set Evaluation (n = 700)
          </p>

          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={evaluation.per_class.map((c) => ({
                  class: c.class.replace(' Pneumonia', ''),
                  Precision: Number((c.precision * 100).toFixed(1)),
                  Recall: Number((c.recall * 100).toFixed(1)),
                  'F1 Score': Number((c.f1 * 100).toFixed(1)),
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="class" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: 'rgba(255,255,255,0.15)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Precision" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Recall" fill="#3D81E3" radius={[4, 4, 0, 0]} />
                <Bar dataKey="F1 Score" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2">Class</th>
                  <th className="py-2 text-right">Precision</th>
                  <th className="py-2 text-right">Recall</th>
                  <th className="py-2 text-right">F1</th>
                  <th className="py-2 text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 font-mono">
                {evaluation.per_class.map((row) => (
                  <tr key={row.class} className="text-slate-200">
                    <td className="py-2 font-sans font-medium">{row.class}</td>
                    <td className="py-2 text-right">{(row.precision * 100).toFixed(0)}%</td>
                    <td className="py-2 text-right">{(row.recall * 100).toFixed(0)}%</td>
                    <td className="py-2 text-right font-semibold text-sky-300">{(row.f1 * 100).toFixed(0)}%</td>
                    <td className="py-2 text-right text-slate-400">{row.support}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-sky-400/25 bg-[#0f172a]/90 px-3 py-2 text-xs text-slate-200">
            <Info className="h-4 w-4 shrink-0 text-sky-300" />
            <span>
              <strong className="text-sky-200">Normal (94% Prec / 41% Rec):</strong> Sensitivity-first domain-shift trade-off across pediatric &amp; adult cohorts.
            </span>
          </div>
        </div>

        {/* Real 5-Class Confusion Matrix */}
        <div className="liquid-glass rounded-2xl p-5 lg:col-span-6">
          <h3 className="text-sm font-semibold text-white">5-Class Test Confusion Matrix (n = 700)</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Held-Out Test Set Evaluation (n = 700)
          </p>
          <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-white p-2">
            <img
              src={`${API_BASE_URL}/results/${plots.confusion_matrix}`}
              alt="5-Class Test Confusion Matrix"
              className="mx-auto w-full rounded-lg object-contain"
            />
          </div>
        </div>
      </section>

      {/* 10-Epoch Accuracy & Loss Curves */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="liquid-glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white">Training &amp; Validation Accuracy (10 Epochs)</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Best Validation Macro F1: 83.69% at Epoch 9 · <span className="text-sky-300">Val Macro F1 is scaled to 0–100%</span> to match the accuracy Y-axis.
          </p>
          <div className="mt-4 h-60 w-full rounded-xl border border-white/10 bg-[#0f172a]/80 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={training.history.map((h) => ({
                  epoch: `Ep ${h.epoch}`,
                  'Train Acc': Number((h.train_acc * 100).toFixed(2)),
                  'Val Acc': Number((h.val_acc * 100).toFixed(2)),
                  'Val Macro F1 (%)': Number((h.val_f1 * 100).toFixed(2)),
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[55, 90]} stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name === 'Val Macro F1 (%)' ? 'Val Macro F1 (scaled 0–100%)' : name]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: 'rgba(255,255,255,0.15)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Train Acc" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Val Acc" stroke="#3D81E3" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Val Macro F1 (%)" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="liquid-glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white">Training &amp; Validation Loss (10 Epochs)</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Class-Weighted CrossEntropyLoss across 10 epochs (Adam lr = 0.0001)
          </p>
          <div className="mt-4 h-60 w-full rounded-xl border border-white/10 bg-[#0f172a]/80 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={training.history.map((h) => ({
                  epoch: `Ep ${h.epoch}`,
                  'Train Loss': h.train_loss,
                  'Val Loss': h.val_loss,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: 'rgba(255,255,255,0.15)',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Train Loss" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Val Loss" stroke="#f43f5e" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Real 5-Class Grad-CAM Reference + Academic Disclaimer */}
      <section className="liquid-glass rounded-2xl p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-white">5-Class Grad-CAM Reference</h3>
          <p className="mt-0.5 text-xs text-slate-400">Layer Activation Localization (model.features[12])</p>
        </div>
        <div className="overflow-hidden rounded-xl border border-white/10 bg-white p-2">
          <img
            src={`${API_BASE_URL}/results/${plots.gradcam}`}
            alt="Layer Activation Localization (model.features[12])"
            className="mx-auto max-h-[380px] w-full rounded-lg object-contain"
          />
        </div>
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/20 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200/90">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <strong>Academic Research Disclaimer:</strong> Predictions are experimental outputs from an academic
            from-scratch CNN prototype (73.86% test accuracy; 79.17% test Macro F1) and are not medical advice or a
            clinical diagnostic system.
          </span>
        </div>
      </section>
    </motion.div>
  );
}
