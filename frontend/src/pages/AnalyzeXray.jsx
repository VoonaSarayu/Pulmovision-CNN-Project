import React, { useRef, useState } from 'react';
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
  FileImage,
  Loader2,
  ScanSearch,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { API_BASE_URL } from '../data/researchData';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/bmp', 'image/webp', 'image/tiff'];
const ALLOWED_EXTS = ['.png', '.jpg', '.jpeg', '.bmp', '.webp', '.tif', '.tiff'];
const MAX_SIZE_BYTES = 20 * 1024 * 1024;

const CLASS_STYLE = {
  Normal: {
    badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    bar: '#10b981',
  },
  'Bacterial Pneumonia': {
    badge: 'border-blue-500/40 bg-blue-500/15 text-blue-300',
    bar: '#3b82f6',
  },
  'Viral Pneumonia': {
    badge: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
    bar: '#22d3ee',
  },
};

export default function AnalyzeXray({ backendHealth }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [imageDims, setImageDims] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [viewMode, setViewMode] = useState('triple'); // 'triple' | 'blend'
  const [blendAlpha, setBlendAlpha] = useState(40);

  const validateAndSetFile = (file) => {
    setError('');
    setResult(null);

    if (!file) return;

    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    const validMime = ALLOWED_TYPES.includes(file.type);
    const validExt = ALLOWED_EXTS.includes(ext);

    if (!validMime && !validExt) {
      setError('Unsupported file format. Please upload a PNG, JPG, JPEG, BMP, WEBP, or TIFF chest X-ray image.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError('File size exceeds the 20 MB maximum limit.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);

    const img = new Image();
    img.onload = () => {
      setImageDims({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;

    setSelectedFile(file);
    setPreviewUrl(url);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setImageDims(null);
    setResult(null);
    setError('');
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError('');
    setProgress(20);

    const progressTimer = setInterval(() => {
      setProgress((prev) => (prev < 85 ? prev + 12 : prev));
    }, 180);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Inference failed on backend.');
      }

      setProgress(100);
      setResult(data);
    } catch (err) {
      setError(
        err.message ||
          'Unable to reach FastAPI backend. Ensure uvicorn is running on port 8000.'
      );
    } finally {
      clearInterval(progressTimer);
      setLoading(false);
    }
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const report = {
      project: 'PulmoVision AI',
      timestamp: new Date().toISOString(),
      filename: result.filename,
      original_dimensions: result.original_dimensions,
      processed_dimensions: result.processed_dimensions,
      prediction: result.prediction,
      confidence: result.confidence,
      probabilities: result.probabilities,
      inference_time_ms: result.inference_time_ms,
      gradcam_layer: result.gradcam_layer,
      disclaimer: result.message,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulmovision_analysis_${result.filename.replace(/\.[^/.]+$/, '')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadGradcam = () => {
    if (!result?.gradcam) return;
    const a = document.createElement('a');
    a.href = `data:image/png;base64,${result.gradcam}`;
    a.download = `pulmovision_gradcam_${result.filename.replace(/\.[^/.]+$/, '')}.png`;
    a.click();
  };

  const chartData = result
    ? Object.entries(result.probabilities).map(([name, prob]) => ({
        name,
        probability: Number((prob * 100).toFixed(2)),
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Top Info */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0b1220] p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            Live Chest X-ray Inference &amp; Grad-CAM Explainability
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Uploads are preprocessed identically to training (Grayscale → 224 × 224 → Tensor) and evaluated by{' '}
            <span className="font-mono text-cyan-300">pulmovision_inference.pth</span> via FastAPI.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
              backendHealth
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${backendHealth ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {backendHealth ? `FastAPI Connected (${backendHealth.device?.toUpperCase()})` : 'FastAPI Offline'}
          </span>
        </div>
      </div>

      {/* Upload & Preview Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload Zone */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 lg:col-span-5">
          <h4 className="text-sm font-semibold text-slate-100">1. Upload Chest X-ray Image</h4>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition ${
              dragActive
                ? 'border-cyan-400 bg-cyan-500/10'
                : 'border-slate-700 bg-[#070d18] hover:border-cyan-500/50 hover:bg-slate-900/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.png,.jpg,.jpeg,.bmp,.webp,.tif,.tiff"
              onChange={(e) => validateAndSetFile(e.target.files?.[0])}
              className="hidden"
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-400">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-200">
              Drag &amp; drop a chest X-ray here
            </p>
            <p className="mt-1 text-xs text-slate-400">
              or click to browse files (PNG, JPG, JPEG, BMP, WEBP, TIFF · max 20 MB)
            </p>
          </div>

          {/* File Preview Card */}
          {selectedFile && (
            <div className="mt-4 rounded-xl border border-slate-800 bg-[#070d18] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={previewUrl}
                    alt="Uploaded X-ray preview"
                    className="h-14 w-14 shrink-0 rounded-lg border border-slate-700 object-cover bg-black"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-100">
                      {selectedFile.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                      {imageDims ? ` · ${imageDims.width} × ${imageDims.height} px` : ''}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                  title="Remove image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {loading && (
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-[11px] text-cyan-300">
                    <span>Running CNN inference &amp; Grad-CAM...</span>
                    <span className="font-mono">{progress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-cyan-400 transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing X-ray...
                  </>
                ) : (
                  <>
                    <ScanSearch className="h-4 w-4" />
                    Analyze X-ray
                  </>
                )}
              </button>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Prediction Summary Panel */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="text-sm font-semibold text-slate-100">
              2. Classification Result &amp; Probability Distribution
            </h4>
            {result && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  JSON Report
                </button>
                <button
                  onClick={handleDownloadGradcam}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  Grad-CAM PNG
                </button>
              </div>
            )}
          </div>

          {!result ? (
            <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-xl border border-slate-800/80 bg-[#070d18] p-6 text-center">
              <FileImage className="h-10 w-10 text-slate-600" />
              <p className="mt-3 text-sm font-medium text-slate-300">
                No inference run yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Upload a chest X-ray image and click &ldquo;Analyze X-ray&rdquo; to obtain real 3-class probabilities
                and Grad-CAM localization from the PyTorch backend.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {/* Top Prediction Card */}
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#070d18] p-4 sm:flex-row sm:items-center">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Predicted Class
                  </span>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-sm font-semibold ${
                        CLASS_STYLE[result.prediction]?.badge || 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {result.prediction}
                    </span>
                  </div>
                </div>

                <div className="flex gap-6 font-mono">
                  <div>
                    <div className="text-[11px] text-slate-400">Confidence</div>
                    <div className="mt-0.5 text-lg font-bold text-slate-100">
                      {(result.confidence * 100).toFixed(2)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Latency</div>
                    <div className="mt-0.5 text-lg font-bold text-cyan-300">
                      {result.inference_time_ms} ms
                    </div>
                  </div>
                </div>
              </div>

              {/* 3-Class Probability Bars + Chart */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-3 rounded-xl border border-slate-800 bg-[#070d18] p-4">
                  <div className="text-xs font-medium text-slate-300">Softmax Probabilities</div>
                  {Object.entries(result.probabilities).map(([cls, prob]) => {
                    const pct = (prob * 100).toFixed(2);
                    const color = CLASS_STYLE[cls]?.bar || '#22d3ee';
                    return (
                      <div key={cls} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-200">{cls}</span>
                          <span className="font-mono font-semibold text-slate-100">{pct}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="h-44 rounded-xl border border-slate-800 bg-[#070d18] p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                      <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={115} />
                      <Tooltip
                        formatter={(v) => [`${v}%`, 'Probability']}
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="probability" radius={[0, 5, 5, 0]}>
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={CLASS_STYLE[entry.name]?.bar || '#22d3ee'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grad-CAM Visualization Section */}
      {result && (
        <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
            <div>
              <h4 className="text-base font-semibold text-slate-100">
                3. Visual Explainability — Grad-CAM Localization
              </h4>
              <p className="mt-0.5 font-mono text-xs text-slate-400">
                Target Layer: {result.gradcam_layer} · Input: 224 × 224 Grayscale
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('triple')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  viewMode === 'triple'
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                Side-by-Side (3 Panels)
              </button>
              <button
                onClick={() => setViewMode('blend')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  viewMode === 'blend'
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/40'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Interactive Opacity
              </button>
            </div>
          </div>

          {viewMode === 'triple' ? (
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                { title: 'Original X-ray (224 × 224)', src: result.original_image, desc: 'Preprocessed grayscale input tensor' },
                { title: 'Grad-CAM Heatmap (JET)', src: result.gradcam_heatmap, desc: 'Normalized spatial activation intensity' },
                { title: 'Grad-CAM Overlay (60/40)', src: result.gradcam, desc: 'Attention map blended over radiograph' },
              ].map((panel) => (
                <div key={panel.title} className="rounded-xl border border-slate-800 bg-[#070d18] p-3.5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">{panel.title}</span>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-slate-800 bg-black">
                    <img
                      src={`data:image/png;base64,${panel.src}`}
                      alt={panel.title}
                      className="mx-auto aspect-square w-full max-w-[280px] object-contain"
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">{panel.desc}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-4 rounded-xl border border-slate-800 bg-[#070d18] p-5">
              <div className="relative h-72 w-72 overflow-hidden rounded-xl border border-slate-700 bg-black">
                <img
                  src={`data:image/png;base64,${result.original_image}`}
                  alt="Original X-ray"
                  className="absolute inset-0 h-full w-full object-contain"
                />
                <img
                  src={`data:image/png;base64,${result.gradcam_heatmap}`}
                  alt="Grad-CAM Heatmap"
                  className="absolute inset-0 h-full w-full object-contain transition-opacity"
                  style={{ opacity: blendAlpha / 100 }}
                />
              </div>
              <div className="flex w-full max-w-xs items-center gap-3">
                <span className="text-xs text-slate-400">Heatmap Opacity</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={blendAlpha}
                  onChange={(e) => setBlendAlpha(Number(e.target.value))}
                  className="flex-1 accent-cyan-400"
                />
                <span className="font-mono text-xs text-cyan-300 w-10 text-right">{blendAlpha}%</span>
              </div>
            </div>
          )}

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5 text-xs leading-relaxed text-amber-200/85">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              <strong>Explainability Disclaimer:</strong> {result.message}
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
