import React from 'react';
import Chart from 'react-apexcharts';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const AssetsAllocation = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const options = {
    chart: {
      id: 'allocation-donut',
      background: 'transparent',
    },
    labels: ['Actions', 'Revenu Fixe', 'Capital-Investissement', 'Matières Premières', 'Liquidités'],
    colors: ['#00AEEF', '#008DBA', '#38BDF8', '#0C4A6E', '#64748B'],
    stroke: { show: false },
    legend: {
      position: 'bottom',
      labels: { colors: isDark ? '#FFFFFF' : '#1A3668', fontFamily: 'Inter' },
      markers: { radius: 12 },
    },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        donut: {
          size: '75%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Allocation',
              color: isDark ? '#FFFFFF' : '#1A3668',
              formatter: () => 'Mondial',
            },
            value: {
              show: true,
              color: isDark ? '#FFFFFF' : '#1A3668',
              fontFamily: 'Outfit',
              fontWeight: 700,
            },
          },
        },
      },
    },
    tooltip: {
      theme: isDark ? 'dark' : 'light',
      y: { formatter: (val) => `${val}%` },
    },
  };

  const series = [45, 25, 15, 10, 5];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="glass-card p-6"
    >
      <div className="flex justify-between items-center mb-6">
        <div>
          <span className="text-xl font-extrabold outfit-font mb-1 uppercase tracking-tight">Allocation d'Actifs</span>
          <p className="text-sm opacity-80 font-medium tracking-wide">Diversification Actuelle du Portefeuille</p>
        </div>
      </div>
      <div className="h-[350px] flex items-center justify-center">
        <Chart options={options} series={series} type="donut" width="100%" />
      </div>
    </motion.div>
  );
};

export default AssetsAllocation;
