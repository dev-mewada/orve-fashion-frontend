import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { logoutUser, updateProfile } from '../redux/authSlice';
import { clearCartLocal } from '../redux/cartSlice';
import { clearWishlistLocal } from '../redux/wishlistSlice';
import { addressApi } from '../services/endpoints';
import { addToast } from '../redux/uiSlice';
import SplitText from '../components/SplitText';
import './AccountOrders.css';

const EMPTY_FORM = {
  label: 'Home',
  recipientName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
  isDefault: false,
};

export default function AccountPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [addrForm, setAddrForm] = useState(EMPTY_FORM);
  const [savingAddr, setSavingAddr] = useState(false);

  const loadAddresses = async () => {
    try {
      const data = await addressApi.list();
      setAddresses(data.addresses || []);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    const res = await dispatch(updateProfile(profile));
    setSavingProfile(false);
    if (updateProfile.fulfilled.match(res)) {
      dispatch(addToast({ message: 'Profile updated.', type: 'success' }));
    } else {
      dispatch(addToast({ message: res.payload || 'Update failed.', type: 'error' }));
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      if (editingId) {
        await addressApi.update(editingId, addrForm);
        dispatch(addToast({ message: 'Address updated.', type: 'success' }));
      } else {
        await addressApi.create(addrForm);
        dispatch(addToast({ message: 'Address added.', type: 'success' }));
      }
      setEditingId(null);
      setAddrForm(EMPTY_FORM);
      await loadAddresses();
    } catch (err) {
      dispatch(addToast({ message: err.message || 'Unable to save address.', type: 'error' }));
    } finally {
      setSavingAddr(false);
    }
  };

  const handleEditAddress = (addr) => {
    setEditingId(addr.id);
    setAddrForm({
      label: addr.label,
      recipientName: addr.recipient_name,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postal_code,
      country: addr.country,
      isDefault: Boolean(addr.is_default),
    });
  };

  const handleDeleteAddress = async (id) => {
    try {
      await addressApi.remove(id);
      dispatch(addToast({ message: 'Address deleted.', type: 'info' }));
      await loadAddresses();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(clearCartLocal());
    dispatch(clearWishlistLocal());
    dispatch(addToast({ message: 'You have signed out.', type: 'info' }));
    navigate('/');
  };

  return (
    <div className="orve-container orve-account">
      <div className="orve-account__head">
        <div>
          <span className="orve-eyebrow">Client Profile</span>
          <SplitText text={`Welcome, ${user?.name || ''}`} as="h1" className="orve-account__title" />
        </div>
        <div className="orve-account__head-actions">
          <Link to="/orders" className="orve-btn orve-btn-primary">
            My Orders
          </Link>
          <Link to="/wishlist" className="orve-btn orve-btn-outline">
            Wishlist
          </Link>
          <button type="button" className="orve-btn orve-btn-outline" onClick={handleLogout}>
            <LogoutIcon fontSize="small" /> Logout
          </button>
        </div>
      </div>

      <div className="orve-account__grid">
        {/* Profile Form */}
        <section className="orve-panel">
          <h2>Personal Details</h2>
          <form onSubmit={handleProfileSave}>
            <div className="orve-field">
              <label htmlFor="acc-email" className="orve-label">Email</label>
              <input id="acc-email" className="orve-input" value={user?.email || ''} disabled />
            </div>
            <div className="orve-field">
              <label htmlFor="acc-name" className="orve-label">Full Name</label>
              <input
                id="acc-name"
                className="orve-input"
                required
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="orve-field">
              <label htmlFor="acc-phone" className="orve-label">Phone</label>
              <input
                id="acc-phone"
                className="orve-input"
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <button type="submit" className="orve-btn orve-btn-primary" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        {/* Address Book */}
        <section className="orve-panel">
          <h2>Shipping Address Book</h2>
          {addresses.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No saved shipping addresses yet.</p>
          ) : (
            <div className="orve-addr-list">
              {addresses.map((addr) => (
                <div key={addr.id} className="orve-addr-item">
                  <div>
                    <strong>
                      {addr.label} {addr.is_default ? '· Default' : ''}
                    </strong>
                    <p>
                      {addr.recipient_name} — {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state}{' '}
                      {addr.postal_code}, {addr.country}
                    </p>
                    <small>{addr.phone}</small>
                  </div>
                  <div className="orve-addr-item__btns">
                    <button
                      type="button"
                      onClick={() => handleEditAddress(addr)}
                      aria-label={`Edit ${addr.label}`}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label={`Delete ${addr.label}`}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h3 style={{ fontSize: '1.35rem', color: 'var(--orve-navy)', marginBlock: '1.75rem 1rem' }}>
            {editingId ? 'Edit Address' : 'Add New Address'}
          </h3>
          <form onSubmit={handleSaveAddress}>
            <div className="orve-form-row">
              <div className="orve-field">
                <label htmlFor="book-label" className="orve-label">Label</label>
                <input
                  id="book-label"
                  className="orve-input"
                  required
                  value={addrForm.label}
                  onChange={(e) => setAddrForm((a) => ({ ...a, label: e.target.value }))}
                />
              </div>
              <div className="orve-field">
                <label htmlFor="book-recipient" className="orve-label">Recipient</label>
                <input
                  id="book-recipient"
                  className="orve-input"
                  required
                  value={addrForm.recipientName}
                  onChange={(e) => setAddrForm((a) => ({ ...a, recipientName: e.target.value }))}
                />
              </div>
            </div>
            <div className="orve-form-row">
              <div className="orve-field">
                <label htmlFor="book-phone" className="orve-label">Phone</label>
                <input
                  id="book-phone"
                  className="orve-input"
                  required
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm((a) => ({ ...a, phone: e.target.value }))}
                />
              </div>
              <div className="orve-field">
                <label htmlFor="book-country" className="orve-label">Country</label>
                <input
                  id="book-country"
                  className="orve-input"
                  required
                  value={addrForm.country}
                  onChange={(e) => setAddrForm((a) => ({ ...a, country: e.target.value }))}
                />
              </div>
            </div>
            <div className="orve-field">
              <label htmlFor="book-line1" className="orve-label">Street Address</label>
              <input
                id="book-line1"
                className="orve-input"
                required
                value={addrForm.line1}
                onChange={(e) => setAddrForm((a) => ({ ...a, line1: e.target.value }))}
              />
            </div>
            <div className="orve-form-row-3">
              <div className="orve-field">
                <label htmlFor="book-city" className="orve-label">City</label>
                <input
                  id="book-city"
                  className="orve-input"
                  required
                  value={addrForm.city}
                  onChange={(e) => setAddrForm((a) => ({ ...a, city: e.target.value }))}
                />
              </div>
              <div className="orve-field">
                <label htmlFor="book-state" className="orve-label">State</label>
                <input
                  id="book-state"
                  className="orve-input"
                  required
                  value={addrForm.state}
                  onChange={(e) => setAddrForm((a) => ({ ...a, state: e.target.value }))}
                />
              </div>
              <div className="orve-field">
                <label htmlFor="book-zip" className="orve-label">Postal Code</label>
                <input
                  id="book-zip"
                  className="orve-input"
                  required
                  value={addrForm.postalCode}
                  onChange={(e) => setAddrForm((a) => ({ ...a, postalCode: e.target.value }))}
                />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                type="checkbox"
                checked={addrForm.isDefault}
                onChange={(e) => setAddrForm((a) => ({ ...a, isDefault: e.target.checked }))}
              />
              <span>Set as default shipping address</span>
            </label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="orve-btn orve-btn-primary" disabled={savingAddr}>
                {savingAddr ? 'Saving...' : editingId ? 'Update Address' : 'Add Address'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="orve-btn orve-btn-outline"
                  onClick={() => {
                    setEditingId(null);
                    setAddrForm(EMPTY_FORM);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
