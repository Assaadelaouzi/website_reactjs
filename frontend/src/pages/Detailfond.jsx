import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Download, TrendingUp, BarChart3, AlertCircle, LucideFileText } from 'lucide-react';
import axios from 'axios';

export default function Detailfond() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [fund, setFund] = useState(null);
    const [fundVlData, setFundVlData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                // 1. Fetch all funds to find this specific one
                const fondsRes = await axios.get('http://localhost:5000/fonds');
                const foundFund = fondsRes.data.find(f => f.id === parseInt(id) || f.id === id);
                
                if (!foundFund) {
                    setError("Fonds introuvable.");
                    setLoading(false);
                    return;
                }
                setFund(foundFund);

                // 2. Fetch the latest VLs
                const vlsRes = await axios.get('http://localhost:5000/vls');
                if (Array.isArray(vlsRes.data) && vlsRes.data.length > 0) {
                    // Sorting by date descending to get the latest day details
                    const sortedVls = [...vlsRes.data].sort((a, b) => new Date(b.date) - new Date(a.date));
                    const latestDay = sortedVls[0];
                    if (latestDay && Array.isArray(latestDay.vls)) {
                        // Find the fund inside the latest day by matching name
                        const match = latestDay.vls.find(
                            // It's possible that data is slightly differently capitalized, but let's try strict case insensitivity
                            v => v.OPCVM && v.OPCVM.toLowerCase() === foundFund.Fonds.toLowerCase()
                        );
                        if (match) {
                            setFundVlData({ date: latestDay.date, ...match });
                        }
                    }
                }
            } catch (err) {
                console.error(err);
                setError("Erreur de connexion avec le serveur.");
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    const fadeInUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };

    if (loading) {
        return (
            <div className="pt-32 pb-20 px-6 sm:px-10 min-h-screen flex items-center justify-center">
                <div className="text-brand-blue animate-pulse font-bold text-xl">Chargement...</div>
            </div>
        );
    }

    if (error || !fund) {
        return (
            <div className="pt-32 pb-20 px-6 sm:px-10 min-h-screen flex flex-col items-center justify-center gap-6">
                <AlertCircle size={64} className="text-red-500 opacity-50" />
                <h1 className="text-3xl font-bold text-main">{error || "Fonds introuvable."}</h1>
                <button 
                    onClick={() => navigate('/fond')}
                    className="mt-4 px-6 py-3 bg-brand-blue/10 text-brand-blue hover:bg-brand-blue hover:text-white rounded-xl font-bold transition-all flex items-center gap-2"
                >
                    <ArrowLeft size={20} /> Retour aux fonds
                </button>
            </div>
        );
    }

    return (
        <div className="pt-32 pb-20 px-6 sm:px-10 lg:px-10 max-w-[90rem] mx-auto min-h-screen relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-blue opacity-5 dark:opacity-10 blur-[150px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-brand-secondary opacity-5 dark:opacity-10 blur-[150px] rounded-full pointer-events-none"></div>

            {/* Back button */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} className="mb-8 relative z-10">
                <button 
                    onClick={() => navigate('/fond')}
                    className="flex items-center gap-2 text-dim hover:text-brand-blue transition-colors font-semibold"
                >
                    <ArrowLeft size={20} /> Retour aux fonds
                </button>
            </motion.div>

            {/* Header section */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} className="relative z-10 mb-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-4 mb-4">
                            <span className="px-4 py-1.5 rounded-full text-sm font-bold tracking-wider bg-brand-blue/10 text-brand-blue border border-brand-blue/20">
                                {fund.CLASSIFICATION}
                            </span>
                            <span className="text-dim text-sm font-medium tracking-wide flex items-center gap-2">
                                <TrendingUp size={16} /> VL {fund.FréquenceVL}
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-main relative inline-block">
                            {fund.Fonds}
                        </h1>
                    </div>
                </div>
                <div className="h-px w-full bg-gradient-to-r from-brand-blue/50 to-transparent mt-8"></div>
            </motion.div>

            <motion.div 
                initial="hidden"
                animate="visible"
                variants={fadeInUp}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10"
            >
                {/* Left Column - Concept */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="glass p-8 md:p-10 rounded-[2rem] border border-border-light dark:border-border-dark shadow-2xl backdrop-blur-xl bg-card/40">
                        <h3 className="text-2xl font-bold mb-6 text-main flex items-center gap-3">
                            <BarChart3 className="text-brand-blue" />
                            Description de la Stratégie
                        </h3>
                        <p className="text-dim leading-relaxed text-lg">
                            {fund.Description}
                        </p>
                    </div>

                    {fundVlData && (
                        <div className="glass p-8 md:p-10 rounded-[2rem] border border-border-light dark:border-border-dark shadow-2xl backdrop-blur-xl bg-card/40">
                            <h3 className="text-xl font-bold mb-6 text-main flex items-center justify-between">
                                <span>Derniers Indicateurs (au {fundVlData.date})</span>
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="p-6 bg-brand-blue/5 rounded-2xl border border-brand-blue/10">
                                    <p className="text-dim text-sm font-bold uppercase tracking-widest mb-2">Valeur Liquidative</p>
                                    <p className="text-3xl font-extrabold text-brand-secondary">{fundVlData.VALEUR_LIQUIDATIVE} <span className="text-lg font-medium text-dim">MAD</span></p>
                                </div>
                                <div className="p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                                    <p className="text-dim text-sm font-bold uppercase tracking-widest mb-2">Performance</p>
                                    <p className="text-3xl font-extrabold text-emerald-500">{fundVlData.PERFORMANCE}</p>
                                </div>
                                <div className="p-6 bg-card/50 rounded-2xl border border-border-light dark:border-border-dark sm:col-span-2">
                                    <p className="text-dim text-sm font-bold uppercase tracking-widest mb-2">Actif Net</p>
                                    <p className="text-2xl font-bold text-main">{fundVlData.ACTIF_NET_MAD} <span className="text-sm font-medium text-dim">MAD</span></p>
                                </div>
                            </div>
                            <div className="mt-6 flex flex-wrap gap-4 border-t border-border-light dark:border-border-dark pt-6">
                                <div className="flex items-center gap-2 text-sm text-dim">
                                    <span className="font-bold uppercase tracking-widest text-xs">Comm. Souscription:</span>
                                    {fundVlData.COMMISSIONS_SOUSCRIPTION}
                                </div>
                                <div className="w-px h-5 bg-border-light dark:bg-border-dark hidden sm:block"></div>
                                <div className="flex items-center gap-2 text-sm text-dim">
                                    <span className="font-bold uppercase tracking-widest text-xs">Comm. Rachat:</span>
                                    {fundVlData.COMMISSIONS_RACHAT}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - Downloads */}
                <div className="space-y-6">
                    <div className="glass p-8 rounded-[2rem] border border-border-light dark:border-border-dark shadow-2xl backdrop-blur-xl bg-card/40">
                        <h3 className="text-xl font-bold mb-6 text-main flex items-center gap-3">
                            <LucideFileText className="text-brand-blue" />
                            Documents
                        </h3>
                        
                        <div className="space-y-4">
                            {fund.Note_information && (
                                <a 
                                    href={fund.Note_information} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between p-4 bg-white/40 dark:bg-black/20 hover:bg-brand-blue/10 dark:hover:bg-brand-blue/10 border border-border-light dark:border-border-dark rounded-xl transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-brand-blue text-white rounded-lg group-hover:scale-110 transition-transform">
                                            <FileText size={20} />
                                        </div>
                                        <div className="text-left font-semibold text-main text-sm">Note d'Information</div>
                                    </div>
                                    <Download size={18} className="text-dim group-hover:text-brand-blue transition-colors" />
                                </a>
                            )}
                            
                            {fund.Fiche_signaletique && (
                                <a 
                                    href={fund.Fiche_signaletique} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between p-4 bg-white/40 dark:bg-black/20 hover:bg-brand-secondary/10 dark:hover:bg-brand-secondary/10 border border-border-light dark:border-border-dark rounded-xl transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-brand-secondary text-white rounded-lg group-hover:scale-110 transition-transform">
                                            <FileText size={20} />
                                        </div>
                                        <div className="text-left font-semibold text-main text-sm">Contrat / Fiche</div>
                                    </div>
                                    <Download size={18} className="text-dim group-hover:text-brand-secondary transition-colors" />
                                </a>
                            )}
                            
                            {(!fund.Note_information && !fund.Fiche_signaletique) && (
                                <p className="text-sm text-dim text-center py-4">Aucun document disponible.</p>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}