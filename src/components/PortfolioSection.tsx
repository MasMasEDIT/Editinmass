import { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, Settings2, X, ZoomIn } from 'lucide-react';
import {
  CONTACT_INFO,
  type PortfolioCategory,
  type PortfolioItem,
} from '../data/editinmas';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

const FILTER_CATEGORIES: PortfolioCategory[] = ['Semua', 'Video', 'Sosmed', 'Desain', 'PPT'];

interface PortfolioSectionProps {
  items: PortfolioItem[];
  isAdmin: boolean;
  onOpenAdmin: () => void;
}

export function PortfolioSection({
  items,
  isAdmin,
  onOpenAdmin,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('Semua');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const visibleItems =
    activeCategory === 'Semua'
      ? items
      : items.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedItem]);

  return (
    <section id="portfolio" className="py-20 lg:py-24 bg-white border-y border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-sm font-semibold text-brand-600 mb-2">
              Galeri Karya
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Hasil pengerjaan editor kami
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-brand-200 bg-brand-50 text-brand-700 text-xs sm:text-sm font-semibold hover:bg-brand-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings2 className="h-4 w-4" aria-hidden="true" />
                <span>Kelola Karya</span>
              </button>
            )}

            <div
              role="tablist"
              aria-label="Filter kategori karya"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full"
            >
              {FILTER_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-600 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <Reveal direction="scale" delay={90}>
          {visibleItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 py-16 text-center text-sm text-slate-500">
              Belum ada karya di kategori <span className="font-semibold text-slate-700">{activeCategory}</span>.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item) => {
              const isFeatured = activeCategory === 'Semua' && item.featured;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className={`group relative overflow-hidden rounded-xl bg-slate-100 text-left border border-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 cursor-pointer ${
                    isFeatured ? 'sm:col-span-2 aspect-[16/10] sm:aspect-[16/9]' : 'aspect-[4/3]'
                  }`}
                >
                  <ResilientImage
                    src={item.image}
                    alt={item.alt}
                    fallbackLabel={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-200"
                  />

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-brand-200 mb-1">
                        {item.category}
                        <span className="mx-1.5 text-white/50" aria-hidden="true">
                          ·
                        </span>
                        {item.subtitle}
                      </p>
                      <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                        {item.title}
                      </h3>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-xs opacity-90 group-hover:bg-brand-600 transition-colors">
                      <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
            </div>
          )}
        </Reveal>

        <div className="mt-10 flex justify-start sm:justify-end">
          <a
            href={CONTACT_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 rounded"
          >
            <span>Lihat koleksi lainnya di Instagram {CONTACT_INFO.instagramHandle}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Lightbox preview modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/85 backdrop-blur-xs p-4 sm:p-6"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
              <div className="min-w-0">
                <p className="text-xs font-medium text-brand-600">
                  {selectedItem.category}
                  <span className="mx-1.5 text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  {selectedItem.subtitle}
                </p>
                <h3
                  id="lightbox-title"
                  className="text-lg font-bold text-slate-900 truncate"
                >
                  {selectedItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Tutup pratinjau karya"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-slate-900 flex items-center justify-center max-h-[65vh] overflow-hidden">
              <ResilientImage
                src={selectedItem.image}
                alt={selectedItem.alt}
                fallbackLabel={selectedItem.title}
                loading="eager"
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>

            <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
              <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
                {selectedItem.description}
              </p>
              <div className="flex items-center gap-2.5 shrink-0">
                {selectedItem.projectUrl && (
                  <a
                    href={selectedItem.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <span>Lihat Proyek</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <a
                  href="#order"
                  onClick={() => setSelectedItem(null)}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors whitespace-nowrap"
                >
                  Pesan Gaya Ini
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
