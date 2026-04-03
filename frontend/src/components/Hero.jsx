import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowUpRight } from 'lucide-react';
import AnimatedBubbleParticles from '../components/AnimatedBubbleParticles';

const Hero = () => {
  return (
    <AnimatedBubbleParticles
      className="bg-light-background dark:bg-dark-background"
      particleColor="#00AEEF"
      particleSize={25}
      spawnInterval={200}
      height="100vh"
      width="100vw"
      enableGooEffect={true}
      blurStrength={15}
      pauseOnBlur={true}
      zIndex={1}
      friction={{ min: 0.8, max: 1.5 }}
      scaleRange={{ min: 0.3, max: 1.8 }}
    >
      <section className="relative overflow-hidden transition-colors duration-300" style={{ paddingTop: '160px', paddingBottom: '100px' }}>
        
        {/* Enhanced Background Glows - Using your Electric Blue */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-blue opacity-3 dark:opacity-8 blur-[150px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brand-blue opacity-3 dark:opacity-3 blur-[130px] rounded-full"></div>

        <div className="container relative z-10 mx-auto px-6">
          <div className="flex flex-col items-center text-center max-w-5xl mx-auto">
            
            {/* Status Pill */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="px-4 py-2 glass rounded-full mb-10 flex items-center gap-2 border-brand-blue/30 hover:border-brand-blue/60 transition-all bg-light-section-alt dark:bg-dark-card/30"
            >
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 bg-brand-blue rounded-full shadow-[0_0_8px_rgba(0,174,239,0.8)]"
              ></motion.span>
              <span className="text-xs font-bold tracking-widest uppercase text-brand-blue dark:text-brand-blue-light">🚀 Fonds Institutionnel v2.4 En Direct</span>
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
              className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 tracking-tight leading-tight text-main drop-shadow-sm"
            >
              Élevez Votre <span className="text-brand-secondary">Portefeuille</span> <br />
              Avec Précision.
            </motion.h1>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="text-lg md:text-xl text-dim mb-12 max-w-3xl leading-relaxed font-light"
            >
              Alphavest fournit des solutions sophistiquées de gestion d'actifs pour les investisseurs institutionnels, avec des analyses basées sur les données et une sécurité de niveau institutionnel.
            </motion.p>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
              className="flex flex-col sm:flex-row gap-5 justify-center items-center"
            >
              {/* Primary Button */}
              <motion.button
                initial={{ backgroundColor: "#00AEEF", boxShadow: "0px 4px 15px rgba(0, 174, 239, 0.3)" }}
                whileHover={{ 
                  scale: 1.05, 
                  y: -3,
                  backgroundColor: "#008CBF", 
                  boxShadow: "0px 15px 30px rgba(0, 174, 239, 0.6)"
                }}
                whileTap={{ scale: 0.95 }}
                className="group flex px-8 py-4 rounded-full font-bold text-white text-base items-center gap-2 transition-all duration-300 relative overflow-hidden border border-transparent hover:border-white/20"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Explorez Nos Fonds 
                  <ChevronRight size={20} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                </span>
                {/* Shine effect on hover */}
                <div className="absolute top-0 bottom-0 left-[-100%] w-full group-hover:translate-x-[250%] transition-transform duration-[1.5s] ease-in-out bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[30deg] z-0"></div>
              </motion.button>


              {/* Secondary Button */}
              <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="glass px-8 py-4 rounded-full font-bold text-base border border-border-light dark:border-border-dark hover:border-brand-secondary text-main hover:bg-brand-secondary/5 transition-all flex items-center gap-2 backdrop-blur-xl bg-card/60"
              >
                Relations Investisseurs <ArrowUpRight size={20} />
              </motion.button>
            </motion.div>

          </div>
        </div>
      </section>
    </AnimatedBubbleParticles>
  );
};

export default Hero;