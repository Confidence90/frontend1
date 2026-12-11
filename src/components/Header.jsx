import { Search, Heart, ShoppingCart, Menu, Bell, User, Plus, X } from 'lucide-react';
import { Button } from './ui/button';
import axios from 'axios';
import logo from '../assets/logo.jpg';
import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from './ui/input';
import { API_BASE_URL } from '@/config/api';

function Header() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // ✅ pour gérer le menu profil
  const navigate = useNavigate();
  const menuRef = useRef(null);

  // 🔹 Récupération du profil utilisateur
  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setIsLoading(false);
        setUser(null);
        return;
      }

      const response = await axios.get(`${API_BASE_URL}/api/users/profile/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      localStorage.removeItem('access_token');
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
    const handleAuthChange = () => fetchUser();

    window.addEventListener('authChange', handleAuthChange);
    return () => window.removeEventListener('authChange', handleAuthChange);
  }, []);

  // 🔹 Déconnexion
  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    try {
      if (refreshToken) {
        await axios.post(
          `${API_BASE_URL}/api/users/logout/`,
          { refresh_token: refreshToken },
          { headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` } }
        );
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error.response?.data || error.message);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setUser(null);
      setIsMenuOpen(false);
      navigate('/');
      window.dispatchEvent(new Event('authChange'));
    }
  };

  // 🔹 Fermeture du menu profil quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigationItems = [
    { name: 'Accueil', path: '/' },
    { name: 'Catégories', path: '/categories' },
    { name: 'Nouveautés', path: '/nouveautes' },
    { name: 'Promotions', path: '/promotions' },
    { name: 'Services', path: '/services' },
  ];

  return (
    <header className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg sticky top-0 z-50">

      {/* Top bar */}
      <div className="hidden sm:block w-full px-4 sm:px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row justify-between items-center py-2 text-sm border-b border-white/20 gap-2">
          <div className="flex items-center space-x-4">
            <span>🇫🇷 Français</span>
            <span>📍 Bamako, Mali</span>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-4">
            <span>📞 +223 90 11 70 51 / +223 73 01 68 99</span>
            <span>✉️ esugu2025@gmail.com</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="w-full px-3 sm:px-6 lg:px-12">
        <div className="flex items-center justify-between py-3 sm:py-4 gap-3">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-2 sm:space-x-3 hover:opacity-90 transition-opacity flex-shrink-0"
          >
            <div className="bg-white/10 p-1.5 sm:p-2 rounded-lg">
              <img
                src={logo}
                alt="E-sugu logo"
                className="h-8 w-8 sm:h-10 sm:w-10 object-contain rounded-xl"
              />
            </div>
            <div className="hidden xs:block">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold flex items-center">
                <span className="text-green-400">E</span>
                <span className="text-yellow-300">-</span>
                <span className="text-red-500">Sugu</span>
              </h1>
              <p className="text-xs text-yellow-300 hidden sm:block">
                Achetez & Vendez facilement
              </p>
            </div>
          </Link>

          {/* Barre de recherche (desktop) */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-4">
            <div className="relative w-full">
              <Input
                placeholder="Rechercher des produits, services..."
                className="pl-10 pr-20 py-2 text-sm bg-white text-gray-900 rounded-md focus:ring-2 focus:ring-blue-500"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Button className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-blue-500 hover:bg-blue-600 text-white text-xs h-7">
                Rechercher
              </Button>
            </div>
          </div>

          {/* Actions utilisateur */}
          <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">
            <button className="md:hidden p-2 hover:bg-white/20 rounded-full">
              <Search className="h-5 w-5" />
            </button>

            <button className="p-2 hover:bg-white/20 rounded-full">
              <Bell className="h-5 w-5" />
            </button>

            {/* Favoris */}
            <button
              onClick={() => navigate('/profile?tab=wishlist')}
              className="p-2 hover:bg-white/20 rounded-full hidden sm:flex items-center"
            >
              <Heart className="h-5 w-5" />
              <span className="ml-2 hidden lg:inline">Mes Favoris</span>
            </button>

            {/* Panier */}
            <button
              onClick={() => navigate('/profile?tab=cart')}
              className="p-2 hover:bg-white/20 rounded-full flex items-center relative"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="ml-2 hidden sm:inline">Panier</span>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                3
              </span>
            </button>

            {/* ✅ Profil / Connexion */}
            {isLoading ? (
              <div className="h-8 w-20 sm:h-10 sm:w-24 bg-white/20 rounded-md animate-pulse" />
            ) : user ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="flex items-center space-x-1 sm:space-x-2"
                >
                  <img
                    src={
                      user.avatar
                        ? `${API_BASE_URL}${user.avatar}`
                        : 'https://i.pravatar.cc/300'
                    }
                    alt="User avatar"
                    className="h-8 w-8 sm:h-10 sm:w-10 rounded-full object-cover border-2 border-white"
                    onError={(e) => (e.target.src = 'https://i.pravatar.cc/300')}
                  />
                  <span className="hidden lg:inline text-sm sm:text-base">
                    {user.first_name || user.username}
                  </span>
                </button>

                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 sm:w-56 bg-white rounded-xl shadow-xl py-2 z-50">
                    <Link
                      to="/profile"
                      className="block px-3 sm:px-4 py-2 text-gray-800 hover:bg-blue-50 text-sm sm:text-base"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Mon profil
                    </Link>
                    <Link
                      to="/mes-annonces"
                      className="block px-3 sm:px-4 py-2 text-gray-800 hover:bg-blue-50 text-sm sm:text-base"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Mes annonces
                    </Link>
                    <Link
                      to="/parametres"
                      className="block px-3 sm:px-4 py-2 text-gray-800 hover:bg-blue-50 text-sm sm:text-base"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Paramètres
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 sm:px-4 py-2 text-gray-800 hover:bg-blue-50 border-t border-gray-100 text-sm sm:text-base"
                    >
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="border border-white px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg flex items-center hover:bg-white hover:text-blue-600 transition-colors text-sm"
              >
                <User className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Se connecter</span>
              </Link>
            )}

            {/* Menu mobile */}
            <button
              className="sm:hidden text-white p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Barre de recherche mobile */}
        <div className="md:hidden pb-3">
          <div className="relative">
            <Input
              placeholder="Rechercher..."
              className="pl-10 pr-20 py-2 text-sm bg-white text-gray-900 rounded-md focus:ring-2 focus:ring-blue-500"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Button className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-blue-500 hover:bg-blue-600 text-white text-xs h-7">
              Go
            </Button>
          </div>
        </div>

        {/* Navigation desktop */}
        <nav className="hidden sm:block overflow-x-auto pb-3 sm:pb-4">
          <div className="flex items-center justify-between">
            <div className="flex space-x-4 sm:space-x-6 whitespace-nowrap text-sm font-medium">
              {navigationItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className="hover:text-white/80 transition-colors text-xs sm:text-sm"
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <Link to="/publier">
              <button className="border border-white text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg flex items-center hover:bg-white text-sm hover:text-blue-600 transition-colors">
                <Plus className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Publier une annonce</span>
                <span className="sm:hidden text-xs">Publier</span>
              </button>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
