import React from 'react';
import { Terminal, Shield, Cpu, Zap, CheckCircle2, Globe, Smartphone, Mail, Lock, Database } from 'lucide-react';

export default function FeaturesPage() {
  const features = [
    { title: 'SMS Pro & Notifications', desc: 'Passerelle d’envoi de SMS en masse avec accusés de réception temps réel.', icon: Smartphone },
    { title: 'Mail Flash Pro & Privé', desc: 'Gestion de campagnes e-mailing haut débit et boîtes mail sécurisées.', icon: Mail },
    { title: 'Flash Compte Pro v2', desc: 'Générateur et simulateur de comptes bancaires virtuels multi-thèmes.', icon: Shield },
    { title: 'Vérification IBAN & CB', desc: 'Algorithmes de contrôle de validité bancaire instantanés.', icon: Lock },
    { title: 'Mail Extractor & Scraper', desc: 'Extraction automatisée de leads ciblés à partir de sites web.', icon: Globe },
    { title: 'Google Gemini AI Engine', desc: 'Assistant IA générative côté serveur avec clé protégée et tokens gérés.', icon: Cpu },
  ];

  return (
    <div className="space-y-8 font-mono text-slate-100 max-w-6xl mx-auto pb-16">
      <div className="bg-[#0d1117] border border-[#30363d] p-6 sm:p-8">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Catalogue des Fonctionnalités SaaS</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Découvrez l'ensemble des modules professionnels intégrés dans PAXWA.roblot pour dynamiser votre productivité et vos campagnes marketing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => {
          const IconComp = f.icon;
          return (
            <div key={i} className="bg-[#0d1117] border border-[#30363d] p-6 space-y-3 hover:border-[#00ff00] transition-colors">
              <div className="w-10 h-10 bg-[#000000] border border-[#00ff00] text-[#00ff00] flex items-center justify-center">
                <IconComp className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-extrabold text-white">{f.title}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              <div className="pt-2 flex items-center gap-1.5 text-[11px] text-[#00ff00]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Disponible immédiatement</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
