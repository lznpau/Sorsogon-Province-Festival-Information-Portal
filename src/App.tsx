import { useEffect, useState } from 'react';
import './styles/portal.css';
import { Navigations, type PageKey } from './components/Navigations.tsx';
import { Detail } from './components/Detail.tsx';
import { temporaryFestival } from './data/temporaryFestival.ts';
import { getFestivals } from './services/festivalService.ts';
import type { Festival } from './types/festival.ts';
import { Home_page } from './pages/Home_page.tsx';
import { Municipalities_page } from './pages/Municipalities_page.tsx';
import { Festival_page } from './pages/Festival_page.tsx';
import { Feedbacks_page } from './pages/Feedbacks_page.tsx';
import { Contact_page } from './pages/Contact_page.tsx';

export function App() {
  const [currentPage, setCurrentPage] = useState<PageKey>('home');
  const [festival, setFestival] = useState<Festival[]>(temporaryFestival);
  const [selectedFestival, setSelectedFestival] = useState<Festival | null>(null);
  const [isLoadingFestivals, setIsLoadingFestival] = useState(true);
  const [pageSearch, setPageSearch] = useState('');

  useEffect(() => {
    let active = true;

    getFestivals()
      .then((firestoreFestival) => {
        if (active && firestoreFestival.length > 0) {
          setFestival(firestoreFestival);
        }
      })
      .catch((error) => {
        console.error('Error loading festivals from Firestore:', error);
      })
      .finally(() => {
        if (active) {
          setIsLoadingFestival(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const showTopSearch = currentPage === 'municipalities' || currentPage === 'festivals';

  return (
    <div className="app-shell">
      <Navigations
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        showSearch={showTopSearch}
        searchValue={pageSearch}
        onSearchChange={setPageSearch}
        onSearchSubmit={setPageSearch}
      />

      {isLoadingFestivals && <p>Loading festivals...</p>}

      <main>
        {currentPage === 'home' && (
          <Home_page
            festivals={festival}
            onSelectFestival={setSelectedFestival}
            onLearnMore={() => setCurrentPage('festivals')}
          />
        )}
        {currentPage === 'municipalities' && (
          <Municipalities_page
            festivals={festival}
            searchQuery={pageSearch}
            onGoToFestivals={() => setCurrentPage('festivals')}
          />
        )}
        {currentPage === 'festivals' && (
          <Festival_page
            festivals={festival}
            onSelectFestival={setSelectedFestival}
            searchQuery={pageSearch}
            onClearSearch={() => setPageSearch('')}
          />
        )}
        {currentPage === 'feedbacks' && <Feedbacks_page />}
        {currentPage === 'contact' && <Contact_page />}
      </main>

      <Detail
        festival={selectedFestival}
        onClose={() => setSelectedFestival(null)}
      />

      <footer className="portal-footer">
        © 2026 Sorsogon Province Festival Information Portal. All Rights Reserved.
      </footer>
    </div>
  );
}

export default App;