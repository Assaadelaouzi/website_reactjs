import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, AlertCircle, Save, TrendingUp, BarChart3, ShieldCheck } from 'lucide-react';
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
  const [vls, setVls] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    fetchVls();
  }, []);

  const fetchVls = async () => {
    try {
      const res = await API.get('/vls');
      setVls(res.data);
    } catch (err) {
      console.error(err);
      setError('Échec du chargement des VLs.');
    } finally {
      setIsFetching(false);
    }
  };

  const openModal = (vl = null) => {
    setError('');
    if (vl) {
      setEditingId(vl.id);
      setFormData(vl);
    } else {
      setEditingId(null);
      setFormData(initialFormState);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (editingId) {
        const res = await API.put(`/vls/${editingId}`, formData);
        setVls(vls.map(v => v.id === editingId ? res.data : v));
      } else {
        const res = await API.post('/vls', formData);
        setVls([...vls, res.data]);
      }
      closeModal();
    } catch (err) {
      setError(err.response?.data?.message || 'Échec de l\'enregistrement.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette VL ?')) return;
    try {
      await API.delete(`/vls/${id}`);
      setVls(vls.filter(v => v.id !== id));
    } catch (err) {
      alert('Échec de la suppression.');
    }
  };

  return (
    <div className="text-custom-primary animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold font-['Outfit'] tracking-tight">Gestion des VLs</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Mettez à jour les valeurs liquidatives et les indicateurs de performance.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => openModal()}
            className="flex items-center gap-2 bg-gradient-to-r from-[#1A3668] to-[#00AEEF] hover:shadow-lg hover:shadow-[#00AEEF]/20 text-white px-5 py-3 rounded-2xl font-bold transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Plus size={20} />
            <span>Nouvelle VL</span>
          </button>
        </div>
      </div>

      {/* Stats Summary (Micro-dashboard) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { 
            label: 'Total Fonds', 
            value: vls.length, 
            icon: ShieldCheck, 
            color: 'text-blue-500', 
            bg: 'bg-blue-500/10' 
          },
          { 
            label: 'Dernière Performance', 
            value: vls[0]?.PERFORMANCE || 'N/A', 
            icon: TrendingUp, 
            color: (vls[0]?.PERFORMANCE?.startsWith('-') ? 'text-red-500' : 'text-green-500'), 
            bg: (vls[0]?.PERFORMANCE?.startsWith('-') ? 'bg-red-500/10' : 'bg-green-500/10') 
          },
          { 
            label: 'Actif Net Total', 
            value: vls.length > 0 
              ? (vls.reduce((acc, curr) => acc + parseFloat(curr.ACTIF_NET_MAD?.replace(/\s/g, '').replace(',', '.') || 0), 0) / 1000000000).toFixed(2) + 'B MAD'
              : '0 MAD', 
            icon: BarChart3, 
            color: 'text-purple-500', 
            bg: 'bg-purple-500/10' 
          },
          { 
            label: 'VL Max', 
            value: vls.length > 0 
              ? Math.max(...vls.map(v => parseFloat(v.VALEUR_LIQUIDATIVE?.replace(/\s/g, '').replace(',', '.') || 0))).toLocaleString('fr-FR', { minimumFractionDigits: 2 })
              : '0,00', 
            icon: Save, 
            color: 'text-orange-500', 
            bg: 'bg-orange-500/10' 
          },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-5 rounded-2xl border border-white/10 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Error Alert */}
      {error && !isModalOpen && (
        <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
          <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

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
              {isFetching ? (
                <tr><td colSpan="5" className="text-center py-20 text-gray-400 font-medium">Chargement des données...</td></tr>
              ) : vls.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-20 text-gray-400 font-medium">Aucune donnée trouvée.</td></tr>
              ) : (
                vls.map((vl) => (
                  <tr key={vl.id} className="hover:bg-white/40 dark:hover:bg-white/5 transition-all group">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900 dark:text-white text-sm">{vl.OPCVM}</p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">ID: {vl.id}</p>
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
                      <span className={`text-xs font-bold ${vl.PERFORMANCE.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>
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
                          onClick={() => handleDelete(vl.id)}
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

      {/* Modal for Create/Update */}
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
              {/* Modal Header */}
              <div className="flex items-center justify-between p-8 border-b border-gray-100 dark:border-white/10">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-['Outfit']">
                    {editingId ? 'Modifier la VL' : 'Nouvelle VL'}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Remplissez les informations financières ci-dessous.</p>
                </div>
                <button onClick={closeModal} className="bg-gray-100 dark:bg-white/5 text-gray-400 hover:text-gray-900 dark:hover:text-white p-2 rounded-2xl transition-all">
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
                {error && (
                  <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm text-red-600 dark:text-red-400 font-bold flex items-center gap-2">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-6">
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
                      {isLoading ? 'Traitement...' : <><Save size={18}/> {editingId ? 'Mettre à jour' : 'Enregistrer'}</>}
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