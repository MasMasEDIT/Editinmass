import { type FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import {
  CONTACT_INFO,
  buildWhatsappMessage,
  buildWhatsappUrl,
  type ServiceOption,
} from '../data/editinmas';
import { Reveal } from './Reveal';

const SERVICE_OPTIONS: { value: ServiceOption; label: string }[] = [
  { value: 'Tanya Dulu', label: 'Tanya Dulu' },
  { value: 'Desain Basic', label: 'Desain Basic (Mulai 35K)' },
  { value: 'Video Standar', label: 'Video Standar (Mulai 40K/menit)' },
  { value: 'Konten Sosmed', label: 'Konten Sosmed (Reels/TikTok)' },
  { value: 'PPT Interaktif', label: 'PPT Interaktif' },
  { value: 'Paket Sultan', label: 'Paket Sultan / Custom' },
];

interface OrderSectionProps {
  selectedService: ServiceOption;
  onServiceChange: (service: ServiceOption) => void;
  estimateSummary: string;
  onClearEstimate: () => void;
  highlightToken: number;
}

export function OrderSection({
  selectedService,
  onServiceChange,
  estimateSummary,
  onClearEstimate,
  highlightToken,
}: OrderSectionProps) {
  const [name, setName] = useState('');
  const [deadline, setDeadline] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    text: string;
    url: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (highlightToken === 0) return;
    setIsHighlighted(true);
    setSubmittedPayload(null);
    const timer = window.setTimeout(() => setIsHighlighted(false), 1400);
    return () => window.clearTimeout(timer);
  }, [highlightToken]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Mohon isi nama kamu terlebih dahulu.');
      return;
    }
    if (!deadline) {
      setError('Mohon tentukan tanggal deadline tugas.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Ceritakan singkat detail kebutuhan tugasmu (minimal 8 karakter).');
      return;
    }

    setError('');
    const formattedText = buildWhatsappMessage({
      name,
      service: selectedService,
      deadline,
      message,
      estimateSummary: estimateSummary || undefined,
    });
    const url = buildWhatsappUrl(formattedText);
    setSubmittedPayload({ text: formattedText, url });
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!submittedPayload) return;
    try {
      await navigator.clipboard.writeText(submittedPayload.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleEditAgain = () => {
    setSubmittedPayload(null);
    setCopied(false);
  };

  return (
    <section id="order" className="py-20 lg:py-24 bg-white border-t border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal direction="scale">
          <div
            className={`rounded-2xl overflow-hidden border transition-shadow duration-300 grid grid-cols-1 lg:grid-cols-12 ${
            isHighlighted
              ? 'border-brand-500 ring-4 ring-brand-100'
              : 'border-slate-200 shadow-sm'
          }`}
        >
          {/* Contact summary panel */}
          <div className="lg:col-span-5 bg-brand-950 text-white p-8 sm:p-10 flex flex-col justify-between gap-10">
            <div>
              <p className="text-sm font-semibold text-brand-400 mb-2">
                Pemesanan Cepat
              </p>
              <h2 className="text-3xl font-bold tracking-tight mb-4">
                Gas Order Sekarang
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Lengkapi formulir di samping untuk menyiapkan pesan pesanan terstruktur dan langsung terhubung ke WhatsApp admin tanpa perlu menyimpan nomor.
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-300">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs text-slate-400">WhatsApp Admin</p>
                  <p className="text-base font-semibold text-white tabular-nums">
                    {CONTACT_INFO.whatsappFormatted}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-300">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Email</p>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="text-base font-semibold text-white hover:text-brand-300 transition-colors break-all"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-300">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs text-slate-400">Lokasi Studio</p>
                  <p className="text-base font-semibold text-white">
                    {CONTACT_INFO.location}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order form / ready-to-send confirmation */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10">
            {submittedPayload ? (
              <div className="h-full flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2.5 text-emerald-700 font-semibold text-sm mb-2">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Pesan pesanan siap dikirim</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-3">
                    Lanjutkan ke WhatsApp Admin
                  </h3>
                  <p className="text-sm text-slate-600 mb-5 leading-relaxed">
                    Klik tombol di bawah untuk membuka chat WhatsApp dengan rincian pesanan otomatis, atau salin teks pesan jika diperlukan.
                  </p>
                  <pre className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                    {submittedPayload.text}
                  </pre>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={submittedPayload.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Buka WhatsApp Sekarang</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-lg border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Salin Pesan</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleEditAgain}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors self-start cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ubah detail pesanan</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-1">
                    Detail Pesanan
                  </h3>
                  <p className="text-sm text-slate-500">
                    Admin fast response setiap hari {CONTACT_INFO.operatingHours}.
                  </p>
                </div>

                {estimateSummary && (
                  <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-lg bg-brand-50 border border-brand-200 text-sm">
                    <span className="text-brand-900 font-medium">
                      Estimasi terpilih: {estimateSummary}
                    </span>
                    <button
                      type="button"
                      onClick={onClearEstimate}
                      className="text-xs font-semibold text-brand-700 hover:text-brand-900 shrink-0 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Nama kamu
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full h-11 px-4 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="order-service"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Jenis layanan
                    </label>
                    <select
                      id="order-service"
                      value={selectedService}
                      onChange={(e) => onServiceChange(e.target.value as ServiceOption)}
                      className="w-full h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
                    >
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="order-deadline"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Deadline
                    </label>
                    <input
                      id="order-deadline"
                      type="date"
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-message"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Ceritakan tugasnya
                  </label>
                  <textarea
                    id="order-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Contoh: Tolong edit vlog tugas durasi 3 menit dengan nuansa sinematik dan subtitle rapi..."
                    className="w-full p-4 rounded-lg bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors resize-y"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-lg bg-emerald-600 text-white font-semibold text-sm sm:text-base hover:bg-emerald-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Siapkan Pesan WhatsApp</span>
                </button>
              </form>
            )}
          </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
