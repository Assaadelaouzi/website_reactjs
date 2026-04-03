import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Settings, X, RotateCcw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useColors } from '../context/ColorContext';

const ColorCustomizer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = useTheme();
  const { lightColors, darkColors, updateLightColors, updateDarkColors, resetColors } = useColors();
  
  const currentColors = theme === 'dark' ? darkColors : lightColors;
  const colorKeys = ['primary', 'secondary', 'accent', 'background', 'card', 'text', 'textSecondary', 'textMuted'];

  const handleColorChange = (key, value) => {
    if (theme === 'dark') {
      updateDarkColors({ ...darkColors, [key]: value });
    } else {
      updateLightColors({ ...lightColors, [key]: value });
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-blue-primary to-blue-secondary text-white shadow-lg shadow-blue-primary/40 hover:shadow-blue-primary/60 transition-shadow flex items-center justify-center"
        title="Personnaliser les couleurs"
      >
        <Settings size={24} />
      </motion.button>

      {/* Customizer Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ opacity: 0, x: 400 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 400 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed right-0 top-0 h-full w-96 bg-white dark:bg-navy-bg shadow-2xl z-50 overflow-y-auto rounded-l-2xl"
            >
              {/* Header */}
              <div className="sticky top-0 bg-gradient-to-r from-blue-primary to-blue-secondary p-6 text-white rounded-tl-2xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Personnaliser les Couleurs</h2>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                <p className="text-sm text-blue-accent mt-2">Mode: {theme === 'dark' ? 'Sombre' : 'Clair'}</p>
              </div>

              {/* Color Controls */}
              <div className="p-6 space-y-5">
                {colorKeys.map((key) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2"
                  >
                    <label className="block text-sm font-semibold text-gray-900 dark:text-white capitalize">
                      {key === 'textSecondary' ? 'Texte Secondaire' :
                       key === 'textMuted' ? 'Texte Assourdi' :
                       key === 'primary' ? 'Primaire' :
                       key === 'secondary' ? 'Secondaire' :
                       key === 'background' ? 'Arrière-plan' :
                       key === 'text' ? 'Texte' :
                       key === 'card' ? 'Carte' :
                       key === 'accent' ? 'Accent' : key}
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={currentColors[key]}
                        onChange={(e) => handleColorChange(key, e.target.value)}
                        className="w-16 h-10 rounded-lg cursor-pointer border-2 border-gray-200 dark:border-navy-light"
                      />
                      <input
                        type="text"
                        value={currentColors[key]}
                        onChange={(e) => handleColorChange(key, e.target.value)}
                        className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-navy-light bg-white dark:bg-navy-card text-gray-900 dark:text-white font-mono"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Reset Button */}
              <motion.div className="sticky bottom-0 bg-gradient-to-t from-gray-50 to-transparent dark:from-navy-card dark:to-transparent p-6 border-t border-gray-200 dark:border-blue-primary/20">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={resetColors}
                  className="w-full py-3 rounded-lg bg-red-500 hover:bg-red-600 text-white font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <RotateCcw size={18} /> Réinitialiser les Couleurs
                </motion.button>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default ColorCustomizer;
