import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProcessSection } from './components/ProcessSection';
import { ServicesSection } from './components/ServicesSection';
import { PortfolioSection } from './components/PortfolioSection';
import { PricingSection } from './components/PricingSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { OrderSection } from './components/OrderSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { buildWhatsappUrl, type ServiceOption } from './data/editinmas';

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceOption>('Tanya Dulu');
  const [estimateSummary, setEstimateSummary] = useState('');
  const [highlightToken, setHighlightToken] = useState(0);

  const navigateToOrder = (service: ServiceOption, estimate?: string) => {
    setSelectedService(service);
    setEstimateSummary(estimate ?? '');
    setHighlightToken((prev) => prev + 1);
    const target = document.getElementById('order');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const quickWaUrl = buildWhatsappUrl('Halo Admin Editin Mas, saya ingin konsultasi jasa editing.');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        <Hero />
        <ProcessSection />
        <ServicesSection onSelectService={(service) => navigateToOrder(service)} />
        <PortfolioSection />
        <PricingSection onSelectPackage={navigateToOrder} />
        <TestimonialsSection />
        <OrderSection
          selectedService={selectedService}
          onServiceChange={setSelectedService}
          estimateSummary={estimateSummary}
          onClearEstimate={() => setEstimateSummary('')}
          highlightToken={highlightToken}
        />
        <FaqSection />
      </main>

      <Footer />

      {/* Single compact WhatsApp floating button */}
      <a
        href={quickWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat Admin via WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 hover:scale-105 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>
    </div>
  );
}
