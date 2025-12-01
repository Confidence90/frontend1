import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import CategoryGrid from '../components/CategoryGrid';
import ProductsSection from '../components/ProductsSection';
import Footer from '../components/Footer';
import { ToastContainer } from 'react-toastify';

function Index() {
  return (
    <div className="min-h-screen w-full" style={{ background: 'linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899)' }}>
      {/* Header occupe toute la largeur */}
      <Header />
      
      {/* Contenu principal occupe toute la largeur */}
      <main className="w-full">
        <HeroSection />
        <CategoryGrid />
        <ProductsSection />
      </main>
      
      {/* Footer occupe toute la largeur */}
      <Footer />
    </div>
  );
}

export default Index;