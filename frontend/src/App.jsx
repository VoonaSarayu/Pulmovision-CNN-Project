import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, BarChart3, ScanSearch, Upload } from 'lucide-react';
import { API_BASE_URL, RESEARCH_FALLBACK_5 } from './data/researchData';
import ModelEvaluationView from './pages/ModelEvaluationView';
import Workbench from './pages/Workbench';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/bmp', 'image/webp', 'image/tiff'];
const ALLOWED_EXTS = ['.png', '.jpg', '.jpeg', '.bmp', '.webp', '.tif', '.tiff'];
const MAX_SIZE_BYTES = 20 * 1024 * 1024;

export default function App() {
  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('workbench'); // 'workbench' | 'architecture' | 'evaluation'
  const [backendHealth, setBackendHealth] = useState(null);
  const [researchData, setResearchData] = useState(RESEARCH_FALLBACK_5);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [imageDims, setImageDims] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadMetadata() {
      try {
        const [hRes, rRes] = await Promise.all([
          fetch(`${API_BASE_URL}/health`),
          fetch(`${API_BASE_URL}/api/research-data`),
        ]);
        if (mounted && hRes.ok) setBackendHealth(await hRes.json());
        if (mounted && rRes.ok) setResearchData(await rRes.json());
      } catch {
        if (mounted) setBackendHealth(null);
      }
    }
    loadMetadata();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSelectFile = (file) => {
    setError('');
    setResult(null);
    if (!file) return;

    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXTS.includes(ext)) {
      setError('Unsupported file format. Please upload PNG, JPG, JPEG, BMP, WEBP, or TIFF.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('File size exceeds the 20 MB limit.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setImageDims({ width: img.naturalWidth, height: img.naturalHeight });
    img.src = url;

    setSelectedFile(file);
    setPreviewUrl(url);
    setActiveTab('workbench');
  };

  const handleAnalyze = async (fileOverride = null) => {
    const targetFile = fileOverride instanceof File ? fileOverride : selectedFile;
    if (!targetFile) return;
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', targetFile);
      const res = await fetch(`${API_BASE_URL}/predict`, { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Inference failed.');
      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not reach FastAPI backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setImageDims(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const metrics = researchData.checkpoint.documented_metrics;
  const isOnline = Boolean(backendHealth && backendHealth.status);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#111317] text-gray-100">
      {/* Fixed Background Image with Neutral Charcoal Scrim */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#111317]">
        <img
          src="/bg/background.webp"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover opacity-25 grayscale-[30%]"
        />
        <div className="absolute inset-0 bg-[#111317]/70" />
      </div>

      {/* Fixed 36rem Vertical Guide Lines */}
      <div className="pointer-events-none fixed inset-y-0 left-1/2 z-[5] hidden w-px -translate-x-[calc(50%+36rem)] bg-white/[0.07] md:block" />
      <div className="pointer-events-none fixed inset-y-0 left-1/2 z-[5] hidden w-px translate-x-[calc(-50%+36rem)] bg-white/[0.07] md:block" />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.png,.jpg,.jpeg,.bmp,.webp,.tif,.tiff"
        onChange={(e) => handleSelectFile(e.target.files?.[0])}
        className="hidden"
      />

      {/* Foreground Content */}
      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Floating Liquid-Glass Top Navigation Bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="sticky top-0 z-30 mx-auto w-full max-w-6xl px-6 pt-3"
        >
          <header className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2a2f38] bg-[#1f242c] text-blue-400">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-white">
                    PulmoVision AI
                  </span>
                  <span className="rounded-md border border-[#2a2f38] bg-[#1f242c] px-2 py-0.5 font-mono text-[10px] text-gray-300">
                    5 Classes · {(metrics.test_macro_f1 * 100).toFixed(2)}% Macro F1
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <nav className="flex items-center gap-1 rounded-lg border border-[#2a2f38] bg-[#111317] p-1">
                {[
                  { id: 'workbench', label: 'X-ray Workbench', icon: ScanSearch },
                  { id: 'evaluation', label: 'Evaluation & Scope', icon: BarChart3 },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                        active
                          ? 'bg-[#2563eb] text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-gray-900 transition hover:bg-gray-100 active:scale-[0.98]"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload X-ray
              </button>
            </div>
          </header>
        </motion.div>

        {/* Cinematic Doctor + Chest X-ray Hero Banner on Workbench */}
        {activeTab === 'workbench' && (
          <section className="mx-auto w-full max-w-6xl px-6 pt-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-xl border border-[#2a2f38] shadow-xl"
            >
              <img
                src="/bg/index.webp"
                alt="Clinician inspecting chest X-ray"
                className="h-52 w-full object-cover object-[75%_30%] sm:h-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111317] via-[#111317]/80 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10">
                <span className="inline-flex w-fit items-center rounded-md border border-[#2a2f38] bg-[#181b20]/90 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-gray-300">
                  Custom PyTorch CNN · From Scratch
                </span>
                <h1 className="mt-2.5 max-w-xl text-2xl font-bold leading-[1.12] text-white sm:text-4xl">
                  PulmoVision AI — 5-Class X-ray Analysis
                </h1>
                <p className="mt-2 max-w-lg text-xs text-gray-300 sm:text-sm">
                  Intelligent Pneumonia Detection &amp; Lung Abnormality Localization
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="rounded-md border border-[#2a2f38] bg-[#181b20]/90 px-2.5 py-1 text-gray-200">
                    6,614 X-rays
                  </span>
                  <span className="rounded-md border border-[#2a2f38] bg-[#181b20]/90 px-2.5 py-1 text-gray-200">
                    5 Classes
                  </span>
                  <span className="rounded-md border border-[#2a2f38] bg-[#181b20]/90 px-2.5 py-1 text-gray-200">
                    26.08M Params
                  </span>
                  <span className="rounded-md border border-blue-500/40 bg-blue-600/20 px-2.5 py-1 text-blue-200">
                    79.17% Macro F1 · Grad-CAM
                  </span>
                </div>
              </div>
            </motion.div>
          </section>
        )}

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-4">
          {activeTab === 'workbench' && (
            <Workbench
              fileInputRef={fileInputRef}
              selectedFile={selectedFile}
              previewUrl={previewUrl}
              imageDims={imageDims}
              result={result}
              loading={loading}
              error={error}
              onSelectFile={handleSelectFile}
              onAnalyze={handleAnalyze}
              onReset={handleReset}
            />
          )}
          {activeTab === 'evaluation' && <ModelEvaluationView researchData={researchData} />}
        </main>

        {/* Footer with Pulsing Status Indicator */}
        <footer className="border-t border-white/10 bg-slate-950/60 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-6 py-3.5 text-xs text-slate-400 sm:flex-row sm:items-center">
            <span>
              Experimental Academic AI Project — Predictions are not medical advice and not intended for clinical diagnosis.
            </span>
            <div
              className="inline-flex items-center gap-2 font-mono text-[11px] text-slate-300"
              title={!isOnline ? 'Start FastAPI backend on port 8000' : 'FastAPI inference service connected'}
            >
              {isOnline ? (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
              ) : (
                <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
              )}
              <span>
                PulmoVisionCNN (5-Class) · {isOnline ? `API Online (${backendHealth.device?.toUpperCase()})` : 'API Offline'}
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
