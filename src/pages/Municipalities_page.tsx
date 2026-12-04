import type { Festival } from '../types/festival.ts';

interface Municipalities_pageProps {
  festivals: Festival[];
}

export function Municipalities_page({ festivals }: Municipalities_pageProps) {
  return (
    <section>
      <h1>Sorsogon Province Festival Information Portal</h1>
      <p>Featured festivals: {festivals.length}</p>
    </section>
  );
}