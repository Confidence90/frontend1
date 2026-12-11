const MAX_BUTTONS = 5;

const buttonClass =
  'px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 transition';

/** Numéros de page affichés : au plus 5, centrés sur la page courante, jamais < 1 ni > total. */
function visiblePages(currentPage, totalPages) {
  const count = Math.min(MAX_BUTTONS, totalPages);
  const start = Math.min(Math.max(1, currentPage - 2), totalPages - count + 1);
  return Array.from({ length: count }, (_, i) => start + i);
}

export default function Pagination({ currentPage, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center mt-12">
      <nav className="flex items-center space-x-2">
        <button onClick={() => onChange(1)} disabled={currentPage === 1} className={buttonClass}>
          « Début
        </button>
        <button
          onClick={() => onChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className={buttonClass}
        >
          Précédent
        </button>

        {visiblePages(currentPage, totalPages).map((page) => (
          <button
            key={page}
            onClick={() => onChange(page)}
            className={`px-4 py-2 rounded-lg ${
              currentPage === page
                ? 'bg-blue-600 text-white shadow-md'
                : 'border border-gray-300 hover:bg-gray-100'
            } transition`}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => onChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className={buttonClass}
        >
          Suivant
        </button>
        <button
          onClick={() => onChange(totalPages)}
          disabled={currentPage === totalPages}
          className={buttonClass}
        >
          Fin »
        </button>
      </nav>
    </div>
  );
}
