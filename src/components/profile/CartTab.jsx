import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '@/components/profile/helpers';

export default function CartTab({ calculateCartTotal, cartItems, fetchCartItems, isLoadingCart, isUpdatingCart, removeFromCart, startCheckout, updateCartQuantity }) {
  const navigate = useNavigate();

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Mon Panier</h3>
        {cartItems.length > 0 && (
          <div className="flex items-center space-x-4">
            <span className="text-lg font-bold text-purple-600">
              Total: {calculateCartTotal().toLocaleString()} FCFA
            </span>
            <button 
              onClick={fetchCartItems}
              className="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center"
            >
              <i className="fas fa-sync-alt mr-1"></i> Actualiser
            </button>
          </div>
        )}
      </div>
      
      {isLoadingCart ? (
        <div className="text-center py-8">
          <i className="fas fa-spinner fa-spin text-4xl text-purple-600 mb-4"></i>
          <p className="text-gray-500">Chargement du panier...</p>
        </div>
      ) : cartItems.length > 0 ? (
        <div className="space-y-6">
          {cartItems.map((item) => {
            const listing = item.listing || item;
            const firstImage = listing.images && listing.images.length > 0 
              ? listing.images[0].image 
              : 'https://via.placeholder.com/300';
            return (
              <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center">
                  <div className="md:w-32 md:h-32 h-48 mb-4 md:mb-0 md:mr-4 flex-shrink-0">
                    <img 
                      src={getImageUrl(firstImage)}
                      alt={listing.title}
                      className="w-full h-full object-cover rounded"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300';
                      }}
                    />
                  </div>
                  
                  <div className="flex-1">
                    <h4 className="font-medium mb-2">{listing.title}</h4>
                    <p className="text-gray-600 text-sm mb-2 line-clamp-2">{listing.description}</p>
                    
                    <div className="flex flex-wrap items-center gap-4 mb-3">
                      <span className="text-purple-600 font-bold">
                        {parseFloat(listing.price).toLocaleString()} FCFA
                      </span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">
                        {listing.condition === 'used' ? 'Occasion' : 'Neuf'}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-gray-700">Quantité:</span>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateCartQuantity(item.id, (item.quantity || 1) - 1)}
                            disabled={isUpdatingCart || (item.quantity || 1) <= 1}
                            className="h-9 w-9 rounded-full bg-purple-100 flex items-center justify-center hover:bg-purple-200 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors duration-200 group"
                            title="Réduire la quantité"
                          >
                            <svg className="w-4 h-4 text-purple-600 group-disabled:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                            </svg>
                          </button>
                          
                          <span className="px-4 py-2 text-lg font-bold min-w-[50px] text-center bg-white border border-gray-200 rounded-lg">
                            {item.quantity || 1}
                          </span>
                          
                          <button
                            onClick={() => updateCartQuantity(item.id, (item.quantity || 1) + 1)}
                            disabled={isUpdatingCart}
                            className="h-9 w-9 rounded-full bg-purple-100 flex items-center justify-center hover:bg-purple-200 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors duration-200 group"
                            title="Augmenter la quantité"
                          >
                            <svg className="w-4 h-4 text-purple-600 group-disabled:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold">
                          Sous-total: {((listing.price || 0) * (item.quantity || 1)).toLocaleString()} FCFA
                        </span>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          disabled={isUpdatingCart}
                          className="text-red-500 hover:text-red-700 ml-2 disabled:opacity-50"
                          title="Retirer du panier"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          
          <div className="bg-gray-50 rounded-lg p-6 mt-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-lg font-semibold">
                  Total ({cartItems.length} article{cartItems.length > 1 ? 's' : ''}): 
                  <span className="text-purple-600 ml-2">{calculateCartTotal().toLocaleString()} FCFA</span>
                </p>
                <p className="text-green-600 text-sm mt-1">
                  <i className="fas fa-shipping-fast mr-1"></i>
                  Livraison gratuite
                </p>
              </div>
              <button 
                onClick={startCheckout}
                className="mt-4 md:mt-0 bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-8 py-3 rounded-lg hover:opacity-90 transition duration-300 font-medium"
              >
                <i className="fas fa-credit-card mr-2"></i>
                Passer la commande
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <i className="fas fa-shopping-cart text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500">Votre panier est vide</p>
          <button 
            onClick={() => navigate('/shop')}
            className="mt-4 bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-6 py-2 rounded-lg hover:opacity-90 transition duration-300 font-medium"
          >
            <i className="fas fa-store mr-2"></i>
            Découvrir nos produits
          </button>
        </div>
      )}
    </div>
  );
}
