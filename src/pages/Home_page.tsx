import { useState, type FormEvent } from 'react';
import type { Festival } from '../types/festival.ts';
import { PageHeader } from '../components/PageHeader.tsx';
import { FestivalCard } from '../components/FestivalCard.tsx';

interface Home_pageProps {
  festivals: Festival[];
  onSelectFestival?: (festival: Festival) => void;
}

export function Home_page({ festivals, onSelectFestival }: Home_pageProps) {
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
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.municipality.toLowerCase().includes(normalizedQuery) ||
      item.date.toLowerCase().includes(normalizedQuery)
    );
  });

  const displayedFestivals = appliedQuery
    ? matchingFestivals
    : festivals.slice(0, 2);

  return (
    <section className="page-section">
      <PageHeader
        title="Sorsogon Province Festival Information Portal"
        subtitle="Discover cultural heritage, schedules, and community highlights across Sorsogon."
      />

      <form onSubmit={handleSearch} className="search-bar">
        <label htmlFor="home-search">Search Festivals</label>
        <div className="search-controls">
          <input
            id="home-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by festival, town, or month..."
          />
          <button type="submit">Search</button>
          {appliedQuery && (
            <button type="button" onClick={handleClear}>
              Clear
            </button>
          )}
        </div>
      </form>

      <h2>{appliedQuery ? `Search Results (${matchingFestivals.length})` : 'Featured Festivals'}</h2>

      {displayedFestivals.length === 0 ? (
        <p>No festivals matched "{appliedQuery}".</p>
      ) : (
        <div className="festival-grid">
          {displayedFestivals.map((item) => (
            <FestivalCard
              key={item.id}
              festival={item}
              onSelect={onSelectFestival}
            />
          ))}
        </div>
      )}
    </section>
  );
}