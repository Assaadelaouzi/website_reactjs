import React from 'react';
import { motion } from 'framer-motion';

export function Slide({ delay = 0, direction = 'up', offset = 50, className = "", children }) {
  const getVariants = () => {
    switch (direction) {
      case 'up': return { hidden: { opacity: 0, y: offset }, visible: { opacity: 1, y: 0 } };
      case 'down': return { hidden: { opacity: 0, y: -offset }, visible: { opacity: 1, y: 0 } };
      case 'left': return { hidden: { opacity: 0, x: offset }, visible: { opacity: 1, x: 0 } };
      case 'right': return { hidden: { opacity: 0, x: -offset }, visible: { opacity: 1, x: 0 } };
      default: return { hidden: { opacity: 0, y: offset }, visible: { opacity: 1, y: 0 } };
    }
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      variants={getVariants()}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default Slide;