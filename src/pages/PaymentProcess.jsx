import React, { useState, useEffect, useCallback } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import SelectPaymentMethod from './SelectPaymentMethod';
import StripeCardForm from './StripeCardForm';
import PaymentSuccess from './PaymentSuccess';

const stripePromise = loadStripe('pk_test_51RGQ0tQPiTasEOUoLzfyMSAFUH9UTCSSnna0ubGD8BvpMdx0iEMWFQvAwaTG9BklzfABbaoJK23bRn5cIhuLd0eo00UJ7az9t9');

const PaymentProcess = ({ 
  cartItems,
  cartTotal,
  selectedAddress,
  selectedDelivery,
  onBack,
  onPaymentComplete 
}) => {
  const [step, setStep] = useState('select-method');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [paymentData, setPaymentData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // ✅ CORRECTION : Créer le PaymentIntent avec gestion des erreurs améliorée
  const createPaymentIntent = useCallback(async (paymentMethod) => {
    // ✅ EMPÊCHER LES APPELS MULTIPLES
    if (isLoading) {
      console.log('⏳ Création déjà en cours...');
      return null;
    }

    // ✅ VÉRIFIER SI ON A DÉJÀ DES DONNÉES
    if (paymentData) {
      console.log('🚫 Données déjà existantes, réutilisation');
      return paymentData;
    }

    setIsLoading(true);
    setError('');

    try {
      console.log('🔄 Création du PaymentIntent pour:', paymentMethod);
      
      const requestData = {
        payment_method: paymentMethod,
      };

      console.log('📤 Données envoyées:', requestData);
      
      const response = await fetch('http://localhost:8000/api/payments/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify(requestData),
      });

      const responseData = await response.json();
      console.log('📊 Réponse API:', responseData);

      if (!response.ok) {
        // ✅ GÉRER SPÉCIFIQUEMENT LE CAS "PANIER VIDE"
        if (responseData.error && responseData.error.includes('panier')) {
          console.error('❌ Erreur panier:', responseData.error);
          setError('Erreur panier: ' + responseData.error);
          // Forcer le retour à l'étape précédente
          setTimeout(() => {
            setStep('select-method');
          }, 2000);
          return null;
        }
        throw new Error(responseData.error || 'Erreur lors de la création du paiement');
      }

      console.log('✅ PaymentIntent créé avec succès');
      setPaymentData(responseData); // ✅ Stocker les données
      return responseData;
    } catch (err) {
      console.error('❌ Erreur API critique:', err);
      setError('Erreur critique: ' + err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, paymentData]); // ✅ Ajouter les dépendances

  // Gérer la sélection de méthode
  const handlePaymentMethodSelect = useCallback(async (paymentMethodData) => {
    console.log('🔄 Méthode de paiement sélectionnée:', paymentMethodData);
    setSelectedPaymentMethod(paymentMethodData.payment_method);
    
    try {
      // Rediriger directement vers le formulaire approprié
      if (paymentMethodData.payment_method === 'card') {
        console.log('🃏 Redirection vers le formulaire Stripe');
        setStep('card-payment');
      } else if (paymentMethodData.payment_method === 'orange_money') {
        console.log('📱 Redirection vers Orange Money');
        setStep('orange-money-payment');
      } else if (paymentMethodData.payment_method === 'moov_money') {
        console.log('📱 Redirection vers Moov Money');
        setStep('moov-money-payment');
      }
    } catch (err) {
      console.error('❌ Erreur lors de la sélection:', err);
      setError(err.message);
    }
  }, []);

const handleCardPaymentSuccess = useCallback(async (paymentIntent) => {
    console.log('✅ Paiement carte réussi:', paymentIntent);
    
    try {
        // ✅ CONFIRMER LE PAIEMENT AU BACKEND POUR VIDER LE PANIER
        const confirmResponse = await fetch('http://localhost:8000/api/payments/confirm/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            },
            body: JSON.stringify({
                payment_intent_id: paymentIntent.id
            }),
        });

        const confirmData = await confirmResponse.json();
        
        if (!confirmResponse.ok) {
            // 🔧 AMÉLIORATION : Meilleure gestion d'erreur
            console.error('❌ Erreur confirmation:', confirmData);
            throw new Error(confirmData.error || `Erreur ${confirmResponse.status} lors de la confirmation`);
        }

        console.log('✅ Paiement confirmé, panier vidé:', confirmData);
        setStep('success');
        
        // Formater la réponse pour Profile.js
        const formattedResult = {
            id: paymentIntent.id,
            status: paymentIntent.status,
            amount: paymentIntent.amount,
            currency: paymentIntent.currency,
            confirmed: true,
            confirmation_data: confirmData
        };
        
        onPaymentComplete?.(formattedResult);
        
    } catch (err) {
        console.error('❌ Erreur confirmation paiement:', err);
        setError('Paiement effectué mais erreur de confirmation: ' + err.message);
        // Optionnel : on peut quand même passer au succès ou rester sur l'écran
        setStep('success');
    }
}, [onPaymentComplete]);

  const handleCardPaymentError = useCallback((error) => {
    console.error('❌ Erreur paiement carte:', error);
    setError(error.message);
  }, []);

  const handleCardPaymentCancel = useCallback(() => {
    console.log('↩️ Retour aux méthodes de paiement');
    setStep('select-method');
    setPaymentData(null);
    setSelectedPaymentMethod(null);
  }, []);

  // ✅ CORRECTION : Composant pour le paiement par carte - VERSION CORRIGÉE
  const CardPaymentStep = useCallback(() => {
    const [stripeInitialized, setStripeInitialized] = useState(false);
    const [initializationError, setInitializationError] = useState(null);
    const [initializationAttempted, setInitializationAttempted] = useState(false); // ✅ DÉFINIE ICI

    // Initialiser Stripe une seule fois
    useEffect(() => {
      let isMounted = true;
      
      // ✅ EMPÊCHER LES MULTIPLES TENTATIVES
      if (initializationAttempted || stripeInitialized || initializationError) {
      console.log('⏸️ Initialisation déjà effectuée ou en erreur');
      return;
    }
      
      const initialize = async () => {
        try {
          setInitializationAttempted(true); // ✅ MARQUER COMME TENTÉ
          console.log('💳 Initialisation du paiement Stripe...');
          const paymentIntentData = await createPaymentIntent('card');
          
          if (isMounted && paymentIntentData) {
            console.log('✅ PaymentIntent créé avec succès');
            setPaymentData(paymentIntentData);
            setStripeInitialized(true);
          } else if (isMounted) {
          throw new Error('Aucune donnée de paiement reçue');
        }
        } catch (err) {
          console.error('❌ Erreur initialisation Stripe:', err);
           if (isMounted) {
          setInitializationError(err.message || 'Erreur lors de l\'initialisation');
        }
        }
      };
      
      // Ne lancer l'initialisation que si pas déjà fait
      initialize();

      return () => {
        isMounted = false;
      };
    }, [createPaymentIntent, stripeInitialized, initializationError, initializationAttempted]);

    // Afficher l'erreur d'initialisation
    if (initializationError) {
      return (
        <div className="max-w-2xl mx-auto p-4">
          <div className="mb-6">
            <button
              onClick={handleCardPaymentCancel}
              className="flex items-center text-purple-600 hover:text-purple-700 font-medium mb-4"
            >
              <span className="mr-2">←</span>
              Retour aux méthodes de paiement
            </button>
          </div>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="text-center">
              <i className="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
              <h3 className="text-lg font-semibold text-red-800 mb-2">
                Erreur d'initialisation
              </h3>
              <p className="text-red-700 mb-4">{initializationError}</p>
              <button
                onClick={handleCardPaymentCancel}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Retour
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Afficher le chargement
    if (!stripeInitialized || !paymentData) {
      return (
        <div className="max-w-2xl mx-auto p-4">
          <div className="mb-6">
            <button
              onClick={handleCardPaymentCancel}
              className="flex items-center text-purple-600 hover:text-purple-700 font-medium mb-4"
            >
              <span className="mr-2">←</span>
              Retour aux méthodes de paiement
            </button>
          </div>
          
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <span className="ml-4 text-gray-600">Initialisation du paiement...</span>
          </div>
        </div>
      );
    }

    // Afficher le formulaire Stripe
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="mb-6">
          <button
            onClick={handleCardPaymentCancel}
            className="flex items-center text-purple-600 hover:text-purple-700 font-medium mb-4"
          >
            <span className="mr-2">←</span>
            Retour aux méthodes de paiement
          </button>
          <h2 className="text-2xl font-bold text-gray-900">
            Paiement par carte bancaire
          </h2>
          <p className="text-gray-600 mt-2">
            Complétez votre paiement en toute sécurité
          </p>
        </div>
        
        <Elements stripe={stripePromise}>
          <StripeCardForm
            clientSecret={paymentData.client_secret}
            amount={paymentData.total_amount || paymentData.amount || 0}
            onSuccess={handleCardPaymentSuccess}
            onError={handleCardPaymentError}
            onCancel={handleCardPaymentCancel}
          />
        </Elements>
      </div>
    );
  }, [
    createPaymentIntent, 
    handleCardPaymentCancel, 
    handleCardPaymentSuccess, 
    handleCardPaymentError, 
    paymentData
  ]);

  // Composants pour Orange Money et Moov Money (inchangés)
  const OrangeMoneyPaymentStep = useCallback(() => {
    const [isProcessing, setIsProcessing] = useState(false);

    const handleOrangeMoneyPayment = async () => {
      setIsProcessing(true);
      try {
        const paymentIntentData = await createPaymentIntent('orange_money');
        
        console.log('📱 Démarrage paiement Orange Money:', paymentIntentData);
        
        // Simulation de paiement réussi
        setTimeout(() => {
          const formattedResult = {
            payment_intent_id: paymentIntentData.payment_intent_id,
            status: 'succeeded',
            total_amount: paymentIntentData.total_amount,
            amount: paymentIntentData.amount,
            currency: 'xof'
          };
          
          setStep('success');
          onPaymentComplete?.(formattedResult);
        }, 3000);
        
      } catch (err) {
        setError(err.message);
        setIsProcessing(false);
      }
    };

    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="mb-6">
          <button
            onClick={() => {
              setStep('select-method');
              setSelectedPaymentMethod(null);
            }}
            className="flex items-center text-purple-600 hover:text-purple-700 font-medium mb-4"
          >
            <span className="mr-2">←</span>
            Retour aux méthodes de paiement
          </button>
          <h2 className="text-2xl font-bold text-gray-900">
            Paiement Orange Money
          </h2>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-orange-600 text-2xl">📱</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Paiement via Orange Money
            </h3>
            <p className="text-gray-600">
              Confirmez votre paiement via Orange Money
            </p>
          </div>
          
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <p className="text-orange-800 text-sm flex items-center">
              <span className="mr-2">ℹ️</span>
              Une notification sera envoyée sur votre numéro {selectedAddress?.phone}
            </p>
          </div>
          
          <div className="space-y-4 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">Montant:</span>
              <span className="font-semibold">
                {cartTotal?.toLocaleString()} XOF
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Méthode:</span>
              <span className="font-semibold">Orange Money</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handleOrangeMoneyPayment}
              disabled={isProcessing}
              className="w-full px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Traitement en cours...
                </>
              ) : (
                'Confirmer le paiement Orange Money'
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }, [createPaymentIntent, onPaymentComplete, selectedAddress, cartTotal]);

  const MoovMoneyPaymentStep = useCallback(() => {
    const [isProcessing, setIsProcessing] = useState(false);

    const handleMoovMoneyPayment = async () => {
      setIsProcessing(true);
      try {
        const paymentIntentData = await createPaymentIntent('moov_money');
        
        console.log('📱 Démarrage paiement Moov Money:', paymentIntentData);
        
        // Simulation de paiement réussi
        setTimeout(() => {
          const formattedResult = {
            payment_intent_id: paymentIntentData.payment_intent_id,
            status: 'succeeded',
            total_amount: paymentIntentData.total_amount,
            amount: paymentIntentData.amount,
            currency: 'xof'
          };
          
          setStep('success');
          onPaymentComplete?.(formattedResult);
        }, 3000);
        
      } catch (err) {
        setError(err.message);
        setIsProcessing(false);
      }
    };

    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="mb-6">
          <button
            onClick={() => {
              setStep('select-method');
              setSelectedPaymentMethod(null);
            }}
            className="flex items-center text-purple-600 hover:text-purple-700 font-medium mb-4"
          >
            <span className="mr-2">←</span>
            Retour aux méthodes de paiement
          </button>
          <h2 className="text-2xl font-bold text-gray-900">
            Paiement Moov Money
          </h2>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-purple-600 text-2xl">📱</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Paiement via Moov Money
            </h3>
            <p className="text-gray-600">
              Confirmez votre paiement via Moov Money
            </p>
          </div>
          
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
            <p className="text-purple-800 text-sm flex items-center">
              <span className="mr-2">ℹ️</span>
              Une notification sera envoyée sur votre numéro {selectedAddress?.phone}
            </p>
          </div>
          
          <div className="space-y-4 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">Montant:</span>
              <span className="font-semibold">
                {cartTotal?.toLocaleString()} XOF
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Méthode:</span>
              <span className="font-semibold">Moov Money</span>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handleMoovMoneyPayment}
              disabled={isProcessing}
              className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Traitement en cours...
                </>
              ) : (
                'Confirmer le paiement Moov Money'
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }, [createPaymentIntent, onPaymentComplete, selectedAddress, cartTotal]);

  const renderStep = useCallback(() => {
    switch (step) {
      case 'select-method':
        return (
          <SelectPaymentMethod
            onComplete={handlePaymentMethodSelect}
            onBack={onBack}
            selectedAddress={selectedAddress}
            selectedDelivery={selectedDelivery}
            cartTotal={cartTotal}
            cartItems={cartItems}
          />
        );
      
      case 'card-payment':
        return <CardPaymentStep />;
      
      case 'orange-money-payment':
        return <OrangeMoneyPaymentStep />;
      
      case 'moov-money-payment':
        return <MoovMoneyPaymentStep />;
      
      case 'success':
        return (
          <PaymentSuccess
            paymentData={paymentData}
            selectedAddress={selectedAddress}
            selectedDelivery={selectedDelivery}
            onContinueShopping={() => window.location.href = '/'}
          />
        );
      
      default:
        return null;
    }
  }, [
    step, 
    handlePaymentMethodSelect, 
    onBack, 
    selectedAddress, 
    selectedDelivery, 
    cartTotal, 
    cartItems,
    CardPaymentStep,
    OrangeMoneyPaymentStep,
    MoovMoneyPaymentStep,
    paymentData
  ]);

  return (
    <div>
      {/* Panel de debug en développement */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-gray-800 text-white p-4 rounded-lg text-xs max-w-xs z-50">
          <div className="font-bold mb-2">DEBUG PaymentProcess</div>
          <div>Étape: <strong>{step}</strong></div>
          <div>Méthode: {selectedPaymentMethod || 'Aucune'}</div>
          <div>Données: {paymentData ? 'Oui' : 'Non'}</div>
          <div>Chargement: {isLoading ? 'Oui' : 'Non'}</div>
        </div>
      )}
      
      {error && (
        <div className="max-w-4xl mx-auto p-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-700 flex items-center">
              <span className="mr-2">⚠️</span>
              {error}
            </p>
            <button
              onClick={() => setError('')}
              className="mt-2 text-red-600 hover:text-red-700 text-sm font-medium"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
      
      {renderStep()}
    </div>
  );
};

export default PaymentProcess;