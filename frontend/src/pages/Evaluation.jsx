import React, { useState } from 'react';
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
import { BarChart3, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { API_BASE_URL } from '../data/researchData';

export default function Evaluation({ researchData }) {
  const [viewTab, setViewTab] = useState('interactive'); // 'interactive' | 'notebook'
  const { evaluation, training } = researchData;
  const cm = evaluation.confusion_matrix;

  const totalPerRow = cm.matrix.map((row) => row.reduce((a, b) => a + b, 0));

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Test Accuracy', value: `${(evaluation.test_accuracy * 100).toFixed(2)}%`, sub: `879 held-out test images`, color: 'text-emerald-400' },
          { label: 'Test Macro F1', value: `${(evaluation.macro_f1 * 100).toFixed(2)}%`, sub: 'Unweighted mean across 3 classes', color: 'text-cyan-400' },
          { label: 'Weighted F1 Score', value: `${(evaluation.weighted_f1 * 100).toFixed(2)}%`, sub: `Precision: ${(evaluation.weighted_precision * 100).toFixed(2)}%`, color: 'text-blue-400' },
          { label: 'Best Checkpoint', value: `Epoch ${training.best_epoch}`, sub: `Val Macro F1: ${(training.best_val_macro_f1 * 100).toFixed(2)}%`, color: 'text-teal-400' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5">
            <div className="text-xs font-medium uppercase tracking-wider text-slate-400">{card.label}</div>
            <div className={`mt-2 font-mono text-2xl font-bold ${card.color}`}>{card.value}</div>
            <div className="mt-1 text-xs text-slate-400">{card.sub}</div>
          </div>
        ))}
      </section>

      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0b1220] px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <BarChart3 className="h-4 w-4 text-cyan-400" />
          <span>All metrics verified from <code className="text-cyan-300">Untitled13.ipynb</code> Cell 10 &amp; Cell 11 outputs.</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewTab('interactive')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              viewTab === 'interactive'
                ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            Interactive Charts
          </button>
          <button
            onClick={() => setViewTab('notebook')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              viewTab === 'notebook'
                ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Original Colab Plots
          </button>
        </div>
      </div>

      {viewTab === 'interactive' ? (
        <>
          {/* Per-Class Metrics + Confusion Matrix */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Per-class Precision/Recall/F1 */}
            <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 lg:col-span-6">
              <h4 className="text-base font-semibold text-slate-100">
                Per-Class Classification Performance
              </h4>
              <p className="mt-0.5 text-xs text-slate-400">
                Normal achieves 93.07% F1; Viral Pneumonia is hardest due to visual overlap with Bacterial Pneumonia.
              </p>

              <div className="mt-4 h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={evaluation.per_class.map((c) => ({
                      class: c.class,
                      Precision: Number((c.precision * 100).toFixed(2)),
                      Recall: Number((c.recall * 100).toFixed(2)),
                      'F1 Score': Number((c.f1 * 100).toFixed(2)),
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="class" stroke="#94a3b8" fontSize={11} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Precision" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Recall" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="F1 Score" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-2">Class</th>
                      <th className="py-2 px-2 text-right">Precision</th>
                      <th className="py-2 px-2 text-right">Recall</th>
                      <th className="py-2 px-2 text-right">F1</th>
                      <th className="py-2 pl-2 text-right">Support</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 font-mono">
                    {evaluation.per_class.map((row) => (
                      <tr key={row.class} className="text-slate-200">
                        <td className="py-2.5 pr-2 font-sans font-medium">{row.class}</td>
                        <td className="py-2.5 px-2 text-right">{(row.precision * 100).toFixed(2)}%</td>
                        <td className="py-2.5 px-2 text-right">{(row.recall * 100).toFixed(2)}%</td>
                        <td className="py-2.5 px-2 text-right text-cyan-300">{(row.f1 * 100).toFixed(2)}%</td>
                        <td className="py-2.5 pl-2 text-right text-slate-400">{row.support}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Interactive 3x3 Confusion Matrix */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 lg:col-span-6">
              <div>
                <h4 className="text-base font-semibold text-slate-100">
                  3-Class Confusion Matrix (n = 879)
                </h4>
                <p className="mt-0.5 text-xs text-slate-400">
                  Rows = Actual Class · Columns = Predicted Class
                </p>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full border-collapse text-center text-xs">
                    <thead>
                      <tr>
                        <th className="p-2 text-left text-[11px] font-medium text-slate-400">Actual \ Pred</th>
                        {cm.labels.map((lbl) => (
                          <th key={lbl} className="p-2 text-[11px] font-semibold text-slate-300">
                            {lbl.replace(' Pneumonia', '')}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {cm.matrix.map((row, rIdx) => (
                        <tr key={cm.labels[rIdx]}>
                          <td className="p-2 text-left text-xs font-semibold text-slate-300">
                            {cm.labels[rIdx].replace(' Pneumonia', '')}
                          </td>
                          {row.map((val, cIdx) => {
                            const isDiag = rIdx === cIdx;
                            const pct = ((val / totalPerRow[rIdx]) * 100).toFixed(1);
                            return (
                              <td key={cIdx} className="p-1.5">
                                <div
                                  className={`rounded-xl border p-3 transition ${
                                    isDiag
                                      ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                                      : val > 50
                                      ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                                      : 'border-slate-800 bg-[#070d18] text-slate-300'
                                  }`}
                                >
                                  <div className="font-mono text-lg font-bold">{val}</div>
                                  <div className="font-mono text-[10px] opacity-75">{pct}%</div>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-800 bg-[#070d18] p-4 text-xs leading-relaxed text-slate-300">
                <div className="flex items-center gap-2 font-semibold text-slate-100">
                  <CheckCircle2 className="h-4 w-4 text-teal-400" />
                  Key Error Analysis Finding
                </div>
                <p className="mt-1.5 text-slate-400">
                  The model strongly separates <strong>Normal</strong> from Pneumonia (215/238 correct; only 4 Bacterial
                  and 5 Viral cases misclassified as Normal). Most errors occur between{' '}
                  <strong>Bacterial</strong> and <strong>Viral</strong> subtypes (76 Bacterial → Viral; 71 Viral → Bacterial).
                </p>
              </div>
            </div>
          </section>

          {/* 10-Epoch Accuracy & Loss Curves */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6">
              <h4 className="text-base font-semibold text-slate-100">
                Training vs. Validation Accuracy (10 Epochs)
              </h4>
              <p className="mt-0.5 text-xs text-slate-400">
                Train Acc reaches 83.24% while Val Acc peaks at 79.52% (Epoch 10).
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={training.history.map((h) => ({
                      epoch: `Ep ${h.epoch}`,
                      'Train Acc': Number((h.train_acc * 100).toFixed(2)),
                      'Val Acc': Number((h.val_acc * 100).toFixed(2)),
                      'Val Macro F1': Number((h.val_f1 * 100).toFixed(2)),
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={11} />
                    <YAxis domain={[60, 90]} stroke="#94a3b8" fontSize={11} unit="%" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="Train Acc" stroke="#22d3ee" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Val Acc" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Val Macro F1" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6">
              <h4 className="text-base font-semibold text-slate-100">
                Training vs. Validation Loss (10 Epochs)
              </h4>
              <p className="mt-0.5 text-xs text-slate-400">
                Weighted CrossEntropyLoss steadily decreases on training (0.8540 → 0.3714) and stabilizes on validation (0.4863).
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={training.history.map((h) => ({
                      epoch: `Ep ${h.epoch}`,
                      'Train Loss': h.train_loss,
                      'Val Loss': h.val_loss,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="Train Loss" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Val Loss" stroke="#ec4899" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </>
      ) : (
        /* Original Colab Plots from results/ */
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[
            { title: 'Confusion Matrix (3class_confusion_matrix.png)', file: '3class_confusion_matrix.png' },
            { title: 'Training & Validation Accuracy (accuracy_graph.png)', file: 'accuracy_graph.png' },
            { title: 'Training & Validation Loss (loss_graph.png)', file: 'loss_graph.png' },
            { title: 'Sample Grad-CAM Output (3class_gradcam.png)', file: '3class_gradcam.png' },
          ].map((plot) => (
            <div key={plot.file} className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5">
              <h4 className="mb-3 text-sm font-semibold text-slate-100">{plot.title}</h4>
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-white p-2">
                <img
                  src={`${API_BASE_URL}/results/${plot.file}`}
                  alt={plot.title}
                  className="mx-auto w-full object-contain"
                />
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
