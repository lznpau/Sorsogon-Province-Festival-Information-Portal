import type { Festival } from '../types/festival.ts';

interface FestivalCardProps {
  festival: Festival;
  onSelect?: (festival: Festival) => void;
}

export function FestivalCard({ festival, onSelect }: FestivalCardProps) {
  return (
    <article className="festival-card">
      <p className="festival-card-category">{festival.category}</p>
      <h3 className="festival-card-title">{festival.title}</h3>
      <p className="festival-card-meta">
        {festival.municipality} • {festival.date}
      </p>
      <p className="festival-card-summary">{festival.summary}</p>
      {onSelect && (
        <button
          type="button"
          className="view-details-btn"
          onClick={() => onSelect(festival)}
        >
          View Details
        </button>
      )}
    </article>
  );
}