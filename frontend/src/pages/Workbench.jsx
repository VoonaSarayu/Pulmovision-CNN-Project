import React, { useState } from 'react';
import { motion } from 'motion/react';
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
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  RefreshCw,
  ScanSearch,
  ShieldAlert,
  UploadCloud,
} from 'lucide-react';
import { CLASS_NAMES_5 } from '../data/researchData';

const CLASS_PALETTE = {
  Normal: { badge: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40', bar: '#10b981' },
  'Bacterial Pneumonia': { badge: 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40', bar: '#0ea5e9' },
  'Viral Pneumonia': { badge: 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40', bar: '#6366f1' },
  'COVID-19': { badge: 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40', bar: '#f59e0b' },
  Tuberculosis: { badge: 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/40', bar: '#f43f5e' },
};

export default function Workbench({
  fileInputRef,
  selectedFile,
  previewUrl,
  imageDims,
  result,
  loading,
  error,
  onSelectFile,
  onAnalyze,
  onReset,
}) {
  const [dragActive, setDragActive] = useState(false);
  const [viewMode, setViewMode] = useState('overlay'); // 'overlay' | 'original' | 'side'
  const [opacity, setOpacity] = useState(65);

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const baseName = result.filename.replace(/\.[^/.]+$/, '');
    const report = {
      project: 'PulmoVision AI (5-Class)',
      timestamp: new Date().toISOString(),
      filename: result.filename,
      original_dimensions: result.original_dimensions,
      processed_dimensions: result.processed_dimensions,
      prediction: result.prediction,
      top_1_class: result.top_1_class || result.prediction,
      top_2_class: result.top_2_class,
      confidence: result.confidence,
      confidence_margin: result.confidence_margin,
      probabilities: result.probabilities,
      inference_ms: result.inference_ms ?? result.inference_time_ms,
      target_layer: result.target_layer || 'model.features[12]',
      disclaimer: result.message,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PulmoVision_Report_${baseName}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadGradcam = () => {
    if (!result?.gradcam) return;
    const baseName = result.filename.replace(/\.[^/.]+$/, '');
    const a = document.createElement('a');
    a.href = `data:image/png;base64,${result.gradcam}`;
    a.download = `PulmoVision_GradCAM_${baseName}.png`;
    a.click();
  };

  const orderedClasses = result
    ? Object.entries(result.probabilities).sort((a, b) => b[1] - a[1])
    : CLASS_NAMES_5.map((c) => [c, 0]);

  const chartData = orderedClasses.map(([name, prob]) => ({
    name: name.replace(' Pneumonia', ''),
    fullName: name,
    probability: Number((prob * 100).toFixed(2)),
  }));

  const opacityEnabled = Boolean(result) && viewMode !== 'original';

  return (
    <div className="space-y-4">
      {/* Main 2-Column Workbench */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        {/* Left: Solid Dark Radiology Viewport inside Liquid Glass Frame */}
        <div className="liquid-glass rounded-2xl p-3.5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
            <div className="inline-flex rounded-full border border-white/10 bg-black/40 p-1">
              {[
                { id: 'overlay', label: 'Grad-CAM Overlay' },
                { id: 'original', label: 'Original X-ray' },
                { id: 'side', label: 'Side-by-Side' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 ${
                    viewMode === tab.id
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              className="flex items-center gap-2"
              title={
                viewMode === 'original'
                  ? 'Heatmap opacity applies to Grad-CAM Overlay and Side-by-Side views'
                  : 'Adjust Grad-CAM heatmap overlay opacity'
              }
            >
              <span className="text-xs text-white/50">Heatmap Opacity</span>
              <input
                type="range"
                min={0}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-24 accent-[#00d2ff] disabled:opacity-40"
                disabled={!opacityEnabled}
              />
              <span className="w-9 text-right font-mono text-xs text-white/80">
                {opacity}%
              </span>
            </div>
          </div>

          {/* Solid #070b12 PACS Viewport */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-xl border border-slate-700/70 bg-[#070b12] text-white transition ${
              dragActive ? 'ring-2 ring-sky-400' : ''
            }`}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 font-mono text-[11px] text-white/70">
              <div className="flex items-center gap-2 truncate">
                <span
                  className={`h-2 w-2 rounded-full ${
                    result ? 'bg-emerald-400' : selectedFile ? 'bg-amber-400' : 'bg-white/30'
                  }`}
                />
                <span className="truncate">
                  {selectedFile
                    ? `${selectedFile.name}${imageDims ? ` · ${imageDims.width}×${imageDims.height}px` : ''}`
                    : 'NO X-RAY LOADED · DRAG & DROP OR UPLOAD'}
                </span>
              </div>
              {selectedFile && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/80 hover:bg-white/10"
                  >
                    Change
                  </button>
                  <button
                    onClick={onReset}
                    className="rounded-full border border-white/15 bg-white/5 p-1 text-white/70 hover:bg-white/10"
                    title="Reset"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Center Display */}
            <div className="flex flex-1 items-center justify-center p-3">
              {!selectedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-8 py-9 text-center transition hover:border-[#00d2ff]/50 hover:bg-white/[0.04]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#A4F4FD]">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-white">
                    Drag &amp; drop a chest X-ray image here
                  </p>
                  <p className="mt-1 text-xs text-white/50">
                    PNG, JPG, JPEG, BMP, WEBP, or TIFF · max 20 MB
                  </p>
                  <span className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-1.5 text-xs font-semibold text-black transition hover:bg-white/90">
                    Choose X-ray File
                  </span>
                </div>
              ) : loading ? (
                <div className="flex flex-col items-center gap-3 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-[#00d2ff]" />
                  <p className="font-mono text-xs text-white/70">
                    Running 5-class PulmoVisionCNN &amp; Grad-CAM...
                  </p>
                </div>
              ) : result ? (
                viewMode === 'side' ? (
                  <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1 text-center">
                      <img
                        src={`data:image/png;base64,${result.original_image}`}
                        alt="Original (224×224)"
                        className="mx-auto aspect-square w-full max-w-[190px] rounded-lg border border-white/10 bg-black object-contain"
                      />
                      <div className="font-mono text-[10px] text-white/60">Original (224×224)</div>
                    </div>
                    <div className="space-y-1 text-center">
                      <img
                        src={`data:image/png;base64,${result.gradcam_heatmap}`}
                        alt="Grad-CAM Heatmap"
                        className="mx-auto aspect-square w-full max-w-[190px] rounded-lg border border-white/10 bg-black object-contain"
                      />
                      <div className="font-mono text-[10px] text-white/60">Grad-CAM Heatmap</div>
                    </div>
                    <div className="space-y-1 text-center">
                      <div className="relative mx-auto aspect-square w-full max-w-[190px] overflow-hidden rounded-lg border border-white/10 bg-black">
                        <img
                          src={`data:image/png;base64,${result.original_image}`}
                          alt="Original base"
                          className="h-full w-full object-contain"
                        />
                        <img
                          src={`data:image/png;base64,${result.gradcam_heatmap}`}
                          alt="Grad-CAM Overlay"
                          className="absolute inset-0 h-full w-full object-contain transition-opacity"
                          style={{ opacity: opacity / 100 }}
                        />
                      </div>
                      <div className="font-mono text-[10px] text-white/60">
                        Grad-CAM Overlay ({opacity}%)
                      </div>
                    </div>
                  </div>
                ) : viewMode === 'original' ? (
                  <img
                    src={`data:image/png;base64,${result.original_image}`}
                    alt="Original X-ray"
                    className="max-h-[275px] w-auto rounded-lg object-contain"
                  />
                ) : (
                  <div className="relative flex items-center justify-center">
                    <img
                      src={`data:image/png;base64,${result.original_image}`}
                      alt="Original X-ray"
                      className="max-h-[275px] w-auto rounded-lg object-contain"
                    />
                    <img
                      src={`data:image/png;base64,${result.gradcam_heatmap}`}
                      alt="Grad-CAM Heatmap"
                      className="absolute inset-0 m-auto max-h-[275px] w-auto rounded-lg object-contain transition-opacity"
                      style={{ opacity: opacity / 100 }}
                    />
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center gap-3 text-center">
                  <img
                    src={previewUrl}
                    alt="Selected X-ray preview"
                    className="max-h-[240px] w-auto rounded-lg border border-white/10 object-contain"
                  />
                  <button
                    onClick={() => onAnalyze()}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2 text-xs font-semibold text-black transition hover:bg-white/90"
                  >
                    <ScanSearch className="h-4 w-4" />
                    Analyze X-ray
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Colorbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-2 font-mono text-[11px] text-white/55">
              <div className="flex items-center gap-2">
                <span>0.0 Low</span>
                <div
                  className="h-2 w-28 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #1d4ed8 0%, #06b6d4 35%, #eab308 70%, #dc2626 100%)',
                  }}
                />
                <span>1.0 High</span>
              </div>
              <div>Target: model.features[12] · 224×224 Grayscale</div>
            </div>
          </div>

          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right: Liquid-Glass Prediction & Probability Cards */}
        <div className="flex flex-col gap-3.5 lg:col-span-5">
          {/* Card 1: Prediction & 5-Class Probabilities */}
          <div className="liquid-glass rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-white/50">CNN Predicted Class</div>
                <div className="mt-1">
                  {result ? (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        CLASS_PALETTE[result.prediction]?.badge || 'bg-[#00d2ff]/20 text-[#A4F4FD]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {result.prediction}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/60">
                      Awaiting X-ray Analysis
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-medium text-white/50">Confidence</div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-white">
                  {result ? `${(result.confidence * 100).toFixed(2)}%` : '—'}
                </div>
                {result?.confidence_margin !== undefined && (
                  <div className="font-mono text-[10px] text-white/45">
                    Margin: +{(result.confidence_margin * 100).toFixed(1)}% vs {result.top_2_class?.replace(' Pneumonia', '')}
                  </div>
                )}
              </div>
            </div>

            {/* 5-Class Softmax Bars */}
            <div className="mt-3.5 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white/90">5-Class Probability Distribution</span>
                <span className="font-mono text-[11px] text-white/40">Softmax (5-way)</span>
              </div>

              <div className="mt-2.5 space-y-2">
                {orderedClasses.map(([cls, prob]) => {
                  const pct = (prob * 100).toFixed(2);
                  const color = CLASS_PALETTE[cls]?.bar || '#00d2ff';
                  return (
                    <div key={cls} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-white/80">{cls}</span>
                        <span className="font-mono font-semibold text-white">
                          {result ? `${pct}%` : '0.00%'}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${result ? pct : 0}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {result && (
                <div className="mt-3 h-28 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" fontSize={10} />
                      <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.5)" fontSize={10} unit="%" />
                      <Tooltip
                        formatter={(v) => [`${v}%`, 'Probability']}
                        contentStyle={{
                          backgroundColor: '#0e1014',
                          borderColor: 'rgba(255,255,255,0.15)',
                          borderRadius: '10px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="probability" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.fullName}
                            fill={CLASS_PALETTE[entry.fullName]?.bar || '#00d2ff'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Grad-CAM & Actions */}
          <div className="liquid-glass rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Eye className="h-4 w-4 text-[#A4F4FD]" />
                Grad-CAM &amp; Export
              </div>
              <span className="font-mono text-xs text-[#A4F4FD]">
                {result ? `${result.inference_ms ?? result.inference_time_ms} ms` : 'Normalize(0.5, 0.5)'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                onClick={selectedFile ? () => onAnalyze() : () => fileInputRef.current?.click()}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black transition hover:bg-white/90 active:scale-[0.98] disabled:opacity-60 sm:col-span-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : selectedFile ? (
                  <>
                    <ScanSearch className="h-4 w-4" />
                    {result ? 'Re-run Analysis' : 'Analyze X-ray'}
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4" />
                    Upload Chest X-ray
                  </>
                )}
              </button>

              <button
                onClick={handleDownloadJson}
                disabled={!result}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                JSON Report
              </button>

              <button
                onClick={handleDownloadGradcam}
                disabled={!result}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Grad-CAM PNG
              </button>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-500/10 p-2.5 text-[11px] text-amber-200/90">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>Experimental academic prototype — not medical advice.</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
