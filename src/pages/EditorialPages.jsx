import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToast } from '../redux/uiSlice';
import SplitText from '../components/SplitText';

export function AboutPage() {
  return (
    <div className="orve-container" style={{ paddingBlock: '3.5rem 5rem' }}>
      <span className="orve-eyebrow">Maison ORVÉ</span>
      <SplitText
        text="Experimental Digital Runway"
        as="h1"
        style={{ fontSize: 'clamp(2.8rem, 6vw, 4.8rem)', color: 'var(--orve-navy)', marginBlock: '0.6rem 1.5rem' }}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2.5rem',
          alignItems: 'center',
        }}
      >
        <div>
          <p style={{ fontSize: '1.1rem', color: 'var(--orve-navy)', fontWeight: 500 }}>
            ORVÉ exists at the intersection of architectural tailoring and bold chromatic clarity.
          </p>
          <p style={{ color: 'var(--text-muted)' }}>
            Rejecting disposable seasonal trends, our studios in Paris and Milan develop focused
            editions crafted from double-faced virgin wool, raw tussah silk, Japanese acetate, and
            full-grain Italian calfskin.
          </p>
          <p style={{ color: 'var(--text-muted)' }}>
            Our color vocabulary—Warm Cream travertine, Vivid Orange pigment, Deep Navy ink, and
            Charcoal slate—runs consistently across every collection and digital touchpoint.
          </p>
          <Link to="/shop" className="orve-btn orve-btn-primary" style={{ marginTop: '1rem' }}>
            Explore Current Collection
          </Link>
        </div>

        <div style={{ border: '1px solid var(--border-strong)', overflow: 'hidden', aspectRatio: '4 / 5' }}>
          <img
            src="/images/hero-runway.jpg"
            alt="ORVÉ Atelier Campaign"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    dispatch(
      addToast({
        message: 'Inquiry recorded. Connect a mail relay in production for automated concierge replies.',
        type: 'info',
      })
    );
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="orve-container" style={{ paddingBlock: '3.5rem 5rem' }}>
      <span className="orve-eyebrow">Client Concierge</span>
      <SplitText
        text="Atelier & Contact"
        as="h1"
        style={{ fontSize: 'clamp(2.5rem, 5vw, 4.2rem)', color: 'var(--orve-navy)', marginBlock: '0.6rem 2rem' }}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '2.5rem',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--orve-navy)',
            color: 'var(--orve-cream)',
            padding: '2.25rem',
            borderLeft: '4px solid var(--orve-orange)',
          }}
        >
          <h2 style={{ fontSize: '2rem', color: 'var(--orve-white)', marginBottom: '1rem' }}>
            Private Appointments
          </h2>
          <p style={{ color: 'rgba(243, 235, 221, 0.82)' }}>
            Paris Showroom: 18 Rue des Archives, 75004 Paris
            <br />
            Milan Studio: Via Solferino 24, 20121 Milano
          </p>
          <p style={{ color: 'rgba(243, 235, 221, 0.82)', marginTop: '1rem' }}>
            Concierge Hours: Monday – Saturday, 10:00 – 19:00 CET
            <br />
            Client Care: concierge@orve-editorial.example
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: 'var(--orve-cream-soft)',
            border: '1px solid var(--border-strong)',
            padding: '2rem',
          }}
        >
          <div className="orve-field">
            <label htmlFor="contact-name" className="orve-label">Name</label>
            <input
              id="contact-name"
              required
              className="orve-input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="contact-email" className="orve-label">Email</label>
            <input
              id="contact-email"
              type="email"
              required
              className="orve-input"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="contact-subject" className="orve-label">Subject</label>
            <input
              id="contact-subject"
              required
              className="orve-input"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="contact-message" className="orve-label">Message</label>
            <textarea
              id="contact-message"
              required
              className="orve-textarea"
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            />
          </div>
          <button type="submit" className="orve-btn orve-btn-primary">
            Send Inquiry
          </button>
          {submitted && (
            <p style={{ marginTop: '1rem', fontSize: '0.88rem', color: 'var(--orve-navy)' }}>
              Thank you. Your inquiry has been logged locally; connect an SMTP relay in production to
              route concierge messages to your inbox.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="orve-container" style={{ paddingBlock: '5.5rem', textAlign: 'center' }}>
      <span className="orve-eyebrow">Archive Error 404</span>
      <h1 style={{ fontSize: 'clamp(3rem, 8vw, 6rem)', color: 'var(--orve-navy)', marginBlock: '0.6rem' }}>
        Page Not Found
      </h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: '46ch', marginInline: 'auto', marginBottom: '2rem' }}>
        The lookbook route you requested does not exist or has moved within the digital runway.
      </p>
      <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/" className="orve-btn orve-btn-primary">
          Return Home
        </Link>
        <Link to="/shop" className="orve-btn orve-btn-outline">
          Shop All
        </Link>
      </div>
    </div>
  );
}
