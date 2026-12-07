import { useState, type FormEvent } from 'react';
import type { Festival } from '../types/festival.ts';
import { FestivalCard } from '../components/FestivalCard.tsx';

interface Home_pageProps {
  festivals: Festival[];
  onSelectFestival?: (festival: Festival) => void;
  onLearnMore?: () => void;
}

export function Home_page({ festivals, onSelectFestival, onLearnMore }: Home_pageProps) {
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedQuery(searchInput.trim());
  }

  function handleClear() {
    setSearchInput('');
    setAppliedQuery('');
  }

  const normalizedQuery = appliedQuery.toLowerCase();
  const matchingFestivals = festivals.filter((item) => {
    if (!normalizedQuery) return false;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.municipality.toLowerCase().includes(normalizedQuery) ||
      item.date.toLowerCase().includes(normalizedQuery) ||
      item.summary.toLowerCase().includes(normalizedQuery)
    );
  });

  const featuredFestival =
    festivals.find((item) => item.title.toLowerCase().includes('kasanggayahan')) ??
    festivals[0];

  return (
    <div className="home-wireframe">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-left">
          <p className="hero-eyebrow">The Festivals of</p>
          <h1 className="hero-main-title">SORSOGON</h1>
          <p className="hero-subtitle">
            Discover the vibrant culture and rich traditions of Sorsogon Province.
          </p>

          <form onSubmit={handleSearch} className="pill-search-form" role="search">
            <span className="pill-search-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search..."
              aria-label="Search festivals"
            />
            {appliedQuery && (
              <button type="button" className="pill-clear-btn" onClick={handleClear}>
                Clear
              </button>
            )}
            <button type="submit" className="pill-search-submit">
              Search
            </button>
          </form>
        </div>

        <div className="hero-right">
          <img
            src="/images/home_imgOne.jpg"
            alt="Sorsogon Festival Celebration"
            className="hero-photo"
          />
        </div>
      </section>

      {appliedQuery && (
        <section className="home-search-results">
          <h2>Search Results for "{appliedQuery}" ({matchingFestivals.length})</h2>
          {matchingFestivals.length === 0 ? (
            <p>No festivals matched "{appliedQuery}".</p>
          ) : (
            <div className="festival-grid">
              {matchingFestivals.map((item) => (
                <FestivalCard
                  key={item.id}
                  festival={item}
                  onSelect={onSelectFestival}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Featured Festival Showcase */}
      {!appliedQuery && featuredFestival && (
        <section className="featured-showcase" aria-labelledby="featured-festival-heading">
          <div className="featured-main-media">
            <img
              src="/images/home_imgTwo.png"
              alt={featuredFestival.title}
              className="featured-main-img"
            />
          </div>

          <div className="featured-details">
            <h2 id="featured-festival-heading" className="featured-title">
              {featuredFestival.title}
            </h2>

            <p className="featured-location">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{featuredFestival.municipality}</span>
            </p>

            <hr className="featured-orange-line" />

            <div className="featured-summary-row">
              <p className="featured-summary-text">{featuredFestival.summary}</p>
              {onLearnMore && (
                <button
                  type="button"
                  className="learn-more-btn"
                  onClick={onLearnMore}
                >
                  <span>Learn More</span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>

            <div className="featured-thumbnails">
              <img src="/images/kasanggayahan_imgOne.jpg" alt={`${featuredFestival.title} highlight 1`} />
              <img src="/images/kasanggayahan_imgTwo.jpg" alt={`${featuredFestival.title} highlight 2`} />
              <img src="/images/kasanggayahan_imgThree.jpeg" alt={`${featuredFestival.title} highlight 3`} />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}