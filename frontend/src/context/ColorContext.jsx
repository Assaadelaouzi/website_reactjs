import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_LIGHT_COLORS, DEFAULT_DARK_COLORS } from '../constants/colors';

const ColorContext = createContext();

export const ColorProvider = ({ children }) => {
  const [lightColors, setLightColors] = useState(() => {
    const savedLightColors = localStorage.getItem('alphavest-light-colors');
    return savedLightColors ? JSON.parse(savedLightColors) : DEFAULT_LIGHT_COLORS;
  });
  const [darkColors, setDarkColors] = useState(() => {
    const savedDarkColors = localStorage.getItem('alphavest-dark-colors');
    return savedDarkColors ? JSON.parse(savedDarkColors) : DEFAULT_DARK_COLORS;
  });

  const applyColors = (light, dark) => {
    const root = document.documentElement;

    // Apply light mode colors
    Object.entries(light).forEach(([key, value]) => {
      root.style.setProperty(`--light-${key}`, value);
    });

    // Apply dark mode colors
    Object.entries(dark).forEach(([key, value]) => {
      root.style.setProperty(`--dark-${key}`, value);
    });
  };

  // Apply colors to DOM on mount and color changes
  useEffect(() => {
    applyColors(lightColors, darkColors);
  }, [lightColors, darkColors]);

  const updateLightColors = (colors) => {
    setLightColors(colors);
    localStorage.setItem('alphavest-light-colors', JSON.stringify(colors));
    applyColors(colors, darkColors);
  };

  const updateDarkColors = (colors) => {
    setDarkColors(colors);
    localStorage.setItem('alphavest-dark-colors', JSON.stringify(colors));
    applyColors(lightColors, colors);
  };

  const resetColors = () => {
    setLightColors(DEFAULT_LIGHT_COLORS);
    setDarkColors(DEFAULT_DARK_COLORS);
    localStorage.removeItem('alphavest-light-colors');
    localStorage.removeItem('alphavest-dark-colors');
    applyColors(DEFAULT_LIGHT_COLORS, DEFAULT_DARK_COLORS);
  };

  return (
    <ColorContext.Provider value={{ lightColors, darkColors, updateLightColors, updateDarkColors, resetColors }}>
      {children}
    </ColorContext.Provider>
  );
};

export const useColors = () => {
  const context = useContext(ColorContext);
  if (!context) {
    throw new Error('useColors must be used within ColorProvider');
  }
  return context;
};
