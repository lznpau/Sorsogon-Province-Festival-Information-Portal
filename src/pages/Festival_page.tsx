import type { Festival } from '../types/festival.ts';
import { PageHeader } from '../components/PageHeader.tsx';
import { FestivalCard } from '../components/FestivalCard.tsx';

interface FestivalPageProps {
  festivals: Festival[];
  onSelectFestival?: (festival: Festival) => void;
}

export function Festival_page({ festivals, onSelectFestival }: FestivalPageProps) {
  return (
    <section className="page-section">
      <PageHeader
        title="Sorsogon Festivals"
        subtitle="Browse municipal and provincial celebrations across Sorsogon."
      />

      <div className="festival-grid">
        {festivals.map((item) => (
          <FestivalCard
            key={item.id}
            festival={item}
            onSelect={onSelectFestival}
          />
        ))}
      </div>
    </section>
  );
}