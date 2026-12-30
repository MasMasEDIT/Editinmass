import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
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
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import {
  PORTFOLIO_ITEMS,
  buildWhatsappUrl,
  type PortfolioItem,
  type ServiceOption,
} from './data/editinmas';
import { auth, checkUserIsAdmin, testConnection } from './lib/firebase';
import { fetchPortfolioItems } from './lib/portfolioService';

function AppContent() {
  const [selectedService, setSelectedService] = useState<ServiceOption>('Tanya Dulu');
  const [estimateSummary, setEstimateSummary] = useState('');
  const [highlightToken, setHighlightToken] = useState(0);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [cloudItems, setCloudItems] = useState<PortfolioItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [isAdminOpen, setIsAdminOpen] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#admin' : false,
  );

  const refreshPortfolio = useCallback(async () => {
    setLoadingItems(true);
    try {
      const items = await fetchPortfolioItems();
      setCloudItems(items);
    } catch (error) {
      console.error('Failed to load portfolio items from Firestore:', error);
    } finally {
      setLoadingItems(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshPortfolio();
  }, [refreshPortfolio]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminStatus = await checkUserIsAdmin(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified,
        );
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setIsAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenAdmin = () => {
    setIsAdminOpen(true);
  };

  const handleCloseAdmin = () => {
    setIsAdminOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const navigateToOrder = (service: ServiceOption, estimate?: string) => {
    setSelectedService(service);
    setEstimateSummary(estimate ?? '');
    setHighlightToken((prev) => prev + 1);
    const target = document.getElementById('order');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Show live Firestore works when present; otherwise gracefully show bundled starter gallery
  const displayedPortfolio = cloudItems.length > 0 ? cloudItems : PORTFOLIO_ITEMS;
  const quickWaUrl = buildWhatsappUrl('Halo Admin Editin Mas, saya ingin konsultasi jasa editing.');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <ScrollProgressBar />
      <Navbar />

      <main className="flex-1">
        <Hero />
        <ProcessSection />
        <ServicesSection onSelectService={(service) => navigateToOrder(service)} />
        <PortfolioSection
          items={displayedPortfolio}
          isAdmin={isAdmin}
          onOpenAdmin={handleOpenAdmin}
        />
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

      <Footer onOpenAdmin={handleOpenAdmin} />

      <AdminPanel
        isOpen={isAdminOpen}
        onClose={handleCloseAdmin}
        authReady={authReady}
        user={user}
        isAdmin={isAdmin}
        cloudItems={cloudItems}
        loadingItems={loadingItems}
        onRefreshItems={refreshPortfolio}
      />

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

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
