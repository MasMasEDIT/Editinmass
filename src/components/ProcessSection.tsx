import { CheckCircle2, CloudUpload, Send, Wand2 } from 'lucide-react';
import { PROCESS_STEPS, type ProcessStep } from '../data/editinmas';
import { Reveal } from './Reveal';

function StepIcon({ icon }: { icon: ProcessStep['icon'] }) {
  switch (icon) {
    case 'send':
      return <Send className="h-5 w-5" aria-hidden="true" />;
    case 'upload':
      return <CloudUpload className="h-5 w-5" aria-hidden="true" />;
    case 'wand':
      return <Wand2 className="h-5 w-5" aria-hidden="true" />;
    case 'check':
      return <CheckCircle2 className="h-5 w-5" aria-hidden="true" />;
  }
}

export function ProcessSection() {
  return (
    <section className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-xl mb-12">
          <p className="text-sm font-semibold text-brand-600 mb-2">
            Alur Sederhana
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Cara order dalam 4 langkah
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {PROCESS_STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 90} className="h-full">
              <div className="pt-6 border-t border-slate-200 flex flex-col h-full">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-sm font-semibold text-brand-600 tabular-nums">
                    {step.number}.
                  </span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <StepIcon icon={step.icon} />
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
