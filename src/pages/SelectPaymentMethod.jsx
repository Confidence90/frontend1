import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { API_BASE_URL } from '@/config/api';

const SelectPaymentMethod = ({ 
  onComplete, 
  onBack, 
  selectedAddress, 
  selectedDelivery,
  cartTotal,
  cartItems 
}) => {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSummary, setPaymentSummary] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);
  const [summaryError, setSummaryError] = useState('');

  // Récupérer le récapitulatif depuis l'API
  useEffect(() => {
    const fetchPaymentSummary = async () => {
      try {
        setIsLoadingSummary(true);
        setSummaryError('');
        
        const response = await fetch(`${API_BASE_URL}/api/payments/summary/`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur lors du calcul du récapitulatif');
        }

        const data = await response.json();
        setPaymentSummary(data);
        console.log('✅ Récapitulatif chargé:', data);
      } catch (error) {
        console.error('❌ Erreur récupération récapitulatif:', error);
        setSummaryError(error.message);
      } finally {
        setIsLoadingSummary(false);
      }
    };

    fetchPaymentSummary();
  }, []);

  const paymentMethods = [
    {
      id: 'card',
      name: "Carte Bancaire",
      description: "Paiement par carte Visa/Mastercard",
      icon: "fas fa-credit-card",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      details: [
        "Paiement sécurisé Stripe",
        "Support Visa et Mastercard",
        "Protection contre la fraude"
      ]
    },
    {
      id: 'orange_money',
      name: "Orange Money",
      description: "Paiement mobile via Orange Money",
      icon: "fas fa-mobile-alt",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      details: [
        "Paiement instantané et sécurisé",
        "Aucun frais supplémentaire",
        "Confirmation immédiate"
      ]
    },
    {
      id: 'moov_money',
      name: "Moov Money",
      description: "Paiement mobile via Moov Money",
      icon: "fas fa-wallet",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      details: [
        "Transaction sécurisée",
        "Reçu de paiement électronique",
        "Support Moov Money"
      ]
    }
  ];

// Dans SelectPaymentMethod.js, modifiez la fonction handlePayment :

const handlePayment = async () => {
  if (!selectedPayment) return;
  
  setIsProcessing(true);
  try {
    const paymentData = {
      payment_method: selectedPayment.id,
      amount: paymentSummary?.total_general,
      currency: 'XOF'
    };
    
    console.log('🔄 Redirection vers le formulaire de paiement');
    
    // Appeler onComplete avec les données de méthode
    await onComplete(paymentData);
    
  } catch (error) {
    console.error('❌ Erreur lors de la redirection:', error);
    
    let errorMessage = 'Erreur lors de la redirection vers le paiement';
    
    if (error.response?.data?.error) {
      errorMessage = error.response.data.error;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    toast.error(`Erreur: ${errorMessage}`);
    
    // Ne pas relancer l'erreur pour éviter le crash
    console.error('Erreur détaillée:', error);
  } finally {
    setIsProcessing(false);
  }
};
useEffect(() => {
  console.log('🔧 Props reçues par SelectPaymentMethod:', {
    selectedAddress,
    selectedDelivery,
    cartTotal,
    cartItems: cartItems?.length
  });
}, [selectedAddress, selectedDelivery, cartTotal, cartItems]);

  // Fonction pour formater les nombres
  const formatNumber = (number) => {
    if (!number) return '0';
    return Number(number).toLocaleString('fr-FR');
  };

 
  

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      {/* En-tête */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Moyen de paiement</h1>
        <p className="text-gray-600">Choisissez comment vous souhaitez régler votre commande</p>
      </div>

      {/* Étapes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-green-50 border-2 border-green-600 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <i className="fas fa-check text-sm"></i>
          </div>
          <span className="font-semibold text-green-700">ADRESSE</span>
        </div>
        <div className="bg-green-50 border-2 border-green-600 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <i className="fas fa-check text-sm"></i>
          </div>
          <span className="font-semibold text-green-700">LIVRAISON</span>
        </div>
        <div className="bg-purple-50 border-2 border-purple-600 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="font-bold">3</span>
          </div>
          <span className="font-semibold text-purple-700">PAIEMENT</span>
        </div>
      </div>

      {/* Récapitulatif */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Adresse */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-map-marker-alt text-green-600 mr-2"></i>
            Adresse de livraison
          </h3>
          {selectedAddress && (
            <div className="text-gray-600 space-y-2">
              <p className="font-medium">{selectedAddress.fullName}</p>
              <p>{selectedAddress.email}</p>
              <p>{selectedAddress.phone}</p>
              <p>{selectedAddress.address}</p>
              <p>{selectedAddress.region}</p>
            </div>
          )}
        </div>

        {/* Livraison */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-shipping-fast text-green-600 mr-2"></i>
            Détails de livraison
          </h3>
          {selectedDelivery && (
            <div className="text-gray-600 space-y-2">
              <p className="font-medium">{selectedDelivery.name}</p>
              <p>{selectedDelivery.description}</p>
              <p>Livraison: {selectedDelivery.deliveryTime}</p>
              <p className="font-semibold text-purple-600">Coût: {selectedDelivery.price}</p>
            </div>
          )}
        </div>

        {/* Récap panier */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-shopping-cart text-blue-600 mr-2"></i>
            Récapitulatif
          </h3>
          
          {isLoadingSummary ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              <span className="ml-2 text-gray-600">Calcul en cours...</span>
            </div>
          ) : summaryError ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">Erreur: {summaryError}</p>
            </div>
          ) : paymentSummary ? (
            <div className="space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Sous-total ({paymentSummary.items_count} articles):</span>
                <span>{formatNumber(paymentSummary.sous_total)} XOF</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Livraison:</span>
                <span>{formatNumber(paymentSummary.frais_livraison)} XOF</span>
              </div>
              {/* SUPPRIMEZ LA LIGNE DE COMMISSION */}
              <div className="border-t pt-2">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total à payer:</span>
                  <span className="text-purple-600">
                    {formatNumber(paymentSummary.total_general)} XOF
                  </span>
                </div>
              </div>
              
              {/* Note sur la commission */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                <p className="text-blue-700 text-sm flex items-center">
                  <i className="fas fa-info-circle mr-2"></i>
                  {paymentSummary.note_commission || "Aucune commission n'est appliquée à votre paiement"}
                </p>
              </div>
              
              {/* Détails des articles */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h4 className="font-medium text-gray-900 mb-2">Détails des articles:</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {paymentSummary.items_details.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm text-gray-600">
                      <span>{item.listing_title} x{item.quantity}</span>
                      <span>{formatNumber(item.total_price)} XOF</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-gray-500 text-center py-4">
              Aucune donnée disponible
            </div>
          )}
        </div>
      </div>

      {/* Méthodes de paiement */}
      <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
          <i className="fas fa-credit-card text-purple-600 mr-2"></i>
          Choisissez votre moyen de paiement
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className={`border-2 rounded-lg p-6 cursor-pointer transition-all h-full ${
                selectedPayment?.id === method.id
                  ? 'border-purple-600 bg-purple-50'
                  : 'border-gray-200 hover:border-purple-400'
              }`}
              onClick={() => setSelectedPayment(method)}
            >
              <div className="flex items-start mb-4">
                <div className={`p-3 rounded-lg ${method.bgColor} mr-4`}>
                  <i className={`${method.icon} ${method.color} text-xl`}></i>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 text-lg mb-1">{method.name}</h4>
                  <p className="text-gray-600 text-sm">{method.description}</p>
                </div>
                <div className="ml-2">
                  {selectedPayment?.id === method.id ? (
                    <i className="fas fa-check-circle text-purple-600 text-xl"></i>
                  ) : (
                    <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                {method.details.map((detail, index) => (
                  <div key={index} className="flex items-center text-sm text-gray-600">
                    <i className="fas fa-check text-green-500 mr-2 text-xs"></i>
                    {detail}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sécurité */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <i className="fas fa-shield-alt text-green-500 text-xl mr-3"></i>
          <div>
            <p className="font-semibold text-green-800">Paiement 100% sécurisé</p>
            <p className="text-green-700 text-sm">
              Vos données sont cryptées et protégées par Stripe. Nous ne stockons jamais vos informations de paiement.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <button
          onClick={onBack}
          disabled={isProcessing}
          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
        >
          <i className="fas fa-arrow-left mr-2"></i>
          Retour
        </button>
        <button
          onClick={handlePayment}
          disabled={!selectedPayment || isProcessing || isLoadingSummary || summaryError}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:opacity-90 transition-opacity font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isProcessing ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Traitement...
            </>
          ) : (
            <>
              <i className="fas fa-lock mr-2"></i>
              {paymentSummary ? `Payer ${formatNumber(paymentSummary.total_general)} XOF` : 'Payer maintenant'}
              <i className="fas fa-arrow-right ml-2"></i>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SelectPaymentMethod;