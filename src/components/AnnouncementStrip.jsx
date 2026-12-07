import { Link } from 'react-router-dom';
import './AnnouncementStrip.css';

const ITEMS = [
  'EXPERIMENTAL DIGITAL RUNWAY — AUTUMN / WINTER EDITION',
  'COMPLIMENTARY SHIPPING ON ORDERS OVER ₹2,999',
  'CASH ON DELIVERY AVAILABLE AT CHECKOUT',
  'NEW ARRIVALS: MEN, WOMEN, KIDS & SCULPTURAL ACCESSORIES',
];

export default function AnnouncementStrip() {
  return (
    <div className="orve-announcement" role="region" aria-label="Announcements">
      <div className="orve-announcement__track">
        {[...ITEMS, ...ITEMS].map((item, index) => (
          <Link key={index} to="/shop" className="orve-announcement__item">
            <span>{item}</span>
            <span className="orve-announcement__dot" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}
