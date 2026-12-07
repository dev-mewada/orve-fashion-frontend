import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import CloseIcon from '@mui/icons-material/Close';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { closeAuthRequiredModal } from '../redux/uiSlice';
import './AuthRequiredModal.css';

export default function AuthRequiredModal() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { open, actionType, productName, returnTo } = useSelector((state) => state.ui.authModal);

  const encodedRedirect = encodeURIComponent(returnTo || '/shop');
  const actionLabel =
    actionType === 'wishlist' ? 'save pieces to your wishlist' : 'add pieces to your shopping bag';

  const handleNavigate = (path) => {
    dispatch(closeAuthRequiredModal());
    navigate(`${path}?redirect=${encodedRedirect}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="orve-auth-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="orve-auth-modal-title"
          onClick={() => dispatch(closeAuthRequiredModal())}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24 }}
            className="orve-auth-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="orve-auth-modal__close"
              onClick={() => dispatch(closeAuthRequiredModal())}
              aria-label="Close authentication prompt"
            >
              <CloseIcon fontSize="small" />
            </button>

            <div className="orve-auth-modal__badge">
              <LockOutlinedIcon fontSize="small" />
              <span>Client Membership Required</span>
            </div>

            <h2 id="orve-auth-modal-title" className="orve-auth-modal__title">
              Sign In to Continue
            </h2>

            <p className="orve-auth-modal__copy">
              Please sign in or create a verified ORVÉ client account to {actionLabel}
              {productName ? (
                <>
                  {' '}
                  — <strong>{productName}</strong>
                </>
              ) : null}
              . After verification, we will return you directly to this piece.
            </p>

            <div className="orve-auth-modal__actions">
              <button
                type="button"
                className="orve-btn orve-btn-primary"
                onClick={() => handleNavigate('/login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="orve-btn orve-btn-accent"
                onClick={() => handleNavigate('/register')}
              >
                Create Account
              </button>
            </div>

            <button
              type="button"
              className="orve-auth-modal__dismiss"
              onClick={() => dispatch(closeAuthRequiredModal())}
            >
              Continue Browsing Collection
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
