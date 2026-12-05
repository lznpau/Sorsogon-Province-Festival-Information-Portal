// Reusable component that stores the main title and subtitle for every page header
interface PageHeaderProps {
  title: string;
  subtitle?: string; // subtitle? means its optional
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </header>
  );
}