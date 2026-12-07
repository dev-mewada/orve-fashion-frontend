import { memo, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { toggleWishlist } from '../redux/wishlistSlice';
import { addToCart } from '../redux/cartSlice';
import { addToast, openAuthRequiredModal } from '../redux/uiSlice';
import { useIsTouchDevice, useReducedMotion } from '../hooks/useMotionPreferences';
import { formatPrice } from '../utils/formatters';
import './ProductCard.css';

const FALLBACK_IMAGE = '/images/hero-runway.jpg';

function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch();
  const cardRef = useRef(null);
  const rafRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(
    product.primaryImage || product.images?.[0]?.imageUrl || FALLBACK_IMAGE
  );
  const [adding, setAdding] = useState(false);

  const isTouch = useIsTouchDevice();
  const prefersReduced = useReducedMotion();
  const user = useSelector((state) => state.auth.user);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  useEffect(() => {
    setImgSrc(product.primaryImage || product.images?.[0]?.imageUrl || FALLBACK_IMAGE);
  }, [product.primaryImage, product.images]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const productRoute = `/product/${product.slug || product.id}`;

  const isWishlisted = wishlistItems.some(
    (item) => (item.productId || item.id) === product.id
  );

  const handleMouseMove = (e) => {
    if (isTouch || prefersReduced || !cardRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const node = cardRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - 0.5;
      const y = (clientY - rect.top) / rect.height - 0.5;
      const rx = (-y * 5.5).toFixed(2);
      const ry = (x * 5.5).toFixed(2);
      node.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (cardRef.current) {
      cardRef.current.style.transform = '';
    }
  };

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      dispatch(
        openAuthRequiredModal({
          actionType: 'wishlist',
          productName: product.name,
          returnTo: productRoute,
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

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      dispatch(
        openAuthRequiredModal({
          actionType: 'cart',
          productName: product.name,
          returnTo: productRoute,
        })
      );
      return;
    }
    if (product.stock < 1 || adding) return;

    setAdding(true);
    const defaultSize = product.sizes?.[0] || 'One Size';
    const defaultColor = product.colors?.[0]?.name || 'Default';
    const res = await dispatch(
      addToCart({
        product,
        selectedSize: defaultSize,
        selectedColor: defaultColor,
        quantity: 1,
      })
    );
    setAdding(false);

    if (addToCart.fulfilled.match(res)) {
      dispatch(
        addToast({
          message: `Added ${product.name} (${defaultSize}) to your bag.`,
          type: 'success',
        })
      );
    } else {
      dispatch(
        addToast({
          message: res.payload || 'Could not add item to bag.',
          type: 'error',
        })
      );
    }
  };

  return (
    <motion.article
      ref={cardRef}
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.12) }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="orve-product-card"
    >
      <Link to={`/product/${product.slug || product.id}`} className="orve-product-card__media-link">
        <div className="orve-product-card__media">
          <img
            src={imgSrc}
            alt={product.name}
            width="717"
            height="960"
            loading="lazy"
            decoding="async"
            onError={() => setImgSrc(FALLBACK_IMAGE)}
            className="orve-product-card__img"
          />

          <div className="orve-product-card__badges">
            {product.isNewArrival && <span className="orve-badge orve-badge--navy">New</span>}
            {product.stock < 1 && <span className="orve-badge orve-badge--dark">Sold Out</span>}
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="orve-badge orve-badge--orange">Archive Edit</span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            className={`orve-product-card__wish ${isWishlisted ? 'is-active' : ''}`}
            onClick={handleWishlistClick}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          >
            {isWishlisted ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
          </motion.button>

          <button
            type="button"
            className="orve-product-card__quick-add"
            onClick={handleQuickAdd}
            disabled={product.stock < 1 || adding}
          >
            <ShoppingBagOutlinedIcon fontSize="small" />
            <span>{product.stock < 1 ? 'Out of Stock' : adding ? 'Adding...' : 'Quick Add'}</span>
          </button>
        </div>

        <div className="orve-product-card__info">
          <div className="orve-product-card__meta">
            <span>{product.categoryName || 'Runway'}</span>
            <span>{product.stock > 0 ? `${product.stock} in atelier` : 'Waitlist'}</span>
          </div>
          <h3 className="orve-product-card__title">{product.name}</h3>
          <div className="orve-product-card__pricing">
            <span className="orve-product-card__price">{formatPrice(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="orve-product-card__compare">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export default memo(ProductCard);
