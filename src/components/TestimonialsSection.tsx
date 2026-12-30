import { Quote, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/editinmas';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

export function TestimonialsSection() {
  return (
    <section id="testimoni" className="py-20 lg:py-24 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-xl mb-14">
          <p className="text-sm font-semibold text-brand-600 mb-2">
            Testimoni Klien
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2">
            Kata mereka
          </h2>
          <p className="text-slate-600 text-base">
            Cerita langsung dari mahasiswa yang sudah mempercayakan tugasnya kepada Editin Mas.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item, index) => (
            <Reveal key={item.id} delay={index * 90} className="h-full">
              <article
                className="bg-white p-7 rounded-2xl border border-slate-200 flex flex-col justify-between gap-6 h-full"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className="flex items-center gap-0.5 text-amber-500"
                      aria-label={`Penilaian ${item.rating} dari 5 bintang`}
                    >
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          className={`h-4 w-4 ${
                            starIndex < item.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-slate-300" aria-hidden="true" />
                  </div>

                  <blockquote className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="flex items-center gap-3.5 pt-5 border-t border-slate-100">
                  <ResilientImage
                    src={item.avatar}
                    alt={`Foto ${item.name}`}
                    fallbackLabel={item.name}
                    className="h-11 w-11 rounded-full object-cover object-top shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{item.role}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
