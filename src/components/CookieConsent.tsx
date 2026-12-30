import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';

const COOKIE_KEY = 'edu-zambia-cookies-accepted';

export const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem(COOKIE_KEY);
    if (!accepted) {
      // Auto-accept after showing brief notice
      setVisible(true);
      const timer = setTimeout(() => {
        localStorage.setItem(COOKIE_KEY, new Date().toISOString());
        setVisible(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(COOKIE_KEY, new Date().toISOString());
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 0.4 }}
            className="fixed bottom-24 inset-x-4 z-30 mx-auto max-w-sm lg:bottom-4"
        >
          <div className="relative overflow-hidden rounded-full border border-border/60 bg-card/95 backdrop-blur pl-4 pr-1.5 py-1.5 shadow-lg flex items-center gap-2">
            <Cookie aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
            <p className="flex-1 min-w-0 text-xs text-muted-foreground leading-snug">Cookies keep you signed in to Synapse.</p>
            <button onClick={dismiss} aria-label="Dismiss cookie notice" className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <X className="w-4 h-4" />
            </button>
            <motion.div aria-hidden="true" initial={{ width: '100%' }} animate={{ width: '0%' }} transition={{ duration: 4, ease: 'linear' }} className="absolute bottom-0 left-0 h-0.5 bg-primary/60" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
