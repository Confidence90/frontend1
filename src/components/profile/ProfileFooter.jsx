export default function ProfileFooter() {
  return (
    <footer className="hidden md:block bg-gray-800 text-white py-12 mt-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">E-Sugu</h3>
            <p className="text-gray-400">Votre boutique en ligne préférée pour les dernières tendances et produits de qualité.</p>
            <div className="flex space-x-4 mt-4">
              <a href="#" className="text-gray-400 hover:text-white"><i className="fab fa-facebook-f"></i></a>
              <a href="#" className="text-gray-400 hover:text-white"><i className="fab fa-twitter"></i></a>
              <a href="#" className="text-gray-400 hover:text-white"><i className="fab fa-instagram"></i></a>
              <a href="#" className="text-gray-400 hover:text-white"><i className="fab fa-pinterest"></i></a>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4">Boutique</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white">Nouveautés</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Meilleures ventes</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Soldes</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Collections</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Cadeaux</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Aide</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white">FAQ</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Livraison</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Retours</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Paiement sécurisé</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Contactez-nous</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Newsletter</h4>
            <p className="text-gray-400 mb-4">Abonnez-vous pour recevoir nos offres spéciales et actualités.</p>
            <form className="flex">
              <input type="email" placeholder="Votre email" className="px-4 py-2 rounded-l-lg focus:outline-none text-gray-800 w-full" />
              <button type="submit" className="bg-gradient-to-r from-purple-600 to-indigo-700 px-4 py-2 rounded-r-lg font-medium">
                <i className="fas fa-paper-plane"></i>
              </button>
            </form>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>© {new Date().getFullYear()} E-Sugu. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
