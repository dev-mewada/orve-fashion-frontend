import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useMotionPreferences';

export default function LogoLoader({ onComplete }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('orve_intro_played');
  });

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return undefined;
    }

    const duration = prefersReduced ? 250 : 1250;
    const timer = setTimeout(() => {
      sessionStorage.setItem('orve_intro_played', '1');
      setVisible(false);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [visible, prefersReduced, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.98 }}
          transition={{ duration: prefersReduced ? 0.15 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            backgroundColor: '#102C50',
            color: '#F3EBDD',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            pointerEvents: 'auto',
          }}
          aria-label="ORVÉ loading"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, letterSpacing: '0.42em' }}
            animate={{ opacity: 1, letterSpacing: '0.26em' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.8rem, 7vw, 5.2rem)',
              fontWeight: 600,
            }}
          >
            ORVÉ
          </motion.div>
          <motion.div
            initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: '140px',
              height: '2px',
              backgroundColor: '#EF713C',
              transformOrigin: 'left center',
            }}
          />
          <span
            style={{
              fontSize: '0.7rem',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'rgba(243, 235, 221, 0.78)',
            }}
          >
            Experimental Digital Runway
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
