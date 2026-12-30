import { useState } from 'react';
import { Calculator, Check, Minus, Plus } from 'lucide-react';
import {
  ESTIMATOR_ITEMS,
  EXPRESS_SURCHARGE,
  PRICING_TIERS,
  formatRupiah,
  type ServiceOption,
} from '../data/editinmas';
import { Reveal } from './Reveal';

interface PricingSectionProps {
  onSelectPackage: (service: ServiceOption, estimateSummary?: string) => void;
}

export function PricingSection({ onSelectPackage }: PricingSectionProps) {
  const [selectedEstIndex, setSelectedEstIndex] = useState(1); // default: Video Editing
  const [qty, setQty] = useState(ESTIMATOR_ITEMS[1].defaultQty);
  const [isExpress, setIsExpress] = useState(false);

  const currentEstimator = ESTIMATOR_ITEMS[selectedEstIndex];
  const baseTotal = currentEstimator.unitPrice * qty;
  const totalEstimate = baseTotal + (isExpress ? EXPRESS_SURCHARGE : 0);

  const handleServiceChange = (index: number) => {
    setSelectedEstIndex(index);
    setQty(ESTIMATOR_ITEMS[index].defaultQty);
  };

  const handleApplyEstimate = () => {
    const modeLabel = isExpress ? ' + Express 24 Jam' : ' (Reguler 2-3 hari)';
    const summary = `${qty} ${currentEstimator.unitLabel}${modeLabel} ≈ ${formatRupiah(totalEstimate)}`;
    onSelectPackage(currentEstimator.service, summary);
  };

  return (
    <section id="harga" className="py-20 lg:py-24 bg-brand-950 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-xl mb-14">
          <p className="text-sm font-semibold text-brand-400 mb-2">
            Daftar Harga
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
            Harga kantong mahasiswa
          </h2>
          <p className="text-slate-300 text-base">
            Transparan sejak awal, tanpa biaya tersembunyi.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PRICING_TIERS.map((tier, index) => (
            <Reveal key={tier.id} delay={index * 90} className="h-full">
              <div
                className={`rounded-2xl p-7 sm:p-8 flex flex-col justify-between h-full transition-colors ${
                  tier.highlighted
                    ? 'bg-brand-600 text-white border border-brand-400/60 shadow-xl'
                    : 'bg-white text-slate-900 border border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-sm font-medium ${
                        tier.highlighted ? 'text-brand-100' : 'text-slate-500'
                      }`}
                    >
                      {tier.category}
                    </span>
                    {tier.tag && (
                      <span className="text-xs font-bold text-amber-300 tracking-wide">
                        {tier.tag}
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-2xl font-bold mb-5 ${
                      tier.highlighted ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {tier.name}
                  </h3>

                  <div className="flex items-baseline gap-1 mb-6 pb-6 border-b border-current/15">
                    <span className="text-4xl font-extrabold tracking-tight tabular-nums">
                      {tier.priceLabel}
                    </span>
                    <span
                      className={`text-base font-normal ${
                        tier.highlighted ? 'text-brand-100' : 'text-slate-500'
                      }`}
                    >
                      {tier.priceUnit}
                    </span>
                  </div>

                  <ul className="space-y-3.5 mb-8">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm leading-snug">
                        <Check
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            tier.highlighted ? 'text-amber-300' : 'text-brand-600'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={tier.highlighted ? 'text-white/95' : 'text-slate-700'}
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPackage(tier.serviceOption)}
                  className={`w-full py-3 px-4 rounded-lg font-semibold text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    tier.highlighted
                      ? 'bg-white text-brand-700 hover:bg-brand-50 focus-visible:outline-white'
                      : 'bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-600 hover:text-white hover:border-brand-600 focus-visible:outline-brand-600'
                  }`}
                >
                  {tier.buttonLabel}
                </button>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Interactive Estimator */}
        <Reveal delay={180} className="mt-10 rounded-2xl bg-white/5 border border-white/15 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5 text-brand-300 text-sm font-semibold mb-2">
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>Simulasi Estimasi Cepat</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Hitung perkiraan biaya sebelum chat admin. Nominal pasti tetap menyesuaikan tingkat kesulitan tugas.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="estimator-service"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Jenis layanan
                </label>
                <select
                  id="estimator-service"
                  value={selectedEstIndex}
                  onChange={(e) => handleServiceChange(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-400"
                >
                  {ESTIMATOR_ITEMS.map((item, idx) => (
                    <option key={item.service} value={idx} className="bg-slate-900 text-white">
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-300 mb-1.5">
                  Jumlah ({currentEstimator.unitLabel})
                </span>
                <div className="flex items-center h-11 rounded-lg bg-slate-900/70 border border-white/20 overflow-hidden">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="h-full px-3.5 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="flex-1 text-center text-sm font-semibold text-white tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Tambah jumlah"
                    onClick={() => setQty((prev) => Math.min(30, prev + 1))}
                    className="h-full px-3.5 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <label className="sm:col-span-2 inline-flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isExpress}
                  onChange={(e) => setIsExpress(e.target.checked)}
                  className="h-4 w-4 rounded border-white/30 text-brand-500 focus:ring-brand-400"
                />
                <span>
                  Layanan Express 24 Jam (+{formatRupiah(EXPRESS_SURCHARGE)})
                </span>
              </label>
            </div>

            <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/10">
              <div className="lg:text-right">
                <span className="block text-xs text-slate-300 mb-0.5">
                  Perkiraan biaya
                </span>
                <span className="text-2xl font-extrabold text-white tabular-nums">
                  {formatRupiah(totalEstimate)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleApplyEstimate}
                className="px-5 py-2.5 rounded-lg bg-white text-brand-900 font-semibold text-sm hover:bg-brand-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Gunakan Estimasi Ini
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
