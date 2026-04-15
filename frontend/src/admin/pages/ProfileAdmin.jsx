import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import API from '../../api';

export default function ProfileAdmin() {
  const [profile, setProfile] = useState({
    username: '',
    email: '',
  });

  const [formData, setFormData] = useState({
    newEmail: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showPasswords, setShowPasswords] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('email'); // 'email' or 'password'

  // Load profile data from token
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const decoded = JSON.parse(jsonPayload);
        setProfile({
          username: decoded.username || '',
          email: decoded.email || '',
        });
      } catch (err) {
        console.error('Error decoding token:', err);
      }
    }
  }, []);

  const handleShowPassword = (field) => {
    setShowPasswords({
      ...showPasswords,
      [field]: !showPasswords[field],
    });
  };

  const handleChangeEmail = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!formData.newEmail) {
      setMessage({ type: 'error', text: 'Please enter a new email' });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.newEmail)) {
      setMessage({ type: 'error', text: 'Invalid email format' });
      return;
    }

    setLoading(true);
    try {
      // This assumes your backend has an endpoint for changing email
      await API.put('/change-email', { newEmail: formData.newEmail });
      setMessage({ type: 'success', text: 'Email updated successfully!' });
      setFormData({ ...formData, newEmail: '' });
      // Update profile
      setProfile({ ...profile, email: formData.newEmail });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update email',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    // Validation
    if (!formData.oldPassword) {
      setMessage({ type: 'error', text: 'Please enter your current password' });
      return;
    }

    if (!formData.newPassword) {
      setMessage({ type: 'error', text: 'Please enter a new password' });
      return;
    }

    if (formData.newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters' });
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    if (formData.oldPassword === formData.newPassword) {
      setMessage({ type: 'error', text: 'New password must be different from current password' });
      return;
    }

    setLoading(true);
    try {
      await API.put('/change-password', {
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword,
      });
      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setFormData({
        ...formData,
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to change password',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-brand-blue mb-2">Mon Profil</h1>
          <p className="text-gray-500">Gérez vos paramètres personnels et de sécurité</p>
        </div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-3xl border border-[#1A3668]/10 p-6 md:p-8 mb-6"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <User size={32} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{profile.username}</h2>
              <p className="text-slate-500">{profile.email}</p>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex gap-4 mb-6"
        >
          <button
            onClick={() => {
              setActiveTab('email');
              setMessage({ type: '', text: '' });
            }}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold transition-all ${activeTab === 'email'
                ? 'bg-[#1A3668] text-white shadow-lg shadow-[#00AEEF]/20'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-[#00AEEF]/30 hover:text-slate-900'
              }`}
          >
            <Mail size={20} />
            Changer l'email
          </button>
          <button
            onClick={() => {
              setActiveTab('password');
              setMessage({ type: '', text: '' });
            }}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold transition-all ${activeTab === 'password'
                ? 'bg-[#1A3668] text-white shadow-lg shadow-[#00AEEF]/20'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-[#00AEEF]/30 hover:text-slate-900'
              }`}
          >
            <Lock size={20} />
            Changer le mot de passe
          </button>
        </motion.div>

        {/* Message Alert */}
        {message.text && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`flex items-start gap-3 p-4 rounded-lg mb-6 ${message.type === 'success'
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
              }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
            ) : (
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            )}
            <p
              className={`text-sm font-medium ${message.type === 'success' ? 'text-green-700' : 'text-red-700'
                }`}
            >
              {message.text}
            </p>
          </motion.div>
        )}

        {/* Change Email Tab */}
        {activeTab === 'email' && (
          <motion.div
            key="email"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-card rounded-3xl border border-[#1A3668]/10 p-6 md:p-8"
          >
            <h3 className="text-2xl font-bold text-custom-primary mb-6 flex items-center gap-2">
              <Mail className="text-[#00AEEF]" size={28} />
              Changer l'adresse email
            </h3>

            <form onSubmit={handleChangeEmail} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email actuel
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Mail size={20} />
                  </div>
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-3 text-slate-600 dark:text-slate-300 font-medium cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Nouvel email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Mail size={20} />
                  </div>
                  <input
                    type="email"
                    value={formData.newEmail}
                    onChange={(e) =>
                      setFormData({ ...formData, newEmail: e.target.value })
                    }
                    placeholder="votre.nouvel.email@example.com"
                    className="w-full bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-2 focus:ring-[#00AEEF]/20 transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !formData.newEmail}
                className="w-full bg-gradient-to-r from-[#1A3668] to-[#00AEEF] hover:from-[#152C55] hover:to-[#0095CC] disabled:from-slate-400 disabled:to-slate-500 text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#00AEEF]/20"
              >
                {loading ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    Mise à jour...
                  </>
                ) : (
                  <>
                    <Mail size={20} />
                    Mettre à jour l'email
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}

        {/* Change Password Tab */}
        {activeTab === 'password' && (
          <motion.div
            key="password"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-card rounded-3xl border border-[#1A3668]/10 p-6 md:p-8"
          >
            <h3 className="text-2xl font-bold text-custom-primary mb-6 flex items-center gap-2">
              <Lock className="text-[#00AEEF]" size={28} />
              Changer le mot de passe
            </h3>

            <form onSubmit={handleChangePassword} className="space-y-6">
              {/* Old Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Mot de passe actuel
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock size={20} />
                  </div>
                  <input
                    type={showPasswords.oldPassword ? 'text' : 'password'}
                    value={formData.oldPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, oldPassword: e.target.value })
                    }
                    placeholder="Entrez votre mot de passe actuel"
                    className="w-full bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-12 py-3 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-2 focus:ring-[#00AEEF]/20 transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleShowPassword('oldPassword')}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPasswords.oldPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock size={20} />
                  </div>
                  <input
                    type={showPasswords.newPassword ? 'text' : 'password'}
                    value={formData.newPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, newPassword: e.target.value })
                    }
                    placeholder="Entrez votre nouveau mot de passe"
                    className="w-full bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-12 py-3 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-2 focus:ring-[#00AEEF]/20 transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleShowPassword('newPassword')}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPasswords.newPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Minimum 8 caractères
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Confirmez le mot de passe
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock size={20} />
                  </div>
                  <input
                    type={showPasswords.confirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, confirmPassword: e.target.value })
                    }
                    placeholder="Confirmez votre nouveau mot de passe"
                    className="w-full bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl pl-12 pr-12 py-3 focus:outline-none focus:border-[#00AEEF]/50 focus:ring-2 focus:ring-[#00AEEF]/20 transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleShowPassword('confirmPassword')}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPasswords.confirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={
                  loading ||
                  !formData.oldPassword ||
                  !formData.newPassword ||
                  !formData.confirmPassword
                }
                className="w-full bg-gradient-to-r from-[#1A3668] to-[#00AEEF] hover:from-[#152C55] hover:to-[#0095CC] disabled:from-slate-400 disabled:to-slate-500 text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#00AEEF]/20"
              >
                {loading ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    Mise à jour...
                  </>
                ) : (
                  <>
                    <Lock size={20} />
                    Changer le mot de passe
                  </>
                )}
              </button>

              {/* Security Tips */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900 font-semibold mb-2">
                  💡 Conseils de sécurité:
                </p>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Utilisez au moins 8 caractères</li>
                  <li>Mélangez les majuscules, minuscules et chiffres</li>
                  <li>Évitez les mots de passe courants</li>
                  <li>Changez votre mot de passe régulièrement</li>
                </ul>
              </div>
            </form>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
