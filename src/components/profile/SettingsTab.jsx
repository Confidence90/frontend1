import { useNavigate } from 'react-router-dom';
export default function SettingsTab({ handleDeactivateAccount, setIsChangePasswordOpen, setIsDeleteAccountOpen }) {
  const navigate = useNavigate();

  return (
    <div className="p-6">
      <h3 className="text-xl font-bold mb-6">Paramètres du compte</h3>
      <div className="space-y-6">
        
        {/* Section Sécurité */}
        <div className="p-4 border border-gray-200 rounded-lg">
          <h4 className="font-bold mb-2">Sécurité</h4>
          <p className="text-gray-600 mb-4">Gérez votre mot de passe et la sécurité de votre compte</p>
          <div className="space-y-3">
            <button 
              onClick={() => setIsChangePasswordOpen(true)}
              className="flex items-center w-full p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-left"
            >
              <i className="fas fa-key text-purple-600 mr-3"></i>
              <div>
                <p className="font-medium">Changer le mot de passe</p>
                <p className="text-sm text-gray-500">Mettez à jour votre mot de passe régulièrement</p>
              </div>
              <i className="fas fa-chevron-right text-gray-400 ml-auto"></i>
            </button>
            
            <button 
              onClick={() => navigate('/forget-password')}
              className="flex items-center w-full p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-left"
            >
              <i className="fas fa-question-circle text-blue-600 mr-3"></i>
              <div>
                <p className="font-medium">Mot de passe oublié</p>
                <p className="text-sm text-gray-500">Réinitialisez votre mot de passe</p>
              </div>
              <i className="fas fa-chevron-right text-gray-400 ml-auto"></i>
            </button>
          </div>
        </div>
        
        {/* Section Notifications */}
        <div className="p-4 border border-gray-200 rounded-lg">
          <h4 className="font-bold mb-2">Notifications</h4>
          <p className="text-gray-600 mb-4">Configurez vos préférences de notification</p>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <i className="fas fa-envelope text-green-600 mr-3"></i>
                <span>Notifications email</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <i className="fas fa-sms text-blue-600 mr-3"></i>
                <span>Notifications SMS</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
        </div>
        
        {/* Zone dangereuse */}
        <div className="p-4 border border-red-200 rounded-lg bg-red-50">
          <h4 className="font-bold mb-2 text-red-700">Zone dangereuse</h4>
          <p className="text-red-600 mb-4">Ces actions sont irréversibles. Soyez certain de votre choix.</p>
          <div className="space-y-3">
            <button 
              onClick={() => setIsDeleteAccountOpen(true)}
              className="flex items-center w-full p-3 border border-red-300 rounded-lg hover:bg-red-100 transition text-left"
            >
              <i className="fas fa-trash-alt text-red-600 mr-3"></i>
              <div>
                <p className="font-medium text-red-700">Supprimer mon compte</p>
                <p className="text-sm text-red-600">Supprime définitivement votre compte et toutes vos données</p>
              </div>
            </button>
            
            <button 
              onClick={handleDeactivateAccount}
              className="flex items-center w-full p-3 border border-orange-300 rounded-lg hover:bg-orange-100 transition text-left"
            >
              <i className="fas fa-power-off text-orange-600 mr-3"></i>
              <div>
                <p className="font-medium text-orange-700">Désactiver mon compte</p>
                <p className="text-sm text-orange-600">Désactive temporairement votre compte</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
