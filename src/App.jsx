import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import StatsGrid from './components/StatsGrid';
import ChartAnalytics from './components/ChartAnalytics';
import AssetsAllocation from './components/AssetsAllocation';
import Footer from './components/Footer';
import { motion } from 'framer-motion';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ColorProvider } from './context/ColorContext';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/about";
import NotFound from "./pages/NotFound";

const AppContent = () => {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen transition-all duration-500 bg-main text-main">
      <Navbar />
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <ColorProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </ColorProvider>
    </ThemeProvider>
  );
};

export default App;
