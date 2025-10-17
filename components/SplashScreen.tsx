'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

const splashVariants = {
  initial: {
    opacity: 1,
  },
  exit: {
    y: '-100vh',
    transition: { ease: [0.76, 0, 0.24, 1] as const, duration: 1, delay: 1.5 },
  },
};

const textGroupVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.8,
      delayChildren: 0.2,
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.5,
      ease: 'easeOut' as const,
    },
  },
};

const textLineVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.8, ease: [0.6, 0.01, 0.05, 0.95] as const } 
  },
};

const logoVariants = {
  hidden: { opacity: 0, scale: 0.6, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      delay: 0.4,
      duration: 0.8,
      ease: [0.6, 0.01, 0.05, 0.95] as const,
    },
  },
};

export default function SplashScreen() {
  const [showText, setShowText] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowText(false);
    }, 3000); // Time until text starts fading out

    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #111827 0%, #1F2937 50%, #374151 100%)',
      }}
      variants={splashVariants}
      initial="initial"
      exit="exit"
    >
      <div className="relative flex items-center justify-center w-full h-64 text-white">
        <AnimatePresence mode="wait">
          {showText ? (
            <motion.div
              key="text-group"
              className="absolute text-center space-y-2"
              variants={textGroupVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <motion.h1 
                className="text-5xl md:text-6xl font-serif italic text-gray-300" 
                style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}
                variants={textLineVariants}
              >
                Authentic Flavors,
              </motion.h1>
              <motion.h1 
                className="text-5xl md:text-6xl font-serif italic text-gray-300" 
                style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}
                variants={textLineVariants}
              >
                Delivered.
              </motion.h1>
            </motion.div>
          ) : (
            <motion.div
              key="logo"
              className="absolute"
              variants={logoVariants}
              initial="hidden"
              animate="visible"
            >
              <div className="w-32 h-32 bg-white/10 border border-white/20 rounded-2xl shadow-2xl backdrop-blur-sm"></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
