import React, { useState } from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { PIPELINE_STAGES } from '../data/researchData';

export default function PipelineDiagram() {
  const [selectedStage, setSelectedStage] = useState(PIPELINE_STAGES[0]);

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            End-to-End Machine Learning Pipeline (14 Stages)
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Click any stage below to inspect the exact implementation from data acquisition to Grad-CAM inference.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Verified against Untitled13.ipynb
        </span>
      </div>

      {/* Pipeline Grid */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
        {PIPELINE_STAGES.map((stage, idx) => {
          const isSelected = selectedStage.id === stage.id;
          return (
            <div key={stage.id} className="relative flex items-center">
              <button
                onClick={() => setSelectedStage(stage)}
                className={`group flex h-full w-full flex-col justify-between rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-cyan-400/60 bg-cyan-500/12 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                    : 'border-slate-800 bg-[#080e1a] hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[10px] font-semibold ${
                      isSelected ? 'text-cyan-300' : 'text-slate-500'
                    }`}
                  >
                    STAGE {String(stage.id).padStart(2, '0')}
                  </span>
                  <span className="rounded bg-slate-800/80 px-1.5 py-0.5 text-[9px] font-medium text-slate-400">
                    {stage.phase}
                  </span>
                </div>
                <p
                  className={`mt-2 text-xs font-medium leading-snug ${
                    isSelected ? 'text-slate-100' : 'text-slate-300'
                  }`}
                >
                  {stage.title}
                </p>
              </button>

              {idx < PIPELINE_STAGES.length - 1 && (
                <div className="hidden pl-1 text-slate-600 lg:block">
                  {(idx + 1) % 7 !== 0 ? (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  ) : null}
                </div>
              )}
              {idx === 6 && (
                <div className="hidden lg:hidden">
                  <ArrowDown className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Stage Inspector */}
      <div className="mt-5 rounded-xl border border-cyan-500/25 bg-[#070d18] p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
            <Info className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-cyan-400">
                STAGE {String(selectedStage.id).padStart(2, '0')}
              </span>
              <span className="text-sm font-semibold text-slate-100">
                {selectedStage.title}
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] text-slate-300">
                {selectedStage.phase}
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {selectedStage.detail}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
