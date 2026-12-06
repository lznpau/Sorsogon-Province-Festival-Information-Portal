import { useMemo, useState } from 'react';
import type { Festival } from '../types/festival.ts';

interface Municipalities_pageProps {
  festivals: Festival[];
  searchQuery?: string;
  onGoToFestivals: (festival?: Festival) => void;
}

interface MunicipalitySlot {
  slotNumber: number;
  dateBadge: string;
  title: string;
  municipality: string;
  summary: string;
  imageSrc: string;
  isPlaceholder: boolean;
  matchedFestival?: Festival;
}

const BASE_SLOTS: Omit<MunicipalitySlot, 'matchedFestival' | 'isPlaceholder'>[] = [
  {
    slotNumber: 1,
    dateBadge: 'Jan–April (Seasonal)',
    title: 'Butanding Festival',
    municipality: 'Donsol Sorsogon',
    summary: 'Celebrates the arrival of whale sharks (butanding) and the start of the interaction season.',
    imageSrc: '/images/butandingFest.jpg',
  },
  {
    slotNumber: 2,
    dateBadge: 'May 19',
    title: 'Hinguha Festival',
    municipality: 'Barcelona Sorsogon',
    summary: "Barcelona's town fiesta kept annually on May 19 honoring Saint Joseph the Worker.",
    imageSrc: '/images/hinguhaFest.jpg',
  },
  {
    slotNumber: 3,
    dateBadge: 'May 30',
    title: 'Padaraw Festival',
    municipality: 'Bulan Sorsogon',
    summary: 'A celebration of unity and thanksgiving for bounties from the sea and land.',
    imageSrc: '/images/padarawFest.jpg',
  },
  {
    slotNumber: 4,
    dateBadge: '[Add Date]',
    title: 'Kasanggayahan Festival [Placeholder]',
    municipality: 'Sorsogon City',
    summary: '[Placeholder: Add Sorsogon City festival summary and schedule details in Firestore.]',
    imageSrc: '/images/cal_slot_4.jpg',
  },
  {
    slotNumber: 5,
    dateBadge: '[Add Date]',
    title: 'Bacon Festival [Placeholder]',
    municipality: 'Bacon District, Sorsogon City',
    summary: '[Placeholder: Add Bacon festival description and event dates in Firestore.]',
    imageSrc: '/images/cal_slot_5.jpg',
  },
  {
    slotNumber: 6,
    dateBadge: '[Add Date]',
    title: 'Casiguran Festival [Placeholder]',
    municipality: 'Casiguran Sorsogon',
    summary: '[Placeholder: Add Casiguran festival details in Firestore.]',
    imageSrc: '/images/cal_slot_6.jpg',
  },
  {
    slotNumber: 7,
    dateBadge: '[Add Date]',
    title: 'Castilla Festival [Placeholder]',
    municipality: 'Castilla Sorsogon',
    summary: '[Placeholder: Add Castilla festival details in Firestore.]',
    imageSrc: '/images/cal_slot_7.jpg',
  },
  {
    slotNumber: 8,
    dateBadge: '[Add Date]',
    title: 'Gubat Festival [Placeholder]',
    municipality: 'Gubat Sorsogon',
    summary: '[Placeholder: Add Gubat festival details in Firestore.]',
    imageSrc: '/images/cal_slot_8.jpg',
  },
  {
    slotNumber: 9,
    dateBadge: '[Add Date]',
    title: 'Irosin Festival [Placeholder]',
    municipality: 'Irosin Sorsogon',
    summary: '[Placeholder: Add Irosin festival details in Firestore.]',
    imageSrc: '/images/cal_slot_9.jpg',
  },
  {
    slotNumber: 10,
    dateBadge: '[Add Date]',
    title: 'Juban Festival [Placeholder]',
    municipality: 'Juban Sorsogon',
    summary: '[Placeholder: Add Juban festival details in Firestore.]',
    imageSrc: '/images/cal_slot_10.jpg',
  },
  {
    slotNumber: 11,
    dateBadge: '[Add Date]',
    title: 'Magallanes Festival [Placeholder]',
    municipality: 'Magallanes Sorsogon',
    summary: '[Placeholder: Add Magallanes festival details in Firestore.]',
    imageSrc: '/images/cal_slot_11.jpg',
  },
  {
    slotNumber: 12,
    dateBadge: '[Add Date]',
    title: 'Matnog Festival [Placeholder]',
    municipality: 'Matnog Sorsogon',
    summary: '[Placeholder: Add Matnog festival details in Firestore.]',
    imageSrc: '/images/cal_slot_12.jpg',
  },
  {
    slotNumber: 13,
    dateBadge: '[Add Date]',
    title: 'Pilar Festival [Placeholder]',
    municipality: 'Pilar Sorsogon',
    summary: '[Placeholder: Add Pilar festival details in Firestore.]',
    imageSrc: '/images/cal_slot_13.jpg',
  },
  {
    slotNumber: 14,
    dateBadge: '[Add Date]',
    title: 'Prieto Diaz Festival [Placeholder]',
    municipality: 'Prieto Diaz Sorsogon',
    summary: '[Placeholder: Add Prieto Diaz festival details in Firestore.]',
    imageSrc: '/images/cal_slot_14.jpg',
  },
  {
    slotNumber: 15,
    dateBadge: '[Add Date]',
    title: 'Santa Magdalena Festival [Placeholder]',
    municipality: 'Santa Magdalena Sorsogon',
    summary: '[Placeholder: Add Santa Magdalena festival details in Firestore.]',
    imageSrc: '/images/cal_slot_15.jpg',
  },
  {
    slotNumber: 16,
    dateBadge: '[Add Date]',
    title: 'Extra / Regional Highlight [Placeholder]',
    municipality: 'Sorsogon Province',
    summary: '[Placeholder: Add 16th festival or provincial highlight in Firestore.]',
    imageSrc: '/images/cal_slot_16.jpg',
  },
];

const VISIBLE_COUNT = 3;

export function Municipalities_page({
  festivals,
  searchQuery = '',
  onGoToFestivals,
}: Municipalities_pageProps) {
  const [startIndex, setStartIndex] = useState(0);

  const slots = useMemo<MunicipalitySlot[]>(() => {
    return BASE_SLOTS.map((slot) => {
      const townKey = slot.municipality.split(' ')[0].toLowerCase();
      const matched = festivals.find(
        (f) =>
          f.municipality.toLowerCase().includes(townKey) ||
          f.title.toLowerCase().includes(slot.title.split(' ')[0].toLowerCase())
      );

      if (matched) {
        return {
          ...slot,
          dateBadge: matched.date || slot.dateBadge,
          title: matched.title,
          municipality: matched.municipality,
          summary: matched.summary,
          isPlaceholder: false,
          matchedFestival: matched,
        };
      }

      return {
        ...slot,
        isPlaceholder: true,
      };
    });
  }, [festivals]);

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return slots;
    return slots.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.municipality.toLowerCase().includes(q) ||
        s.dateBadge.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    );
  }, [slots, searchQuery]);

  const maxStart = Math.max(0, filteredSlots.length - VISIBLE_COUNT);
  const safeStart = Math.min(startIndex, maxStart);
  const visibleSlots = filteredSlots.slice(safeStart, safeStart + VISIBLE_COUNT);

  function handlePrev() {
    setStartIndex((prev) => (prev <= 0 ? maxStart : prev - 1));
  }

  function handleNext() {
    setStartIndex((prev) => (prev >= maxStart ? 0 : prev + 1));
  }

  return (
    <div className="municipalities-page">
      <section className="municipalities-header">
        <h1 className="municipalities-title">Festival Calendar</h1>
        <p className="municipalities-subtitle">
          Explore the schedule of festivals and activities across Sorsogon Province ({filteredSlots.length} of 16 municipality slots shown).
        </p>
      </section>

      <section className="calendar-carousel-wrap" aria-label="Municipality Festivals Carousel">
        <button
          type="button"
          className="carousel-arrow-btn left"
          onClick={handlePrev}
          aria-label="Previous festival cards"
        >
          ‹
        </button>

        <div className="calendar-cards-row">
          {visibleSlots.length === 0 ? (
            <p className="calendar-empty-msg">No matching municipality or festival found.</p>
          ) : (
            visibleSlots.map((slot) => (
              <article
                key={slot.slotNumber}
                className="calendar-card"
                onClick={() => onGoToFestivals(slot.matchedFestival)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onGoToFestivals(slot.matchedFestival);
                  }
                }}
              >
                <div className="calendar-card-media">
                  <img
                    src={slot.imageSrc}
                    alt={slot.title}
                    className="calendar-card-img"
                  />
                  <span className="calendar-date-badge">{slot.dateBadge}</span>
                </div>

                <div className="calendar-card-body">
                  <h2 className="calendar-card-title">{slot.title}</h2>
                  <p className="calendar-card-location">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{slot.municipality}</span>
                  </p>
                  <p className="calendar-card-summary">{slot.summary}</p>
                </div>
              </article>
            ))
          )}
        </div>

        <button
          type="button"
          className="carousel-arrow-btn right"
          onClick={handleNext}
          aria-label="Next festival cards"
        >
          ›
        </button>
      </section>

      <div className="municipalities-footer-cta">
        <span className="slot-indicator">
          Cards {filteredSlots.length === 0 ? 0 : safeStart + 1}–{Math.min(safeStart + VISIBLE_COUNT, filteredSlots.length)} of {filteredSlots.length}
        </span>
        <button
          type="button"
          className="view-all-festivals-btn"
          onClick={() => onGoToFestivals()}
        >
          <span>View all Festivals</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}