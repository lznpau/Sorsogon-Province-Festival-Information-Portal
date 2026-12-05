import { PageHeader } from '../components/PageHeader.tsx';

export function Contact_page() {
  return (
    <section className="page-section">
      <PageHeader
        title="Contact Us"
        subtitle="Reach out for Sorsogon festival details, event updates, or portal inquiries."
      />

      <div className="contact-card">
        <h2>Provincial Tourism &amp; Information Desk</h2>
        <p>
          <strong>Location:</strong> Provincial Capitol Compound, Sorsogon City, Sorsogon
        </p>
        <p>
          <strong>Email:</strong> tourism.inquiries@example.org
        </p>
        <p>
          <strong>Office Hours:</strong> Monday to Friday, 8:00 AM – 5:00 PM
        </p>
      </div>
    </section>
  );
}