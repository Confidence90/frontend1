import Modal from 'react-modal';
import { getImageUrl } from '@/components/profile/helpers';

export default function ReviewModal({ handleReviewSubmit, hoveredRating, isReviewModalOpen, isSubmittingReview, reviewData, selectedItemForReview, selectedSellerForReview, setHoveredRating, setIsReviewModalOpen, setReviewData }) {
  return (
    <Modal
      isOpen={isReviewModalOpen}
      onRequestClose={() => !isSubmittingReview && setIsReviewModalOpen(false)}
      className="bg-white p-6 max-w-lg mx-auto mt-20 rounded-xl shadow-xl outline-none"
      overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start z-50"
    >
      <h2 className="text-xl font-bold mb-4 flex items-center">
        <i className="fas fa-star text-yellow-500 mr-2"></i>
        {reviewData.reviewType === 'product' ? 'Donner votre avis sur le produit' : 'Évaluer le vendeur'}
      </h2>
      
      <div className="mb-6">
        {reviewData.reviewType === 'product' && selectedItemForReview?.listing && (
          <div className="flex items-center space-x-4 mb-4 p-3 bg-gray-50 rounded-lg">
            <img 
              src={getImageUrl(selectedItemForReview.listing.images?.[0]?.image)}
              alt={selectedItemForReview.listing.title}
              className="w-16 h-16 object-cover rounded"
            />
            <div>
              <h4 className="font-medium">{selectedItemForReview.listing.title}</h4>
              <p className="text-sm text-gray-600">Commande #{selectedItemForReview.orderId}</p>
            </div>
          </div>
        )}
        
        {reviewData.reviewType === 'seller' && selectedSellerForReview?.seller && (
          <div className="flex items-center space-x-4 mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
              {selectedSellerForReview.seller.username?.[0]?.toUpperCase() || 'V'}
            </div>
            <div>
              <h4 className="font-medium">{selectedSellerForReview.seller.username || 'Vendeur'}</h4>
              <p className="text-sm text-gray-600">Vendeur de la commande</p>
            </div>
          </div>
        )}
      </div>
    
      {/* Système de notation par étoiles */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Note ({reviewData.rating}/5)
        </label>
        <div className="flex justify-center space-x-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setReviewData({ ...reviewData, rating: star })}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="text-4xl focus:outline-none transition-transform transform hover:scale-110"
              disabled={isSubmittingReview}
            >
              <i className={`fas fa-star ${
                star <= (hoveredRating || reviewData.rating) 
                  ? 'text-yellow-500' 
                  : 'text-gray-300'
              }`}></i>
            </button>
          ))}
        </div>
        <div className="flex justify-between text-sm text-gray-500 mt-2">
          <span>Mauvais</span>
          <span>Excellent</span>
        </div>
      </div>
    
      {/* Zone de commentaire */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Votre commentaire
        </label>
        <textarea
          value={reviewData.comment}
          onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
          placeholder={`Partagez votre expérience avec ${reviewData.reviewType === 'product' ? 'ce produit' : 'ce vendeur'}...`}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent resize-none h-32"
          disabled={isSubmittingReview}
        />
        <p className="text-xs text-gray-500 mt-1">
          {reviewData.comment.length}/500 caractères (minimum 5)
        </p>
      </div>
    
      {/* Conseils pour un bon avis */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700 flex items-center">
          <i className="fas fa-lightbulb mr-2"></i>
          <strong>Conseils pour un bon avis :</strong>
        </p>
        <ul className="text-xs text-blue-600 mt-1 space-y-1">
          <li>• Décrivez la qualité du produit/du service</li>
          <li>• Mentionnez la communication avec le vendeur</li>
          <li>• Parlez du délai de livraison</li>
          <li>• Soyez constructif et honnête</li>
        </ul>
      </div>
    
      {/* Boutons d'action */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={() => setIsReviewModalOpen(false)}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          disabled={isSubmittingReview}
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={handleReviewSubmit}
          className="px-6 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50 flex items-center"
          disabled={isSubmittingReview}
        >
          {isSubmittingReview ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Publication...
            </>
          ) : (
            <>
              <i className="fas fa-paper-plane mr-2"></i>
              Publier l'avis
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}
