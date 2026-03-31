import React from 'react';
import { Landmark, Mail, Phone, MapPin, Globe, MessageCircle } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border-light dark:border-border-dark pt-24 pb-12 transition-colors duration-300">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Column */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-gradient rounded-md flex items-center justify-center">
                <Landmark className="text-white" size={20} />
              </div>
              <span className="text-xl font-bold outfit-font text-main">
                ALPHA<span className="text-brand-secondary">VEST</span>
              </span>
            </div>
            <p className="text-dim text-sm leading-relaxed">
              Leader de la transformation numérique de la gestion d'actifs institutionnels avec précision, transparence et portée mondiale.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-main/50 border border-border-light dark:border-border-dark flex items-center justify-center text-dim hover:text-brand-secondary transition-colors">
                <Globe size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-main/50 border border-border-light dark:border-border-dark flex items-center justify-center text-dim hover:text-brand-secondary transition-colors">
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h4 className="text-main font-bold mb-6">Fonds d'Investissement</h4>
            <ul className="flex flex-col gap-4 text-dim">
              <li><a href="#" className="hover:text-brand-secondary transition-colors">Fonds d'Actions Mondiale</a></li>
              <li><a href="#" className="hover:text-brand-secondary transition-colors">Alpha Revenu Fixe</a></li>
              <li><a href="#" className="hover:text-brand-secondary transition-colors">Crédit Privé II</a></li>
              <li><a href="#" className="hover:text-brand-secondary transition-colors">Portefeuille Immobilier</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-main font-bold mb-6">Entreprise</h4>
            <ul className="flex flex-col gap-4 text-dim">
              <li><a href="#" className="hover:text-brand-secondary transition-colors">À Propos d'Alphavest</a></li>
              <li><a href="#" className="hover:text-brand-secondary transition-colors">Équipe Institutionnelle</a></li>
              <li><a href="#" className="hover:text-brand-secondary transition-colors">Perspectives de Marché</a></li>
              <li><a href="#" className="hover:text-brand-secondary transition-colors">Gouvernance</a></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="text-main font-bold mb-6">Nous Contacter</h4>
            <ul className="flex flex-col gap-4 text-dim">
              <li className="flex items-center gap-3 text-sm">
                <Mail size={16} className="text-brand-secondary" />
                ir@alphavest.com
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Phone size={16} className="text-brand-secondary" />
                +1 (800) 252-4283
              </li>
              <li className="flex items-center gap-3 text-sm">
                <MapPin size={16} className="text-brand-secondary" />
                District Financier, New York, NY
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border-light dark:border-border-dark flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-dim text-xs">
            © 2026 Alphavest Gestion d'Actifs. Tous droits réservés. Enregistré auprès de la SEC.
          </p>
          <div className="flex gap-8">
            <a href="#" className="text-dim text-xs hover:text-brand-secondary">Politique de Confidentialité</a>
            <a href="#" className="text-dim text-xs hover:text-brand-secondary">Conditions d'Utilisation</a>
            <a href="#" className="text-dim text-xs hover:text-brand-secondary">Divulgations Réglementaires</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
