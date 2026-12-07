import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AddIcon from '@mui/icons-material/Add';
import { addressApi, orderApi } from '../services/endpoints';
import { loadCart } from '../redux/cartSlice';
import { addToast } from '../redux/uiSlice';
import {
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../utils/formatters';
import SplitText from '../components/SplitText';
import './CartCheckout.css';

const EMPTY_ADDR = {
  label: 'Home',
  recipientName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
  isDefault: true,
};

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const { items, subtotal } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    ...EMPTY_ADDR,
    recipientName: user?.name || '',
    phone: user?.phone || '',
  });
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [loadingAddr, setLoadingAddr] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingAddr(true);
      try {
        const data = await addressApi.list();
        if (!active) return;
        const list = data.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.is_default) || list[0];
          setSelectedAddressId(def.id);
          setShowNewAddress(false);
        } else {
          setShowNewAddress(true);
        }
      } catch (err) {
        if (active) setShowNewAddress(true);
      } finally {
        if (active) setLoadingAddr(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const shippingFee =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = Number((subtotal + shippingFee).toFixed(2));

  const handleSaveNewAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await addressApi.create(newAddress);
      const created = res.address;
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created.id);
      setShowNewAddress(false);
      setNewAddress(EMPTY_ADDR);
      dispatch(addToast({ message: 'Shipping address saved.', type: 'success' }));
    } catch (err) {
      dispatch(addToast({ message: err.message || 'Could not save address.', type: 'error' }));
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (placing || items.length === 0) return;

    if (!selectedAddressId && !showNewAddress) {
      dispatch(addToast({ message: 'Please select or add a shipping address.', type: 'error' }));
      return;
    }

    setPlacing(true);
    try {
      let addressIdToUse = selectedAddressId;

      if (showNewAddress && !selectedAddressId) {
        const addrRes = await addressApi.create(newAddress);
        addressIdToUse = addrRes.address.id;
      }

      const res = await orderApi.create({
        addressId: addressIdToUse,
        paymentMethod: 'cod',
        notes: notes.trim() || undefined,
      });

      setConfirmedOrder(res.order);
      await dispatch(loadCart());
      dispatch(addToast({ message: `Order ${res.order.orderNumber} placed.`, type: 'success' }));
    } catch (err) {
      dispatch(addToast({ message: err.message || 'Unable to place order.', type: 'error' }));
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="orve-container orve-checkout-confirm">
        <CheckCircleOutlineIcon style={{ fontSize: '3.2rem', color: 'var(--orve-orange)' }} />
        <span className="orve-eyebrow" style={{ marginTop: '0.75rem' }}>
          Order Confirmed
        </span>
        <h1>Thank You, {confirmedOrder.shippingAddress.recipientName}.</h1>
        <p>
          Order <strong>{confirmedOrder.orderNumber}</strong> has been recorded with{' '}
          <strong>Cash on Delivery</strong> and atelier stock has been reserved.
        </p>
        <div className="orve-checkout-confirm__box">
          <div>
            <span>Order Total</span>
            <strong>{formatPrice(confirmedOrder.totalAmount)}</strong>
          </div>
          <div>
            <span>Payment Method</span>
            <strong>Cash on Delivery</strong>
          </div>
          <div>
            <span>Status</span>
            <strong style={{ textTransform: 'capitalize' }}>{confirmedOrder.status}</strong>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to={`/orders/${confirmedOrder.id}`} className="orve-btn orve-btn-primary">
            View Order Details
          </Link>
          <Link to="/orders" className="orve-btn orve-btn-outline">
            My Orders
          </Link>
          <Link to="/shop" className="orve-btn orve-btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="orve-container" style={{ paddingBlock: '4.5rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--orve-navy)' }}>Nothing to Checkout</h1>
        <p style={{ color: 'var(--text-muted)', marginBlock: '0.8rem 1.5rem' }}>
          Add garments or accessories to your bag before proceeding to checkout.
        </p>
        <Link to="/shop" className="orve-btn orve-btn-primary">
          Explore Runway Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="orve-container orve-bag">
      <span className="orve-eyebrow">Final Step</span>
      <SplitText text="Checkout" as="h1" className="orve-bag__title" />

      <div className="orve-bag__grid">
        <div className="orve-checkout-steps">
          <section className="orve-checkout-panel">
            <div className="orve-checkout-panel__head">
              <h2>1. Shipping Destination</h2>
              {addresses.length > 0 && (
                <button
                  type="button"
                  className="orve-btn orve-btn-outline"
                  onClick={() => {
                    setShowNewAddress(!showNewAddress);
                    if (!showNewAddress) setSelectedAddressId(null);
                  }}
                >
                  <AddIcon fontSize="small" />
                  {showNewAddress ? 'Use Saved Address' : 'New Address'}
                </button>
              )}
            </div>

            {loadingAddr ? (
              <div className="orve-skeleton" style={{ height: '120px' }} />
            ) : !showNewAddress && addresses.length > 0 ? (
              <div className="orve-address-cards">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`orve-address-card ${
                      selectedAddressId === addr.id ? 'is-selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="shippingAddress"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                    />
                    <div>
                      <strong>
                        {addr.label} — {addr.recipient_name}
                      </strong>
                      <p>
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state}{' '}
                        {addr.postal_code}, {addr.country}
                      </p>
                      <small>{addr.phone}</small>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <form onSubmit={handleSaveNewAddress} className="orve-address-form">
                <div className="orve-form-row">
                  <div className="orve-field">
                    <label htmlFor="addr-label" className="orve-label">Label</label>
                    <input
                      id="addr-label"
                      className="orve-input"
                      value={newAddress.label}
                      onChange={(e) => setNewAddress((a) => ({ ...a, label: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="orve-field">
                    <label htmlFor="addr-name" className="orve-label">Recipient Name</label>
                    <input
                      id="addr-name"
                      className="orve-input"
                      value={newAddress.recipientName}
                      onChange={(e) => setNewAddress((a) => ({ ...a, recipientName: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="orve-form-row">
                  <div className="orve-field">
                    <label htmlFor="addr-phone" className="orve-label">Phone</label>
                    <input
                      id="addr-phone"
                      className="orve-input"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress((a) => ({ ...a, phone: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="orve-field">
                    <label htmlFor="addr-country" className="orve-label">Country</label>
                    <input
                      id="addr-country"
                      className="orve-input"
                      value={newAddress.country}
                      onChange={(e) => setNewAddress((a) => ({ ...a, country: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="orve-field">
                  <label htmlFor="addr-line1" className="orve-label">Address Line 1</label>
                  <input
                    id="addr-line1"
                    className="orve-input"
                    value={newAddress.line1}
                    onChange={(e) => setNewAddress((a) => ({ ...a, line1: e.target.value }))}
                    required
                  />
                </div>
                <div className="orve-field">
                  <label htmlFor="addr-line2" className="orve-label">Apartment / Suite (Optional)</label>
                  <input
                    id="addr-line2"
                    className="orve-input"
                    value={newAddress.line2}
                    onChange={(e) => setNewAddress((a) => ({ ...a, line2: e.target.value }))}
                  />
                </div>
                <div className="orve-form-row-3">
                  <div className="orve-field">
                    <label htmlFor="addr-city" className="orve-label">City</label>
                    <input
                      id="addr-city"
                      className="orve-input"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress((a) => ({ ...a, city: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="orve-field">
                    <label htmlFor="addr-state" className="orve-label">State</label>
                    <input
                      id="addr-state"
                      className="orve-input"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress((a) => ({ ...a, state: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="orve-field">
                    <label htmlFor="addr-zip" className="orve-label">Postal Code</label>
                    <input
                      id="addr-zip"
                      className="orve-input"
                      value={newAddress.postalCode}
                      onChange={(e) => setNewAddress((a) => ({ ...a, postalCode: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                {addresses.length > 0 && (
                  <button type="submit" className="orve-btn orve-btn-outline">
                    Save Address to Book
                  </button>
                )}
              </form>
            )}
          </section>

          <section className="orve-checkout-panel">
            <h2>2. Payment Method</h2>
            <div className="orve-cod-card">
              <LocalShippingOutlinedIcon style={{ color: 'var(--orve-orange)' }} />
              <div>
                <strong>Cash on Delivery (COD)</strong>
                <p>Pay in cash or courier terminal upon delivery of your ORVÉ garment parcel.</p>
              </div>
            </div>

            <div className="orve-field" style={{ marginTop: '1.25rem' }}>
              <label htmlFor="order-notes" className="orve-label">
                Courier Instructions (Optional)
              </label>
              <textarea
                id="order-notes"
                className="orve-textarea"
                placeholder="Gate code, preferred delivery hours, or garment care note..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </section>
        </div>

        <aside className="orve-bag__summary">
          <h2>Order Review</h2>
          <div className="orve-checkout-mini-list">
            {items.map((item) => (
              <div key={item.id} className="orve-checkout-mini-item">
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.selectedSize} / {item.selectedColor} × {item.quantity}
                  </small>
                </div>
                <span>{formatPrice(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="orve-bag__summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="orve-bag__summary-row">
            <span>Shipping</span>
            <span>{shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}</span>
          </div>
          <div className="orve-bag__summary-row is-total">
            <span>Total Due on Delivery</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <button
            type="button"
            className="orve-btn orve-btn-accent"
            style={{ width: '100%' }}
            onClick={handlePlaceOrder}
            disabled={placing}
          >
            {placing ? 'Placing Order...' : 'Place COD Order'}
          </button>
        </aside>
      </div>
    </div>
  );
}
