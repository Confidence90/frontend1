import { Button } from './ui/button';
import { Input } from './ui/input';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Youtube,
  Mail,
  Phone,
  MapPin,
  ShoppingCart,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useState } from 'react';

function Footer() {
  const [openSections, setOpenSections] = useState({});

  const toggleSection = (section) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const footerSections = {
    categories: {
      title: "Catégories populaires",
      items: ['Véhicules', 'Immobilier', 'Électronique', 'Mode & Beauté', 'Maison & Jardin', 'Services']
    },
    support: {
      title: "Support",
      items: ['Centre d\'aide', 'Comment ça marche', 'Règles de sécurité', 'Signaler un problème', 'Conditions d\'utilisation', 'Politique de confidentialité']
    }
  };

  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer */}
      <div className="container mx-auto px-3 sm:px-4 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
          {/* Company Info - Toujours visible */}
          <div className="space-y-4 lg:col-span-1">
            <div className="flex items-center space-x-3 mb-4 sm:mb-6">
              <div className="bg-blue-600 p-2 rounded-lg">
                <ShoppingCart className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold">E-Sugu</h3>
                <p className="text-xs sm:text-sm text-gray-400">Mali</p>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
              La plateforme de commerce électronique de référence au Mali. 
              Achetez et vendez en toute sécurité avec des milliers d'utilisateurs.
            </p>
            <div className="flex space-x-3 sm:space-x-4 pt-2">
              <button className="p-2 text-gray-400 hover:bg-blue-600 hover:text-white rounded-full transition-colors">
                <Facebook className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <button className="p-2 text-gray-400 hover:bg-blue-600 hover:text-white rounded-full transition-colors">
                <Twitter className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <button className="p-2 text-gray-400 hover:bg-blue-600 hover:text-white rounded-full transition-colors">
                <Instagram className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <button className="p-2 text-gray-400 hover:bg-blue-600 hover:text-white rounded-full transition-colors">
                <Youtube className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>

          {/* Categories - Accordéon mobile */}
          <div className="lg:col-span-1">
            {/* Header accordéon mobile */}
            <button 
              className="flex items-center justify-between w-full lg:hidden text-lg font-semibold mb-4 py-2"
              onClick={() => toggleSection('categories')}
            >
              <span>Catégories populaires</span>
              {openSections.categories ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            
            {/* Titre desktop */}
            <h4 className="text-lg font-semibold mb-4 sm:mb-6 hidden lg:block">Catégories populaires</h4>
            
            {/* Contenu */}
            <div className={`${openSections.categories ? 'block' : 'hidden'} lg:block`}>
              <ul className="space-y-2 sm:space-y-3">
                {footerSections.categories.items.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm sm:text-base block py-1">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Support - Accordéon mobile */}
          <div className="lg:col-span-1">
            {/* Header accordéon mobile */}
            <button 
              className="flex items-center justify-between w-full lg:hidden text-lg font-semibold mb-4 py-2"
              onClick={() => toggleSection('support')}
            >
              <span>Support</span>
              {openSections.support ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            
            {/* Titre desktop */}
            <h4 className="text-lg font-semibold mb-4 sm:mb-6 hidden lg:block">Support</h4>
            
            {/* Contenu */}
            <div className={`${openSections.support ? 'block' : 'hidden'} lg:block`}>
              <ul className="space-y-2 sm:space-y-3">
                {footerSections.support.items.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm sm:text-base block py-1">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact & Newsletter - Toujours visible */}
          <div className="lg:col-span-1">
            <h4 className="text-lg font-semibold mb-4 sm:mb-6">Restons en contact</h4>
            
            {/* Informations de contact */}
            <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0" />
                <span className="text-gray-400 text-sm sm:text-base">Bamako, Mali</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0" />
                <span className="text-gray-400 text-sm sm:text-base">+223 90 11 70 51</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 flex-shrink-0" />
                <span className="text-gray-400 text-sm sm:text-base break-all">esugu2025@gmail.com</span>
              </div>
            </div>
            
            {/* Newsletter */}
            <div>
              <h5 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Newsletter</h5>
              <p className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4">
                Recevez nos dernières offres et actualités
              </p>
              <div className="flex space-x-2">
                <input 
                  type="email" 
                  placeholder="Votre email"
                  className="bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm sm:text-base"
                />
                <button className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-md flex-shrink-0 transition-colors">
                  <Mail className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800 py-4 sm:py-6">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
            {/* Copyright */}
            <div className="text-gray-400 text-xs sm:text-sm text-center sm:text-left">
              © {new Date().getFullYear()} E-Sugu Mali. Tous droits réservés.
            </div>
            
            {/* Liens légaux */}
            <div className="flex items-center space-x-4 sm:space-x-6 text-xs sm:text-sm">
              {['Conditions générales', 'Confidentialité', 'Cookies'].map((item) => (
                <a 
                  key={item} 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors whitespace-nowrap"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Style pour améliorer l'accessibilité */}
      <style jsx>{`
        @media (max-width: 1024px) {
          .accordion-content {
            transition: all 0.3s ease-in-out;
          }
        }
      `}</style>
    </footer>
  );
}

export default Footer;