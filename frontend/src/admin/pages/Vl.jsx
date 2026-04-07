import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, AlertCircle, Save, TrendingUp, BarChart3, ShieldCheck, CalendarPlus, Calendar } from 'lucide-react';
import API from '../../api';

const initialFormState = {
  OPCVM: '',
  CLASSIFICATION: '',
  ACTIF_NET_MAD: '',
  VALEUR_LIQUIDATIVE: '',
  PERFORMANCE: '',
  COMMISSIONS_SOUSCRIPTION: '',
  COMMISSIONS_RACHAT: ''
};

const Vl = () => {
  const [days, setDays] = useState([]);
  
  // Fonction pour avoir la date par defaut (Aujourd'hui)
  const getTodayDate = () => {
      return new Date().toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFundId, setEditingFundId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [error, setError] = useState('');
  const { showSuccess } = useOutletContext();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await API.get('/vls');
      if (Array.isArray(res.data)) {
        const sorted = [...res.data].sort((a, b) => new Date(b.date) - new Date(a.date));
        setDays(sorted);
        // Si la date du jour n'existe pas, on présélectionne la plus récente disponible
        if (sorted.length > 0 && !sorted.find(d => d.date === getTodayDate())) {
           setSelectedDate(sorted[0].date);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Échec du chargement des historques VLs.');
    } finally {
      setIsFetching(false);
    }
  };

  const currentDay = days.find(d => d.date === selectedDate);
  const currentVls = currentDay ? currentDay.vls : [];

  const handleInitializeDay = async () => {
    setIsLoading(true);
    setError('');
    let defaultVls = [];
    if (days.length > 0) {
        // Pré-remplir avec les fonds du jour le plus récent
        defaultVls = days[0].vls;
    }
    
    try {
      const newEntry = { date: selectedDate, vls: defaultVls };
      const res = await API.post('/vls', newEntry);
      
      const updatedDays = [...days, res.data].sort((a, b) => new Date(b.date) - new Date(a.date));
      setDays(updatedDays);
      showSuccess('Journée initialisée avec succès.');
    } catch (err) {
      setError('Erreur lors de la création de la journée.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDay = async () => {
      if (!window.confirm("Êtes-vous sûr de vouloir supprimer totalement cette journée et tous ses fonds ?")) return;
      if (!currentDay || !currentDay.id) {
          setError("Ce jour historique très ancien ne peut pas être supprimé par ID.");
          return;
      }
      try {
          await API.delete(`/vls/${currentDay.id}`);
          const newDays = days.filter(d => d.id !== currentDay.id);
          setDays(newDays);
          if (newDays.length > 0) {
              setSelectedDate(newDays[0].date);
          }
          showSuccess('Journée supprimée avec succès.');
      } catch (err) {
          setError("Échec de la suppression.");
      }
  };

  const openModal = (fundToEdit = null) => {
    setError('');
    if (fundToEdit) {
      setEditingFundId(fundToEdit.id || fundToEdit.OPCVM);
      setFormData(fundToEdit);
    } else {
      setEditingFundId(null);
      setFormData(initialFormState);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormState);
    setEditingFundId(null);
  };

  const handleSaveFund = async (e) => {
    e.preventDefault();
    if (!currentDay) return;

    setIsLoading(true);
    setError('');
    
    let newVls = [...currentDay.vls];
    
    if (editingFundId) {
       const index = newVls.findIndex(f => (f.id === editingFundId) || (f.OPCVM === editingFundId));
       if (index !== -1) {
          newVls[index] = { ...formData, id: newVls[index].id };
       }
    } else {
       newVls.push({ ...formData, id: Date.now() });
    }

    const updatedDayObj = { ...currentDay, vls: newVls };

    try {
      if (currentDay.id) {
         const res = await API.put(`/vls/${currentDay.id}`, updatedDayObj);
         setDays(days.map(d => d.id === currentDay.id ? res.data : d));
      } else {
         setError("Cette ancienne journée ne possède pas d'ID dynamique et ne peut pas être modifiée.");
         setIsLoading(false);
         return;
      }
      closeModal();
      showSuccess(editingFundId ? 'Fonds mis à jour avec succès.' : 'Fonds ajouté avec succès.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Échec de l\'enregistrement.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFund = async (fundIdentifier) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce fonds pour cette date ?')) return;
    if (!currentDay || !currentDay.id) {
        alert("Action impossible sur cet ancien historique (Pas d'ID).");
        return;
    }

    const newVls = currentDay.vls.filter(f => f.id !== fundIdentifier && f.OPCVM !== fundIdentifier);
    const updatedDayObj = { ...currentDay, vls: newVls };

    try {
      const res = await API.put(`/vls/${currentDay.id}`, updatedDayObj);
      setDays(days.map(d => d.id === currentDay.id ? res.data : d));
      showSuccess('Fonds supprimé avec succès.');
    } catch (err) {
      alert('Échec de la suppression du fonds.');
    }
  };

  return (
    <div className="text-custom-primary animate-fade-in pb-10">
      {/* Header and Date Picker */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4 bg-white/40 dark:bg-black/20 p-6 rounded-3xl border border-gray-100 dark:border-white/10 backdrop-blur-xl">
        <div>
          <div className="text-3xl font-bold font-['Outfit'] tracking-tight flex items-center gap-3">
             <Calendar className="text-[#00AEEF]" />
             Édition des VLs par Date
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Sélectionnez un jour pour modifier les valeurs ou en ajouter de nouvelles.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-gray-50 dark:bg-black/40 p-2 rounded-2xl border border-gray-200 dark:border-white/10">
            <span className="text-sm font-bold text-gray-500 dark:text-gray-400 pl-3">Date :</span>
            <input 
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent border-none text-main font-bold focus:outline-none focus:ring-0 cursor-pointer dark:[color-scheme:dark]"
            />
        </div>
      </div>

      {/* Error Alert */}
      {error && !isModalOpen && (
        <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
          <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {isFetching ? (
          <div className="text-center py-20 text-gray-400 font-medium">Chargement des données...</div>
      ) : !currentDay ? (
          /* Empty state for non-existent day */
          <div className="glass-card rounded-3xl border border-gray-100 dark:border-white/10 p-12 flex flex-col items-center justify-center text-center">
              <div className="p-5 bg-[#00AEEF]/10 text-[#00AEEF] rounded-full mb-6">
                <CalendarPlus size={48} />
              </div>
              <h3 className="text-2xl font-bold mb-2">Aucune donnée pour le {selectedDate}</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">Créez l'enregistrement de cette journée pour importer automatiquement les fonds et ajuster leurs performances.</p>
              <button 
                onClick={handleInitializeDay}
                disabled={isLoading}
                className="flex items-center gap-2 bg-gradient-to-r from-[#1A3668] to-[#00AEEF] hover:shadow-lg hover:shadow-[#00AEEF]/20 text-white px-8 py-4 rounded-2xl font-bold transition-all disabled:opacity-50"
              >
                  {isLoading ? 'Création...' : (
                      <>
                        <Plus size={20} /> Scanner & Créer la journée
                      </>
                  )}
              </button>
          </div>
      ) : (
          /* Editor for existing day */
          <>
            {/* Stats Summary (Micro-dashboard) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[
                { label: 'Total Fonds', value: currentVls.length, icon: ShieldCheck, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                { label: 'Dernière Perf', value: currentVls[0]?.PERFORMANCE || 'N/A', icon: TrendingUp, color: (currentVls[0]?.PERFORMANCE?.startsWith('-') ? 'text-red-500' : 'text-green-500'), bg: (currentVls[0]?.PERFORMANCE?.startsWith('-') ? 'bg-red-500/10' : 'bg-green-500/10') },
                { label: 'Actif Net Total (Billion)', value: currentVls.length > 0 ? (currentVls.reduce((acc, curr) => acc + parseFloat(curr.ACTIF_NET_MAD?.replace(/\s/g, '').replace(',', '.') || 0), 0) / 1000000000).toFixed(2) + 'B MAD' : '0 MAD', icon: BarChart3, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                { label: 'VL Max', value: currentVls.length > 0 ? Math.max(...currentVls.map(v => parseFloat(v.VALEUR_LIQUIDATIVE?.replace(/\s/g, '').replace(',', '.') || 0))).toLocaleString('fr-FR', { minimumFractionDigits: 2 }) : '0,00', icon: Save, color: 'text-orange-500', bg: 'bg-orange-500/10' },
                ].map((stat, idx) => (
                <div key={idx} className="glass-card p-5 rounded-2xl border border-white/10 flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}><stat.icon size={20} /></div>
                    <div>
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{stat.label}</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                    </div>
                </div>
                ))}
            </div>

            {/* Actions Toolbar */}
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Fonds enregistrés ce jour</h3>
                <div className="flex gap-3">
                   <button 
                      onClick={() => openModal()}
                      className="flex items-center gap-2 bg-[#00AEEF]/10 text-[#00AEEF] hover:bg-[#00AEEF] hover:text-white px-4 py-2.5 rounded-xl font-bold transition-all"
                   >
                     <Plus size={18} /> Ajouter Fonds
                   </button>
                   <button 
                      onClick={handleDeleteDay}
                      className="flex items-center gap-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-4 py-2.5 rounded-xl font-bold transition-all"
                   >
                     <Trash2 size={18} /> Supprimer le Jour
                   </button>
                </div>
            </div>

            {/* Data Table */}
            <div className="glass-card rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden bg-white/40 dark:bg-black/20 backdrop-blur-2xl">
                <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                    <tr className="bg-gray-50/50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                        <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Fonds / OPCVM</th>
                        <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Classification</th>
                        <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">VL (MAD)</th>
                        <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Performance</th>
                        <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                    {currentVls.length === 0 ? (
                        <tr><td colSpan="5" className="text-center py-10 text-gray-400 font-medium">Aucun fond dans ce jour.</td></tr>
                    ) : (
                        currentVls.map((vl) => (
                        <tr key={vl.id || vl.OPCVM} className="hover:bg-white/40 dark:hover:bg-white/5 transition-all group">
                            <td className="px-6 py-4">
                            <p className="font-bold text-gray-900 dark:text-white text-sm">{vl.OPCVM}</p>
                            </td>
                            <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1A3668]/5 text-[#1A3668] dark:bg-white/10 dark:text-gray-300 border border-[#1A3668]/10 dark:border-white/10">
                                {vl.CLASSIFICATION}
                            </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                            <span className="font-mono font-bold text-[#1A3668] dark:text-[#00AEEF]">
                                {vl.VALEUR_LIQUIDATIVE}
                            </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                            <span className={`text-xs font-bold ${typeof vl.PERFORMANCE === 'string' && vl.PERFORMANCE.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>
                                {vl.PERFORMANCE}
                            </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-0 translate-x-2">
                                <button 
                                onClick={() => openModal(vl)}
                                className="p-2 text-gray-400 hover:text-[#00AEEF] hover:bg-[#00AEEF]/10 rounded-xl transition-all"
                                title="Modifier"
                                >
                                <Edit2 size={16} />
                                </button>
                                <button 
                                onClick={() => handleDeleteFund(vl.id || vl.OPCVM)}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                title="Supprimer"
                                >
                                <Trash2 size={16} />
                                </button>
                            </div>
                            </td>
                        </tr>
                        ))
                    )}
                    </tbody>
                </table>
                </div>
            </div>
          </>
      )}

      {/* Modal for Create/Update Fund */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={closeModal}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl max-h-[90vh] overflow-hidden bg-white dark:bg-[#0f1b33] border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)] rounded-[2rem] z-10 flex flex-col"
            >
              <div className="flex items-center justify-between p-8 border-b border-gray-100 dark:border-white/10">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-['Outfit']">
                    {editingFundId ? 'Modifier la VL' : 'Nouveau Fonds'} <span className="text-brand-blue">({selectedDate})</span>
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Remplissez les informations financières pour cette date.</p>
                </div>
                <button onClick={closeModal} className="bg-gray-100 dark:bg-white/5 text-gray-400 hover:text-gray-900 dark:hover:text-white p-2 rounded-2xl transition-all">
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
                <form onSubmit={handleSaveFund} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">Nom de l'OPCVM</label>
                      <input 
                        type="text" required
                        value={formData.OPCVM} onChange={e => setFormData({...formData, OPCVM: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/50 text-sm font-medium transition-all"
                        placeholder="ex. FCP AFG CASH MANAGEMENT"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">Classification</label>
                      <input 
                        type="text" required
                        value={formData.CLASSIFICATION} onChange={e => setFormData({...formData, CLASSIFICATION: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/50 text-sm font-medium transition-all"
                        placeholder="ex. MONETAIRE"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">Actif Net (MAD)</label>
                      <input 
                        type="text" required
                        value={formData.ACTIF_NET_MAD} onChange={e => setFormData({...formData, ACTIF_NET_MAD: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/50 text-sm font-mono font-bold transition-all"
                        placeholder="1 313 868 738,32"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">Valeur Liquidative</label>
                      <input 
                        type="text" required
                        value={formData.VALEUR_LIQUIDATIVE} onChange={e => setFormData({...formData, VALEUR_LIQUIDATIVE: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/50 text-sm font-mono font-bold transition-all"
                        placeholder="1 820,17"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">Performance (%)</label>
                      <input 
                        type="text" required
                        value={formData.PERFORMANCE} onChange={e => setFormData({...formData, PERFORMANCE: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/50 text-sm font-bold transition-all"
                        placeholder="0.61%"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">Comm. Souscription</label>
                      <input 
                        type="text" required
                        value={formData.COMMISSIONS_SOUSCRIPTION} onChange={e => setFormData({...formData, COMMISSIONS_SOUSCRIPTION: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/50 text-sm transition-all"
                        placeholder="3.00%"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest ml-1">Comm. Rachat</label>
                      <input 
                        type="text" required
                        value={formData.COMMISSIONS_RACHAT} onChange={e => setFormData({...formData, COMMISSIONS_RACHAT: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]/50 text-sm transition-all"
                        placeholder="1.50%"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100 dark:border-white/10 flex justify-end gap-3 rounded-b-2xl">
                    <button 
                      type="button" 
                      onClick={closeModal}
                      className="px-6 py-3.5 text-sm font-bold hover:bg-gray-100 dark:hover:bg-white/5 rounded-2xl transition-all text-gray-600 dark:text-gray-400"
                    >
                      Annuler
                    </button>
                    <button 
                      type="submit"
                      disabled={isLoading}
                      className="flex items-center gap-2 bg-gradient-to-r from-[#1A3668] to-[#00AEEF] hover:shadow-xl hover:shadow-[#00AEEF]/30 text-white px-8 py-3.5 rounded-2xl font-bold text-sm transition-all disabled:opacity-50"
                    >
                      {isLoading ? 'Traitement...' : <><Save size={18}/> {editingFundId ? 'Appliquer' : 'Enregistrer'}</>}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Vl;