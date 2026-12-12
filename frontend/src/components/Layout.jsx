import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Cpu,
  Database,
  Eye,
  FileWarning,
  LayoutDashboard,
  Menu,
  ScanSearch,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analyze', label: 'Analyze X-ray', icon: ScanSearch },
  { id: 'architecture', label: 'Model Architecture', icon: Cpu },
  { id: 'dataset', label: 'Dataset', icon: Database },
  { id: 'evaluation', label: 'Evaluation', icon: BarChart3 },
  { id: 'explainability', label: 'Explainability', icon: Eye },
  { id: 'challenges', label: 'Challenges & Solutions', icon: Wrench },
  { id: 'research', label: 'Research & Limitations', icon: FileWarning },
];

export default function Layout({ activeTab, onSelectTab, backendHealth, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isOnline = Boolean(backendHealth && backendHealth.status);
  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 ring-1 ring-cyan-400/30">
            <Activity className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-100">
              PulmoVision <span className="text-cyan-400">AI</span>
            </h1>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Chest X-ray CNN Research
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-4 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                  active
                    ? 'bg-cyan-500/12 text-cyan-300 ring-1 ring-cyan-400/30'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer status */}
      <div className="border-t border-slate-800/80 p-4 space-y-3">
        <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Inference Engine</span>
            <span className={`inline-flex items-center gap-1.5 font-medium ${isOnline ? 'text-emerald-400' : 'text-amber-400'}`}>
              <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse-subtle' : 'bg-amber-400'}`} />
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-slate-500">
            {isOnline
              ? `PyTorch (${backendHealth.device?.toUpperCase()}) · 26.08M`
              : 'Start FastAPI on :8000'}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 text-[11px] leading-relaxed text-amber-200/80">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>Academic research prototype only. Not for clinical diagnosis.</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#060b14] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-[#080f1c] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-68 border-r border-slate-800 bg-[#080f1c]">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/80 bg-[#060b14]/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-100 sm:text-lg">
                  {currentNav.label}
                </h2>
                <span className="hidden rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300 sm:inline-block">
                  Custom CNN · From Scratch
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="http://127.0.0.1:8001/docs"
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-300 sm:inline-flex"
            >
              FastAPI Swagger Docs
            </a>
            <button
              onClick={() => onSelectTab('analyze')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              Run Live Inference
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
