import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AnnouncementStrip from '../components/AnnouncementStrip';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastStack from '../components/ToastStack';
import AuthRequiredModal from '../components/AuthRequiredModal';
import { useReducedMotion } from '../hooks/useMotionPreferences';

export default function CustomerLayout() {
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AnnouncementStrip />
      <Navbar />
      <main style={{ flex: 1 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <AuthRequiredModal />
      <ToastStack />
    </div>
  );
}
