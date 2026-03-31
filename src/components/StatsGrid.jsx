import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Landmark, DollarSign, ArrowUpRight } from 'lucide-react';

const StatCard = ({ title, value, sub, icon: Icon, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 40, scale: 0.95 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.6, delay, type: "spring", stiffness: 100 }}
    whileHover={{ y: -8, boxShadow: "0 20px 40px rgba(0, 174, 239, 0.2)" }}
    className="glass-card p-8 flex flex-col items-start gap-5 rounded-2xl border-l-4 border-l-blue-primary hover:border-l-blue-secondary transition-all duration-300"
  >
    <motion.div 
      whileHover={{ rotate: 12, scale: 1.1 }}
      className="w-14 h-14 bg-white/10 dark:bg-black/10 rounded-xl flex items-center justify-center border border-white/20 dark:border-black/20 shadow-lg"
    >
      <Icon className="text-current" size={28} />
    </motion.div>
    <div className="flex flex-col w-full">
      <span className="text-xs font-bold tracking-widest uppercase mb-2 opacity-50">{title}</span>
      <div className="flex items-end gap-3">
        <span className="text-5xl font-extrabold outfit-font tracking-tighter">{value}</span>
      </div>
      {sub && <div className="mt-4 text-sm font-bold opacity-60 flex items-center gap-1">
        <ArrowUpRight size={14} /> {sub}
      </div>}
    </div>
  </motion.div>
);

const StatsGrid = () => {
  const stats = [
    { title: 'Encours Total', value: '$4.2B+', sub: '+12.4%', icon: Landmark, delay: 0.1 },
    { title: 'VNI Actuelle', value: '$142.85', sub: '+0.85%', icon: DollarSign, delay: 0.2 },
    { title: 'Rendement Annualisé', value: '18.42%', sub: 'Cible 15%', icon: TrendingUp, delay: 0.3 },
    { title: 'Investisseurs Actifs', value: '1 240', sub: 'Institutionnel', icon: Users, delay: 0.4 },
  ];

  return (
    <section className="py-24 bg-main transition-colors duration-300">
      <div className="container">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-3 text-main">
            Performance en Temps Réel
          </h2>
          <p className="text-lg text-dim">
            Nos métriques clés mises à jour continuellement
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsGrid;
