import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API_BASE_URL } from '@/config/api';

const SelectAddress = ({ onNext, onBack, onAddNew }) => {
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState(null);

  // Récupérer les adresses depuis l'API
  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/api/users/addresses/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setAddresses(response.data);
      
      // Sélectionner automatiquement l'adresse par défaut si elle existe
      const defaultAddress = response.data.find(addr => addr.is_default);
      if (defaultAddress) {
        setSelectedAddress(defaultAddress);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des adresses:', error);
      toast.error('Erreur lors du chargement des adresses');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // Gestion de la longue pression
  const handleTouchStart = (address, event) => {
    const timer = setTimeout(() => {
      setAddressToDelete(address);
      setShowDeleteModal(true);
    }, 1000); // 1 seconde pour la longue pression
    setLongPressTimer(timer);
  };

  const handleTouchEnd = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  };

  // Supprimer une adresse
  const handleDeleteAddress = async () => {
    if (!addressToDelete) return;

    try {
      const token = localStorage.getItem('access_token');
      await axios.delete(`${API_BASE_URL}/api/users/addresses/${addressToDelete.id}/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      toast.success('Adresse supprimée avec succès');
      setShowDeleteModal(false);
      setAddressToDelete(null);
      
      // Recharger la liste des adresses
      await fetchAddresses();
      
      // Si l'adresse supprimée était sélectionnée, désélectionner
      if (selectedAddress && selectedAddress.id === addressToDelete.id) {
        setSelectedAddress(null);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast.error('Erreur lors de la suppression de l\'adresse');
    }
  };

  const handleSelect = (address) => {
    setSelectedAddress(address);
  };

  // Définir une adresse comme adresse par défaut
  const setAsDefaultAddress = async (addressId) => {
    try {
      const token = localStorage.getItem('access_token');
      await axios.post(
        `${API_BASE_URL}/api/users/addresses/${addressId}/set-default/`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      toast.success('Adresse définie comme adresse par défaut');
      await fetchAddresses(); // Recharger pour mettre à jour les statuts
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la modification de l\'adresse par défaut');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      {/* En-tête */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Choisir une adresse de livraison</h1>
        <p className="text-gray-600">Sélectionnez où vous souhaitez recevoir votre commande</p>
        <p className="text-sm text-gray-500 mt-2">
          💡 Maintenez la pression longue sur une adresse pour la supprimer
        </p>
      </div>

      {/* Étapes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-green-50 border-2 border-green-600 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <i className="fas fa-check text-sm"></i>
          </div>
          <span className="font-semibold text-green-700">ADRESSE CLIENT</span>
        </div>
        <div className="bg-gray-50 border border-gray-300 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-gray-400 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="font-bold">2</span>
          </div>
          <span className="font-semibold text-gray-600">DÉTAILS DE LIVRAISON</span>
        </div>
        <div className="bg-gray-50 border border-gray-300 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-gray-400 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="font-bold">3</span>
          </div>
          <span className="font-semibold text-gray-600">MODE DE PAIEMENT</span>
        </div>
      </div>

      {/* Adresses */}
      <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 mb-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <i className="fas fa-map-marker-alt text-purple-600 mr-2"></i>
            Vos adresses enregistrées
          </h3>
          <button
            onClick={fetchAddresses}
            disabled={isLoading}
            className="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center disabled:opacity-50"
          >
            <i className="fas fa-sync-alt mr-1"></i> Actualiser
          </button>
        </div>
        
        {isLoading ? (
          <div className="text-center py-8">
            <i className="fas fa-spinner fa-spin text-2xl text-purple-600 mb-4"></i>
            <p className="text-gray-500">Chargement des adresses...</p>
          </div>
        ) : addresses.length > 0 ? (
          <div className="space-y-4">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`border-2 rounded-lg p-4 cursor-pointer transition-all relative ${
                  selectedAddress?.id === address.id
                    ? 'border-purple-600 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-400'
                }`}
                onClick={() => handleSelect(address)}
                onTouchStart={(e) => handleTouchStart(address, e)}
                onTouchEnd={handleTouchEnd}
                onMouseDown={(e) => handleTouchStart(address, e)}
                onMouseUp={handleTouchEnd}
                onMouseLeave={handleTouchEnd}
              >
                {/* Badge d'adresse par défaut */}
                {address.is_default && (
                  <div className="absolute top-3 right-3">
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      ⭐ Par défaut
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between pr-16">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h4 className="font-semibold text-gray-900 mr-3 capitalize">
                        {address.address_type === 'home' && '🏠 Maison'}
                        {address.address_type === 'work' && '💼 Bureau'}
                        {address.address_type === 'shipping' && '📦 Livraison'}
                        {address.address_type === 'billing' && '🧾 Facturation'}
                        {address.address_type === 'other' && '❓ Autre'}
                      </h4>
                    </div>
                    <div className="space-y-1 text-gray-600">
                      <p className="flex items-center">
  <i className="fas fa-user text-gray-400 mr-2 w-4"></i>
  <span className="mr-2">{address.first_name}</span>
  <span>{address.last_name}</span>
</p>

                      <p className="flex items-center">
                        <i className="fas fa-phone text-gray-400 mr-2 w-4"></i>
                        {address.phone}
                        {address.additional_phone && (
                          <span className="ml-2 text-gray-400">
                            (Second: {address.additional_phone})
                          </span>
                        )}
                      </p>
                      <p className="flex items-center">
                        <i className="fas fa-map-pin text-gray-400 mr-2 w-4 mt-1"></i>
                        <span>
                          {address.address_line1}
                          {address.address_line2 && <>, {address.address_line2}</>}
                          <br />
                          {address.city}, {address.region}
                          {address.delivery_point && <> - {address.delivery_point}</>}
                        </span>
                      </p>
                      {address.additional_info && (
                        <p className="flex items-start text-sm text-gray-500 mt-2">
                          <i className="fas fa-info-circle text-gray-400 mr-2 w-4 mt-0.5"></i>
                          {address.additional_info}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="ml-4">
                    {selectedAddress?.id === address.id ? (
                      <i className="fas fa-check-circle text-purple-600 text-xl"></i>
                    ) : (
                      <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
                    )}
                  </div>
                </div>

                {/* Actions rapides */}
                <div className="flex justify-end space-x-2 mt-3 pt-3 border-t border-gray-100">
                  {!address.is_default && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAsDefaultAddress(address.id);
                      }}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                    >
                      Définir par défaut
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setAddressToDelete(address);
                      setShowDeleteModal(true);
                    }}
                    className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200 transition-colors"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <i className="fas fa-map-marker-alt text-4xl text-gray-300 mb-4"></i>
            <p className="text-gray-500">Aucune adresse enregistrée</p>
            <p className="text-gray-400 text-sm mt-1">
              Ajoutez votre première adresse pour continuer
            </p>
          </div>
        )}

        {/* Bouton ajouter nouvelle adresse */}
        <button
          onClick={onAddNew}
          className="w-full mt-6 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors text-gray-600 hover:text-purple-700"
        >
          <i className="fas fa-plus mr-2"></i>
          Ajouter une nouvelle adresse
        </button>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
        >
          <i className="fas fa-arrow-left mr-2"></i>
          Retour
        </button>
        <button
          onClick={() => selectedAddress && onNext?.(selectedAddress)}
          disabled={!selectedAddress}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:opacity-90 transition-opacity font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continuer avec cette adresse
          <i className="fas fa-arrow-right ml-2"></i>
        </button>
      </div>

      {/* Modal de confirmation de suppression */}
      {showDeleteModal && addressToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <i className="fas fa-exclamation-triangle text-red-500 text-xl mr-3"></i>
              <h3 className="text-lg font-semibold text-gray-900">
                Confirmer la suppression
              </h3>
            </div>
            
            <p className="text-gray-600 mb-4">
              Êtes-vous sûr de vouloir supprimer cette adresse ?
            </p>
            
            <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
              <p className="font-medium text-red-800">
                {addressToDelete.first_name} {addressToDelete.last_name}
              </p>
              <p className="text-red-700 text-sm">
                {addressToDelete.address_line1}
                {addressToDelete.address_line2 && `, ${addressToDelete.address_line2}`}
                <br />
                {addressToDelete.city}, {addressToDelete.region}
              </p>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setAddressToDelete(null);
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteAddress}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center"
              >
                <i className="fas fa-trash mr-2"></i>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectAddress;