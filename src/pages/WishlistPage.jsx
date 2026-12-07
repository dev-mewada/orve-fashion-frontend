import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { toggleWishlist } from '../redux/wishlistSlice';
import { addToCart } from '../redux/cartSlice';
import { addToast } from '../redux/uiSlice';
import { formatPrice } from '../utils/formatters';
import SplitText from '../components/SplitText';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.wishlist);
  const { user, initialized } = useSelector((state) => state.auth);

  const handleMoveToBag = async (item) => {
    const productObj = {
      id: item.productId || item.id,
      name: item.name,
      slug: item.slug,
      categoryName: item.categoryName,
      price: item.price,
      stock: item.stock,
      primaryImage: item.imageUrl,
      sizes: item.sizes,
      colors: item.colors,
    };

    const res = await dispatch(
      addToCart({
        product: productObj,
        selectedSize: item.sizes?.[0] || 'One Size',
        selectedColor: item.colors?.[0]?.name || 'Default',
        quantity: 1,
      })
    );

    if (addToCart.fulfilled.match(res)) {
      dispatch(addToast({ message: `${item.name} moved to shopping bag.`, type: 'success' }));
    } else {
      dispatch(addToast({ message: res.payload || 'Unable to move item.', type: 'error' }));
    }
  };

  if (initialized && !user) {
    return (
      <div className="orve-container" style={{ paddingBlock: '3rem 4rem' }}>
        <span className="orve-eyebrow">Curated Edit</span>
        <SplitText
          text="Saved Wishlist"
          as="h1"
          style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', color: 'var(--orve-navy)', marginBlock: '0.6rem 2rem' }}
        />
        <div
          style={{
            padding: '4rem 1.5rem',
            textAlign: 'center',
            backgroundColor: 'var(--orve-cream-soft)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <LockOutlinedIcon style={{ fontSize: '2.2rem', color: 'var(--orve-orange)', marginBottom: '0.5rem' }} />
          <h2 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>Sign in to view your wishlist.</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Bookmarking silhouettes requires a verified ORVÉ client profile.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login?redirect=%2Fwishlist" className="orve-btn orve-btn-primary">
              Sign In
            </Link>
            <Link to="/register?redirect=%2Fwishlist" className="orve-btn orve-btn-accent">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orve-container" style={{ paddingBlock: '3rem 4rem' }}>
      <span className="orve-eyebrow">Curated Edit</span>
      <SplitText
        text="Saved Wishlist"
        as="h1"
        style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', color: 'var(--orve-navy)', marginBlock: '0.6rem 2rem' }}
      />

      {loading ? (
        <div className="orve-skeleton" style={{ height: '240px' }} />
      ) : items.length === 0 ? (
        <div
          style={{
            padding: '4rem 1.5rem',
            textAlign: 'center',
            backgroundColor: 'var(--orve-cream-soft)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <h2 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>Your wishlist is currently empty.</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Bookmark runway silhouettes while exploring to keep your personal edit close.
          </p>
          <Link to="/shop" className="orve-btn orve-btn-primary">
            Browse Collection
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {items.map((item) => (
            <article
              key={item.productId || item.id}
              style={{
                border: '1px solid var(--border-hairline)',
                backgroundColor: 'var(--orve-cream-soft)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Link
                to={`/product/${item.slug || item.productId || item.id}`}
                style={{ aspectRatio: '3 / 4', overflow: 'hidden', display: 'block' }}
              >
                <img
                  src={item.imageUrl || '/images/hero-runway.jpg'}
                  alt={item.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Link>
              <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1 }}>
                <small style={{ letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  {item.categoryName}
                </small>
                <Link to={`/product/${item.slug || item.productId || item.id}`}>
                  <h3 style={{ fontSize: '1.3rem', color: 'var(--orve-navy)' }}>{item.name}</h3>
                </Link>
                <strong>{formatPrice(item.price)}</strong>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
                  <button
                    type="button"
                    className="orve-btn orve-btn-primary"
                    style={{ flex: 1, paddingInline: '0.8rem' }}
                    onClick={() => handleMoveToBag(item)}
                    disabled={item.stock < 1}
                  >
                    <ShoppingBagOutlinedIcon fontSize="small" />
                    {item.stock < 1 ? 'Sold Out' : 'Move to Bag'}
                  </button>
                  <button
                    type="button"
                    className="orve-btn orve-btn-outline"
                    style={{ paddingInline: '0.75rem' }}
                    onClick={() => dispatch(toggleWishlist(item))}
                    aria-label={`Remove ${item.name} from wishlist`}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
