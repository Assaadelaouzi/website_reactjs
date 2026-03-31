import React from 'react';
import { motion } from 'framer-motion';
import { Menu, X, Landmark, Shield, TrendingUp, Users, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { theme, toggleTheme } = useTheme();

  const navLinks = [
    { name: 'Fonds', href: '#funds', icon: Landmark },
    { name: 'Analyses', href: '#insights', icon: TrendingUp },
    { name: 'Institutionnel', href: '#institutional', icon: Shield },
    { name: 'À Propos', href: '#about', icon: Users },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-20 flex items-center bg-main/80 backdrop-blur-md border-b border-white/5 transition-all duration-300">
      <div className="container flex justify-between items-center">
        {/* Logo */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}  
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className={`w-8 h-8 rounded flex items-center justify-center font-bold ${theme === 'dark' ? 'bg-white text-navy' : 'bg-navy text-white'}`} style={{ backgroundColor: 'var(--color-text)', color: 'var(--color-background)' }}>
            A
          </div>
          <span className="text-xl font-extrabold outfit-font tracking-tight" style={{ color: 'var(--color-text)' }}>
            ALPHA<span className="opacity-70">VEST</span>
          </span>
        </motion.div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link, idx) => (
            <motion.a
              key={link.name}
              href={link.href}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="text-sm font-bold uppercase tracking-wider transition-all hover:opacity-60"
              style={{ color: 'var(--color-text)' }}
            >
              {link.name}
            </motion.a>
          ))}
          
          {/* Theme Toggle Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={toggleTheme}
            className="p-2 rounded-full border border-primary/20 transition-all hover:bg-primary/5"
            style={{ color: 'var(--color-text)', borderColor: 'var(--color-text)' }}
            title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </motion.button>
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-4">
           <button onClick={toggleTheme} style={{ color: 'var(--color-text)' }}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setIsOpen(!isOpen)} style={{ color: 'var(--color-text)' }}>
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-20 left-0 right-0 p-6 flex flex-col gap-4 md:hidden shadow-2xl"
          style={{ backgroundColor: 'var(--color-background)', borderBottom: '1px solid var(--color-text)' }}
        >
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              className="text-lg font-bold uppercase tracking-wide hover:opacity-70 transition-all"
              style={{ color: 'var(--color-text)' }}
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </a>
          ))}
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;
