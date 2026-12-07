import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import CheckIcon from '@mui/icons-material/Check';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarIcon from '@mui/icons-material/Star';
import { catalogApi } from '../services/endpoints';
import { addToCart } from '../redux/cartSlice';
import { toggleWishlist } from '../redux/wishlistSlice';
import { addToast, openAuthRequiredModal } from '../redux/uiSlice';
import { formatDate, formatPrice } from '../utils/formatters';
import './ProductDetailsPage.css';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      setLoading(true);
      setError('');
      try {
        const data = await catalogApi.getProduct(id);
        if (!active) return;
        const p = data.product;
        setProduct(p);
        setReviews(data.reviews || []);
        setActiveImageIdx(0);
        setSelectedSize(p.sizes?.[0] || 'One Size');
        setSelectedColor(p.colors?.[0]?.name || '');
        setQuantity(1);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Product not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="orve-container orve-pdp-loading" aria-busy="true">
        <div className="orve-skeleton" style={{ aspectRatio: '3 / 4' }} />
        <div style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
          <div className="orve-skeleton" style={{ height: '24px', width: '40%' }} />
          <div className="orve-skeleton" style={{ height: '56px', width: '90%' }} />
          <div className="orve-skeleton" style={{ height: '140px', width: '100%' }} />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="orve-container" style={{ paddingBlock: '5rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--orve-navy)' }}>Piece Not Found</h1>
        <p style={{ color: 'var(--text-muted)', marginBlock: '1rem 1.75rem' }}>
          {error || 'This runway item is no longer in the active catalog.'}
        </p>
        <Link to="/shop" className="orve-btn orve-btn-primary">
          Return to Shop
        </Link>
      </div>
    );
  }

  const gallery = (product.images || []).slice(0, 4);
  const currentImage = gallery[activeImageIdx]?.imageUrl || product.primaryImage || '/images/hero-runway.jpg';
  const isWishlisted = wishlistItems.some((i) => (i.productId || i.id) === product.id);

  const handleAddToBag = async () => {
    if (!user) {
      dispatch(
        openAuthRequiredModal({
          actionType: 'cart',
          productName: product.name,
          returnTo: location.pathname,
        })
      );
      return;
    }
    if (product.stock < 1 || adding) return;
    setAdding(true);
    const res = await dispatch(
      addToCart({
        product,
        selectedSize,
        selectedColor,
        quantity,
      })
    );
    setAdding(false);

    if (addToCart.fulfilled.match(res)) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
      dispatch(
        addToast({
          message: `Added ${quantity} x ${product.name} to your shopping bag.`,
          type: 'success',
        })
      );
    } else {
      dispatch(addToast({ message: res.payload || 'Unable to add item.', type: 'error' }));
    }
  };

  const handleWishlist = async () => {
    if (!user) {
      dispatch(
        openAuthRequiredModal({
          actionType: 'wishlist',
          productName: product.name,
          returnTo: location.pathname,
        })
      );
      return;
    }
    const res = await dispatch(toggleWishlist(product));
    if (toggleWishlist.fulfilled.match(res)) {
      dispatch(
        addToast({
          message: res.payload.added
            ? `${product.name} saved to wishlist.`
            : `${product.name} removed from wishlist.`,
          type: 'success',
        })
      );
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user || submittingReview) return;
    setSubmittingReview(true);
    try {
      const data = await catalogApi.addReview(product.id, reviewForm);
      setReviews(data.reviews || []);
      setReviewForm({ rating: 5, title: '', comment: '' });
      dispatch(addToast({ message: 'Your review has been published.', type: 'success' }));
    } catch (err) {
      dispatch(addToast({ message: err.message || 'Unable to submit review.', type: 'error' }));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="orve-container orve-pdp">
      <div className="orve-pdp__crumb">
        <Link to={`/${product.categorySlug || 'shop'}`} className="orve-pdp__back">
          <ArrowBackIcon fontSize="small" />
          <span>Back to {product.categoryName || 'Runway'}</span>
        </Link>
        <span>SKU: {product.sku}</span>
      </div>

      <div className="orve-pdp__grid">
        {/* Gallery (max 4 images) */}
        <div className="orve-pdp__gallery">
          {gallery.length > 1 && (
            <div className="orve-pdp__thumbs">
              {gallery.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  className={`orve-pdp__thumb ${idx === activeImageIdx ? 'is-active' : ''}`}
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                >
                  <img src={img.imageUrl} alt={img.altText || product.name} />
                </button>
              ))}
            </div>
          )}

          <div className="orve-pdp__main-media">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImage}
                src={currentImage}
                alt={product.name}
                initial={{ opacity: 0.5, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.5 }}
                transition={{ duration: 0.3 }}
                className="orve-pdp__main-img"
              />
            </AnimatePresence>
          </div>
        </div>

        {/* Product Details & Controls */}
        <div className="orve-pdp__details">
          <span className="orve-eyebrow">{product.categoryName}</span>
          <h1 className="orve-pdp__title">{product.name}</h1>
          {product.subtitle && <p className="orve-pdp__subtitle">{product.subtitle}</p>}

          <div className="orve-pdp__price-row">
            <strong className="orve-pdp__price">{formatPrice(product.price)}</strong>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="orve-pdp__compare">{formatPrice(product.compareAtPrice)}</span>
            )}
            <span
              className={`orve-pdp__stock ${
                product.stock < 1 ? 'is-out' : product.stock <= 5 ? 'is-low' : 'is-in'
              }`}
            >
              {product.stock < 1
                ? 'Out of Stock'
                : product.stock <= 5
                ? `Only ${product.stock} left in Atelier`
                : `In Stock (${product.stock} available)`}
            </span>
          </div>

          <p className="orve-pdp__description">{product.description}</p>

          {product.editorialNote && (
            <blockquote className="orve-pdp__editorial">{product.editorialNote}</blockquote>
          )}

          {/* Color Selector */}
          {product.colors?.length > 0 && (
            <div className="orve-pdp__option-group">
              <span className="orve-label">
                Colorway: <strong>{selectedColor}</strong>
              </span>
              <div className="orve-pdp__colors">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    className={`orve-pdp__color-btn ${
                      selectedColor === color.name ? 'is-selected' : ''
                    }`}
                    aria-label={`Select color ${color.name}`}
                  >
                    <span
                      className="orve-pdp__swatch"
                      style={{ backgroundColor: color.hex || '#242424' }}
                    />
                    <span>{color.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes?.length > 0 && (
            <div className="orve-pdp__option-group">
              <span className="orve-label">
                Size: <strong>{selectedSize}</strong>
              </span>
              <div className="orve-pdp__sizes">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`orve-pdp__size-btn ${selectedSize === size ? 'is-selected' : ''}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="orve-pdp__actions">
            <div className="orve-pdp__qty" role="group" aria-label="Quantity">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="orve-btn orve-btn-primary orve-pdp__bag-btn"
              onClick={handleAddToBag}
              disabled={product.stock < 1 || adding}
            >
              {justAdded ? (
                <>
                  <CheckIcon fontSize="small" /> Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBagOutlinedIcon fontSize="small" />
                  {product.stock < 1 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Bag'}
                </>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              className={`orve-btn orve-btn-outline ${isWishlisted ? 'is-wish-active' : ''}`}
              onClick={handleWishlist}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              {isWishlisted ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
            </motion.button>
          </div>

          <div className="orve-pdp__promises">
            <span>Cash on Delivery available nationwide</span>
            <span>Complimentary courier shipping over ₹2,999</span>
            <span>14-day atelier returns in original condition</span>
          </div>
        </div>
      </div>

      {/* Client Reviews */}
      <section className="orve-pdp__reviews">
        <div className="orve-pdp__reviews-head">
          <div>
            <span className="orve-eyebrow">Client Perspectives</span>
            <h2 className="orve-section-title">Runway Reviews ({reviews.length})</h2>
          </div>
        </div>

        <div className="orve-pdp__reviews-grid">
          <div className="orve-pdp__review-list">
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>
                No client reviews yet. Be the first to review this silhouette.
              </p>
            ) : (
              reviews.map((rev) => (
                <article key={rev.id} className="orve-review-card">
                  <div className="orve-review-card__top">
                    <div className="orve-review-card__stars" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <StarIcon key={i} fontSize="small" />
                      ))}
                    </div>
                    <small>{formatDate(rev.created_at)}</small>
                  </div>
                  <h3>{rev.title}</h3>
                  <p>{rev.comment}</p>
                  <span className="orve-review-card__author">— {rev.author_name}</span>
                </article>
              ))
            )}
          </div>

          <div className="orve-pdp__review-form-wrap">
            <h3>Leave a Client Review</h3>
            {user ? (
              <form onSubmit={handleReviewSubmit}>
                <div className="orve-field">
                  <label htmlFor="review-rating" className="orve-label">
                    Rating
                  </label>
                  <select
                    id="review-rating"
                    className="orve-select"
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="orve-field">
                  <label htmlFor="review-title" className="orve-label">
                    Headline
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    required
                    className="orve-input"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div className="orve-field">
                  <label htmlFor="review-comment" className="orve-label">
                    Notes on Fit & Craft
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    className="orve-textarea"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  />
                </div>
                <button type="submit" className="orve-btn orve-btn-primary" disabled={submittingReview}>
                  {submittingReview ? 'Publishing...' : 'Publish Review'}
                </button>
              </form>
            ) : (
              <div>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Sign in to share your impressions of this piece.
                </p>
                <Link to="/login" className="orve-btn orve-btn-outline">
                  Sign In to Review
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
