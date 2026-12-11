import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '@/components/profile/helpers';

export default function WishlistTab({ favoriteListings, fetchFavoriteListings, handleRemoveFavorite, isLoadingFavorites }) {
  const navigate = useNavigate();

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Mes Favoris</h3>
        <button 
          onClick={fetchFavoriteListings}
          className="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center"
        >
          <i className="fas fa-sync-alt mr-1"></i> Actualiser
        </button>
      </div>
      
      {isLoadingFavorites ? (
        <div className="text-center py-8">
          <i className="fas fa-spinner fa-spin text-4xl text-purple-600 mb-4"></i>
          <p className="text-gray-500">Chargement des favoris...</p>
        </div>
      ) : favoriteListings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteListings.map((favorite) => {
            const firstImage = favorite.listing.images && favorite.listing.images.length > 0 
              ? favorite.listing.images[0].image 
              : 'https://via.placeholder.com/300';
            
            return (
              <div key={favorite.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                <img 
                  src={getImageUrl(firstImage)}
                  alt={favorite.listing.title}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300';
                  }}
                />
                <div className="p-4">
                  <h4 className="font-medium mb-2 line-clamp-1">{favorite.listing.title}</h4>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">{favorite.listing.description}</p>
                  <div className="flex justify-between items-center">
                    <p className="text-purple-600 font-bold">{parseFloat(favorite.listing.price).toLocaleString()} FCFA</p>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">
                      {favorite.listing.condition === 'used' ? 'Occasion' : 'Neuf'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <button 
                      onClick={() => navigate(`/listing/${favorite.listing.id}`)}
                      className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                    >
                      Voir détails
                    </button>
                    <button 
                      onClick={() => handleRemoveFavorite(favorite.listing.id)}
                      className="text-red-500 hover:text-red-700"
                      title="Retirer des favoris"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <i className="fas fa-heart text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500">Votre liste de favoris est vide</p>
          <button 
            onClick={() => navigate('/shop')}
            className="mt-4 bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-6 py-2 rounded-lg hover:opacity-90 transition duration-300 font-medium"
          >
            Parcourir les produits
          </button>
        </div>
      )}
    </div>
  );
}
