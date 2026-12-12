import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import PipelineDiagram from '../components/PipelineDiagram';

const CLASS_COLORS = ['#22d3ee', '#3b82f6', '#14b8a6'];

export default function Overview({ researchData, onNavigate }) {
  const { dataset, evaluation, training, checkpoint } = researchData;

  const kpis = [
    {
      label: 'Kaggle Dataset Size',
      value: dataset.total_images.toLocaleString(),
      sub: 'Pediatric Chest X-rays (CC BY 4.0)',
      icon: Database,
      accent: 'text-cyan-400',
    },
    {
      label: 'Multiclass Targets',
      value: '3 Classes',
      sub: 'Normal · Bacterial · Viral',
      icon: Layers,
      accent: 'text-teal-400',
    },
    {
      label: 'Custom CNN (From Scratch)',
      value: `${(checkpoint.total_parameters / 1_000_000).toFixed(2)}M`,
      sub: '4 Conv Blocks · No Pretrained Weights',
      icon: Cpu,
      accent: 'text-blue-400',
    },
    {
      label: 'Held-Out Test Accuracy',
      value: `${(evaluation.test_accuracy * 100).toFixed(2)}%`,
      sub: `Macro F1: ${(evaluation.macro_f1 * 100).toFixed(2)}% (n=${evaluation.test_samples})`,
      icon: Activity,
      accent: 'text-emerald-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0b1526] via-[#091220] to-[#060b14] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Academic Deep Learning Research Prototype
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              PulmoVision AI: Intelligent Pneumonia Detection &amp; Lung Abnormality Localization
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              An end-to-end PyTorch convolutional neural network built completely from scratch (no pretrained backbone)
              to classify pediatric chest X-rays into <span className="font-medium text-cyan-300">Normal</span>,{' '}
              <span className="font-medium text-blue-300">Bacterial Pneumonia</span>, and{' '}
              <span className="font-medium text-teal-300">Viral Pneumonia</span>, paired with real-time{' '}
              <span className="font-medium text-slate-100">Grad-CAM</span> visual explainability.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <button
              onClick={() => onNavigate('analyze')}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              Analyze X-ray
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('evaluation')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-300"
            >
              View Evaluation
            </button>
          </div>
        </div>
      </section>

      {/* Faculty Requirements Strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          'Custom 4-Block CNN from Scratch',
          'Kaggle Dataset > 1,000 Images (5,856)',
          '3-Class Pneumonia Classification',
          'Live Upload, Inference & Grad-CAM',
        ].map((req) => (
          <div
            key={req}
            className="flex items-center gap-2.5 rounded-xl border border-slate-800/80 bg-[#0b1220] px-4 py-3 text-xs font-medium text-slate-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
            <span>{req}</span>
          </div>
        ))}
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 transition hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </span>
                <Icon className={`h-4 w-4 ${kpi.accent}`} />
              </div>
              <div className="mt-3 font-mono text-2xl font-bold text-slate-100">
                {kpi.value}
              </div>
              <p className="mt-1 text-xs text-slate-400">{kpi.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Dataset Distribution + Training & Evaluation Summary */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Dataset Class Distribution (5,856 Images)
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Kaggle Pediatric Pneumonia Chest X-ray Dataset (andrewmvd/pediatric-pneumonia-chest-xray)
              </p>
            </div>
            <button
              onClick={() => onNavigate('dataset')}
              className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              Dataset Details →
            </button>
          </div>

          <div className="mt-5 h-64 w-full">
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
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Total Images" radius={[6, 6, 0, 0]}>
                  {dataset.classes.map((_, index) => (
                    <Cell key={index} fill={CLASS_COLORS[index % CLASS_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 lg:col-span-5">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Training &amp; Evaluation Summary
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Verified metrics from Google Colab training (Untitled13.ipynb)
            </p>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <dt className="text-slate-400">Training Hardware</dt>
                <dd className="font-mono text-xs text-slate-200">{training.hardware}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <dt className="text-slate-400">Epochs / Best Epoch</dt>
                <dd className="font-mono text-xs text-slate-200">
                  {training.epochs} Epochs (Best: Epoch {training.best_epoch})
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <dt className="text-slate-400">Optimizer &amp; Loss</dt>
                <dd className="font-mono text-xs text-slate-200">
                  Adam (1e-4) · Weighted CE
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <dt className="text-slate-400">Split (Train / Val / Test)</dt>
                <dd className="font-mono text-xs text-slate-200">
                  {dataset.splits.train} / {dataset.splits.validation} / {dataset.splits.test}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                <dt className="text-slate-400">Test Accuracy / Macro F1</dt>
                <dd className="font-mono text-xs font-semibold text-emerald-400">
                  {(evaluation.test_accuracy * 100).toFixed(2)}% / {(evaluation.macro_f1 * 100).toFixed(2)}%
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">Weighted F1 Score</dt>
                <dd className="font-mono text-xs text-cyan-300">
                  {(evaluation.weighted_f1 * 100).toFixed(2)}%
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-200/85">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              <strong>Dataset Note:</strong> Images are pediatric chest X-rays. Bacterial and viral labels reflect
              dataset annotations rather than confirmed clinical pathogen diagnoses.
            </span>
          </div>
        </div>
      </section>

      {/* Interactive 14-Stage ML Pipeline */}
      <PipelineDiagram />
    </div>
  );
}
