import { useMemo, useState } from 'react';
import type { Festival } from '../types/festival.ts';

interface Festival_pageProps {
  festivals: Festival[];
  selectedFestival?: Festival | null;
  onSelectFestival: (festival: Festival | null) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
}

const FESTIVAL_IMAGE_MAP: Record<string, string> = {
  'padaraw festival': '/images/padarawFest.jpg',
  'butanding festival': '/images/butandingFest.jpg',
  'hinguha festival': '/images/hinguhaFest.jpg',
  'agingay festival': '/images/agingayFest.jpg',
  'busaingan festival': '/images/busainganFest.jpg',
  'ginubat festival': '/images/ginubatFest.jpg',
  'gujuban festival': '/images/gujubanFest.jpg',
  'hin-ay festival': '/images/hin-ayFest.jpg',
  'kaligay festival': '/images/kaligayFest.jpg',
  'kasanggayahan festival': '/images/kasanggayahanFest.jpg',
  'magalleones festival': '/images/magalleonesFest.jpg',
  'matunog festival': '/images/matunogFest.jpg',
  'parau festival': '/images/parauFest.jpg',
  'pili festival': '/images/piliFest.jpg',
  'gugurang festival': '/images/gugurangFest.jpg',
  'unod festival': '/images/unodFest.jpg',
};

function getFestivalImageSrc(festival: Festival): string {
  const mapped = FESTIVAL_IMAGE_MAP[festival.title.trim().toLowerCase()];
  if (mapped) return mapped;

  const slug = festival.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `/images/fest_${slug}.jpg`;
}

export function Festival_page({
  festivals,
  selectedFestival,
  onSelectFestival,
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
        f.description.toLowerCase().includes(q) ||
        (f.history ?? '').toLowerCase().includes(q)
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
  const targetIndex = selectedFestival
    ? filteredFestivals.findIndex((f) => f.id === selectedFestival.id)
    : -1;
  const activeIndex = targetIndex >= 0 ? targetIndex : safeIndex;
  const currentFestival = total > 0 ? filteredFestivals[activeIndex] : null;

  function handlePrev() {
    if (total <= 1) return;
    const nextIdx = activeIndex <= 0 ? total - 1 : activeIndex - 1;
    onSelectFestival(null);
    setRawIndex(nextIdx);
  }

  function handleNext() {
    if (total <= 1) return;
    const nextIdx = activeIndex >= total - 1 ? 0 : activeIndex + 1;
    onSelectFestival(null);
    setRawIndex(nextIdx);
  }

  function handleJumpTo(idx: number) {
    onSelectFestival(null);
    setRawIndex(idx);
  }

  const historyText = currentFestival?.history?.trim() ?? '';

  return (
    <div className="festivals-showcase-page">
      <header className="festivals-page-header">
        <h1 className="festivals-main-heading">Explore Festivals</h1>
        {searchQuery.trim() !== '' && (
          <div className="festivals-filter-bar">
            <span>
              Showing {total} {total === 1 ? 'result' : 'results'} for &ldquo;{searchQuery.trim()}&rdquo;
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

              <div className="spotlight-photo-box">
                <img
                  key={currentFestival.id}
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
                  {historyText || 'No history added yet for this festival.'}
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
              className={`spotlight-pill ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => handleJumpTo(idx)}
            >
              {item.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}