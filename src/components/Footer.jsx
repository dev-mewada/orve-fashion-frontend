import { Link } from 'react-router-dom';
import { OrveMonogram, OrveWordmark } from '../assets/BrandMarks';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="orve-footer">
      <div className="orve-container orve-footer__grid">
        <div className="orve-footer__brand-col">
          <Link to="/" className="orve-footer__brand">
            <OrveMonogram size={32} />
            <OrveWordmark className="orve-footer__wordmark" color="#F3EBDD" />
          </Link>
          <p className="orve-footer__tagline">
            Experimental Digital Runway. Architectural contemporary garments and sculptural
            accessories crafted between Paris and Milan.
          </p>
          <div className="orve-footer__palette-bar" aria-hidden="true">
            <span style={{ backgroundColor: '#F3EBDD' }} />
            <span style={{ backgroundColor: '#EF713C' }} />
            <span style={{ backgroundColor: '#102C50' }} />
            <span style={{ backgroundColor: '#242424' }} />
          </div>
        </div>

        <div>
          <h3 className="orve-footer__heading">Collections</h3>
          <ul className="orve-footer__list">
            <li><Link to="/shop">Shop All Runway</Link></li>
            <li><Link to="/women">Women's Fashion</Link></li>
            <li><Link to="/men">Men's Fashion</Link></li>
            <li><Link to="/kids">Kids' Fashion</Link></li>
            <li><Link to="/accessories">Accessories</Link></li>
            <li><Link to="/search">Archive Search</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="orve-footer__heading">Client Care</h3>
          <ul className="orve-footer__list">
            <li><Link to="/account">My Account</Link></li>
            <li><Link to="/orders">Order Tracking</Link></li>
            <li><Link to="/wishlist">Saved Wishlist</Link></li>
            <li><Link to="/cart">Shopping Bag</Link></li>
            <li><Link to="/checkout">COD Checkout</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="orve-footer__heading">Maison ORVÉ</h3>
          <ul className="orve-footer__list">
            <li><Link to="/about">About ORVÉ</Link></li>
            <li><Link to="/contact">Atelier & Contact</Link></li>
            <li><Link to="/forgot-password">Password Recovery</Link></li>
            <li><Link to="/admin/login">Atelier Staff Portal</Link></li>
          </ul>
        </div>
      </div>

      <div className="orve-container orve-footer__bottom">
        <span>© {new Date().getFullYear()} ORVÉ Contemporary Fashion House. All rights reserved.</span>
        <span>Beyond The Ordinary — Digital Runway Edition</span>
      </div>
    </footer>
  );
}
