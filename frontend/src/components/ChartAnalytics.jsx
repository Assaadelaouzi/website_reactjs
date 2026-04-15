import React from 'react';
import Chart from 'react-apexcharts';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const ChartAnalytics = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const options = {
    chart: {
      id: 'performance-chart',
      toolbar: { show: false },
      background: 'transparent',
      animations: { enabled: true },
    },
    colors: ['#00AEEF'],
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.45,
        opacityTo: 0.05,
        stops: [20, 100, 100],
      },
    },
    dataLabels: { enabled: false },
    grid: {
      borderColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
      strokeDashArray: 4,
    },
    xaxis: {
      categories: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
      labels: {
        style: { colors: isDark ? '#94A3B8' : '#475569', fontFamily: 'Inter' },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: isDark ? '#94A3B8' : '#475569', fontFamily: 'Inter' },
        formatter: (val) => `${val}k MAD`,
      },
    },
    tooltip: {
      theme: isDark ? 'dark' : 'light',
      x: { show: true },
      y: { formatter: (val) => `${val.toLocaleString()} MAD` },
    },
  };

  const series = [
    {
      name: 'Valeur du Portefeuille',
      data: [30, 40, 35, 50, 49, 60, 70, 91, 125, 110, 140, 160],
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="glass-card p-6"
    >
      <div className="flex justify-between items-center mb-6">
        <div>
          <span className="text-xl font-extrabold outfit-font mb-1 uppercase tracking-tight">Performance du Fonds</span>
          <p className="text-sm opacity-80 font-medium tracking-wide">Croissance Historique de la VNI (Depuis le Début de l'Année)</p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-white/20 dark:bg-black/20 rounded-md text-xs font-bold border border-white/30 dark:border-black/30 backdrop-blur-sm">Mensuel</span>
        </div>
      </div>
      <div className="h-[350px]">
        <Chart options={options} series={series} type="area" height="100%" />
      </div>
    </motion.div>
  );
};

export default ChartAnalytics;
