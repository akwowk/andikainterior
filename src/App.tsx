import { lazy, Suspense, useEffect } from 'react';
import type { CatalogItem } from '@/lib/catalog';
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
import AboutPage from '@/components/landing/AboutPage';
import ContactPage from '@/components/landing/ContactPage';

const AdminDashboard = lazy(() => import('@/components/admin/AdminDashboard'));

const CustomerDashboard = lazy(() => import('@/components/customer/CustomerDashboard'));

function App({ pathname, initialCatalog }: { pathname: string; initialCatalog?: CatalogItem[] }) {
  const currentPath = pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
  const route = currentPath.split('/')[1];

  useEffect(() => {
    if (route) return;
    const target = window.location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView();
  }, [route]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-white">
      <Navbar currentPath={currentPath} />
      {route === 'katalog' ? (
        <CatalogPage initialItems={initialCatalog} />
      ) : route === 'login' ? (
        <LoginPage />
      ) : route === 'admin' ? (
        <Suspense fallback={null}><AdminDashboard /></Suspense>
      ) : route === 'customer' ? (
        <Suspense fallback={null}><CustomerDashboard /></Suspense>
      ) : route === 'about' ? (
        <AboutPage />
      ) : route === 'contact' ? (
        <ContactPage />
      ) : (
        <main>
          <Hero />
          <ProblemSection />
          <SolutionSection />
          <Gallery />
          <Testimonials />
          <Pricing />
          <Faq />
          <FinalCta showWorkshopLink />
        </main>
      )}
      <Footer />
    </div>
  );
}

export default App;
