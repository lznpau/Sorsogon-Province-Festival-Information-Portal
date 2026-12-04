import type { Festival } from '../types/festival.ts';

interface Festival_pageProps {
  festivals: Festival[];
}

export function Festival_page({ festivals }: Festival_pageProps) {
  return (
    <section>
      <h1>Sorsogon Province Festival Information Portal</h1>
      <p>Featured festivals: {festivals.length}</p>
    </section>
  );
}