import type { FormEvent } from 'react';

export type PageKey = 'home' | 'municipalities' | 'festivals' | 'feedbacks' | 'contact';

interface NavigationsProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  onOpenNotifications?: () => void;
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (value: string) => void;
}

const NAV_ITEMS: { key: PageKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'municipalities', label: 'Municipalities' },
  { key: 'festivals', label: 'Festivals' },
  { key: 'feedbacks', label: 'Feedbacks' },
  { key: 'contact', label: 'Contact' },
];

export function Navigations({
  currentPage,
  onNavigate,
  onOpenNotifications,
  showSearch = false,
  searchValue = '',
  onSearchChange,
  onSearchSubmit,
}: NavigationsProps) {
  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSearchSubmit?.(searchValue.trim());
  }

  return (
    <header className="top-navbar">
      <div className="navbar-inner">
        {showSearch && (
          <form className="nav-mini-search" onSubmit={handleFormSubmit} role="search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search..."
              aria-label="Search municipalities or festivals"
            />
          </form>
        )}

        <nav className="nav-links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`nav-pill-btn ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(item.key)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="nav-actions" aria-label="Utility icons">
          <button
            type="button"
            className="icon-plain-btn"
            onClick={() => onOpenNotifications?.()}
            aria-label="Notifications"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </button>
          <button
            type="button"
            className="icon-plain-btn"
            onClick={() => onNavigate('feedbacks')}
            aria-label="User Profile"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="10" r="3" />
              <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}