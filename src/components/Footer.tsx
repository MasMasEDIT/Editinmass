import { Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { CONTACT_INFO, buildWhatsappUrl } from '../data/editinmas';
import { ResilientImage } from './ResilientImage';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const quickWaUrl = buildWhatsappUrl('Halo Admin Editin Mas, saya mau tanya tentang jasa editing.');

  return (
    <footer className="bg-brand-950 text-white pt-16 pb-10 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-6">
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 text-white font-bold text-xl tracking-tight mb-4"
            >
              <ResilientImage
                src={CONTACT_INFO.logoSrc}
                alt="Logo Editin Mas"
                className="h-9 w-9 object-contain"
              />
              <span className="font-[var(--font-display)]">
                Editin<span className="text-brand-400">Mas</span>
              </span>
            </a>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm mb-6">
              Jasa editing video, desain grafis, dan presentasi andalan mahasiswa. Hemat waktu, biaya transparan, dan hasil visual yang rapi.
            </p>
            <div className="flex items-center gap-3">
              <a
                href={CONTACT_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Editin Mas"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-brand-600 transition-colors"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={quickWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Editin Mas"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-emerald-600 transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                aria-label="Email Editin Mas"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-brand-600 transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Menu Cepat</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a href="#layanan" className="hover:text-white transition-colors">
                  Layanan
                </a>
              </li>
              <li>
                <a href="#portfolio" className="hover:text-white transition-colors">
                  Galeri Karya
                </a>
              </li>
              <li>
                <a href="#harga" className="hover:text-white transition-colors">
                  Daftar Harga
                </a>
              </li>
              <li>
                <a href="#testimoni" className="hover:text-white transition-colors">
                  Testimoni Klien
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Panel Admin
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Kontak</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MessageCircle className="h-4 w-4 text-brand-400 shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {CONTACT_INFO.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-brand-400 shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-brand-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{CONTACT_INFO.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} Editin Mas. Hak cipta dilindungi.</p>
          <p>Melayani mahasiswa seluruh Indonesia dari Malang.</p>
        </div>
      </div>
    </footer>
  );
}
