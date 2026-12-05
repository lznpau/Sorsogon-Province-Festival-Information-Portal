// Nav bar at the very top of every page
export type PageKey = 'home' | 'calendar' | 'festivals' | 'feedbacks' | 'contact';

interface NavigationsProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
}

export function Navigations({ currentPage, onNavigate }: NavigationsProps) {
  const navItems: { key: PageKey; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'calendar', label: 'Calendar' },
    { key: 'festivals', label: 'Festivals' },
    { key: 'feedbacks', label: 'Feedbacks' },
    { key: 'contact', label: 'Contact' },
  ];

  return (
    <nav aria-label="Primary Navigation">
      {navItems.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onNavigate(item.key)}
          aria-current={currentPage === item.key ? 'page' : undefined}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}