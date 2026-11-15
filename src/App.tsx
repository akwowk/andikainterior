import { useEffect } from 'react';
import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import ProblemSection from '@/components/landing/ProblemSection';
import SolutionSection from '@/components/landing/SolutionSection';
import Gallery from '@/components/landing/Gallery';
import Testimonials from '@/components/landing/Testimonials';
import Pricing from '@/components/landing/Pricing';
import Faq from '@/components/landing/Faq';
import FinalCta from '@/components/landing/FinalCta';
import Footer from '@/components/landing/Footer';
import CatalogPage from '@/components/catalog/CatalogPage';
import LoginPage from '@/components/auth/LoginPage';
import AdminDashboard from '@/components/admin/AdminDashboard';
import CustomerDashboard from '@/components/customer/CustomerDashboard';
import { useHashRoute } from '@/hooks/useHashRoute';

function App() {
  const route = useHashRoute();

  useEffect(() => {
    if (route === 'catalog' || route === 'login' || route === 'admin' || route === 'customer') {
      window.scrollTo({ top: 0 });
      return;
    }
    const target = window.location.hash.slice(1);
    if (target && !target.startsWith('/')) {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [route]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-white">
      <Navbar />
      {route === 'catalog' ? (
        <CatalogPage />
      ) : route === 'login' ? (
        <LoginPage />
      ) : route === 'admin' ? (
        <AdminDashboard />
      ) : route === 'customer' ? (
        <CustomerDashboard />
      ) : (
        <main>
          <Hero />
          <ProblemSection />
          <SolutionSection />
          <Gallery />
          <Testimonials />
          <Pricing />
          <Faq />
          <FinalCta />
        </main>
      )}
      <Footer />
    </div>
  );
}

export default App;
