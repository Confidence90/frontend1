export default function ProfileStats({ calculateTotalExpenses, cartItems, discussions, favoriteListings, orders }) {
  return (
    <div className="bg-white rounded-xl shadow-md mt-6 p-6">
      <h3 className="font-bold text-lg mb-4">Statistiques</h3>
      <div className="space-y-4">
        <div className="bg-purple-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Commandes</p>
              <p className="font-bold text-xl">{orders.length}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <i className="fas fa-shopping-bag text-purple-600"></i>
            </div>
          </div>
        </div>
        <div className="bg-blue-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Favoris</p>
              <p className="font-bold text-xl">{favoriteListings.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <i className="fas fa-heart text-blue-600"></i>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Dépenses</p>
              <p className="font-bold text-xl">
                {calculateTotalExpenses().toLocaleString('fr-FR')} FCFA
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <i className="fas fa-euro-sign text-green-600"></i>
            </div>
          </div>
        </div>
        <div className="bg-indigo-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Messages</p>
              <p className="font-bold text-xl">
                {discussions.reduce((total, d) => total + (d.messages?.length || 0), 0)}
              </p>
            </div>
            <div className="bg-indigo-100 p-3 rounded-full">
              <i className="fas fa-comments text-indigo-600"></i>
            </div>
          </div>
        </div>
        <div className="bg-orange-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Panier</p>
              <p className="font-bold text-xl">{cartItems.length}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-full">
              <i className="fas fa-shopping-cart text-orange-600"></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
