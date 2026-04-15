import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  FileText,
  Download,
  TrendingUp,
  BarChart3,
  AlertCircle,
  ShieldAlert
} from 'lucide-react';
import API from '../api';

import RiskGauge from '../components/RiskGauge';

export default function Detailfond() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fund, setFund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [risk, setRisk] = useState(5);

  // FETCH FUND
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await API.get('/funds');

        const foundFund = res.data.find(
          f => String(f.id) === String(id)
        );

        if (!foundFund) {
          setError('Fonds introuvable.');
          setLoading(false);
          return;
        }

        setFund(foundFund);

      } catch (err) {
        console.error(err);
        setError('Erreur de connexion avec le serveur.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  // SET RISK SAFE NUMBER
  useEffect(() => {
    if (fund?.risques?.niveau) {
      setRisk(Number(fund.risques.niveau) || 5);
    }
  }, [fund]);

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
  };

  // LOADING
  if (loading) {
    return (
      <div className="pt-32 pb-20 px-6 min-h-screen flex items-center justify-center">
        <div className="text-blue-500 font-bold text-xl animate-pulse">
          Chargement...
        </div>
      </div>
    );
  }

  // ERROR
  if (error || !fund) {
    return (
      <div className="pt-32 pb-20 px-6 min-h-screen flex flex-col items-center justify-center gap-6">
        <AlertCircle size={60} className="text-red-500 opacity-60" />
        <h1 className="text-2xl font-bold">{error || 'Fonds introuvable'}</h1>

        <button
          onClick={() => navigate('/fond')}
          className="px-6 py-3 bg-blue-100 text-blue-600 rounded-xl font-bold flex items-center gap-2"
        >
          <ArrowLeft size={18} />
          Retour
        </button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 px-6 max-w-[90rem] mx-auto min-h-screen">

      {/* BACK */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <button
          onClick={() => navigate('/fond')}
          className="flex items-center gap-2 font-semibold text-gray-600 hover:text-blue-500"
        >
          <ArrowLeft size={18} />
          Retour
        </button>
      </motion.div>

      {/* HEADER */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="mt-8"
      >
        <div className="flex flex-col gap-3">

          <span className="text-sm font-bold text-blue-600 bg-blue-100 px-3 py-1 rounded-full w-fit">
            {fund.identite?.categorie || fund.identite?.Catégorie || 'N/A'}
          </span>

          <h1 className="text-4xl font-extrabold">
            {fund.identite?.nom}
          </h1>

          <p className="text-gray-500 font-medium">
            Benchmark: {fund.identite?.Benchmark}
          </p>

        </div>
      </motion.div>

      {/* CONTENT GRID */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10"
      >

        {/* LEFT */}
        <div className="lg:col-span-2 space-y-6">

          <div className="p-8 rounded-2xl border bg-white/50">
            <h3 className="flex items-center gap-2 font-bold text-xl mb-4">
              <BarChart3 />
              Description
            </h3>

            <p className="text-gray-600">
              {fund.description}
            </p>
          </div>

        </div>

        {/* RIGHT */}
        <div className="space-y-6">

          {/* RISK */}
          <div className="p-6 rounded-2xl border bg-white/50">
            <h3 className="flex items-center gap-2 font-bold mb-4">
              <ShieldAlert />
              Risque
            </h3>

            <RiskGauge risk={risk} onRiskChange={setRisk} />
          </div>

          {/* DOCUMENTS */}
          <div className="p-6 rounded-2xl border bg-white/50">
            <h3 className="flex items-center gap-2 font-bold mb-4">
              <FileText />
              Documents
            </h3>

            <div className="space-y-3">

              {fund.documents?.note_information && (
                <a
                  href={fund.documents.note_information}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-between items-center p-3 border rounded-xl hover:bg-gray-50"
                >
                  <span className="flex items-center gap-2">
                    <FileText size={16} />
                    Note d'information
                  </span>
                  <Download size={16} />
                </a>
              )}

              {fund.documents?.inventaire && (
                <a
                  href={fund.documents.inventaire}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-between items-center p-3 border rounded-xl hover:bg-gray-50"
                >
                  <span className="flex items-center gap-2">
                    <FileText size={16} />
                    Inventaire
                  </span>
                  <Download size={16} />
                </a>
              )}

              {fund.documents?.bulletin_souscription && (
                <a
                  href={fund.documents.bulletin_souscription}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-between items-center p-3 border rounded-xl hover:bg-gray-50"
                >
                  <span className="flex items-center gap-2">
                    <Download size={16} />
                    Bulletin
                  </span>
                  <Download size={16} />
                </a>
              )}

            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
