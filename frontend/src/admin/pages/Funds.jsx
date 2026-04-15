import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, X, AlertCircle, Save } from 'lucide-react';
import API from '../../api';

const initialFormState = {
  nom: '',
  categorie: '',
  devise: 'MAD',
  Benchmark: '',
  Valorisation: 'Quotidienne',
  VL: 1000,
  Date: '',
  niveau: '',
  note_information: '',
  inventaire: '',
  bulletin_souscription: '',
  description: ''
};

// Flatten a nested fund object into form fields
const flattenFund = (fund) => ({
  nom: fund.identite?.nom || '',
  categorie: fund.identite?.categorie || '',
  devise: fund.identite?.devise || 'MAD',
  Benchmark: fund.identite?.Benchmark || '',
  Valorisation: fund.fonctionnement?.Valorisation || 'Quotidienne',
  VL: fund.performance?.VL || 1000,
  Date: fund.performance?.Date || '',
  niveau: fund.risques?.niveau || '',
  note_information: fund.documents?.note_information || '',
  inventaire: fund.documents?.inventaire || '',
  bulletin_souscription: fund.documents?.bulletin_souscription || '',
  description: fund.description || '',
});

// Build nested fund object from flat form data
const buildFundPayload = (formData, id = null) => {
  const payload = {
    identite: {
      nom: formData.nom,
      categorie: formData.categorie,
      devise: formData.devise,
      Benchmark: formData.Benchmark,
    },
    fonctionnement: {
      Valorisation: formData.Valorisation,
    },
    performance: {
      VL: formData.VL,
      Date: formData.Date,
    },
    risques: {
      niveau: formData.niveau,
    },
    documents: {
      note_information: formData.note_information,
      inventaire: formData.inventaire,
      bulletin_souscription: formData.bulletin_souscription,
    },
    description: formData.description,
  };
  if (id) payload.id = id;
  
  // Ensure numerical types
  if (payload.performance) payload.performance.VL = Number(payload.performance.VL);
  if (payload.risques) payload.risques.niveau = Number(payload.risques.niveau);
  
  return payload;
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
      const res = await API.get('/funds');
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
      setFormData(flattenFund(fund));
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
      const payload = buildFundPayload(formData, editingId || undefined);
      if (editingId) {
        const res = await API.put(`/funds/${editingId}`, payload);
        setFunds(funds.map(f => f.id === editingId ? res.data : f));
      } else {
        const res = await API.post('/funds', payload);
        setFunds(prev => [...prev, res.data]);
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
      await API.delete(`/funds/${id}`);
      setFunds(funds.filter(f => f.id !== id));
      showSuccess("Fonds supprimé avec succès.");
    } catch (err) {
      alert('Échec de la suppression.');
    }
  };

  // PDF Upload state
const [isUploading, setIsUploading] = useState({
  note_information: false,
  inventaire: false,
  bulletin_souscription: false
});

const handleUpload = async (e, field) => {
  const file = e.target.files[0];
  if (!file) return;

  if (file.type !== 'application/pdf') {
    alert('Veuillez sélectionner un fichier PDF.');
    return;
  }

  // ✅ use field directly
  setIsUploading(prev => ({ ...prev, [field]: true }));

  const uploadData = new FormData();
  uploadData.append('type', field); // Append type BEFORE file for multer to see it in req.body
  uploadData.append('pdf', file);

  try {
    const res = await API.post('/upload', uploadData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    setFormData(prev => ({
      ...prev,
      [field]: res.data.url
    }));

  } catch (err) {
    console.error(err);
    alert(err.response?.data?.message || 'Échec du téléchargement.');
  } finally {
    setIsUploading(prev => ({ ...prev, [field]: false }));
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
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">categorie</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Benchmark</th>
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
                      {fund.identite?.nom}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 text-xs font-bold bg-[#1A3668]/10 text-[#1A3668] dark:bg-white/10 dark:text-gray-200 rounded-full border border-[#1A3668]/20 dark:border-white/20">
                        {fund.identite?.categorie}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 font-medium">
                      {fund.identite?.Benchmark}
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

                  {/* Identité */}
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 pb-1 border-b border-gray-100 dark:border-white/10">Identité</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Nom du Fonds</label>
                      <input 
                        type="text" required
                        value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                        placeholder="ex. FCP AFG OPTIMAL FUND"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">categorie</label>
                      <input 
                        type="text" required
                        value={formData.categorie} onChange={e => setFormData({...formData, categorie: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                        placeholder="ex. Diversifiée, Actions, OMLT..."
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Devise</label>
                      <input 
                        type="text"
                        value={formData.devise} onChange={e => setFormData({...formData, devise: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                        placeholder="MAD"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Benchmark</label>
                      <input 
                        type="text"
                        value={formData.Benchmark} onChange={e => setFormData({...formData, Benchmark: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                        placeholder="MONIA"
                      />
                    </div>
                  </div>

                  {/* Fonctionnement & Performance */}
                  <div className="flex items-center gap-2 mb-4 mt-6">
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 pb-1 border-b border-gray-100 dark:border-white/10 flex-1">Fonctionnement & Performance</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Valorisation</label>
                      <select 
                        required
                        value={formData.Valorisation} onChange={e => setFormData({...formData, Valorisation: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                      >
                        <option value="Quotidienne">Quotidienne</option>
                        <option value="Hebdomadaire">Hebdomadaire</option>
                        <option value="Mensuelle">Mensuelle</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Risques (1-10)</label>
                      <input 
                        type="number" min="1" max="10" required
                        value={formData.niveau} onChange={e => setFormData({...formData, niveau: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                        placeholder="1"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">VL actuelle</label>
                      <input 
                        type="number" step="0.01" required
                        value={formData.VL} onChange={e => setFormData({...formData, VL: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                        placeholder="1000.00"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Date de VL</label>
                      <input 
                        type="date"
                        value={formData.Date} onChange={e => setFormData({...formData, Date: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 pb-1 border-b border-gray-100 dark:border-white/10">Description</p>
                  <div className="space-y-1.5">
                    <textarea 
                      required rows={3}
                      value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-1 focus:ring-[#00AEEF]/50 text-sm resize-none text-gray-900 dark:text-white"
                      placeholder="Brève description de la stratégie du fonds..."
                    />
                  </div>

                  {/* Documents */}
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 pb-1 border-b border-gray-100 dark:border-white/10">Documents</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Note d'information (PDF)</label>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={formData.note_information}
                                className="flex-1 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 text-xs"
                                readOnly
                            />
                            <label className="cursor-pointer bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 px-3 py-2 rounded-xl text-xs font-bold transition-colors">
                                {isUploading.note_information ? '...' : 'Choisir'}
                                <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleUpload(e, 'note_information')} />
                            </label>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Inventaire (PDF)</label>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={formData.inventaire}
                                className="flex-1 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 text-xs"
                                readOnly
                            />
                            <label className="cursor-pointer bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 px-3 py-2 rounded-xl text-xs font-bold transition-colors">
                                {isUploading.inventaire ? '...' : 'Choisir'}
                                <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleUpload(e, 'inventaire')} />
                            </label>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Bulletin Souscription (PDF)</label>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={formData.bulletin_souscription}
                                className="flex-1 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2 text-xs"
                                readOnly
                            />
                            <label className="cursor-pointer bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 px-3 py-2 rounded-xl text-xs font-bold transition-colors">
                                {isUploading.bulletin_souscription ? '...' : 'Choisir'}
                                <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleUpload(e, 'bulletin_souscription')} />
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
                      disabled={isLoading || isUploading.note_information || isUploading.inventaire || isUploading.bulletin_souscription}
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
