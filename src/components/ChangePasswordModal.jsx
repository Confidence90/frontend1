// components/ChangePasswordModal.jsx
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { authService } from "../services/apiService";

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    
    // Validation côté client
    const validationErrors = {};
    
    if (!formData.current_password) {
      validationErrors.current_password = 'Le mot de passe actuel est requis';
    }
    
    if (!formData.new_password) {
      validationErrors.new_password = 'Le nouveau mot de passe est requis';
    } else if (formData.new_password.length < 8) {
      validationErrors.new_password = 'Le mot de passe doit contenir au moins 8 caractères';
    }
    
    if (!formData.confirm_password) {
      validationErrors.confirm_password = 'La confirmation est requise';
    } else if (formData.new_password !== formData.confirm_password) {
      validationErrors.confirm_password = 'Les mots de passe ne correspondent pas';
    }
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await authService.changePassword(formData);
      
      toast.success('✅ Mot de passe changé avec succès !');
      
      // Réinitialiser le formulaire
      setFormData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
      
      // Déconnexion et redirection après 2 secondes
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/login';
      }, 2000);
      
    } catch (error) {
      console.error('Erreur changement mot de passe:', error);
      
      if (error.response?.data?.error) {
        setErrors({ general: error.response.data.error });
        toast.error(`❌ ${error.response.data.error}`);
      } else if (error.response?.data) {
        // Gérer les erreurs de validation Django
        const apiErrors = error.response.data;
        Object.keys(apiErrors).forEach(key => {
          if (key === 'current_password' || key === 'new_password' || key === 'confirm_password') {
            setErrors(prev => ({ ...prev, [key]: apiErrors[key] }));
          }
        });
      } else {
        toast.error('❌ Erreur lors du changement de mot de passe');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Effacer l'erreur quand l'utilisateur tape
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Changer mon mot de passe</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
              disabled={loading}
            >
              &times;
            </button>
          </div>
          
          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {errors.general}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mot de passe actuel
              </label>
              <input
                type="password"
                name="current_password"
                value={formData.current_password}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent ${
                  errors.current_password ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Entrez votre mot de passe actuel"
                disabled={loading}
              />
              {errors.current_password && (
                <p className="mt-1 text-sm text-red-600">{errors.current_password}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nouveau mot de passe
              </label>
              <input
                type="password"
                name="new_password"
                value={formData.new_password}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent ${
                  errors.new_password ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Minimum 8 caractères"
                disabled={loading}
              />
              {errors.new_password && (
                <p className="mt-1 text-sm text-red-600">{errors.new_password}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Le mot de passe doit contenir au moins 8 caractères
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirmer le nouveau mot de passe
              </label>
              <input
                type="password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent ${
                  errors.confirm_password ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Retapez le nouveau mot de passe"
                disabled={loading}
              />
              {errors.confirm_password && (
                <p className="mt-1 text-sm text-red-600">{errors.confirm_password}</p>
              )}
            </div>
            
            <div className="pt-4 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50 font-medium"
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Changement en cours...
                  </>
                ) : (
                  'Changer le mot de passe'
                )}
              </button>
            </div>
          </form>
          
          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              <i className="fas fa-info-circle mr-2 text-blue-500"></i>
              Après le changement de mot de passe, vous serez déconnecté et devrez vous reconnecter avec votre nouveau mot de passe.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordModal;