import React from 'react';
import { CheckCircle2, Wrench } from 'lucide-react';
import { CHALLENGES_DATA } from '../data/researchData';

export default function Challenges() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1220] p-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          <Wrench className="h-3.5 w-3.5" />
          Faculty Presentation · Engineering Rigor
        </div>
        <h3 className="mt-3 text-xl font-bold text-slate-100">
          Engineering Challenges and Research Solutions
        </h3>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Key technical, data-level, and deployment challenges encountered while building PulmoVision AI from scratch
          across <code className="text-cyan-300">Untitled12.ipynb</code> and <code className="text-cyan-300">Untitled13.ipynb</code>,
          along with the exact solutions implemented and honest outcomes.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {CHALLENGES_DATA.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0b1220] p-5 sm:p-6 transition hover:border-slate-700"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-cyan-400">
                  CHALLENGE {String(item.id).padStart(2, '0')}
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                  {item.category}
                </span>
              </div>

              <h4 className="mt-2.5 text-base font-semibold text-slate-100">{item.title}</h4>

              <div className="mt-4 space-y-3 text-xs leading-relaxed">
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5">
                  <div className="font-semibold uppercase tracking-wider text-rose-300">
                    Challenge
                  </div>
                  <p className="mt-1 text-slate-300">{item.problem}</p>
                </div>

                <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3.5">
                  <div className="font-semibold uppercase tracking-wider text-cyan-300">
                    Implemented Solution
                  </div>
                  <p className="mt-1 text-slate-300">{item.solution}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-200/90">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                <strong>Verified Outcome:</strong> {item.outcome}
              </span>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
