import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '@/components/profile/helpers';

export default function MobileSidebar({ activeTab, cartItems, discussions, setActiveTab, setIsMobileSidebarOpen, setIsModalOpen, setSearchParams, user }) {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden">
      <div className="absolute inset-y-0 left-0 w-3/4 bg-white shadow-xl">
        {/* Bouton de fermeture repositionné */}
        <div className="relative">
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="absolute top-4 right-4 text-white z-10"
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        
        {/* Section photo de profil - repositionnée en premier */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 pt-8 pb-6 flex flex-col items-center relative">
          {/* La photo AVANT les autres informations */}
          <div className="relative mb-4">
            <img 
              src={getImageUrl(user?.avatar, 'avatar')}
              alt="Profile" 
              className="border-4 border-white rounded-full h-24 w-24 object-cover shadow-lg"
              onError={(e) => {
                e.target.src = 'https://i.pravatar.cc/300';
              }}
            />
            <button 
              className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition"
              onClick={() => {
                setIsModalOpen(true);
                setIsMobileSidebarOpen(false);
              }}
            >
              <i className="fas fa-camera text-purple-600"></i>
            </button>
          </div>
          
          {/* Les informations de l'utilisateur APRES la photo */}
          <h2 className="text-white font-bold text-xl mb-2">{user?.full_name || user?.username}</h2>
          <p className="text-purple-200 mb-2">{user?.email}</p>
          <p className="text-purple-200 text-sm">
            Membre depuis {new Date(user?.date_joined).getFullYear() || '2023'}
          </p>
        </div>
        
        {/* Menu de navigation */}
        <div className="p-6 overflow-y-auto h-[calc(100vh-250px)]">
          <ul className="space-y-3">
            <li>
              <button 
                onClick={() => {
                  setActiveTab('profile');
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center space-x-3 w-full ${activeTab === 'profile' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <i className="fas fa-user-circle w-6"></i>
                <span>Mon Profil</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => {
                  setActiveTab('orders');
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center space-x-3 w-full ${activeTab === 'orders' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <i className="fas fa-shopping-bag w-6"></i>
                <span>Mes Commandes</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => {
                  setActiveTab('wishlist');
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center space-x-3 w-full ${activeTab === 'wishlist' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <i className="fas fa-heart w-6"></i>
                <span>Mes Favoris</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => {
                  setActiveTab('messages');
                  setSearchParams({ tab: 'messages' });
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center justify-between w-full ${activeTab === 'messages' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <div className="flex items-center space-x-3">
                  <i className="fas fa-comments w-6"></i>
                  <span>Messages</span>
                </div>
                {discussions.some(d => 
                  d.messages && d.messages.some(m => !m.is_read && m.sender.id !== user?.id)
                ) && (
                  <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {discussions.reduce((total, d) => {
                      if (d.messages) {
                        return total + d.messages.filter(m => !m.is_read && m.sender.id !== user?.id).length;
                      }
                      return total;
                    }, 0)}
                  </span>
                )}
              </button>
            </li>
            <li>
              <button 
                onClick={() => {
                  setActiveTab('cart');
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center space-x-3 w-full ${activeTab === 'cart' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <i className="fas fa-shopping-cart w-6"></i>
                <span>Mon Panier</span>
                {cartItems.length > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItems.length}
                  </span>
                )}
              </button>
            </li>
            <li>
              <button 
                onClick={() => {
                  setActiveTab('settings');
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center space-x-3 w-full ${activeTab === 'settings' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <i className="fas fa-cog w-6"></i>
                <span>Paramètres</span>
              </button>
            </li>
            <li className="pt-4 border-t">
              <button 
                onClick={() => {
                  localStorage.removeItem('access_token');
                  localStorage.removeItem('refresh_token');
                  navigate('/login');
                }}
                className="flex items-center space-x-3 text-red-500 hover:text-red-600 w-full"
              >
                <i className="fas fa-sign-out-alt w-6"></i>
                <span>Déconnexion</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
