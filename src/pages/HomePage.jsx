import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SouthEastIcon from '@mui/icons-material/SouthEast';
import { catalogApi } from '../services/endpoints';
import { addToast } from '../redux/uiSlice';
import { useReducedMotion } from '../hooks/useMotionPreferences';
import SplitText from '../components/SplitText';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';
import { formatPrice } from '../utils/formatters';
import './HomePage.css';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const dispatch = useDispatch();
  const pageRef = useRef(null);
  const runwayTriggerRef = useRef(null);
  const runwayTrackRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [trending, setTrending] = useState([]);
  const [runwayItems, setRunwayItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadHomeCatalog() {
      setLoading(true);
      setApiError('');
      try {
        const [featRes, newRes, trendRes, allRes] = await Promise.all([
          catalogApi.getProducts({ featured: true, limit: 4 }),
          catalogApi.getProducts({ newArrival: true, limit: 4 }),
          catalogApi.getProducts({ trending: true, limit: 4 }),
          catalogApi.getProducts({ limit: 8 }),
        ]);
        if (!active) return;
        setFeatured(featRes.items || []);
        setNewArrivals(newRes.items || []);
        setTrending(trendRes.items || []);
        setRunwayItems(allRes.items || []);
      } catch (err) {
        if (!active) return;
        setApiError(err.message || 'Backend catalog API is currently unreachable.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeCatalog();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (prefersReduced || !pageRef.current) return undefined;

    const ctx = gsap.context(() => {
      // Clip-mask reveal on editorial photography
      gsap.utils.toArray('.js-clip-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(12% 0% 12% 0%)', opacity: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      // ScrollTrigger section stagger reveals
      gsap.utils.toArray('.js-reveal-block').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Parallax editorial campaign image
      gsap.utils.toArray('.js-parallax-img').forEach((img) => {
        gsap.to(img, {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: img.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      // Horizontal Runway ScrollTrigger (desktop only)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 960px)', () => {
        const track = runwayTrackRef.current;
        const container = runwayTriggerRef.current;
        if (!track || !container) return;
        const scrollDistance = track.scrollWidth - container.clientWidth;
        if (scrollDistance <= 40) return;

        gsap.to(track, {
          x: -scrollDistance,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 14%',
            end: () => `+=${scrollDistance}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, [prefersReduced, runwayItems.length]);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || submittingNews) return;
    setSubmittingNews(true);
    setNewsletterStatus('');
    try {
      const res = await catalogApi.subscribeNewsletter(newsletterEmail.trim());
      setNewsletterStatus(res.message);
      setNewsletterEmail('');
      dispatch(addToast({ message: 'Subscribed to ORVÉ Digital Runway dispatch.', type: 'success' }));
    } catch (err) {
      dispatch(addToast({ message: err.message || 'Subscription failed.', type: 'error' }));
    } finally {
      setSubmittingNews(false);
    }
  };

  return (
    <div ref={pageRef} className="orve-home">
      {/* 3. Full-Screen Editorial Campaign Hero */}
      <section className="orve-hero">
        <div className="orve-hero__grid orve-container">
          <div className="orve-hero__content">
            <span className="orve-eyebrow">Act 01 — Digital Runway AW/26</span>
            <h1 className="orve-hero__title">
              Sculpted Forms for the{' '}
              <span className="orve-hero__italic">Experimental</span> Silhouette.
            </h1>
            <p className="orve-hero__lead">
              Architectural outerwear, bias-cut mulberry silk, and geometric calfskin pieces
              composed in Deep Navy, Vivid Orange, and Warm Cream.
            </p>
            <div className="orve-hero__ctas">
              <Link to="/shop" className="orve-btn orve-btn-primary">
                Enter Runway Shop <ArrowForwardIcon fontSize="small" />
              </Link>
              <Link to="/women" className="orve-btn orve-btn-outline">
                Explore Women
              </Link>
            </div>
            <div className="orve-hero__meta">
              <div>
                <strong>Paris — Milan</strong>
                <span>Atelier Production</span>
              </div>
              <div>
                <strong>120+ Editions</strong>
                <span>Curated Seasonal Drops</span>
              </div>
              <div>
                <strong>COD Ready</strong>
                <span>Complimentary over ₹2,999</span>
              </div>
            </div>
          </div>

          <div className="orve-hero__visual">
            <div className="orve-hero__orange-block" aria-hidden="true" />
            <div className="orve-hero__navy-badge">
              <span>LOOK 01</span>
              <small>Solstice Wool Trench</small>
            </div>
            <div className="orve-hero__frame js-clip-reveal">
              <img
                src="/images/hero-runway.jpg"
                alt="ORVÉ model in oversized Deep Navy wool trench over Warm Cream silk tailoring"
                width="1280"
                height="714"
                loading="eager"
                fetchpriority="high"
                decoding="async"
                className="orve-hero__img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Oversized Animated Headline: BEYOND THE ORDINARY. */}
      <section className="orve-manifesto">
        <div className="orve-container">
          <div className="orve-manifesto__top">
            <span className="orve-eyebrow">Creative Direction</span>
            <Link to="/about" className="orve-manifesto__link">
              Read Maison Manifesto <SouthEastIcon fontSize="small" />
            </Link>
          </div>
          <SplitText
            text="BEYOND THE ORDINARY."
            as="h2"
            className="orve-manifesto__headline"
            stagger={0.024}
          />
          <div className="orve-manifesto__bar" aria-hidden="true" />
        </div>
      </section>

      {/* 5 & 6. Digital Runway Category Showcase + Women, Men & Accessories Collections */}
      <section className="orve-collections orve-container js-reveal-block">
        <div className="orve-section-head">
          <div>
            <span className="orve-eyebrow">Collections</span>
            <h2 className="orve-section-title">Digital Runway Showcase</h2>
          </div>
          <Link to="/shop" className="orve-btn orve-btn-outline">
            View Full Archive <ArrowForwardIcon fontSize="small" />
          </Link>
        </div>

        <div className="orve-collections__grid">
          <Link to="/women" className="orve-cat-card orve-cat-card--tall">
            <div className="orve-cat-card__media js-clip-reveal">
              <img
                src="/images/women-editorial.jpg"
                alt="ORVÉ Women Collection"
                width="717"
                height="960"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="orve-cat-card__overlay">
              <span className="orve-cat-card__num">01 / WOMEN</span>
              <h3>Fluid Silk & Architectural Coatmaking</h3>
              <span className="orve-cat-card__cta">
                Shop Women <ArrowForwardIcon fontSize="small" />
              </span>
            </div>
          </Link>

          <div className="orve-collections__stack">
            <Link to="/men" className="orve-cat-card orve-cat-card--navy">
              <div className="orve-cat-card__media js-clip-reveal">
                <img
                  src="/images/men-editorial.jpg"
                  alt="ORVÉ Men Collection"
                  width="717"
                  height="960"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="orve-cat-card__overlay">
                <span className="orve-cat-card__num">02 / MEN</span>
                <h3>Precision Tailoring & Modular Wool</h3>
                <span className="orve-cat-card__cta">
                  Shop Men <ArrowForwardIcon fontSize="small" />
                </span>
              </div>
            </Link>

            <Link to="/kids" className="orve-cat-card orve-cat-card--navy">
              <div className="orve-cat-card__media js-clip-reveal">
                <img
                  src="/images/kids-girls-dress.jpg"
                  alt="ORVÉ Kids Collection"
                  width="717"
                  height="960"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="orve-cat-card__overlay">
                <span className="orve-cat-card__num">03 / KIDS</span>
                <h3>Junior Tailoring, Party & Festive Edits</h3>
                <span className="orve-cat-card__cta">
                  Shop Kids <ArrowForwardIcon fontSize="small" />
                </span>
              </div>
            </Link>

            <Link to="/accessories" className="orve-cat-card orve-cat-card--orange">
              <div className="orve-cat-card__media js-clip-reveal">
                <img
                  src="/images/accessories-editorial.jpg"
                  alt="ORVÉ Accessories Collection"
                  width="960"
                  height="960"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="orve-cat-card__overlay">
                <span className="orve-cat-card__num">04 / ACCESSORIES</span>
                <h3>Sculptural Calfskin, Watches, Eyewear & Jewellery</h3>
                <span className="orve-cat-card__cta">
                  Shop Accessories <ArrowForwardIcon fontSize="small" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* API connectivity notice if backend is not running */}
      {apiError && (
        <div className="orve-container" style={{ marginBlock: '1rem' }}>
          <div className="orve-home__api-notice" role="status">
            <strong>Catalog API Notice:</strong> {apiError} Ensure the backend server and MySQL
            database are running to load live inventory.
          </div>
        </div>
      )}

      {/* Featured Runway Selection */}
      <section className="orve-container orve-section js-reveal-block">
        <div className="orve-section-head">
          <div>
            <span className="orve-eyebrow">Editorial Highlights</span>
            <h2 className="orve-section-title">Featured Collection</h2>
          </div>
          <Link to="/shop" className="orve-btn orve-btn-outline">
            Explore 120 Pieces <ArrowForwardIcon fontSize="small" />
          </Link>
        </div>

        {loading ? (
          <ProductSkeleton count={4} />
        ) : (
          <div className="orve-grid-4">
            {featured.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* 7. New Arrivals */}
      <section className="orve-container orve-section js-reveal-block">
        <div className="orve-section-head">
          <div>
            <span className="orve-eyebrow">Just Unwrapped</span>
            <h2 className="orve-section-title">New Arrivals</h2>
          </div>
          <Link to="/shop?sort=newest" className="orve-btn orve-btn-outline">
            All New Pieces <ArrowForwardIcon fontSize="small" />
          </Link>
        </div>

        {loading ? (
          <ProductSkeleton count={4} />
        ) : (
          <div className="orve-grid-4">
            {newArrivals.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* 8. Horizontal Scrolling Fashion Product Runway */}
      <section ref={runwayTriggerRef} className="orve-runway-band">
        <div className="orve-container orve-runway-band__head">
          <div>
            <span className="orve-eyebrow" style={{ color: '#EF713C' }}>
              Motion Archive
            </span>
            <h2 className="orve-section-title" style={{ color: '#F3EBDD' }}>
              The Continuous Runway
            </h2>
          </div>
          <p className="orve-runway-band__sub">
            Scroll through our seasonal looks — each piece numbered, photographed in natural
            travertine light, and available in limited atelier quantities.
          </p>
        </div>

        <div ref={runwayTrackRef} className="orve-runway-track">
          {(runwayItems.length > 0
            ? runwayItems
            : [
                {
                  id: 'p1',
                  slug: 'solstice-architectural-wool-trench',
                  name: 'Solstice Architectural Wool Trench',
                  categoryName: 'Women',
                  price: 1480,
                  primaryImage: '/images/hero-runway.jpg',
                },
                {
                  id: 'p2',
                  slug: 'monolith-burnt-orange-tailored-ensemble',
                  name: 'Monolith Burnt-Orange Tailored Ensemble',
                  categoryName: 'Women',
                  price: 1290,
                  primaryImage: '/images/women-orange-suit.jpg',
                },
                {
                  id: 'p3',
                  slug: 'sovereign-double-breasted-navy-coat',
                  name: 'Sovereign Double-Breasted Navy Coat',
                  categoryName: 'Men',
                  price: 1540,
                  primaryImage: '/images/men-editorial.jpg',
                },
                {
                  id: 'p4',
                  slug: 'prism-sculptural-leather-tote',
                  name: 'Prism Sculptural Leather Tote',
                  categoryName: 'Accessories',
                  price: 1120,
                  primaryImage: '/images/accessories-editorial.jpg',
                },
              ]
          ).map((item, i) => (
            <Link
              key={item.id}
              to={`/product/${item.slug || item.id}`}
              className="orve-runway-slide"
            >
              <div className="orve-runway-slide__num">LOOK 0{i + 1}</div>
              <div className="orve-runway-slide__media">
                <img
                  src={item.primaryImage || item.images?.[0]?.imageUrl || '/images/hero-runway.jpg'}
                  alt={item.name}
                  width="717"
                  height="960"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="orve-runway-slide__meta">
                <span>{item.categoryName}</span>
                <h4>{item.name}</h4>
                <strong>{formatPrice(item.price)}</strong>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. Featured Editorial Campaign */}
      <section className="orve-campaign orve-container js-reveal-block">
        <div className="orve-campaign__grid">
          <div className="orve-campaign__media-wrap">
            <img
              src="/images/women-orange-suit.jpg"
              alt="ORVÉ Act II Burnt Orange Campaign"
              width="717"
              height="960"
              loading="lazy"
              decoding="async"
              className="orve-campaign__img js-parallax-img"
            />
          </div>

          <div className="orve-campaign__panel">
            <span className="orve-eyebrow" style={{ color: '#F3EBDD' }}>
              Featured Editorial Campaign
            </span>
            <h2 className="orve-campaign__title">
              Chromatic Tension: Cobalt, Travertine & Vivid Persimmon.
            </h2>
            <p className="orve-campaign__copy">
              Our Autumn/Winter editorial abandons muted seasonal conventions in favor of stark
              contrast. Sharp double-faced wools collide with fluid Italian gabardine, anchored by
              hand-painted leather geometry.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/women" className="orve-btn orve-btn-cream">
                Explore Act II <ArrowForwardIcon fontSize="small" />
              </Link>
              <Link to="/accessories" className="orve-btn orve-btn-accent">
                Sculptural Leather
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Trending Products */}
      <section className="orve-container orve-section js-reveal-block">
        <div className="orve-section-head">
          <div>
            <span className="orve-eyebrow">Most Requested</span>
            <h2 className="orve-section-title">Trending On The Runway</h2>
          </div>
          <Link to="/shop" className="orve-btn orve-btn-outline">
            Explore All <ArrowForwardIcon fontSize="small" />
          </Link>
        </div>

        {loading ? (
          <ProductSkeleton count={4} />
        ) : (
          <div className="orve-grid-4">
            {trending.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* 11. Brand Story */}
      <section className="orve-story js-reveal-block">
        <div className="orve-container orve-story__grid">
          <div className="orve-story__copy">
            <span className="orve-eyebrow">Maison ORVÉ</span>
            <h2 className="orve-section-title">Architecture You Wear.</h2>
            <p>
              Founded as an experimental dialogue between brutalist form and tactile tailoring,
              ORVÉ produces small-batch garments built around clean lines, honest natural fibers,
              and deliberate chromatic blocks.
            </p>
            <p>
              Every garment is cut to move effortlessly across gallery floors and city avenues,
              numbered internally and accompanied by complete provenance in our digital archive.
            </p>
            <Link to="/about" className="orve-btn orve-btn-primary">
              Discover Our Atelier <ArrowForwardIcon fontSize="small" />
            </Link>
          </div>
          <div className="orve-story__collage">
            <div className="orve-story__img-a js-clip-reveal">
              <img
                src="/images/men-cream-overshirt.jpg"
                alt="ORVÉ atelier tailoring"
                width="717"
                height="960"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="orve-story__img-b js-clip-reveal">
              <img
                src="/images/acc-navy-sunglasses.jpg"
                alt="ORVÉ architectural eyewear"
                width="717"
                height="960"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 12. Newsletter Section */}
      <section className="orve-container orve-newsletter js-reveal-block">
        <div className="orve-newsletter__box">
          <div>
            <span className="orve-eyebrow">Private Dispatch</span>
            <h2 className="orve-newsletter__title">Receive Runway Invitations & Capsule Drops.</h2>
            <p className="orve-newsletter__desc">
              Occasional notes from our Paris and Milan studios. No automated noise.
            </p>
          </div>

          <form className="orve-newsletter__form" onSubmit={handleNewsletter}>
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="client@domain.com"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="orve-input"
            />
            <button type="submit" className="orve-btn orve-btn-accent" disabled={submittingNews}>
              {submittingNews ? 'Submitting...' : 'Join Dispatch'}
            </button>
          </form>
          {newsletterStatus && <p className="orve-newsletter__note">{newsletterStatus}</p>}
        </div>
      </section>
    </div>
  );
}
