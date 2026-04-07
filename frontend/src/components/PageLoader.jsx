import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import logoDark from '../assets/Logo-Dark.png';
import logoLight from '../assets/Logo-Light.png';

export default function PageLoader() {
  const { theme } = useTheme();
  // Logo changes based on the theme context
  const logo = theme === 'dark' ? logoDark : logoLight;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-main backdrop-blur-xl transition-colors duration-300">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-10"
      >
        {/* Animated Logo Container */}
        <div className="relative">
          <motion.img
            src={logo}
            alt="Alphavest"
            className="w-48 md:w-60 h-auto relative z-10"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Subtle Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[200%] bg-brand-blue/5 blur-[40px] rounded-full z-0 pointer-events-none"></div>
        </div>

        {/* Elegant Dot Spinner */}
        <div className="flex items-center gap-2.5">
          <motion.div 
            className="w-2.5 h-2.5 rounded-full bg-brand-blue shadow-[0_0_8px_rgba(0,174,239,0.5)]"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0, ease: "easeInOut" }}
          />
          <motion.div 
            className="w-2.5 h-2.5 rounded-full bg-brand-secondary shadow-[0_0_8px_rgba(113,209,209,0.5)]"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.15, ease: "easeInOut" }}
          />
          <motion.div 
            className="w-2.5 h-2.5 rounded-full bg-brand-blue shadow-[0_0_8px_rgba(0,174,239,0.5)]"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.3, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </div>
  );
}
