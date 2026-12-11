import { COUNTRY_CHOICES, getImageUrl } from '@/components/profile/helpers';
import Modal from 'react-modal';

export default function EditProfileModal({ file, formData, handleUpdate, isLoading, isModalOpen, setFile, setFormData, setIsModalOpen, user }) {
  return (
    <Modal
      isOpen={isModalOpen}
      onRequestClose={() => !isLoading && setIsModalOpen(false)}
      className="bg-white p-6 max-w-lg mx-auto mt-20 rounded-xl shadow-xl outline-none"
      overlayClassName="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-start z-50"
    >
      <h2 className="text-xl font-bold mb-4">Modifier le profil</h2>
      <form onSubmit={handleUpdate} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
            <input
              type="text"
              value={formData.first_name || ''}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input
              type="text"
              value={formData.last_name || ''}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              disabled={isLoading}
            />
          </div>
        </div>
        
        <div className="flex space-x-4">
          <div className="w-1/3 relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">Indicatif</label>
            <select
              value={formData.country_code || '+223'}
              onChange={(e) => setFormData({ ...formData, country_code: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              disabled={isLoading}
            >
              {COUNTRY_CHOICES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          <div className="w-2/3 relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              disabled={isLoading}
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Localisation</label>
          <input
            type="text"
            value={formData.location || ''}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            disabled={isLoading}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Photo de profil</label>
          {file ? (
            <div className="mb-2 flex flex-col items-center">
              <img 
                src={URL.createObjectURL(file)} 
                alt="Preview" 
                className="w-20 h-20 rounded-full object-cover mb-2"
              />
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Supprimer
              </button>
            </div>
          ) : (
            <div className="mb-2 flex justify-center">
              <img 
                src={getImageUrl(user?.avatar, 'avatar')}
                alt="Current" 
                className="w-20 h-20 rounded-full object-cover"
              />
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                setFile(e.target.files[0]);
              }
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent mt-2"
            disabled={isLoading}
          />
          <p className="text-xs text-gray-500 mt-1">Formats acceptés: JPG, PNG (max 2MB)</p>
        </div>
        
        <div className="flex justify-end pt-4 space-x-3">
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            disabled={isLoading}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-4 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
