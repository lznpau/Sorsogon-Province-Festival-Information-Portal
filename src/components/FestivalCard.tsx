import type { Festival } from '../types/festival.ts';

interface FestivalCardProps {
  festival: Festival;
  onSelect?: (festival: Festival) => void;
}

export function FestivalCard({ festival, onSelect }: FestivalCardProps) {
  return (
    <article className="festival-card">
      <span className="badge">{festival.category}</span>
      <h3>{festival.title}</h3>
      <p className="meta">
        {festival.municipality} • {festival.date}
      </p>
      <p>{festival.summary}</p>
      {onSelect && (
        <button type="button" onClick={() => onSelect(festival)}>
          View Details
        </button>
      )}
    </article>
  );
}