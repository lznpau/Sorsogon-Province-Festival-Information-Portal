import { useState, type FormEvent } from 'react';
import { PageHeader } from '../components/PageHeader.tsx';

interface FeedbackItem {
  id: string;
  name: string;
  message: string;
}

export function Feedbacks_page() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedNote, setSubmittedNote] = useState('');
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !message.trim()) {
      setError('Please enter both your name and feedback message.');
      setSubmittedNote('');
      return;
    }

    const newItem: FeedbackItem = {
      id: String(Date.now()),
      name: name.trim(),
      message: message.trim(),
    };

    setFeedbackList((prev) => [newItem, ...prev]);
    setName('');
    setMessage('');
    setError('');
    setSubmittedNote('Thank you! Your feedback has been added.');
  }

  return (
    <section className="page-section">
      <PageHeader
        title="Visitor Feedbacks"
        subtitle="Share comments or suggestions about Sorsogon festivals and the portal."
      />

      <form onSubmit={handleSubmit} className="feedback-form" noValidate>
        <div>
          <label htmlFor="visitor-name">Your Name</label>
          <input
            id="visitor-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />
        </div>

        <div>
          <label htmlFor="visitor-message">Feedback</label>
          <textarea
            id="visitor-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your feedback here..."
          />
        </div>

        {error && <p role="alert" className="error-text">{error}</p>}
        {submittedNote && <p className="success-text">{submittedNote}</p>}

        <button type="submit">Submit Feedback</button>
      </form>

      <div className="feedback-list">
        <h2>Recent Feedbacks ({feedbackList.length})</h2>
        {feedbackList.length === 0 ? (
          <p>No feedback submitted yet.</p>
        ) : (
          <ul>
            {feedbackList.map((item) => (
              <li key={item.id}>
                <strong>{item.name}:</strong> {item.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}