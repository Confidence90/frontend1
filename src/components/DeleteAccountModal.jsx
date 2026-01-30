// components/DeleteAccountModal.jsx
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { authService } from "../services/apiService";

const DeleteAccountModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    password: '',
    confirmation: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (step === 1) {
      setStep(2);
      return;
    }
    
    setErrors({});
    
    // Validation
    if (formData.confirmation !== 'Je confirme la suppression définitive de mon compte') {
      setErrors({ confirmation: 'Veuillez taper exactement la phrase de confirmation' });
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await authService.deleteAccount(formData);
      
      toast.success('✅ Votre compte a été désactivé. Il sera définitivement supprimé dans 30 jours.');
      
      // Déconnexion et redirection
      setTimeout(() => {
        localStorage.clear();
        window.location.href = '/';
      }, 3000);
      
    } catch (error) {
      console.error('Erreur suppression compte:', error);
      
      if (error.response?.data?.error) {
        setErrors({ general: error.response.data.error });
        toast.error(`❌ ${error.response.data.error}`);
      } else {
        toast.error('❌ Erreur lors de la suppression du compte');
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
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {step === 1 ? 'Confirmer votre identité' : 'Supprimer définitivement votre compte'}
            </h2>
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
            {step === 1 ? (
              <>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <i className="fas fa-exclamation-triangle text-yellow-500 mt-1 mr-3"></i>
                    <div>
                      <p className="font-medium text-yellow-800">Action irréversible</p>
                      <p className="text-yellow-700 text-sm mt-1">
                        Cette action supprimera définitivement votre compte, vos commandes, vos favoris et toutes vos données.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    placeholder="Entrez votre mot de passe pour confirmer"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <i className="fas fa-skull-crossbones text-red-500 mt-1 mr-3"></i>
                    <div>
                      <p className="font-medium text-red-800">Dernière étape</p>
                      <p className="text-red-700 text-sm mt-1">
                        Tapez la phrase exacte pour confirmer la suppression définitive.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tapez exactement : <span className="font-mono bg-gray-100 px-2 py-1 rounded">Je confirme la suppression définitive de mon compte</span>
                  </label>
                  <input
                    type="text"
                    name="confirmation"
                    value={formData.confirmation}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent ${
                      errors.confirmation ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Copiez-collez la phrase ci-dessus"
                    required
                  />
                  {errors.confirmation && (
                    <p className="mt-1 text-sm text-red-600">{errors.confirmation}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Raison (optionnel)
                  </label>
                  <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    placeholder="Pourquoi souhaitez-vous supprimer votre compte ?"
                    rows="3"
                  />
                </div>
              </>
            )}
            
            <div className="pt-4 flex justify-between">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                  disabled={loading}
                >
                  <i className="fas fa-arrow-left mr-2"></i>
                  Retour
                </button>
              )}
              
              <div className="flex space-x-3 ml-auto">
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
                  className={`px-4 py-2 rounded-lg text-white transition disabled:opacity-50 font-medium ${
                    step === 1 
                      ? 'bg-orange-600 hover:bg-orange-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Traitement...
                    </>
                  ) : step === 1 ? (
                    'Continuer'
                  ) : (
                    'Supprimer définitivement'
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountModal;