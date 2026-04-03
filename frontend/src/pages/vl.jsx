import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';


export default function VL() {

    const [tablevl, setTablevl] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:5000/vls')
            .then(res => setTablevl(res.data))
            .catch(err => console.error("Could not fetch VLs:", err));
    }, []);
    // ✅ Define animation
    const fadeInUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
    };

    return (
        <div className="pt-32 pb-20 px-6 sm:px-10 lg:px-10 max-w-[90rem] mx-auto min-h-screen relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-blue opacity-5 dark:opacity-10 blur-[150px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-brand-secondary opacity-5 dark:opacity-10 blur-[150px] rounded-full pointer-events-none"></div>

            {/* Header section */}
            <motion.div 
                initial="hidden"
                animate="visible"
                variants={fadeInUp}
                className="text-center mb-16 relative z-10"
            >
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight text-main relative inline-block">
                    VL & <span className="text-main">Performances</span>
                </h1>
                <p className="max-w-2xl mx-auto text-dim text-lg font-light">
                    Consultez les valeurs liquidatives, les performances et les caractéristiques de nos différents fonds en temps réel.
                </p>
                <div className="h-px w-24 bg-gradient-to-r from-transparent via-brand-blue to-transparent mx-auto mt-8"></div>
            </motion.div>

            {/* Table section */}
            <motion.div 
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="relative z-10 glass rounded-[2rem] border border-border-light dark:border-border-dark shadow-2xl backdrop-blur-xl bg-card/40 overflow-hidden"
            >
                <div className="overflow-x-auto w-full custom-scrollbar">
                    <table className="w-full text-left whitespace-nowrap min-w-[1000px]">
                        <thead>
                            <tr className="bg-light-section-alt dark:bg-dark-card/60 border-b border-border-light dark:border-border-dark">
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim">OPCVM</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim">Classification</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-right">Actif Net (MAD)</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-right">Valeur Liquidative</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-center">Perf.</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-center">Comm. Souscription</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-center">Comm. Rachat</th>
                            </tr>
                        </thead>
                        <motion.tbody variants={containerVariants}>
                            {tablevl.map((item, index) => (
                                <motion.tr 
                                    variants={fadeInUp}
                                    key={index}
                                    className="border-b border-border-light/50 dark:border-border-dark/50 hover:bg-white/40 dark:hover:bg-white/5 transition-colors duration-200 group"
                                >
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-brand-blue shadow-[0_0_8px_rgba(0,174,239,0.8)] group-hover:scale-150 transition-transform"></div>
                                            <span className="font-bold text-main">{item.OPCVM}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wider bg-brand-blue/10 text-brand-blue border border-brand-blue/20">
                                            {item.CLASSIFICATION}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-right font-medium text-main">{item.ACTIF_NET_MAD}</td>
                                    <td className="px-6 py-5 text-right font-bold text-brand-secondary">{item.VALEUR_LIQUIDATIVE}</td>
                                    <td className="px-6 py-5 text-center">
                                        <span className="inline-flex items-center justify-center gap-1 text-emerald-500 font-bold bg-emerald-500/10 px-2 py-1 rounded-lg">
                                            {item.PERFORMANCE}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-center text-dim font-medium">{item.COMMISSIONS_SOUSCRIPTION}</td>
                                    <td className="px-6 py-5 text-center text-dim font-medium">{item.COMMISSIONS_RACHAT}</td>
                                </motion.tr>
                            ))}
                        </motion.tbody>
                    </table>
                </div>
                {/* Subtle gradient at the bottom row boundary for a sleek finish */}
                <div className="h-1 w-full bg-gradient-to-r from-transparent via-brand-blue/20 to-transparent"></div>
            </motion.div>
        </div>
    );
}