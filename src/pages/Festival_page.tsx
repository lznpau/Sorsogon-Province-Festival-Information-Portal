import { useMemo, useState } from 'react';
import type { Festival } from '../types/festival.ts';

interface Festival_pageProps {
  festivals: Festival[];
  onSelectFestival: (festival: Festival) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
}

function getFestivalImageSrc(festival: Festival): string {
  const slug = festival.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `/images/fest_${slug}.jpg`;
}

export function Festival_page({
  festivals,
  searchQuery = '',
  onClearSearch,
}: Festival_pageProps) {
  const filteredFestivals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return festivals;
    return festivals.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.municipality.toLowerCase().includes(q) ||
        f.date.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
    );
  }, [festivals, searchQuery]);

  const filterKey = `${searchQuery.trim().toLowerCase()}|${festivals.length}`;
  const [trackedKey, setTrackedKey] = useState(filterKey);
  const [rawIndex, setRawIndex] = useState(0);

  if (trackedKey !== filterKey) {
    setTrackedKey(filterKey);
    setRawIndex(0);
  }

  const total = filteredFestivals.length;
  const safeIndex = total === 0 ? 0 : Math.min(rawIndex, total - 1);
  const currentFestival = total > 0 ? filteredFestivals[safeIndex] : null;

  function handlePrev() {
    if (total <= 1) return;
    setRawIndex((prev) => (prev <= 0 ? total - 1 : prev - 1));
  }

  function handleNext() {
    if (total <= 1) return;
    setRawIndex((prev) => (prev >= total - 1 ? 0 : prev + 1));
  }

  const historyText = currentFestival?.history?.trim() ?? '';

  return (
    <div className="festivals-showcase-page">
      <header className="festivals-page-header">
        <h1 className="festivals-main-heading">Explore Festivals</h1>
        <p className="festivals-sub-heading">
          Use the arrows to explore more festivals
        </p>
        {searchQuery.trim() !== '' && (
          <div className="festivals-filter-bar">
            <span>
              Showing {total} {total === 1 ? 'result' : 'results'} for "{searchQuery.trim()}"
            </span>
            {onClearSearch && (
              <button type="button" className="festivals-clear-link" onClick={onClearSearch}>
                Reset search
              </button>
            )}
          </div>
        )}
      </header>

      {!currentFestival ? (
        <div className="festival-spotlight-card empty">
          <p>No festivals matched your search. Try another keyword or reset search.</p>
        </div>
      ) : (
        <section className="festival-spotlight-wrap" aria-label="Festival Details Showcase">
          {total > 1 && (
            <button
              type="button"
              className="spotlight-arrow prev"
              onClick={handlePrev}
              aria-label="Previous festival"
            >
              ‹
            </button>
          )}

          <article className="festival-spotlight-card">
            <div className="spotlight-left">
              <h2 className="spotlight-title">{currentFestival.title}</h2>
              <p className="spotlight-municipality">{currentFestival.municipality}</p>
              <span className="spotlight-meta-pill">
                {currentFestival.date} • {currentFestival.category}
              </span>

              <div className="spotlight-photo-box">
                <img
                  src={getFestivalImageSrc(currentFestival)}
                  alt={currentFestival.title}
                  className="spotlight-photo"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackUsed) {
                      img.dataset.fallbackUsed = 'true';
                      img.src = '/images/home_imgOne.jpg';
                    }
                  }}
                />
              </div>
            </div>

            <div className="spotlight-right">
              <p className="spotlight-description">{currentFestival.description}</p>

              <div className="spotlight-history-block">
                <h3 className="spotlight-history-heading">History</h3>
                <p className="spotlight-history-text">
                  {historyText || 'Add your history text for this festival in Firestore or your festival data.'}
                </p>
              </div>
            </div>
          </article>

          {total > 1 && (
            <button
              type="button"
              className="spotlight-arrow next"
              onClick={handleNext}
              aria-label="Next festival"
            >
              ›
            </button>
          )}
        </section>
      )}

      {total > 1 && (
        <div className="spotlight-pills" aria-label="Jump to festival">
          {filteredFestivals.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`spotlight-pill ${idx === safeIndex ? 'active' : ''}`}
              onClick={() => setRawIndex(idx)}
            >
              {item.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}