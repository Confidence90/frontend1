import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '@/components/profile/helpers';
import ProfileStats from './ProfileStats';

export default function DesktopSidebar({ activeTab, calculateTotalExpenses, cartItems, discussions, favoriteListings, orders, setActiveTab, setIsModalOpen, setSearchParams, user }) {
  const navigate = useNavigate();

  return (
    <div className="hidden md:block w-full md:w-1/4">
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 py-6 flex flex-col items-center">
          <div className="relative">
            <img 
              src={getImageUrl(user?.avatar, 'avatar')}
              alt="Profile" 
              className="border-4 border-white rounded-full h-24 w-24 object-cover shadow-lg"
              onError={(e) => {
                e.target.src = 'https://i.pravatar.cc/300';
              }}
            />
            <button 
              className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md"
              onClick={() => setIsModalOpen(true)}
            >
              <i className="fas fa-camera text-purple-600"></i>
            </button>
          </div>
          <h2 className="text-white font-bold text-xl mt-4">{user?.full_name || user?.username}</h2>
          <p className="text-purple-200">Membre depuis {new Date(user?.date_joined).getFullYear() || '2023'}</p>
        </div>
        <div className="p-6">
          <ul className="space-y-3">
            <li>
              <button 
                onClick={() => setActiveTab('profile')}
                className={`flex items-center space-x-3 w-full ${activeTab === 'profile' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <i className="fas fa-user-circle w-6"></i>
                <span>Mon Profil</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('orders')}
                className={`flex items-center space-x-3 w-full ${activeTab === 'orders' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <i className="fas fa-shopping-bag w-6"></i>
                <span>Mes Commandes</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('wishlist')}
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
                onClick={() => setActiveTab('cart')}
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
                onClick={() => setActiveTab('payments')}
                className={`flex items-center space-x-3 w-full ${activeTab === 'payments' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
              >
                <i className="fas fa-credit-card w-6"></i>
                <span>Moyens de Paiement</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('settings')}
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
    
      {/* Stats */}
      <ProfileStats
        calculateTotalExpenses={calculateTotalExpenses}
        cartItems={cartItems}
        discussions={discussions}
        favoriteListings={favoriteListings}
        orders={orders}
      />
    </div>
  );
}
