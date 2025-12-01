import React from 'react';

const PaymentSuccess = ({ 
  paymentData, 
  selectedAddress, 
  selectedDelivery,
  onContinueShopping 
}) => {
  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fas fa-check text-green-600 text-3xl"></i>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Paiement Réussi !
        </h1>
        
        <p className="text-gray-600 mb-8">
          Votre commande a été confirmée et sera traitée rapidement.
        </p>
        
        <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
          <h3 className="font-semibold text-gray-900 mb-4">Détails de la commande</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Référence:</span>
              <span className="font-mono">{paymentData?.payment_intent_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Montant payé:</span>
              <span className="font-semibold">{paymentData?.total_amount?.toLocaleString()} XOF</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Méthode:</span>
              <span className="font-semibold">Carte Bancaire</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Statut:</span>
              <span className="text-green-600 font-semibold">Complété</span>
            </div>
          </div>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <p className="text-blue-700 flex items-center justify-center">
            <i className="fas fa-envelope mr-2"></i>
            Un email de confirmation vous a été envoyé
          </p>
        </div>
        
        <button
          onClick={onContinueShopping}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:opacity-90 transition-opacity font-medium shadow-lg"
        >
          <i className="fas fa-shopping-bag mr-2"></i>
          Continuer mes achats
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccess;