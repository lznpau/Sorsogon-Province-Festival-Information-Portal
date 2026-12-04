import type { Festival } from '../types/festival.ts';

interface Home_pageProps {
  festivals: Festival[];
}

export function Home_page({ festivals }: Home_pageProps) {
  return (
    <section>
      <h1>Sorsogon Province Festival Information Portal</h1>
      <p>Featured festivals: {festivals.length}</p>
    </section>
  );
}