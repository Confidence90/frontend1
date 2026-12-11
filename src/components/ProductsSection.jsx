import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, Building, Star, Heart, MapPin, Ruler, Bed, Bath,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { API_BASE_URL } from '@/config/api';

// Hook personnalisé pour les favoris
const useFavorites = () => {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const fetchFavorites = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) return;
      try {
        const res = await axios.get(`${API_BASE_URL}/api/favorites/listings/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFavorites(res.data.results.map(fav => fav.listing.id));
      } catch (e) { 
        console.error("Erreur lors du chargement des favoris:", e);
      }
    };
    fetchFavorites();
  }, []);

  return [favorites, setFavorites];
};

// Composant Skeleton pour le chargement
const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <Skeleton className="h-48 sm:h-60 w-full" />
      <div className="p-4 sm:p-5 space-y-3">
        <Skeleton className="h-5 sm:h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <div className="flex justify-between">
          <Skeleton className="h-7 sm:h-8 w-20 sm:w-24" />
          <Skeleton className="h-7 sm:h-8 w-16 sm:w-20" />
        </div>
      </div>
    </div>
  );
};

function ProductsSection() {
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const propertiesPerPage = 40;
  const [favorites, setFavorites] = useFavorites();
  const scrollContainerRef = useRef(null);

  // Fetch data from API
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/listings/listings`);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        
        // Transform the data to match our needs
        const transformedProperties = data.results.map(item => ({
          id: item.id,
          title: item.title,
          description: item.description,
          price: parseFloat(item.price),
          type: item.type === 'sale' ? 'À vendre' : 'À louer',
          condition: item.condition,
          image: item.images?.[0]?.image || 'https://source.unsplash.com/random/600x400/?property,house',
          location: item.location,
          isFeatured: item.is_featured,
          category: item.category_name,
          bedrooms: Math.floor(Math.random() * 5) + 1,
          bathrooms: Math.floor(Math.random() * 3) + 1,
          area: `${Math.floor(Math.random() * 200) + 50}m²`
        }));
        
        setProperties(transformedProperties);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  // Filter properties based on active tab avec useMemo
  const filteredProperties = useMemo(() => {
    return {
      all: [...properties].sort(() => 0.5 - Math.random()),
      featured: properties.filter(p => p.isFeatured),
      sale: properties.filter(p => p.type === 'À vendre'),
      rent: properties.filter(p => p.type === 'À louer'),
    };
  }, [properties]);

  // Pagination logic
  const indexOfLastProperty = currentPage * propertiesPerPage;
  const indexOfFirstProperty = indexOfLastProperty - propertiesPerPage;
  const currentProperties = filteredProperties[activeTab].slice(indexOfFirstProperty, indexOfLastProperty);
  const totalPages = Math.ceil(filteredProperties[activeTab].length / propertiesPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const propertyCategories = useMemo(() => [
    { name: 'Tous', value: 'all', icon: Home, count: properties.length },
    { name: 'Vedettes', value: 'featured', icon: Star, count: properties.filter(p => p.isFeatured).length },
    { name: 'À vendre', value: 'sale', icon: Building, count: properties.filter(p => p.type === 'À vendre').length },
    { name: 'À louer', value: 'rent', icon: Home, count: properties.filter(p => p.type === 'À louer').length }
  ], [properties]);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 320; // Largeur d'une carte + gap
      scrollContainerRef.current.scrollBy({
        left: direction === 'right' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  if (loading) return (
    <div className="container mx-auto px-3 sm:px-4 py-12 sm:py-16">
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {[...Array(8)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );

  if (error) return (
    <div className="text-center py-12 sm:py-16 px-4">
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md mx-auto">
        <p>Erreur lors du chargement des annonces</p>
        <p className="text-sm">{error}</p>
      </div>
    </div>
  );

  return (
    <section className="py-12 sm:py-16 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 font-serif">
            Nos propriétés exclusives
          </h2>
          <p className="text-sm sm:text-lg text-gray-600 max-w-2xl mx-auto px-2">
            Découvrez des biens immobiliers exceptionnels adaptés à vos besoins
          </p>
        </div>

        {/* Tab Navigation - Version responsive */}
        <div className="flex justify-center mb-8 sm:mb-12">
          <div className="w-full max-w-4xl">
            {/* Version desktop */}
            <div className="hidden sm:inline-flex bg-white rounded-full shadow-sm p-1 border border-gray-200">
              {propertyCategories.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.value}
                    onClick={() => {
                      setActiveTab(tab.value);
                      setCurrentPage(1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-4 sm:px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center ${
                      activeTab === tab.value 
                        ? 'bg-blue-600 text-white shadow-md' 
                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    <IconComponent className="h-4 w-4 mr-2" />
                    {tab.name} 
                    <span className="ml-1 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>'

            {/* Version mobile - Scroll horizontal */}
            <div className="sm:hidden overflow-x-auto pb-2 -mx-3 px-3">
              <div className="flex space-x-2 min-w-max">
                {propertyCategories.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.value}
                      onClick={() => {
                        setActiveTab(tab.value);
                        setCurrentPage(1);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center whitespace-nowrap ${
                        activeTab === tab.value 
                          ? 'bg-blue-600 text-white shadow-md' 
                          : 'bg-white text-gray-600 border border-gray-200'
                      }`}
                    >
                      <IconComponent className="h-3 w-3 mr-1" />
                      {tab.name}
                      <span className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${
                        activeTab === tab.value 
                          ? 'bg-white/20 text-white' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {tab.count}
                      </span>'
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Property Grid - Version responsive avec défilement horizontal mobile */}
        <div className="relative">
          {/* Flèches de navigation mobile */}
          <div className="sm:hidden absolute top-1/2 -translate-y-1/2 left-0 z-10">
            {showLeftArrow && (
              <button
                onClick={() => scroll('left')}
                className="p-2 rounded-full bg-white shadow-lg hover:bg-gray-50 transition-colors ml-2"
              >
                <ChevronLeft className="h-4 w-4 text-gray-600" />
              </button>
            )}
          </div>

          <div className="sm:hidden absolute top-1/2 -translate-y-1/2 right-0 z-10">
            {showRightArrow && (
              <button
                onClick={() => scroll('right')}
                className="p-2 rounded-full bg-white shadow-lg hover:bg-gray-50 transition-colors mr-2"
              >
                <ChevronRight className="h-4 w-4 text-gray-600" />
              </button>
            )}
          </div>

          {/* Grille desktop (sm et plus) */}
          <div className="hidden sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
            {currentProperties.map((property) => (
              <PropertyCard 
                key={property.id} 
                property={property} 
                isFavorite={favorites.includes(property.id)}
                setFavorites={setFavorites}
              />
            ))}
          </div>

          {/* Défilement horizontal mobile (xs) */}
          <div 
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="sm:hidden flex overflow-x-auto pb-4 gap-4 scrollbar-hide -mx-3 px-3"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {currentProperties.map((property) => (
              <div key={property.id} className="flex-shrink-0 w-80"> {/* Largeur fixe pour mobile */}
                <PropertyCard 
                  property={property} 
                  isFavorite={favorites.includes(property.id)}
                  setFavorites={setFavorites}
                  isMobileScroll={true}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Indicateur de défilement mobile */}
        {currentProperties.length > 0 && (
          <div className="sm:hidden flex justify-center space-x-1 mt-4">
            <div className="text-xs text-gray-500 flex items-center">
              <span className="mr-1">←</span>
              Glissez pour voir plus d'annonces
              <span className="ml-1">→</span>
            </div>
          </div>
        )}

        {/* Pagination - Version responsive */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-8 sm:mt-12">
            <nav className="flex items-center space-x-1 sm:space-x-2">
              {/* Boutons Début/Précédent */}
              <button 
                onClick={() => paginate(1)}
                disabled={currentPage === 1}
                className="px-2 sm:px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 transition text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">« Début</span>
                <ChevronLeft className="h-4 w-4 sm:hidden" />
              </button>
              <button
                onClick={() => paginate(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-2 sm:px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 transition text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">Précédent</span>
                <ChevronLeft className="h-4 w-4 sm:hidden" />
              </button>
              
              {/* Numéros de page */}
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const page = currentPage <= 3 
                  ? i + 1 
                  : currentPage >= totalPages - 2 
                    ? totalPages - 4 + i 
                    : currentPage - 2 + i;
                return (
                  <button
                    key={page}
                    onClick={() => paginate(page)}
                    className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm ${
                      currentPage === page 
                        ? 'bg-blue-600 text-white shadow-md' 
                        : 'border border-gray-300 hover:bg-gray-100'
                    } transition`}
                  >
                    {page}
                  </button>
                );
              })}
              
              {/* Boutons Suivant/Fin */}
              <button
                onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-2 sm:px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 transition text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">Suivant</span>
                <ChevronRight className="h-4 w-4 sm:hidden" />
              </button>
              <button 
                onClick={() => paginate(totalPages)}
                disabled={currentPage === totalPages}
                className="px-2 sm:px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 transition text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">Fin »</span>
                <ChevronRight className="h-4 w-4 sm:hidden" />
              </button>
            </nav>
          </div>
        )}

        {/* Message si aucune propriété */}
        {currentProperties.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-gray-100 border border-gray-300 text-gray-700 px-4 py-8 rounded-lg max-w-md mx-auto">
              <p className="text-lg font-medium mb-2">Aucune propriété trouvée</p>
              <p className="text-sm">Aucune annonce ne correspond à votre sélection.</p>
            </div>
          </div>
        )}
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

// Composant PropertyCard séparé pour une meilleure lisibilité
const PropertyCard = ({ property, isFavorite: initialIsFavorite, setFavorites, isMobileScroll = false }) => {
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isLoading, setIsLoading] = useState(false);

  // Mise à jour de l'état si la prop initialIsFavorite change
  useEffect(() => {
    setIsFavorite(initialIsFavorite);
  }, [initialIsFavorite]);

  const handleFavoriteClick = async (e) => {
    e.stopPropagation(); 
    e.preventDefault();
    
    if (isLoading) return;
    
    const token = localStorage.getItem('access_token');
    if (!token) {
      toast.error('Veuillez vous connecter pour ajouter aux favoris');
      navigate('/login');
      return;
    }

    setIsLoading(true);
    
    try {
      if (isFavorite) {
        // Supprimer des favoris
        await axios.delete(`${API_BASE_URL}/api/favorites/listings/remove/${property.id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setIsFavorite(false);
        setFavorites(prev => prev.filter(id => id !== property.id));
        toast.success('Annonce retirée des favoris');
      } else {
        // Ajouter aux favoris
        await axios.post(`${API_BASE_URL}/api/favorites/listings/add/`, 
          { listing_id: property.id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsFavorite(true);
        setFavorites(prev => [...prev, property.id]);
        toast.success('Annonce ajoutée aux favoris');
      }
    } catch (error) {
      console.error('Erreur mise à jour favoris:', error);
      if (error.response?.status === 401) {
        toast.error('Session expirée, veuillez vous reconnecter');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        navigate('/login');
      } else {
        toast.error('Erreur lors de la mise à jour des favoris');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`bg-white rounded-lg sm:rounded-xl shadow-md sm:shadow-lg overflow-hidden hover:shadow-lg sm:hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 sm:hover:-translate-y-1 border border-gray-100 ${
      isMobileScroll ? 'w-80' : 'w-full'
    }`}>
      <div className="relative h-48 sm:h-60 overflow-hidden">
        <img 
          src={property.image} 
          alt={property.title} 
          onClick={() => navigate(`/details/${property.id}`)}
          className="cursor-pointer w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://source.unsplash.com/random/600x400/?property,house';
          }}
        />
        {property.isFeatured && (
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-gradient-to-r from-blue-600 to-blue-800 text-white text-xs font-semibold px-2 sm:px-3 py-1 rounded-full flex items-center shadow-md">
            <Star className="h-2 w-2 sm:h-3 sm:w-3 mr-1 fill-current" />
            <span className="text-xs">Vedette</span>
          </div>
        )}
        <button 
          onClick={handleFavoriteClick}
          disabled={isLoading}
          className={`absolute top-2 right-2 sm:top-3 sm:right-3 p-1.5 sm:p-2 rounded-full shadow-md transition-colors ${
            isFavorite 
              ? 'bg-red-500 text-white' 
              : 'bg-white/90 backdrop-blur-sm hover:bg-white'
          } ${isLoading ? 'animate-pulse' : ''}`}
        >
          <Heart className={`h-4 w-4 sm:h-5 sm:w-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>
      
      <div className="p-3 sm:p-4 md:p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 
            onClick={() => navigate(`/details/${property.id}`)}
            className="cursor-pointer font-bold text-base sm:text-lg md:text-xl text-gray-900 line-clamp-1 flex-1 mr-2"
          >
            {property.title}
          </h3>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
            {property.type}
          </span>
        </div>
        
        {/* Localisation */}
        <div className="flex items-center text-gray-600 mb-2">
          <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
          <span className="text-xs sm:text-sm truncate">{property.location || 'Localisation non précisée'}</span>
        </div>

        {/* Description */}
        <p className="text-gray-700 text-xs sm:text-sm mb-3 line-clamp-2 h-8 sm:h-12">
          {property.description}
        </p>

        {/* Caractéristiques */}
        

        {/* Footer avec prix + boutons */}
        <div className="flex justify-between items-center pt-2 sm:pt-3 border-t border-gray-100">
          <span className="font-bold text-base sm:text-lg text-gray-900">
            {property.price.toLocaleString()} FCFA
          </span>
          <button 
            onClick={() => navigate(`/details/${property.id}`)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-colors"
          >
            Voir
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductsSection;