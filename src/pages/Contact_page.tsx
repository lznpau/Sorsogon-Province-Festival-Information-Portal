import { useMemo, useState } from 'react';
import { LGU_CONTACTS, type LguContact } from '../data/lguContacts.ts';

function LguBuildingIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="12 2 2 7 22 7 12 2" />
      <line x1="4" y1="7" x2="4" y2="19" />
      <line x1="9" y1="7" x2="9" y2="19" />
      <line x1="15" y1="7" x2="15" y2="19" />
      <line x1="20" y1="7" x2="20" y2="19" />
      <line x1="2" y1="19" x2="22" y2="19" />
    </svg>
  );
}

export function Contact_page() {
  const [searchText, setSearchText] = useState('');
  const [selectedLgu, setSelectedLgu] = useState<LguContact | null>(null);

  const filteredLgus = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return LGU_CONTACTS;
    return LGU_CONTACTS.filter(
      (lgu) =>
        lgu.name.toLowerCase().includes(q) ||
        lgu.fullTitle.toLowerCase().includes(q) ||
        lgu.address.toLowerCase().includes(q)
    );
  }, [searchText]);

  return (
    <div className="contact-lgu-page">
      {/* Top Title + Search Bar */}
      <div className="contact-lgu-header">
        <div className="contact-lgu-heading-block">
          <h1 className="contact-lgu-title">Contact LGUs</h1>
          <p className="contact-lgu-subtitle">
            Select an LGU to view its official contact information.
          </p>
        </div>

        <div className="contact-lgu-search-wrap">
          <div className="contact-lgu-search-pill">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search municipality or city..."
              aria-label="Search municipality or city"
            />
          </div>
        </div>
      </div>

      {/* 4-Column LGU Cards */}
      {filteredLgus.length === 0 ? (
        <div className="contact-lgu-empty">
          <p>No municipality or city matched &ldquo;{searchText.trim()}&rdquo;.</p>
        </div>
      ) : (
        <section className="contact-lgu-grid" aria-label="Sorsogon LGUs">
          {filteredLgus.map((lgu) => (
            <button
              key={lgu.id}
              type="button"
              className="contact-lgu-card"
              onClick={() => setSelectedLgu(lgu)}
            >
              <div className="contact-lgu-card-top">
                <span className="contact-lgu-icon">
                  <LguBuildingIcon size={24} />
                </span>
                <h2 className="contact-lgu-name">{lgu.name}</h2>
                <p className="contact-lgu-role">{lgu.subtitle}</p>
              </div>

              <span className="contact-lgu-view-link">
                View Details <span aria-hidden="true">→</span>
              </span>
            </button>
          ))}
        </section>
      )}

      {/* Modal Pop-up when an LGU card is clicked */}
      {selectedLgu && (
        <div
          className="lgu-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lgu-modal-title"
          onClick={() => setSelectedLgu(null)}
        >
          <button
            type="button"
            className="lgu-modal-back-btn"
            onClick={() => setSelectedLgu(null)}
          >
            <span aria-hidden="true">←</span>
            <span>Back</span>
          </button>

          <div
            className="lgu-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lgu-modal-header">
              <div className="lgu-modal-badge">
                <LguBuildingIcon size={28} />
              </div>
              <div>
                <h2 id="lgu-modal-title" className="lgu-modal-title">
                  {selectedLgu.fullTitle}
                </h2>
                <p className="lgu-modal-subtitle">{selectedLgu.subtitle}</p>
              </div>
            </div>

            <hr className="lgu-modal-divider" />

            <ul className="lgu-modal-details">
              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{selectedLgu.address}</span>
              </li>

              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>{selectedLgu.phone}</span>
              </li>

              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <a href={`mailto:${selectedLgu.email}`}>{selectedLgu.email}</a>
              </li>

              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <a
                  href={selectedLgu.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {selectedLgu.website}
                </a>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}