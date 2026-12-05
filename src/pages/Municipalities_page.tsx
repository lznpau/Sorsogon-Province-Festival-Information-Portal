import { useState } from 'react';
import type { Festival } from '../types/festival.ts';
import { PageHeader } from '../components/PageHeader.tsx';

interface Municipalities_pageProps {
  festivals: Festival[];
}

export function Municipalities_page({ festivals }: Municipalities_pageProps) {
  const [selectedMunicipality, setSelectedMunicipality] = useState('All');

  const municipalities = ['All', ...new Set(festivals.map((item) => item.municipality))];

  const filteredFestivals =
    selectedMunicipality === 'All'
      ? festivals
      : festivals.filter((item) => item.municipality === selectedMunicipality);

  return (
    <section className="page-section">
      <PageHeader
        title="Festival Calendar"
        subtitle="Browse festival schedules by municipality across Sorsogon."
      />

      <div className="filter-row">
        <label htmlFor="municipality-filter">Filter by Municipality:</label>
        <select
          id="municipality-filter"
          value={selectedMunicipality}
          onChange={(e) => setSelectedMunicipality(e.target.value)}
        >
          {municipalities.map((town) => (
            <option key={town} value={town}>
              {town}
            </option>
          ))}
        </select>
      </div>

      <ul className="schedule-list">
        {filteredFestivals.map((item) => (
          <li key={item.id} className="schedule-item">
            <strong>{item.date}</strong> — {item.title} ({item.municipality})
          </li>
        ))}
      </ul>
    </section>
  );
}