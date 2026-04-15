import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Eye, Compass, Lightbulb, PieChart, TrendingUp, DollarSign, Activity, Lock, Target } from 'lucide-react';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
export default function About() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location]);
  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const values = [
    {
      icon: <ShieldCheck size={32} className="text-brand-blue" />,
      title: "Indépendance & Excellence",
      desc: "Nous prenons nos décisions en toute objectivité, avec une exigence permanente d'excellence dans la gestion, la performance et la qualité du service rendu à nos clients."
    },
    {
      icon: <Eye size={32} className="text-brand-blue" />,
      title: "Transparence & Intégrité",
      desc: "L'éthique, la déontologie et la clarté de nos actions sont au cœur de notre engagement. Nous entretenons une relation de confiance fondée sur la transparence avec nos clients et partenaires."
    },
    {
      icon: <Compass size={32} className="text-brand-blue" />,
      title: "Proximité & Adaptabilité",
      desc: "Chaque relation est unique. Nous privilégions un accompagnement personnalisé, direct et réactif, avec des solutions adaptées au profil et aux objectifs de chaque investisseur."
    },
    {
      icon: <Lightbulb size={32} className="text-brand-blue" />,
      title: "Anticipation & Innovation",
      desc: "À l'écoute constante des marchés, nous développons des stratégies proactives et des solutions d'investissement innovantes, en phase avec un environnement financier en perpétuelle évolution."
    }
  ];


  return (
    <div className="pt-32 pb-20 px-6 sm:px-10 lg:px-20 max-w-7xl mx-auto min-h-screen relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-20 left-10 w-96 h-96 bg-brand-blue opacity-5 dark:opacity-10 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-brand-secondary opacity-5 dark:opacity-10 blur-[150px] rounded-full pointer-events-none"></div>

      {/* Hero Section */}
      <motion.section 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={fadeInUp}
        id='about'
        className="text-center max-w-4xl mx-auto mb-24"
      >
        <h1 className="text-5xl md:text-6xl font-extrabold mb-8 tracking-tight text-main relative inline-block">
          Qui Sommes-Nous ?
        </h1>
        <div className="space-y-6 text-lg text-dim font-light leading-relaxed text-left sm:text-center glass p-8 sm:p-12 rounded-3xl border border-border-light dark:border-border-dark shadow-2xl backdrop-blur-xl bg-card/40 relative overflow-hidden">
          
          <p className="text-xl sm:text-2xl font-medium text-main mb-4">
            Alphavest Asset Management est une société de gestion marocaine, fondée avec une conviction forte.
          </p>
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-brand-blue to-transparent mx-auto my-6"></div>
          
          <p>
            Nous proposons une gestion d’actifs à la fois dynamique, agile et rigoureuse, en phase avec les transformations profondes du paysage économique et financier. Jeune par son histoire, <strong className="text-main font-semibold">Alphavest AM</strong> s’appuie sur l’expérience reconnue de ses équipes pour concevoir des solutions d’investissement innovantes, pensées pour accompagner durablement le développement du marché des capitaux au Maroc.
          </p>

          <div className="my-8 p-6 bg-brand-blue/5 dark:bg-brand-blue/10 rounded-2xl border border-brand-blue/10 dark:border-brand-blue/20 text-left shadow-inner">
            <p className="font-semibold text-main mb-4 flex items-center gap-2">
              <Compass size={20} className="text-brand-blue" />
              Notre approche conjugue :
            </p>
            <ul className="space-y-3 text-dim">
              <li className="flex items-start gap-4 p-3 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-white/20">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand-blue/10 text-brand-blue text-sm font-bold">
                  ✓
                </span>
                <span className="text-sm md:text-base">
                  Une <strong className="text-brand-blue">lecture proactive</strong> des marchés
                </span>
              </li>

              <li className="flex items-start gap-4 p-3 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-white/20">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand-blue/10 text-brand-blue text-sm font-bold">
                  ✓
                </span>
                <span className="text-sm md:text-base">
                  Une <strong>agilité</strong> dans la gestion des portefeuilles,
                </span>
              </li>
              <li className="flex items-start gap-4 p-3 rounded-xl bg-white/60 dark:bg-white/5 backdrop-blur-md border border-white/20">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand-blue/10 text-brand-blue text-sm font-bold">
                  ✓
                </span>
                <span className="text-sm md:text-base">
                  Un <strong>respect strict</strong> du cadre de référence réglementaire, au sein d’un dispositif de gouvernance robuste et transparent.
                </span>
              </li>
            </ul>
          </div>

          <p>
            Chez Alphavest AM, nous croyons qu’une gestion performante repose autant sur la <strong>maîtrise des risques</strong> que sur la capacité à anticiper les mutations du marché. Nous avons l’ambition d’être un partenaire de confiance pour les investisseurs institutionnels et professionnels, en mettant au cœur de notre action l’écoute, la réactivité et l’exigence.
          </p>
        </div>
      </motion.section>

      {/* Valeurs Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
        id='values'
        className="mb-32"
      >
        <motion.div variants={fadeInUp} className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-main">Nos <span className="text-brand-blue">Valeurs</span></h2>
          <p className="max-w-2xl mx-auto text-dim text-lg font-light">
            Notre action s’inscrit dans un socle de convictions fortes qui guident chacune de nos décisions et orientent durablement notre approche de la gestion d’actifs.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {values.map((val, idx) => (
            <motion.div 
              key={idx}
              variants={fadeInUp}
              whileHover={{ y: -5, boxShadow: "0 20px 40px -15px rgba(0,174,239,0.15)" }}
              className="glass p-8 md:p-10 rounded-[2rem] border border-border-light dark:border-border-dark flex flex-col h-full bg-light-section-alt dark:bg-dark-card/30 backdrop-blur-xl relative overflow-hidden group transition-all duration-300"
            >
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] dark:opacity-10 group-hover:opacity-[0.08] dark:group-hover:opacity-20 transition-all transform group-hover:scale-125 duration-700 pointer-events-none">
                {React.cloneElement(val.icon, { size: 140 })}
              </div>
              <div className="w-16 h-16 rounded-2xl bg-brand-blue/10 dark:bg-brand-blue/20 flex items-center justify-center mb-6 shadow-sm border border-brand-blue/20">
                {val.icon}
              </div>
              <h3 className="text-2xl font-bold text-main mb-4">{val.title}</h3>
              <p className="text-dim leading-relaxed font-light">{val.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}


