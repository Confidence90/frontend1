import { useNavigate } from 'react-router-dom';
import { getImageUrl, getStatusColor, getStatusText } from '@/components/profile/helpers';
import { toast } from 'react-toastify';

export default function OrdersTab({ downloadInvoice, hideOrderDetails, isDownloadingInvoice, isLoading, isOrderDetailVisible, openReviewModal, orders, selectedOrder, setSelectedOrder, showOrderDetails }) {
  const navigate = useNavigate();

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Mes Commandes</h3>
        {orders.length > 3 && (
          <button className="text-purple-600 hover:text-purple-800 text-sm font-medium">
            Voir tout ({orders.length})
          </button>
        )}
      </div>
      
      {/* Détails de la commande sélectionnée */}
      {isOrderDetailVisible && selectedOrder && (
        <div className="mb-6 bg-white border border-purple-200 rounded-lg p-6 shadow-md order-detail-animation">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="text-lg font-bold text-purple-700">
                Détails de la commande #{selectedOrder.order_number || selectedOrder.id}
              </h4>
              <p className="text-gray-600 text-sm">
                Date: {new Date(selectedOrder.created_at).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <button 
              onClick={hideOrderDetails}
              className="text-gray-500 hover:text-gray-700"
              title="Fermer"
            >
              <i className="fas fa-times text-xl"></i>
            </button>
          </div>
          
          {/* Informations de la commande */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-purple-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Statut</p>
              <p className={`font-bold ${getStatusColor(selectedOrder.status)} px-2 py-1 rounded inline-block`}>
                {getStatusText(selectedOrder.status)}
              </p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Total</p>
              <p className="font-bold text-lg text-purple-700">
                {parseFloat(selectedOrder.total_price || selectedOrder.total_amount || 0).toLocaleString('fr-FR')} FCFA
              </p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Nombre d'articles</p>
              <p className="font-bold">
                {selectedOrder.items ? selectedOrder.items.length : 0} article(s)
              </p>
            </div>
          </div>
          
          {/* Liste des articles de la commande */}
          <div className="mt-6">
            <h5 className="font-bold mb-3 text-gray-700">Articles commandés</h5>
            <div className="space-y-4">
              {selectedOrder.items && selectedOrder.items.map((item, index) => (
                <div key={index} className="flex items-center border-b border-gray-100 pb-4">
                  {item.listing?.images?.[0]?.image ? (
                    <img 
                      src={getImageUrl(item.listing.images[0].image)}
                      alt={item.listing.title}
                      className="w-20 h-20 object-cover rounded mr-4"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300';
                      }}
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center mr-4">
                      <i className="fas fa-box text-gray-400"></i>
                    </div>
                  )}
                  <div className="flex-1">
                    <h6 className="font-medium">{item.listing?.title || 'Produit'}</h6>
                    <div className="flex justify-between mt-1">
                      <div>
                        <span className="text-sm text-gray-600">Quantité: {item.quantity}</span>
                        <span className="mx-2 text-gray-400">•</span>
                        <span className="text-sm text-gray-600">
                          Prix unitaire: {parseFloat(item.price || 0).toLocaleString('fr-FR')} FCFA
                        </span>
                      </div>
                      <span className="font-bold text-purple-600">
                        Sous-total: {(parseFloat(item.price || 0) * item.quantity).toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Boutons d'action */}
         {/* Boutons d'action */}
    
    
    {/* Boutons d'action - Icônes seulement sur mobile */}
    <div className="mt-6 pt-4 border-t border-gray-200">
    <div className="flex flex-wrap justify-end gap-2">
      {/* Bouton Télécharger la facture */}
      <button 
        onClick={() => downloadInvoice(selectedOrder.id)}
        disabled={isDownloadingInvoice}
        className="px-3 py-2 md:px-4 md:py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
        title="Télécharger la facture"
      >
        {isDownloadingInvoice ? (
          <i className="fas fa-spinner fa-spin"></i>
        ) : (
          <>
            <i className="fas fa-download md:mr-2"></i>
            <span className="hidden md:inline">Télécharger la facture</span>
          </>
        )}
      </button>
    
      {/* Boutons conditionnels */}
      {selectedOrder?.status === 'confirmed' && selectedOrder.items?.length > 0 && (
        <>
          <button 
            onClick={() => openReviewModal(selectedOrder.items[0], 'seller')}
            className="px-3 py-2 md:px-4 md:py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition flex items-center"
            title="Noter le vendeur"
          >
            <i className="fas fa-star md:mr-2"></i>
            <span className="hidden md:inline">Noter le vendeur</span>
          </button>
          
          <button 
            onClick={() => openReviewModal(selectedOrder.items[0], 'product')}
            className="px-3 py-2 md:px-4 md:py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:opacity-90 transition flex items-center"
            title="Noter le produit"
          >
            <i className="fas fa-box md:mr-2"></i>
            <span className="hidden md:inline">Noter le produit</span>
          </button>
        </>
      )}
    
      {/* Bouton Suivre la livraison */}
      <button 
        onClick={() => navigate(`/tracking/${selectedOrder.id}`)}
        className="px-3 py-2 md:px-4 md:py-2 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:opacity-90 transition flex items-center"
        title="Suivre la livraison"
      >
        <i className="fas fa-truck md:mr-2"></i>
        <span className="hidden md:inline">Suivre la livraison</span>
      </button>
    </div>
    </div>
        </div>
      )}
      
      {isLoading ? (
        <div className="text-center py-8">
          <i className="fas fa-spinner fa-spin text-4xl text-purple-600 mb-4"></i>
          <p className="text-gray-500">Chargement des commandes...</p>
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => {
            const firstItem = order.items && order.items.length > 0 ? order.items[0] : null;
            const itemCount = order.items ? order.items.length : 0;
            const itemImage = firstItem?.listing?.images?.[0]?.image || null;
            
            return (
              <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center space-x-4 mb-4 md:mb-0">
                    {itemImage ? (
                      <img 
                        src={getImageUrl(itemImage)}
                        alt="Produit" 
                        className="w-16 h-16 object-cover rounded"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300';
                        }}
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
                        <i className="fas fa-box-open text-gray-400"></i>
                      </div>
                    )}
                    <div>
                      <h4 className="font-medium">
                        {firstItem?.listing?.title || 'Commande'} 
                        {itemCount > 1 ? ` + ${itemCount - 1} autre(s) produit(s)` : ''}
                      </h4>
                      <p className="text-gray-500 text-sm">Commande #{order.order_number || order.id}</p>
                      <p className="text-gray-500 text-sm">
                        {new Date(order.created_at).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col md:items-end">
                    <span className="font-bold text-lg">
                      {parseFloat(order.total_price || order.total_amount || 0).toLocaleString('fr-FR')} FCFA
                    </span>
                    <span className={`inline-block px-3 py-1 text-xs rounded-full ${getStatusColor(order.status)} mt-1 capitalize`}>
                      {getStatusText(order.status)}
                    </span>
                  </div>
                </div>
                
                {/* Boutons d'action */}
                <div className="flex justify-end mt-4 pt-4 border-t border-gray-100 space-x-3">
                  <button 
                    onClick={() => showOrderDetails(order)}
                    className="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center"
                  >
                    <i className="fas fa-eye mr-1"></i> Voir les détails
                  </button>
                  <button 
                    onClick={() => {
                      // Dupliquer la commande
                      toast.info('Fonctionnalité de duplication à venir');
                    }}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                  >
                    <i className="fas fa-copy mr-1"></i> Commander à nouveau
                  </button>
                   {/* AJOUTEZ ICI le bouton Noter */}
                    {order.status === 'confirmed' && (
                      <button 
                        onClick={() => {
                          setSelectedOrder(order);
                          openReviewModal(order.items?.[0], 'product');
                        }}
                        className="text-orange-600 hover:text-orange-800 text-sm font-medium flex items-center"
                      >
                        <i className="fas fa-star mr-1"></i> Noter
                      </button>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <i className="fas fa-shopping-bag text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500">Vous n'avez pas encore passé de commande</p>
          <button 
            onClick={() => navigate('/shop')}
            className="mt-4 bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-6 py-2 rounded-lg hover:opacity-90 transition duration-300 font-medium"
          >
            Découvrir la boutique
          </button>
        </div>
      )}
    </div>
  );
}
