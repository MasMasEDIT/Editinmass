import { ArrowUpRight, Film, PenTool, Presentation, Smartphone } from 'lucide-react';
import { SERVICES, type ServiceItem, type ServiceOption } from '../data/editinmas';
import { Reveal } from './Reveal';

interface ServicesSectionProps {
  onSelectService: (service: ServiceOption) => void;
}

function ServiceIcon({ icon }: { icon: ServiceItem['icon'] }) {
  switch (icon) {
    case 'video':
      return <Film className="h-5 w-5" aria-hidden="true" />;
    case 'smartphone':
      return <Smartphone className="h-5 w-5" aria-hidden="true" />;
    case 'pen':
      return <PenTool className="h-5 w-5" aria-hidden="true" />;
    case 'presentation':
      return <Presentation className="h-5 w-5" aria-hidden="true" />;
  }
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section id="layanan" className="py-20 lg:py-24 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-brand-600 mb-2">
              Layanan Andalan
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Siap bantu berbagai kebutuhan tugas kreatif
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
            Pilih layanan sesuai tugasmu untuk langsung masuk ke formulir pemesanan dengan paket yang sesuai.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((item, index) => (
            <Reveal key={item.id} delay={index * 80} className="h-full">
              <button
                type="button"
                onClick={() => onSelectService(item.serviceOption)}
                className="group text-left w-full h-full bg-white p-7 sm:p-8 rounded-xl border border-slate-200 hover:border-brand-300 transition-colors flex flex-col justify-between gap-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <ServiceIcon icon={item.icon} />
                      </span>
                      <span className="text-sm font-medium text-slate-500 tabular-nums">
                        {item.number}.
                      </span>
                    </div>
                    <ArrowUpRight
                      className="h-5 w-5 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2.5 group-hover:text-brand-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-5 border-t border-slate-100 flex items-baseline justify-between gap-4">
                  <div className="text-sm text-slate-500">
                    Mulai dari{' '}
                    <span className="font-bold text-slate-900 tabular-nums">
                      {item.startingPrice}
                    </span>{' '}
                    <span className="text-slate-500">{item.unit}</span>
                  </div>
                  <span className="text-sm font-semibold text-brand-600 whitespace-nowrap shrink-0">
                    Pesan layanan
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
