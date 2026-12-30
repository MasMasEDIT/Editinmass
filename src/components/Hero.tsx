import { useEffect, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { CONTACT_INFO, TYPING_WORDS } from '../data/editinmas';
import { ResilientImage } from './ResilientImage';

export function Hero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(TYPING_WORDS[0].length);
  const [isDeleting, setIsDeleting] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    let rafId = 0;
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          setScrollY(Math.min(window.scrollY, 800));
          rafId = 0;
        });
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const currentWord = TYPING_WORDS[wordIndex];
    let delay = isDeleting ? 90 : 170;

    if (!isDeleting && charIndex === currentWord.length) {
      delay = 1900;
    } else if (isDeleting && charIndex === 0) {
      delay = 420;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && charIndex === currentWord.length) {
        setIsDeleting(true);
      } else if (isDeleting && charIndex === 0) {
        setIsDeleting(false);
        setWordIndex((prev) => (prev + 1) % TYPING_WORDS.length);
      } else {
        setCharIndex((prev) => prev + (isDeleting ? -1 : 1));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charIndex, isDeleting, wordIndex]);

  const currentText = TYPING_WORDS[wordIndex].slice(0, charIndex) || '\u00A0';
  const bgOffset = scrollY * 0.25;
  const contentOffset = scrollY * -0.08;
  const contentOpacity = Math.max(0.2, 1 - scrollY / 720);

  return (
    <section
      id="top"
      className="relative min-h-[600px] lg:min-h-[680px] flex items-center pt-16 overflow-hidden bg-slate-950"
    >
      {/* Background editing desk photograph with subtle parallax */}
      <div
        aria-hidden="true"
        className="absolute inset-0 will-change-transform"
        style={{ transform: `translate3d(0, ${bgOffset}px, 0) scale(1.06)` }}
      >
        <ResilientImage
          src={CONTACT_INFO.heroImageSrc}
          alt="Meja kerja editing video dan desain grafis modern"
          loading="eager"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Measured contrast scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-900/80 to-slate-950/65"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/35"
      />

      <div
        className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 will-change-transform"
        style={{
          transform: `translate3d(0, ${contentOffset}px, 0)`,
          opacity: contentOpacity,
        }}
      >
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-brand-200 tracking-wide mb-6">
            {CONTACT_INFO.location}
            <span className="mx-2 text-slate-400" aria-hidden="true">
              ·
            </span>
            Slot tersedia hari ini
            <span className="mx-2 text-slate-400" aria-hidden="true">
              ·
            </span>
            Layanan {CONTACT_INFO.operatingHours}
          </p>

          <h1
            className="font-extrabold text-white tracking-tight leading-[1.1] mb-6"
            style={{ fontSize: 'clamp(2.35rem, 5vw, 4.1rem)' }}
          >
            Jasa Edit{' '}
            <span className="text-brand-400 typing-cursor inline-block min-w-[3.2ch]">
              {currentText}
            </span>
            <br />
            Harga Mahasiswa.
          </h1>

          <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl mb-10">
            Fokus kuliah aja, biar urusan visual kami yang kerjakan. Mulai dari tugas vlog,
            video dokumenter, poster ilmiah, slide presentasi, sampai desain feed Instagram.
          </p>

          <div className="flex flex-col sm:flex-row gap-3.5 sm:items-center">
            <a
              href="#order"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-brand-600 text-white font-semibold text-base hover:bg-brand-500 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
            >
              <span>Konsultasi Gratis</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#portfolio"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg border border-white/25 bg-white/5 text-white font-semibold text-base hover:bg-white/15 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Lihat Hasil Karya</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
