import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../api'; // Import the configured Axios instance

export default function VL() {
    
    
    // Default to yesterday (DD-MM-YYYY format to match backend data)
    const getYesterdayDate = () => {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}-${month}-${year}`;
    };
    
    const [selectedDate, setSelectedDate] = useState(getYesterdayDate());
    const [tablevl, setTablevl] = useState([]);
    const [loading, setLoading] = useState(false);
    useEffect(() => {setLoading(true);
        // Fetch data specifically for the selected date from your backend
        API.get(`/vls`, { params: { date: selectedDate } })
            .then(res => {
                console.log(`✅ Data received for ${selectedDate}:`, res.data);
                // The backend now returns only the data for that date
                const entries = res.data.map(d => ({ ...d.vls, id: d.id }));
                setTablevl(entries);
            })
            .catch(err => {
                console.error("❌ API ERROR:", err.response?.data || err.message);
                setTablevl([]); // Clear table on error
            })
            .finally(() => setLoading(false));
    }, [selectedDate]);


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
                className="text-center mb-12 relative z-10"
            >
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight text-main relative inline-block">
                    VL & <span className="text-main">Performances</span>
                </h1>
                <p className="max-w-2xl mx-auto text-dim text-lg font-light">
                    Consultez les valeurs liquidatives, les performances et les caractéristiques de nos différents fonds en temps réel.
                </p>
                <div className="h-px w-24 bg-gradient-to-r from-transparent via-brand-blue to-transparent mx-auto mt-8"></div>
            </motion.div>

            {/* Date Picker Section */}
            <motion.div 
                initial="hidden"
                animate="visible"
                variants={fadeInUp}
                className="flex items-center justify-center gap-4 mb-8 relative z-10"
            >
                <div className="flex items-center gap-3 bg-card/40 dark:bg-dark-card/60 backdrop-blur-md border border-border-light dark:border-border-dark p-2 rounded-2xl shadow-lg ring-1 ring-white/5">
                    <div className="p-3 bg-brand-blue/10 text-brand-blue rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </div>
                    <div className="flex flex-col pr-4">
                        <label htmlFor="datePicker" className="text-[10px] font-bold uppercase tracking-widest text-dim mb-1 cursor-pointer">Sélectionner la Date</label>
                        <input 
                            id="datePicker"
                            type="date"
                            value={selectedDate ? selectedDate.split('-').reverse().join('-') : ''}
                            max={new Date().toISOString().split('T')[0]}
                            onChange={(e) => {
                                const isoDate = e.target.value;
                                const [year, month, day] = isoDate.split('-');
                                setSelectedDate(`${day}-${month}-${year}`);
                            }}
                            className="bg-transparent border-none p-0 text-main font-bold focus:outline-none focus:ring-0 cursor-pointer dark:[color-scheme:dark]"
                        />
                    </div>
                </div>
            </motion.div>

            {/* Table section */}
            <motion.div 
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="relative z-10 glass rounded-[2rem] border border-border-light dark:border-border-dark shadow-2xl backdrop-blur-xl bg-card/40 overflow-hidden"
            >
                <div className="overflow-x-auto w-full custom-scrollbar min-h-[300px]">
                    <table className="w-full text-left whitespace-nowrap min-w-[1000px]">
                        <thead>
                            <tr className="bg-light-section-alt dark:bg-dark-card/60 border-b border-border-light dark:border-border-dark">
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim">OPCVM</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim">Classification</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-right">Actif Net (MAD)</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-right">Valeur Liquidative</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-center">Perf (YTD)</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-center">Comm. Souscription</th>
                                <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-dim text-center">Comm. Rachat</th>
                            </tr>
                        </thead>
                        <motion.tbody variants={containerVariants}>
                            <AnimatePresence mode="wait">
                                {loading ? (
                                    <motion.tr 
                                        key="loading"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <td colSpan="7" className="px-6 py-20 text-center">
                                            <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                            <p className="text-dim font-medium">Chargement des données...</p>
                                        </td>
                                    </motion.tr>
                                ) : tablevl.length > 0 ? (
                                    tablevl.map((item, index) => (
                                        <motion.tr 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2, delay: index * 0.05 }}
                                            key={`${selectedDate}-${item.id || index}`}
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
                                                    {item.Classification}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right font-medium text-main">
                                                {typeof item.AN === 'number' ? item.AN.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) : item.AN}
                                            </td>
                                            <td className="px-6 py-5 text-right font-bold text-brand-secondary">
                                                {typeof item.VL === 'number' ? item.VL.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) : item.VL}
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`inline-flex items-center justify-center gap-1 font-bold px-2 py-1 rounded-lg ${Number(item.YTD) < 0 ? 'text-red-500 bg-red-500/10' : 'text-emerald-500 bg-emerald-500/10'}`}>
                                                    {typeof item.YTD === 'number' ? `${(item.YTD * 100).toFixed(2)}%` : item.YTD}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-center text-dim font-medium">
                                                {typeof item.Commissiondesouscription === 'number' ? `${(item.Commissiondesouscription * 100).toFixed(2)}%` : item.Commissiondesouscription}
                                            </td>
                                            <td className="px-6 py-5 text-center text-dim font-medium">
                                                {typeof item.Commissionderachat === 'number' ? `${(item.Commissionderachat * 100).toFixed(2)}%` : item.Commissionderachat}
                                            </td>
                                        </motion.tr>
                                    ))
                                ) : (
                                    <motion.tr
                                        key="no-data"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <td colSpan="7" className="px-6 py-20 text-center">
                                            <div className="flex flex-col items-center justify-center gap-3">
                                                <div className="p-4 rounded-full bg-gray-100 dark:bg-white/5 text-gray-400">
                                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                                                </div>
                                                <p className="text-dim font-medium text-lg">Aucune donnée disponible pour la date du {selectedDate}.</p>
                                                <p className="text-sm text-dim/70">Veuillez sélectionner une autre date.</p>
                                            </div>
                                        </td>
                                    </motion.tr>
                                )}
                            </AnimatePresence>
                        </motion.tbody>
                    </table>
                </div>
                {/* Subtle gradient at the bottom row boundary for a sleek finish */}
                <div className="h-1 w-full bg-gradient-to-r from-transparent via-brand-blue/20 to-transparent"></div>
            </motion.div>
        </div>
    );
}
