import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Search } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import useCategoryListings from '@/hooks/useCategoryListings';
import PropertyCard from './PropertyCard';
import SkeletonCard from './SkeletonCard';
import Pagination from './Pagination';

const ALL = 'Tous';
const PER_PAGE = 8;
const DEFAULT_COLOR = 'bg-gray-100 text-gray-600';

const matchesSearch = (item, query) => {
  if (!query) return true;
  const q = query.toLowerCase();
  return [item.title, item.description, item.location].some((v) => v?.toLowerCase().includes(q));
};

/**
 * Page d'une catégorie (Immobilier, Mode, ...) : présentation, sous-catégories,
 * filtres, liste paginée des annonces. Le contenu propre à chaque page vient
 * de `config` (voir src/config/categoryPages.js).
 */
export default function CategoryPage({ config }) {
  const navigate = useNavigate();
  const { category, subcategories, listings, loading, error } = useCategoryListings(
    config.apiName,
    config.title
  );
  const [selectedType, setSelectedType] = useState(ALL);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const HeroIcon = config.defaultIcon;
  const name = category?.name || config.title;

  const selectType = (type) => {
    setSelectedType(type);
    setCurrentPage(1);
  };

  const filtered = useMemo(
    () =>
      listings.filter(
        (item) =>
          (selectedType === ALL || item.type.toLowerCase() === selectedType.toLowerCase()) &&
          matchesSearch(item, search)
      ),
    [listings, selectedType, search]
  );

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const subcategoryCards = subcategories.map((sub) => ({
    id: sub.id,
    name: sub.name,
    Icon: config.icons[sub.name] || config.defaultIcon,
    color: config.colors[sub.name] || DEFAULT_COLOR,
    count: listings.filter((item) => item.type === sub.name).length,
  }));

  const submitSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setCurrentPage(1);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md mx-auto text-center">
            <p>Erreur lors du chargement des données</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Réessayer
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Fil d'Ariane */}
        <div className="flex items-center gap-2 mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Retour à l'accueil</span>
          </button>
          <span className="text-gray-300">/</span>
          <span className="text-gray-700 font-medium">{name}</span>
        </div>

        {/* Présentation */}
        <div className="relative bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-8 mb-12 text-white overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10">
            <HeroIcon className="h-64 w-64" />
          </div>
          <div className="relative z-10 max-w-2xl mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-white bg-opacity-20 mx-auto mb-6 flex items-center justify-center">
              <HeroIcon className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-4 font-serif">{name}</h1>
            <p className="text-lg text-blue-100 mb-6">{category?.description || config.description}</p>

            <form onSubmit={submitSearch} className="relative max-w-xl mx-auto">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={config.searchPlaceholder}
                className="w-full pl-12 pr-4 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded-md"
              >
                Rechercher
              </button>
            </form>
          </div>
        </div>

        {/* Sous-catégories */}
        {subcategoryCards.length > 0 && (
          <section className="mb-16">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 font-serif">{config.categoriesTitle}</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-6">
              {subcategoryCards.map((sub) => (
                <div
                  key={sub.id ?? sub.name}
                  onClick={() => selectType(sub.name)}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 cursor-pointer"
                >
                  <div className="p-6 text-center">
                    <div
                      className={`w-16 h-16 rounded-full ${sub.color} mx-auto mb-4 flex items-center justify-center transition-transform hover:scale-110`}
                    >
                      <sub.Icon className="h-8 w-8" />
                    </div>
                    <h3 className="font-bold text-lg text-gray-800 mb-1">{sub.name}</h3>
                    <div className="flex items-center justify-center">
                      <p className="text-sm text-gray-500 mr-1">{sub.count} annonces</p>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Filtres */}
        {subcategories.length > 0 && (
          <div className="flex justify-center mb-12">
            <div className="inline-flex flex-wrap justify-center bg-white rounded-full shadow-sm p-1 border border-gray-200">
              {[ALL, ...subcategories.map((sub) => sub.name)].map((type) => (
                <button
                  key={type}
                  onClick={() => selectType(type)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedType === type
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Annonces */}
        <section className="mb-16">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800 font-serif">
              {selectedType === ALL ? config.allListingsTitle : selectedType}
            </h2>
            <button
              onClick={() => navigate('/annonces')}
              className="text-blue-600 hover:text-blue-800 flex items-center"
            >
              Tout voir <ChevronRight className="h-4 w-4 ml-1" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {Array.from({ length: PER_PAGE }, (_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl shadow">
              <p className="text-gray-500">Aucune annonce disponible pour le moment</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {pageItems.map((item) => (
                  <PropertyCard key={item.id} property={item} />
                ))}
              </div>
              <Pagination currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
            </>
          )}
        </section>

        {/* Appel à l'action */}
        <section className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-8 text-center text-white mb-12">
          <h2 className="text-2xl font-bold mb-4 font-serif">{config.ctaTitle}</h2>
          <p className="mb-6 max-w-2xl mx-auto">
            Publiez votre annonce gratuitement et touchez des milliers de clients potentiels
          </p>
          <button
            onClick={() => navigate('/publier')}
            className="border border-white text-white hover:bg-white hover:text-blue-600 px-4 py-2 rounded-md text-base sm:text-lg font-medium transition-colors"
          >
            Publier une annonce
          </button>
        </section>
      </main>

      <Footer />
    </div>
  );
}
