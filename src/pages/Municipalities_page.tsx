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
    dateBadge: 'June 11-13',
    title: 'Ginubat Festival',
    municipality: 'Gubat Sorsogon',
    summary: 'Commemorates the flocking of schools of fish near the town\'s shores alongside the feast of St. Anthony de Padua',
    imageSrc: '/images/ginubatFest.jpg',
  },
  {
    slotNumber: 5,
    dateBadge: 'June 19',
    title: 'Matunog Festival',
    municipality: 'Matnog Sorsogon',
    summary: 'Highlights local mat-weaving traditions and Matnog\'s role as the southern gateway of Luzon.',
    imageSrc: '/images/matunogFest.jpg',
  },
  {
    slotNumber: 6,
    dateBadge: 'June 20',
    title: 'Gujuban Festival',
    municipality: 'Juban Sorsogon',
    summary: 'A vibrant celebration of faith, heritage, and community pride honoring St. Anthony de Padua',
    imageSrc: '/images/gujubanFest.jpg',
  },
  {
    slotNumber: 7,
    dateBadge: 'June 28-29',
    title: 'Pili Festival',
    municipality: 'Sorsogon City',
    summary: 'Celebrates the Pili tree and its uses with street dancing and local delicacies.',
    imageSrc: '/images/piliFest.jpg',
  },
  {
    slotNumber: 8,
    dateBadge: 'July 9-16',
    title: 'Magalleones Festival',
    municipality: 'Magallanes Sorsogon',
    summary: 'Celebrates Magallanes\' history as a Spanish-era shipbuilding hub in Bicol.',
    imageSrc: '/images/magalleonesFest.jpg',
  },
  {
    slotNumber: 9,
    dateBadge: 'July 19',
    title: 'Agingay Festival',
    municipality: 'Bulusan Sorsogon',
    summary: 'Depicts the local folklore of Bulusan and Agingay alongside the town\'s patronal fiesta.',
    imageSrc: '/images/agingayFest.jpg',
  },
  {
    slotNumber: 10,
    dateBadge: 'Sep 28-29',
    title: 'Hin-ay Festival',
    municipality: 'Irosin Sorsogon',
    summary: 'A lively harvest celebration honoring St. Michael the Archangel.',
    imageSrc: '/images/hin-ayFest.jpg',
  },
  {
    slotNumber: 11,
    dateBadge: 'Oct 1-7',
    title: 'Unod Festival',
    municipality: 'Castilla Sorsogon',
    summary: 'A harvest thanksgiving festival centered on root crops (unod) and local farmers.',
    imageSrc: '/images/unodFest.jpg',
  },
  {
    slotNumber: 12,
    dateBadge: 'Oct 1-12',
    title: 'Parau Festival',
    municipality: 'Pilar Sorsogon',
    summary: 'A 12-day celebration held alongside the feast of Our Lady of Pilar.',
    imageSrc: '/images/parauFest.jpg',
  },
  {
    slotNumber: 13,
    dateBadge: 'Sep 30 - Oct 7',
    title: 'Gugurang Festival',
    municipality: 'Casiguran Sorsogon',
    summary: 'The Gugurang Festival is the annual cultural festival and town fiesta of Casiguran, Sorsogon, typically celebrated around September 30 to October 7.',
    imageSrc: '/images/gugurangFest.jpg',
  },
  {
    slotNumber: 14,
    dateBadge: 'Oct 9',
    title: 'Kaligay Festival',
    municipality: 'Prieto Diaz Sorsogon',
    summary: 'Showcases the town\'s marine biodiversity and native kaligay seashells.',
    imageSrc: '/images/kaligayFest.jpg',
  },
  {
    slotNumber: 15,
    dateBadge: 'Oct 12',
    title: 'Busaingan Festival',
    municipality: 'Santa Magdalena Sorsogon',
    summary: 'Celebrates the town\'s coastal heritage and big waves (busaingan).',
    imageSrc: '/images/busainganFest.jpg',
  },
  {
    slotNumber: 16,
    dateBadge: 'Oct',
    title: 'Kasanggayhan Festival',
    municipality: 'Sorsogon City',
    summary: 'Sorsogon\'s grand provincial founding anniversary celebration featuring the Pantomina sa Tinampo.',
    imageSrc: '/images/kasanggayahanFest.jpg',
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