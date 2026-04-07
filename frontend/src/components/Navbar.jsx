import React from 'react';
import { motion } from 'framer-motion';
import { Menu, X, Landmark, Shield, TrendingUp, Users, Sun, Moon, ChevronDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import logoDark from '../assets/Logo-Dark.png';
import logoLight from '../assets/Logo-Light.png';

const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { theme, toggleTheme } = useTheme();

  const navLinks = [
    { name: 'Accueil', href: '/', icon: Shield },
    { name: 'About Us', href: '/about', icon: Users },
    { name: 'Fonds', href: '/fond', icon: Landmark },
    { name: 'VL & Performances', href: '/vl', icon: TrendingUp },
    
    
  ];
  const logo = theme === 'dark' ? logoDark : logoLight;
  const aboutMenu =[
    { name: 'Qui Sommes-Nous ?', href: '/about#about', icon: Users },
    { name: 'Nos Valeurs', href: '/about#values', icon: Users },
    { name: 'Nos Fonds', href: '/about#funds', icon: Users },
    ]


  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-20 flex items-center bg-main/80 backdrop-blur-md border-b border-white/5 transition-all duration-300">
      <div className="container flex justify-between items-center">
        {/* Logo */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}  
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => window.location.href = '/'}
        >
          <img src={logo} alt="Logo" className="w-40" />
        </motion.div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6 lg:gap-8">
          {navLinks.map((link, idx) => (
            <div key={link.name} className="relative group">
              <motion.a
                href={link.href}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="text-sm font-bold uppercase tracking-wider transition-all hover:opacity-60 flex items-center gap-1.5 py-2"
                style={{ color: 'var(--color-text)' }}
              >
                {link.name}
                {link.name === 'About Us' && <ChevronDown size={14} className="group-hover:rotate-180 transition-transform duration-300" />}
              </motion.a>

              {/* Dropdown Menu for About Us */}
              {link.name === 'About Us' && (
                <div className="absolute top-full right-0 lg:-left-4 mt-2 w-64 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform origin-top group-hover:translate-y-0 translate-y-2 z-50">
                  <div 
                    className="backdrop-blur-xl border border-border-light dark:border-border-dark rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] overflow-hidden py-2" 
                    style={{ backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)' }}
                  >
                    {aboutMenu.map((item, id) => (
                      <a 
                        key={id}
                        href={item.href}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-brand-blue/10 transition-colors duration-200"
                        style={{ color: 'var(--color-text)' }}
                      >
                        <item.icon size={16} className="text-brand-blue" />
                        <span className="text-sm font-semibold tracking-wide">{item.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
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
            <div key={link.name} className="flex flex-col">
              <a 
                href={link.href} 
                className="text-lg font-bold uppercase tracking-wide hover:opacity-70 transition-all flex justify-between items-center py-2"
                style={{ color: 'var(--color-text)' }}
                onClick={() => link.name !== 'About Us' && setIsOpen(false)}
              >
                {link.name}
                {link.name === 'About Us' && <ChevronDown size={18} className="text-brand-blue" />}
              </a>
              
              {/* Mobile Dropdown items */}
              {link.name === 'About Us' && (
                <div className="flex flex-col gap-3 mt-2 mb-2 ml-2 pl-4 border-l-2 border-brand-blue/30">
                  {aboutMenu.map((item, id) => (
                     <a 
                       key={id}
                       href={item.href} 
                       className="text-base font-semibold hover:opacity-70 transition-all flex items-center gap-2 py-1"
                       style={{ color: 'var(--color-text)' }}
                       onClick={() => setIsOpen(false)}
                     >
                       <item.icon size={16} className="text-brand-blue" />
                       {item.name}
                     </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;
