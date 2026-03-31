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

const AppContent = () => {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen transition-all duration-500 bg-main text-main">
      <Navbar />
      
      <Hero />

      <main className="container pb-20">
        {/* Statistics Section */}
        <section className="mb-20">
          <StatsGrid />
        </section>

        {/* Analytics & Distribution Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20">
          <div className="lg:col-span-8">
            <ChartAnalytics />
          </div>
          <div className="lg:col-span-4">
            <AssetsAllocation />
          </div>
        </section>

        {/* Informational Section */}
        <section className="max-w-4xl mx-auto p-12 rounded-3xl border border-primary/10 glass-card mb-20">
          <span className="text-3xl font-black mb-6 outfit-font uppercase tracking-widest">Performance & Transparence</span>
          <p className="text-lg mb-6 opacity-80 leading-relaxed">
            Notre moteur de gestion d'actifs repose sur des données en temps réel et une architecture sécurisée.
            Chaque composant que vous voyez est synchronisé avec les standards institutionnels les plus élevés.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 rounded-2xl bg-primary/5">
              <span className="font-bold mb-2">Architecture Réactive</span>
              <p className="text-sm opacity-70">Basculement fluide entre le mode clair et sombre avec conservation du contraste.</p>
            </div>
            <div className="p-6 rounded-2xl bg-primary/5">
              <span className="font-bold mb-2">Données Sécurisées</span>
              <p className="text-sm opacity-70">Chaque indicateur de performance est validé par nos systèmes de risque.</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <ColorProvider>
        <AppContent />
      </ColorProvider>
    </ThemeProvider>
  );
};

export default App;
