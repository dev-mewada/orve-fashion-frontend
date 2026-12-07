import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { removeCartItem, updateCartQuantity } from '../redux/cartSlice';
import { addToast } from '../redux/uiSlice';
import {
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../utils/formatters';
import SplitText from '../components/SplitText';
import './CartCheckout.css';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, itemCount, loading } = useSelector((state) => state.cart);
  const { user, initialized } = useSelector((state) => state.auth);

  const shippingFee =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = Number((subtotal + shippingFee).toFixed(2));
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleQtyChange = async (item, nextQty) => {
    if (nextQty < 1) return;
    const res = await dispatch(updateCartQuantity({ itemId: item.id, quantity: nextQty }));
    if (updateCartQuantity.rejected.match(res)) {
      dispatch(addToast({ message: res.payload || 'Cannot update quantity.', type: 'error' }));
    }
  };

  const handleRemove = async (item) => {
    const res = await dispatch(removeCartItem(item.id));
    if (removeCartItem.fulfilled.match(res)) {
      dispatch(addToast({ message: `Removed ${item.name} from bag.`, type: 'info' }));
    }
  };

  if (initialized && !user) {
    return (
      <div className="orve-container orve-bag">
        <span className="orve-eyebrow">Atelier Selection</span>
        <SplitText text="Shopping Bag" as="h1" className="orve-bag__title" />
        <div className="orve-bag__empty">
          <LockOutlinedIcon style={{ fontSize: '2.2rem', color: 'var(--orve-orange)', marginBottom: '0.5rem' }} />
          <h2>Sign in to access your shopping bag.</h2>
          <p>
            Shopping bags and saved reservations are linked exclusively to verified ORVÉ client
            accounts.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login?redirect=%2Fcart" className="orve-btn orve-btn-primary">
              Sign In
            </Link>
            <Link to="/register?redirect=%2Fcart" className="orve-btn orve-btn-accent">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orve-container orve-bag">
      <span className="orve-eyebrow">Atelier Selection</span>
      <SplitText text={`Shopping Bag (${itemCount})`} as="h1" className="orve-bag__title" />

      {loading ? (
        <div className="orve-skeleton" style={{ height: '260px' }} />
      ) : items.length === 0 ? (
        <div className="orve-bag__empty">
          <h2>Your shopping bag is empty.</h2>
          <p>Explore the current ORVÉ runway drops to begin curating your order.</p>
          <Link to="/shop" className="orve-btn orve-btn-primary">
            Explore Runway Shop
          </Link>
        </div>
      ) : (
        <div className="orve-bag__grid">
          <div className="orve-bag__items">
            <div className="orve-bag__shipping-banner">
              {remainingForFree === 0
                ? 'Your order qualifies for complimentary courier shipping.'
                : `Add ${formatPrice(remainingForFree)} more for complimentary courier shipping.`}
            </div>

            {items.map((item) => (
              <article key={item.id} className="orve-bag-item">
                <Link to={`/product/${item.slug || item.productId}`} className="orve-bag-item__media">
                  <img src={item.imageUrl || '/images/hero-runway.jpg'} alt={item.name} />
                </Link>

                <div className="orve-bag-item__info">
                  <div className="orve-bag-item__head">
                    <div>
                      <small>{item.categoryName}</small>
                      <Link to={`/product/${item.slug || item.productId}`}>
                        <h3>{item.name}</h3>
                      </Link>
                    </div>
                    <strong>{formatPrice(item.lineTotal)}</strong>
                  </div>

                  <div className="orve-bag-item__variants">
                    {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                    {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                    <span>Unit: {formatPrice(item.price)}</span>
                  </div>

                  <div className="orve-bag-item__controls">
                    <div className="orve-pdp__qty">
                      <button
                        type="button"
                        onClick={() => handleQtyChange(item, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity for ${item.name}`}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleQtyChange(item, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        aria-label={`Increase quantity for ${item.name}`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="orve-bag-item__remove"
                      onClick={() => handleRemove(item)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className="orve-bag__summary">
            <h2>Order Summary</h2>
            <div className="orve-bag__summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="orve-bag__summary-row">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
            </div>
            <div className="orve-bag__summary-row is-total">
              <span>Estimated Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              type="button"
              className="orve-btn orve-btn-primary"
              style={{ width: '100%' }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
              <ArrowForwardIcon fontSize="small" />
            </button>

            <p className="orve-bag__note">
              Cash on Delivery (COD) supported. Final stock & totals verified at checkout.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
