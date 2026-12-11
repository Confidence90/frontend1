import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Star, Heart, MapPin } from 'lucide-react';
import { toast } from 'react-toastify';
import { API_BASE_URL } from '@/config/api';

const Annonces = () => {
  const [searchParams] = useSearchParams();
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const navigate = useNavigate();

  // Récupérer les paramètres de recherche
  const searchQuery = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const location = searchParams.get('location') || '';
  const priceMin = searchParams.get('price_min') || '';
  const priceMax = searchParams.get('price_max') || '';

  // Récupérer les favoris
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

  // Récupérer les annonces filtrées
  useEffect(() => {
    const fetchAnnonces = async () => {
      try {
        setLoading(true);
        
        // Construire les paramètres de requête
        const params = {};
        if (searchQuery) params.search = searchQuery;
        if (category) params.category = category;
        if (location) params.location = location;
        if (priceMin) params.price_min = priceMin;
        if (priceMax) params.price_max = priceMax;

        const response = await axios.get(`${API_BASE_URL}/api/listings/listings/`, {
          params: params
        });
        
        // Transformer les données comme dans votre ProductsSection
        const transformedProperties = response.data.results.map(item => ({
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
        
        setAnnonces(transformedProperties);
        setLoading(false);
      } catch (err) {
        console.error('Erreur lors du chargement des annonces:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchAnnonces();
  }, [searchQuery, category, location, priceMin, priceMax]);

  // Gestion des favoris
  const handleFavoriteClick = async (propertyId) => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      toast.error('Veuillez vous connecter pour ajouter aux favoris');
      navigate('/login');
      return;
    }

    try {
      if (favorites.includes(propertyId)) {
        // Supprimer des favoris
        await axios.delete(`${API_BASE_URL}/api/favorites/listings/remove/${propertyId}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFavorites(prev => prev.filter(id => id !== propertyId));
        toast.success('Annonce retirée des favoris');
      } else {
        // Ajouter aux favoris
        await axios.post(`${API_BASE_URL}/api/favorites/listings/add/`, 
          { listing_id: propertyId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setFavorites(prev => [...prev, propertyId]);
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
    }
  };

  // Afficher les critères de recherche actuels
  const searchCriteria = useMemo(() => {
    const criteria = [];
    if (searchQuery) criteria.push(`Recherche: "${searchQuery}"`);
    if (category) criteria.push(`Catégorie: ${category}`);
    if (location) criteria.push(`Localisation: ${location}`);
    if (priceMin || priceMax) {
      const priceRange = [];
      if (priceMin) priceRange.push(`min: ${priceMin} FCFA`);
      if (priceMax) priceRange.push(`max: ${priceMax} FCFA`);
      criteria.push(`Prix: ${priceRange.join(' - ')}`);
    }
    return criteria;
  }, [searchQuery, category, location, priceMin, priceMax]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Chargement des annonces...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md mx-auto text-center">
          <p>Erreur lors du chargement des annonces</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* En-tête avec critères de recherche */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Résultats de recherche</h1>
        
        {searchCriteria.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-800 mb-2">Critères de recherche :</h3>
            <div className="flex flex-wrap gap-2">
              {searchCriteria.map((criterion, index) => (
                <span 
                  key={index}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                >
                  {criterion}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between items-center">
          <p className="text-gray-600">
            {annonces.length} annonce{annonces.length > 1 ? 's' : ''} trouvée{annonces.length > 1 ? 's' : ''}
          </p>
          
          <button
            onClick={() => navigate('/')}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
          >
            Nouvelle recherche
          </button>
        </div>
      </div>

      {/* Grille d'annonces */}
      {annonces.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {annonces.map((property) => (
            <div 
              key={property.id} 
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
            >
              <div className="relative h-60 overflow-hidden">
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
                  <div className="absolute top-3 left-3 bg-gradient-to-r from-blue-600 to-blue-800 text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center shadow-md">
                    <Star className="h-3 w-3 mr-1 fill-current" />
                    Vedette
                  </div>
                )}
                
                <button 
                  onClick={() => handleFavoriteClick(property.id)}
                  className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-colors ${
                    favorites.includes(property.id)
                      ? 'bg-red-500 text-white' 
                      : 'bg-white/90 backdrop-blur-sm hover:bg-white'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${favorites.includes(property.id) ? 'fill-current' : ''}`} />
                </button>
              </div>
              
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 
                    onClick={() => navigate(`/details/${property.id}`)}
                    className="cursor-pointer font-bold text-xl text-gray-900 line-clamp-1 hover:text-purple-600 transition"
                  >
                    {property.title}
                  </h3>
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                    {property.type}
                  </span>
                </div>

                {/* Localisation */}
                {property.location && (
                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">{property.location}</span>
                  </div>
                )}

                <p className="text-gray-700 text-sm mb-3 line-clamp-2 h-12">
                  {property.description}
                </p>

                {/* Footer avec prix */}
                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                  <span className="font-bold text-lg text-gray-900">
                    {property.price.toLocaleString()} FCFA
                  </span>
                  <button 
                    onClick={() => navigate(`/details/${property.id}`)}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm"
                  >
                    Voir détails
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 max-w-md mx-auto">
            <h3 className="text-xl font-semibold text-yellow-800 mb-2">
              Aucune annonce trouvée
            </h3>
            <p className="text-yellow-700 mb-4">
              Aucune annonce ne correspond à vos critères de recherche.
            </p>
            <button
              onClick={() => navigate('/')}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
            >
              Modifier la recherche
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Annonces;