import { useState } from 'react';
import './styles/portal.css';
import { Navigations, type PageKey } from './components/Navigations.tsx';
import { Detail } from './components/Detail.tsx';
import { temporaryFestival } from './data/temporaryFestival.ts';
import type { Festival } from './types/festival.ts';
import { Home_page } from './pages/Home_page.tsx';
import { Municipalities_page } from './pages/Municipalities_page.tsx';
import { Festival_page } from './pages/Festival_page.tsx';
import { Feedbacks_page } from './pages/Feedbacks_page.tsx';
import { Contact_page } from './pages/Contact_page.tsx';

export function App() {
  const [currentPage, setCurrentPage] = useState<PageKey>('home');
  const [festival] = useState(temporaryFestival);
  const [selectedFestival, setSelectedFestival] = useState<Festival | null>(null);

  return (
    <div className="app-shell">
      <Navigations currentPage={currentPage} onNavigate={setCurrentPage} />

      <main>
        {currentPage === 'home' && (
          <Home_page festivals={festival} onSelectFestival={setSelectedFestival} />
        )}
        {currentPage === 'calendar' && <Municipalities_page festivals={festival} />}
        {currentPage === 'festivals' && (
          <Festival_page festivals={festival} onSelectFestival={setSelectedFestival} />
        )}
        {currentPage === 'feedbacks' && <Feedbacks_page />}
        {currentPage === 'contact' && <Contact_page />}
      </main>

      <Detail
        festival={selectedFestival}
        onClose={() => setSelectedFestival(null)}
      />
    </div>
  );
}

export default App;