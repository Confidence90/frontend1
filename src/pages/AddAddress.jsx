import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API_BASE_URL } from '@/config/api';

const AddAddress = ({ onNext, onCancel, user }) => {
  const [formData, setFormData] = useState({
    address_type: 'home',
    first_name: '',
    last_name: '',
    phone: '',
    additional_phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    region: 'Bamako',
    delivery_point: 'Halle de Bamako',
    tax_id: '',
    additional_info: '',
    is_default: false
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Pré-remplir le formulaire avec les données de l'utilisateur
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || '',
        city: user.location || 'Bamako'
      }));
    }
  }, [user]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'Le prénom est requis';
    }
    
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Le nom est requis';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le téléphone mobile est requis';
    } else if (!/^[0-9+\-\s()]{8,}$/.test(formData.phone)) {
      newErrors.phone = 'Format de téléphone invalide';
    }
    
    if (!formData.address_line1.trim()) {
      newErrors.address_line1 = 'L\'adresse est requise';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'La ville est requise';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const token = localStorage.getItem('access_token');
      
      // Préparer les données pour l'API
      const addressData = {
        address_type: formData.address_type,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        phone: formData.phone.trim(),
        additional_phone: formData.additional_phone.trim() || null,
        address_line1: formData.address_line1.trim(),
        address_line2: formData.address_line2.trim() || null,
        city: formData.city.trim(),
        region: formData.region,
        delivery_point: formData.delivery_point,
        tax_id: formData.tax_id.trim() || null,
        additional_info: formData.additional_info.trim() || null,
        is_default: formData.is_default
      };

      // Envoyer les données à l'API
      const response = await axios.post(
        `${API_BASE_URL}/api/users/addresses/`,
        addressData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      toast.success('Adresse enregistrée avec succès!');
      onNext?.(response.data); // Passer l'adresse créée à l'étape suivante
      
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      
      if (error.response?.data) {
        // Gestion des erreurs de validation du serveur
        const serverErrors = error.response.data;
        setErrors(serverErrors);
        toast.error('Veuillez corriger les erreurs dans le formulaire');
      } else {
        toast.error('Erreur lors de l\'enregistrement de l\'adresse');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Effacer l'erreur du champ lorsqu'il est modifié
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      {/* En-tête */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Ajouter une adresse</h1>
        <p className="text-gray-600">Renseignez vos informations de livraison</p>
      </div>

      {/* Étapes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-purple-50 border-2 border-purple-600 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="font-bold">1</span>
          </div>
          <span className="font-semibold text-purple-700">ADRESSE CLIENT</span>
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

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
        {/* Type d'adresse */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type d'adresse
          </label>
          <select
            name="address_type"
            value={formData.address_type}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors"
          >
            <option value="home">🏠 Maison</option>
            <option value="work">💼 Bureau</option>
            <option value="shipping">📦 Adresse de livraison</option>
            <option value="billing">🧾 Adresse de facturation</option>
            <option value="other">❓ Autre</option>
          </select>
        </div>

        {/* Informations personnelles */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-user-circle text-purple-600 mr-2"></i>
            Informations personnelles
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prénom <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors ${
                  errors.first_name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Votre prénom"
              />
              {errors.first_name && (
                <p className="text-red-500 text-sm mt-1">{errors.first_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors ${
                  errors.last_name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Votre nom"
              />
              {errors.last_name && (
                <p className="text-red-500 text-sm mt-1">{errors.last_name}</p>
              )}
            </div>
          </div>
        </div>

        {/* Coordonnées */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-phone text-purple-600 mr-2"></i>
            Coordonnées
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Téléphone mobile <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors ${
                  errors.phone ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: 70 70 70 70"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Téléphone supplémentaire
              </label>
              <input
                type="tel"
                name="additional_phone"
                value={formData.additional_phone}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors"
                placeholder="Optionnel"
              />
            </div>
          </div>
        </div>

        {/* Adresse */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-map-marker-alt text-purple-600 mr-2"></i>
            Adresse de livraison
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Adresse complète <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="address_line1"
                value={formData.address_line1}
                onChange={handleChange}
                required
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors ${
                  errors.address_line1 ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Rue, avenue, quartier..."
              />
              {errors.address_line1 && (
                <p className="text-red-500 text-sm mt-1">{errors.address_line1}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Complément d'adresse
              </label>
              <input
                type="text"
                name="address_line2"
                value={formData.address_line2}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors"
                placeholder="Appartement, étage, bâtiment..."
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ville <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors ${
                    errors.city ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Votre ville"
                />
                {errors.city && (
                  <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Région
                </label>
                <select
                  name="region"
                  value={formData.region}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors"
                >
                  <option value="Bamako">Bamako</option>
                  <option value="Kayes">Kayes</option>
                  <option value="Koulikoro">Koulikoro</option>
                  <option value="Sikasso">Sikasso</option>
                  <option value="Ségou">Ségou</option>
                  <option value="Mopti">Mopti</option>
                  <option value="Tombouctou">Tombouctou</option>
                  <option value="Gao">Gao</option>
                  <option value="Kidal">Kidal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Point de livraison
              </label>
              <select
                name="delivery_point"
                value={formData.delivery_point}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors"
              >
                <option value="Halle de Bamako">Halle de Bamako</option>
                <option value="Aéroport de Bamako">Aéroport de Bamako</option>
                <option value="Gare routière">Gare routière</option>
                <option value="Centre-ville">Centre-ville</option>
                <option value="Autre point de livraison">Autre point de livraison</option>
              </select>
            </div>
          </div>
        </div>

        {/* Informations supplémentaires */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-building text-purple-600 mr-2"></i>
            Informations supplémentaires
          </h3>
          <div className="space-y-4"> 
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Matrice fiscale (entreprise)
              </label>
              <input
                type="text"
                name="tax_id"
                value={formData.tax_id}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors"
                placeholder="Si vous êtes une entreprise"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Informations supplémentaires
              </label>
              <textarea
                name="additional_info"
                value={formData.additional_info}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-colors resize-none"
                placeholder="Instructions spéciales, repères..."
              />
            </div>
          </div>
        </div>

        {/* Option par défaut */}
        <div className="mb-8">
          <label className="flex items-center">
            <input
              type="checkbox"
              name="is_default"
              checked={formData.is_default}
              onChange={handleChange}
              className="h-5 w-5 text-purple-600 rounded focus:ring-purple-500 border-gray-300"
            />
            <span className="ml-3 text-gray-700 font-medium">
              Définir comme adresse par défaut
            </span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-end pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:opacity-90 transition-opacity font-medium shadow-lg disabled:opacity-50 flex items-center"
          >
            {isLoading ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Enregistrement...
              </>
            ) : (
              <>
                <i className="fas fa-save mr-2"></i>
                Enregistrer l'adresse
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddAddress;