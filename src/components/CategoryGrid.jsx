import { Card } from './ui/card';
import { useNavigate } from 'react-router-dom';
import { 
  TabletSmartphone, 
  Car, 
  Home, 
  Shirt, 
  Volleyball, 
  Baby, 
  Heart, 
  Briefcase,
  Apple,
  Handshake,
  PawPrint,
  ChevronRight,
  ChevronLeft,
  GraduationCap
} from 'lucide-react';
import { useRef, useState } from 'react';

function CategoryGrid() {
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const categories = [
    { name: 'Electronique', icon: TabletSmartphone, count: '2,341', color: 'bg-blue-100 text-blue-600' },
    { name: 'Véhicules', icon: Car, count: '1,567', color: 'bg-red-100 text-red-600' },
    { name: 'Immobilier', icon: Home, count: '892', color: 'bg-green-100 text-green-600' },
    { name: 'Mode', icon: Shirt, count: '3,456', color: 'bg-purple-100 text-purple-600' },
    { name: 'Sports & Loisirs', icon: Volleyball, count: '1,234', color: 'bg-indigo-100 text-indigo-600' },
    { name: 'Enfants', icon: Baby, count: '687', color: 'bg-pink-100 text-pink-600' },
    { name: 'Santé & Beauté', icon: Heart, count: '543', color: 'bg-rose-100 text-rose-600' },
    { name: 'Emplois', icon: Briefcase, count: '321', color: 'bg-yellow-100 text-yellow-600' },
    { name: 'Apprentissage', icon: GraduationCap, count: '789', color: 'bg-cyan-100 text-cyan-600' },
    { name: 'Service', icon: Handshake, count: '456', color: 'bg-orange-100 text-orange-600' },
    { name: 'Alimentation', icon: Apple, count: '234', color: 'bg-teal-100 text-teal-600' },
    { name: 'Animaux', icon: PawPrint, count: '345', color: 'bg-gray-100 text-gray-600' },
  ];

  const handleCategoryClick = (categoryName) => {
    const routes = {
      'Immobilier': '/immobilier',
      'Electronique': '/electronique',
      'Véhicules': '/vehicules',
      'Mode': '/mode',
      'Sports & Loisirs': '/sports',
      'Enfants': '/enfants',
      'Santé & Beauté': '/sante',
      'Emplois': '/emplois',
      'Apprentissage': '/apprentissage',
      'Service': '/service',
      'Alimentation': '/alimentation',
      'Animaux': '/animaux'
    };
    
    if (routes[categoryName]) {
      navigate(routes[categoryName]);
    }
  };

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 280; // Largeur d'une carte + gap
      scrollContainerRef.current.scrollBy({
        left: direction === 'right' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  return (
    <section className="py-8 sm:py-12 bg-gray-50">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="text-center mb-6 sm:mb-10">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
            Explorez nos catégories
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 max-w-2xl mx-auto px-2">
            Découvrez des milliers d'annonces dans nos différentes catégories
          </p>
        </div>
        
        {/* Conteneur avec défilement horizontal sur mobile */}
        <div className="relative">
          {/* Flèches de navigation mobile */}
          <div className="sm:hidden absolute top-1/2 -translate-y-1/2 left-0 z-10">
            {showLeftArrow && (
              <button
                onClick={() => scroll('left')}
                className="p-2 rounded-full bg-white shadow-lg hover:bg-gray-50 transition-colors ml-2"
              >
                <ChevronLeft className="h-4 w-4 text-gray-600" />
              </button>
            )}
          </div>

          <div className="sm:hidden absolute top-1/2 -translate-y-1/2 right-0 z-10">
            {showRightArrow && (
              <button
                onClick={() => scroll('right')}
                className="p-2 rounded-full bg-white shadow-lg hover:bg-gray-50 transition-colors mr-2"
              >
                <ChevronRight className="h-4 w-4 text-gray-600" />
              </button>
            )}
          </div>

          {/* Grille desktop (sm et plus) */}
          <div className="hidden sm:grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5">
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <Card 
                  key={category.name}
                  onClick={() => handleCategoryClick(category.name)}
                  className="p-4 sm:p-5 text-center hover:shadow-lg transition-all duration-300 cursor-pointer group border border-gray-100 hover:border-blue-200"
                >
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full ${category.color} mx-auto mb-3 sm:mb-4 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <IconComponent className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm mb-1 text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {category.name}
                  </h3>
                  <div className="flex items-center justify-center">
                    <p className="text-xs text-gray-500 mr-1">{category.count} annonces</p>
                    <ChevronRight className="h-3 w-3 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Défilement horizontal mobile (xs) */}
          <div 
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="sm:hidden flex overflow-x-auto pb-4 gap-3 scrollbar-hide -mx-3 px-3"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <div key={category.name} className="flex-shrink-0 w-36"> {/* Largeur fixe pour mobile */}
                  <Card 
                    onClick={() => handleCategoryClick(category.name)}
                    className="p-4 text-center hover:shadow-lg transition-all duration-300 cursor-pointer group border border-gray-100 hover:border-blue-200 h-full"
                  >
                    <div className={`w-12 h-12 rounded-full ${category.color} mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold text-xs mb-1 text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {category.name}
                    </h3>
                    <div className="flex items-center justify-center">
                      <p className="text-xs text-gray-500 mr-1">{category.count}</p>
                      <ChevronRight className="h-3 w-3 text-gray-400 group-hover:text-blue-500 transition-colors" />
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>

        {/* Indicateur de défilement mobile */}
        <div className="sm:hidden flex justify-center space-x-1 mt-4">
          <div className="text-xs text-gray-500 flex items-center">
            <span className="mr-1">←</span>
            Glissez pour voir plus
            <span className="ml-1">→</span>
          </div>
        </div>

        <div className="text-center mt-6 sm:mt-10">
          <button 
            className="px-5 sm:px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors duration-300 inline-flex items-center text-sm sm:text-base"
            onClick={() => navigate('/categories')}
          >
            Voir toutes les catégories
            <ChevronRight className="h-4 w-4 ml-1" />
          </button>
        </div>
      </div>

      {/* Styles pour masquer la scrollbar */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}

export default CategoryGrid;