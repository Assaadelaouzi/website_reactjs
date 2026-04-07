import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, AlertCircle, Save } from 'lucide-react';
import API from '../../api';

const initialFormState = {
  Fonds: '',
  CLASSIFICATION: '',
  FréquenceVL: '',
  Description: '',
  Note_information: '',
  Fiche_signaletique: ''
};


const Funds = () => {
  const [funds, setFunds] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const { showSuccess } = useOutletContext();

  // Read Funds
  useEffect(() => {
    fetchFunds();
  }, []);

  const fetchFunds = async () => {
    try {
      const res = await API.get('/fonds');
      setFunds(res.data);
    } catch (err) {
      console.error(err);
      setError('Échec du chargement des fonds.');
    } finally {
      setIsFetching(false);
    }
  };

  const openModal = (fund = null) => {
    setError('');
    if (fund) {
      setEditingId(fund.id);
      setFormData(fund);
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

  // Create / Update Fund
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (editingId) {
        const res = await API.put(`/fonds/${editingId}`, formData);
        setFunds(funds.map(f => f.id === editingId ? res.data : f));
      } else {
        const res = await API.post('/fonds', formData);
      }
      closeModal();
      showSuccess(editingId ? "Fonds modifié avec succès." : "Fonds ajouté avec succès.");
    } catch (err) {
      setError(err.response?.data?.message || 'Échec de l\'enregistrement. Assurez-vous que votre session est valide.');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete Fund
  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce fonds ?')) return;
    try {
      await API.delete(`/fonds/${id}`);
      setFunds(funds.filter(f => f.id !== id));
      showSuccess("Fonds supprimé avec succès.");
    } catch (err) {
      alert('Échec de la suppression.');
    }
  };

  // PDF Upload state
  const [isUploading, setIsUploading] = useState({ note: false, sheet: false });

  const handleUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Veuillez sélectionner un fichier PDF.');
      return;
    }

    const typeKey = field === 'Note_information' ? 'note' : 'sheet';
    setIsUploading(prev => ({ ...prev, [typeKey]: true }));

    const uploadData = new FormData();
    uploadData.append('pdf', file);

    try {
      const res = await API.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFormData(prev => ({ ...prev, [field]: res.data.url }));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Échec du téléchargement.');
    } finally {
      setIsUploading(prev => ({ ...prev, [typeKey]: false }));
    }
  };

  return (
    <div className="text-custom-primary animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold font-['Outfit']">Gestion des Fonds</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Ajouter, modifier ou supprimer les fonds OPCVM de la plateforme.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-[#00AEEF] hover:bg-[#0095cc] text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-[#00AEEF]/20"
        >
          <Plus size={18} />
          <span>Ajouter un Fonds</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && !isModalOpen && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
          <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Data Table */}
      <div className="glass-card rounded-2xl shadow-sm border border-transparent dark:border-white/10 overflow-hidden bg-white/50 dark:bg-black/20 backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Nom du Fonds</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Classification</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Fréquence</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-white/10">
              {isFetching ? (
                <tr><td colSpan="4" className="text-center py-10 text-gray-500">Chargement des fonds...</td></tr>
              ) : funds.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-10 text-gray-500">Aucun fonds trouvé.</td></tr>
              ) : (
                funds.map((fund) => (
                  <tr key={fund.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                      {fund.Fonds}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 text-xs font-bold bg-[#1A3668]/10 text-[#1A3668] dark:bg-white/10 dark:text-gray-200 rounded-full border border-[#1A3668]/20 dark:border-white/20">
                        {fund.CLASSIFICATION}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 font-medium">
                      {fund.FréquenceVL}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => openModal(fund)}
                          className="p-2 text-gray-500 hover:text-[#00AEEF] hover:bg-[#00AEEF]/10 rounded-lg transition-colors border border-transparent hover:border-[#00AEEF]/20"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(fund.id)}
                          className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                          title="Delete"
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
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={closeModal}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#0f1b33] border border-gray-200 dark:border-white/10 shadow-2xl rounded-2xl z-10 custom-scrollbar"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-white/10 sticky top-0 bg-white/90 dark:bg-[#0f1b33]/90 backdrop-blur z-20">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white font-['Outfit']">
                  {editingId ? 'Modifier le Fonds' : 'Ajouter un Nouveau Fonds'}
                </h3>
                <button onClick={closeModal} className="text-gray-400 justify-self-end hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="p-6">
                {error && (
                  <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-600 dark:text-red-400 font-medium">
                    {error}
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Nom du Fonds</label>
                      <input 
                        type="text" required
                        value={formData.Fonds} onChange={e => setFormData({...formData, Fonds: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                        placeholder="ex. FCP AFG OPTIMAL FUND"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Classification</label>
                      <input 
                        type="text" required
                        value={formData.CLASSIFICATION} onChange={e => setFormData({...formData, CLASSIFICATION: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                        placeholder="ex. Diversifiée"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Fréquence VL</label>
                    <select 
                      required
                      value={formData.FréquenceVL} onChange={e => setFormData({...formData, FréquenceVL: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                    >
                      <option value="" disabled>Sélectionner la Fréquence</option>
                      <option value="Quotidienne">Quotidienne</option>
                      <option value="Hebdomadaire">Hebdomadaire</option>
                      <option value="Mensuelle">Mensuelle</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Description</label>
                    <textarea 
                      required rows={3}
                      value={formData.Description} onChange={e => setFormData({...formData, Description: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm resize-none text-gray-900 dark:text-white"
                      placeholder="Brève description de la stratégie du fonds..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Note d'information (PDF)</label>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={formData.Note_information}
                                className="flex-1 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 text-xs"
                                readOnly
                            />
                            <label className="cursor-pointer bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 px-3 py-2 rounded-xl text-xs font-bold transition-colors">
                                {isUploading.note ? '...' : 'Choisir'}
                                <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleUpload(e, 'Note_information')} />
                            </label>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Fiche Signalétique (PDF)</label>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={formData.Fiche_signaletique}
                                className="flex-1 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 text-xs"
                                readOnly
                            />
                            <label className="cursor-pointer bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 px-3 py-2 rounded-xl text-xs font-bold transition-colors">
                                {isUploading.sheet ? '...' : 'Choisir'}
                                <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleUpload(e, 'Fiche_signaletique')} />
                            </label>
                        </div>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-gray-100 dark:border-white/10 flex justify-end gap-3 rounded-b-2xl">
                    <button 
                      type="button" 
                      onClick={closeModal}
                      className="px-5 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors text-gray-700 dark:text-gray-300 pointer-events-auto"
                    >
                      Annuler
                    </button>
                    <button 
                      type="submit"
                      disabled={isLoading || isUploading.note || isUploading.sheet}
                      className="flex items-center gap-2 bg-gradient-to-r from-[#1A3668] to-[#00AEEF] hover:from-[#152C55] hover:to-[#0095CC] text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md disabled:opacity-70 pointer-events-auto"
                    >
                      {isLoading ? 'Enregistrement...' : <><Save size={16}/> {editingId ? 'Modifier le Fonds' : 'Enregistrer le Fonds'}</>}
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

export default Funds;
