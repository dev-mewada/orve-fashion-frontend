import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { removeToast } from '../redux/uiSlice';
import './ToastStack.css';

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), toast.duration || 3800);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  const Icon =
    toast.type === 'success'
      ? CheckCircleOutlineIcon
      : toast.type === 'error'
      ? ErrorOutlineIcon
      : InfoOutlinedIcon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.96 }}
      transition={{ duration: 0.25 }}
      className={`orve-toast orve-toast--${toast.type}`}
      role="status"
      aria-live="polite"
    >
      <Icon fontSize="small" className="orve-toast__icon" />
      <span className="orve-toast__msg">{toast.message}</span>
      <button
        type="button"
        className="orve-toast__close"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <CloseIcon fontSize="small" />
      </button>
    </motion.div>
  );
}

export default function ToastStack() {
  const dispatch = useDispatch();
  const toasts = useSelector((state) => state.ui.toasts);

  return (
    <div className="orve-toast-stack" aria-label="Notifications">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onDismiss={(id) => dispatch(removeToast(id))}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
