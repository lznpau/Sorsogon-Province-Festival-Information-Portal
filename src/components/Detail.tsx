import type { Festival } from '../types/festival.ts';

interface DetailProps {
  festival: Festival | null;
  onClose: () => void;
}

export function Detail({ festival, onClose }: DetailProps) {
  if (!festival) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card">
        <span className="badge">{festival.category}</span>
        <h2 id="modal-title">{festival.title}</h2>
        <p className="meta">
          {festival.municipality} • {festival.date}
        </p>
        <p>{festival.description}</p>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}