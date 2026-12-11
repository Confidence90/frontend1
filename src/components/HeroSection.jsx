import heroBanner from '../assets/hero-banner.jpg';
import { Search, TrendingUp, Users, Shield, ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '@/config/api';

const HeroSection = () => {
  const [userLocation, setUserLocation] = useState('');
  const [searchData, setSearchData] = useState({
    category: '',
    price_min: '',
    price_max: '',
    location: '',
    search_query: ''
  });
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [currentQuickSearchIndex, setCurrentQuickSearchIndex] = useState(0);
  const quickSearchRef = useRef(null);
  const navigate = useNavigate();

  // Récupérer la location de l'utilisateur connecté
  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await axios.get(`${API_BASE_URL}/api/users/profile/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.location) {
        setUserLocation(response.data.location);
        setSearchData(prev => ({ ...prev, location: response.data.location }));
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
    }
  };

  // Récupérer les catégories
  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/categories/`);
      setCategories(response.data.results || response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    }
  };

  // Récupérer les régions disponibles
  const fetchRegions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/users/regions/`);
      setRegions(response.data);
    } catch (error) {
      // Si l'API n'existe pas, utiliser les régions par défaut
      setRegions([
        { value: 'Bamako', label: 'Bamako' },
        { value: 'Kayes', label: 'Kayes' },
        { value: 'Koulikoro', label: 'Koulikoro' },
        { value: 'Sikasso', label: 'Sikasso' },
        { value: 'Ségou', label: 'Ségou' },
        { value: 'Mopti', label: 'Mopti' },
        { value: 'Tombouctou', label: 'Tombouctou' },
        { value: 'Gao', label: 'Gao' },
        { value: 'Kidal', label: 'Kidal' },
      ]);
    }
  };

  useEffect(() => {
    fetchUserProfile();
    fetchCategories();
    fetchRegions();
  }, []);

  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    
    // Construire l'URL de recherche
    const params = new URLSearchParams();
    
    if (searchData.search_query) params.append('search', searchData.search_query);
    
    // Utiliser le nom de la catégorie au lieu de l'id
    if (searchData.category) {
      const categoryObj = categories.find(cat => cat.id === parseInt(searchData.category));
      if (categoryObj) {
        params.append('category', categoryObj.name);
      }
    }
    
    if (searchData.price_min) params.append('price_min', searchData.price_min);
    if (searchData.price_max) params.append('price_max', searchData.price_max);
    if (searchData.location) params.append('location', searchData.location);

    // Rediriger vers la page des annonces avec les filtres
    navigate(`/annonces?${params.toString()}`);
  };

  const handleQuickSearch = (category) => {
    // Récupérer le nom de la catégorie depuis l'id
    const categoryObj = categories.find(cat => cat.id === category);
    const categoryName = categoryObj ? categoryObj.name : '';
    
    navigate(`/annonces?category=${categoryName}&location=${userLocation || ''}`);
  };

  const scrollQuickSearch = (direction) => {
    if (quickSearchRef.current) {
      const scrollAmount = 200;
      quickSearchRef.current.scrollBy({
        left: direction === 'right' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const quickSearchCategories = categories.slice(0, 8);

  return (
    <section className="relative bg-gradient-to-r from-blue-600 to-blue-800 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 opacity-50">
        <img 
          src={heroBanner} 
          alt="Hero background" 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="relative max-w-screen-xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Texte à gauche */}
          <div className="text-center lg:text-left">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-4 sm:mb-6 leading-tight">
              Trouvez ce dont vous avez besoin,
              <span className="block text-yellow-300 mt-2">près de chez vous</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-white/80 mb-6 sm:mb-8 max-w-2xl mx-auto lg:mx-0">
              Des milliers d'annonces disponibles
              {userLocation && (
                <span className="font-semibold ml-1">à {userLocation}</span>
              )}
            </p>

            {/* Boutons CTA */}
            <div className="flex flex-col xs:flex-row justify-center lg:justify-start gap-3 sm:gap-4 mb-8 sm:mb-12">
              <button 
                onClick={() => {
  window.location.href = 'http://localhost:5175/login/';
}}
                className="bg-white text-blue-600 hover:bg-gray-100 px-4 sm:px-6 py-2.5 sm:py-3 rounded-md text-sm sm:text-base font-medium transition-colors whitespace-nowrap"
              >
                Accéder à mon espace vendeur
              </button>
              <button 
                onClick={() => navigate('/publier')}
                className="border border-white text-white hover:bg-white hover:text-blue-600 px-4 sm:px-6 py-2.5 sm:py-3 rounded-md text-sm sm:text-base font-medium transition-colors whitespace-nowrap"
              >
                Publier une annonce
              </button>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-3 gap-4 sm:gap-6 lg:gap-8 pt-6 sm:pt-8 border-t border-white/20">
              {[
                { icon: TrendingUp, value: "50K+", label: "Annonces" },
                { icon: Users, value: "15K+", label: "Utilisateurs" },
                { icon: Shield, value: "100%", label: "Sécurisé" },
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="flex items-center justify-center mb-1 sm:mb-2">
                    <stat.icon className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-yellow-300 mr-1 sm:mr-2" />
                    <span className="text-lg sm:text-xl lg:text-2xl font-bold text-white">
                      {stat.value}
                    </span>
                  </div>
                  <p className="text-white/80 text-xs sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Formulaire à droite */}
          <div className="bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl">
            <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 text-center lg:text-left">
              Recherche avancée
            </h3>

            <form onSubmit={handleSearch} className="space-y-3 sm:space-y-4">
              {/* Barre de recherche principale */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                <input
                  type="text"
                  name="search_query"
                  placeholder="Que recherchez-vous ?"
                  value={searchData.search_query}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Sélections catégorie et localisation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <select
                  name="category"
                  value={searchData.category}
                  onChange={handleSearchChange}
                  className="w-full p-2.5 sm:p-3 text-sm sm:text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Toutes catégories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <select
                  name="location"
                  value={searchData.location}
                  onChange={handleSearchChange}
                  className="w-full p-2.5 sm:p-3 text-sm sm:text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Toutes localisations</option>
                  {regions.map((region) => (
                    <option key={region.value} value={region.value}>
                      {region.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Champs de prix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input
                  type="number"
                  name="price_min"
                  placeholder="Prix min (FCFA)"
                  value={searchData.price_min}
                  onChange={handleSearchChange}
                  className="w-full p-2.5 sm:p-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  name="price_max"
                  placeholder="Prix max (FCFA)"
                  value={searchData.price_max}
                  onChange={handleSearchChange}
                  className="w-full p-2.5 sm:p-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Boutons d'action */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  type="submit"
                  className="flex-1 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-medium transition-colors text-sm sm:text-base"
                >
                  <Search className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  Rechercher
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSearchData({
                      category: "",
                      price_min: "",
                      price_max: "",
                      location: userLocation || "",
                      search_query: "",
                    })
                  }
                  className="flex-1 py-2.5 sm:py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors text-sm sm:text-base"
                >
                  Réinitialiser
                </button>
              </div>
            </form>

            {/* Recherche rapide avec défilement horizontal sur mobile */}
            <div className="mt-6 sm:mt-8 border-t border-gray-200 pt-4 sm:pt-6">
              <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 text-center">
                Recherche rapide
              </h4>
              
              {/* Contrôles de défilement mobile */}
              <div className="sm:hidden flex items-center justify-between mb-3">
                <button
                  onClick={() => scrollQuickSearch('left')}
                  className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4 text-gray-600" />
                </button>
                <span className="text-sm text-gray-600">Glissez pour voir plus</span>
                <button
                  onClick={() => scrollQuickSearch('right')}
                  className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  <ChevronRight className="h-4 w-4 text-gray-600" />
                </button>
              </div>

              {/* Conteneur de défilement horizontal */}
              <div 
                ref={quickSearchRef}
                className="flex overflow-x-auto pb-3 sm:pb-0 sm:flex-wrap justify-start sm:justify-center gap-2 sm:gap-3 scrollbar-hide -mx-1 px-1"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {quickSearchCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => handleQuickSearch(category.id)}
                    className="bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition duration-300 font-medium flex items-center whitespace-nowrap flex-shrink-0 text-xs sm:text-sm"
                  >
                    <span className="mr-1.5">🏷️</span>
                    {category.name}
                  </button>
                ))}
              </div>

              {/* Indicateurs de défilement (mobile seulement) */}
              <div className="sm:hidden flex justify-center space-x-1 mt-2">
                {[0, 1].map((dot) => (
                  <div
                    key={dot}
                    className={`w-1.5 h-1.5 rounded-full ${
                      currentQuickSearchIndex === dot ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Styles pour masquer la scrollbar */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}

export default HeroSection;