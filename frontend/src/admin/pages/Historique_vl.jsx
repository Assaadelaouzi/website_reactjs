import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, AlertCircle, Calendar, ChevronDown, ChevronUp, Clock, Trash2 } from 'lucide-react';
import API from '../../api';

const Historique_vl = () => {
  const [historyData, setHistoryData] = useState([]);
  const [error, setError] = useState('');
  const [isFetching, setIsFetching] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedDate, setExpandedDate] = useState(null);
  const { showSuccess } = useOutletContext();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await API.get('/vls');
      // On s'attend à un tableau d'objets avec { date, vls: [...] }
      if (Array.isArray(res.data)) {
        // Sort by date descending
        const sorted = [...res.data].sort((a, b) => new Date(b.date) - new Date(a.date));
        setHistoryData(sorted);
        if (sorted.length > 0) {
          setExpandedDate(sorted[0].date); // expand first by default
        }
      }
    } catch (err) {
      console.error(err);
      setError('Échec du chargement de l\'historique.');
    } finally {
      setIsFetching(false);
    }
  };

  const handleAddToday = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      // 1. Get today's date formatted as YYYY-MM-DD
      const today = new Date().toISOString().split('T')[0];
      
      // 2. Check if today already exists
      if (historyData.some(item => item.date === today)) {
          setError('La VL pour aujourd\'hui existe déjà.');
          setIsLoading(false);
          return;
      }
      
      // 3. Find the most recent date to copy funds from
      let vlList = [];
      if (historyData.length > 0) {
          // latest is index 0 since we sorted descending
          vlList = historyData[0].vls;
      } else {
         // defaults if empty
         vlList = [
            { id: 1, OPCVM: 'FCP AFG CASH MANAGEMENT', CLASSIFICATION: 'MONETAIRE', ACTIF_NET_MAD: '0,00', VALEUR_LIQUIDATIVE: '0,00', PERFORMANCE: '0.00%', COMMISSIONS_SOUSCRIPTION: '0.00%', COMMISSIONS_RACHAT: '0.00%' }
         ];
      }

      const newEntry = { date: today, vls: vlList };
      
      // 4. Send to backend
      const res = await API.post('/vls', newEntry);
      
      setHistoryData(newHistory);
      setExpandedDate(today);
      showSuccess("L'historique d'aujourd'hui a été créé avec succès.");

    } catch (err) {
      setError(err.response?.data?.message || 'Échec de la création pour aujourd\'hui.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAccordion = (date) => {
    setExpandedDate(expandedDate === date ? null : date);
  };

  const handleDeleteDay = async (id) => {
    if (!id) {
       setError("Impossible de supprimer cette ancienne date car elle n'a pas d'ID.");
       return;
    }
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer tout l'historique de cette date ?")) return;
    try {
        await API.delete(`/vls/${id}`);
        setHistoryData(historyData.filter(d => d.id !== id));
        showSuccess("Historique de la journée supprimé.");
    } catch (err) {
        setError('Échec de la suppression.');
    }
  };

  return (
    <div className="text-custom-primary animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold font-['Outfit'] tracking-tight">Historique des VLs</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Consultez et ajoutez les historiques de valeurs liquidatives par jour.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleAddToday}
            disabled={isLoading}
            className="flex items-center gap-2 bg-gradient-to-r from-[#1A3668] to-[#00AEEF] hover:shadow-lg hover:shadow-[#00AEEF]/20 text-white px-5 py-3 rounded-2xl font-bold transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
          >
            {isLoading ? <Clock size={20} className="animate-spin" /> : <Plus size={20} />}
            <span>Ajouter Aujourd'hui</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
          <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
 
      {isFetching ? (
        <div className="text-center py-20 text-gray-400 font-medium">Chargement de l'historique...</div>
      ) : historyData.length === 0 ? (
        <div className="text-center py-20 text-gray-400 font-medium glass-card rounded-3xl border border-gray-100 dark:border-white/10">Aucun historique trouvé. Cliquez sur Ajouter Aujourd'hui pour commencer.</div>
      ) : (
        <div className="space-y-4">
          {historyData.map((dayItem) => (
            <div key={dayItem.date} className="glass-card rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden bg-white/40 dark:bg-black/20 backdrop-blur-2xl transition-all">
              {/* Accordion Header */}
              <button 
                onClick={() => toggleAccordion(dayItem.date)}
                className="group w-full flex items-center justify-between p-6 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                    <Calendar size={24} />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      Date : {dayItem.date}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {Array.isArray(dayItem.vls) ? dayItem.vls.length : 0} fonds enregistrés
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={(e) => {
                       e.stopPropagation();
                       handleDeleteDay(dayItem.id);
                    }}
                    className="p-2 text-red-400 hover:text-white hover:bg-red-500 rounded-full transition-colors hidden sm:block group-hover:block"
                    title="Supprimer la journée"
                  >
                    <Trash2 size={18} />
                  </button>
                  <div className="p-2 text-gray-400 bg-gray-100 dark:bg-white/5 rounded-full">
                    {expandedDate === dayItem.date ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>
              </button>

              {/* Accordion Content */}
              <AnimatePresence>
                {expandedDate === dayItem.date && Array.isArray(dayItem.vls) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden border-t border-gray-100 dark:border-white/10"
                  >
                    <div className="overflow-x-auto p-4">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50/50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest rounded-tl-xl">Fonds / OPCVM</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Classification</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">VL (MAD)</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right rounded-tr-xl">Performance</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                          {dayItem.vls.map((vl, idx) => (
                            <tr key={vl.id || idx} className="hover:bg-white/40 dark:hover:bg-white/5 transition-all">
                              <td className="px-6 py-3">
                                <p className="font-bold text-gray-900 dark:text-white text-sm">{vl.OPCVM}</p>
                              </td>
                              <td className="px-6 py-3">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1A3668]/5 text-[#1A3668] dark:bg-white/10 dark:text-gray-300 border border-[#1A3668]/10 dark:border-white/10">
                                  {vl.CLASSIFICATION}
                                </span>
                              </td>
                              <td className="px-6 py-3 text-right">
                                <span className="font-mono font-bold text-[#1A3668] dark:text-[#00AEEF]">
                                  {vl.VALEUR_LIQUIDATIVE}
                                </span>
                              </td>
                              <td className="px-6 py-3 text-right">
                                <span className={`text-xs font-bold ${typeof vl.PERFORMANCE === 'string' && vl.PERFORMANCE.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>
                                  {vl.PERFORMANCE}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Historique_vl;