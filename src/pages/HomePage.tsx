import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, Shield, Cpu, Zap, ArrowRight, CheckCircle2, Globe, Smartphone, Code, Sparkles, Coins } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-12 font-mono text-slate-100 max-w-6xl mx-auto pb-16">
      {/* Hero Section */}
      <div className="relative bg-[#0d1117] border-2 border-[#30363d] p-6 sm:p-10 shadow-[0_0_50px_rgba(0,255,0,0.08)] overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#00ff00]/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-6 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#000000] border border-[#00ff00]/50 text-[#00ff00] text-xs font-bold">
            <span className="w-2 h-2 bg-[#00ff00] animate-ping" />
            <span>PAXWA.roblot OS v2.4 // PRODUCTION READY</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Plateforme SaaS & Boîte à Outils Pro Centralisée
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Centralisez vos besoins digitaux : outils de communication (SMS Pro, Mail Pro, numéros virtuels, flash compte, raccourcisseur d'URL), services de vérification avancés (sites web, IBAN/CB, téléphones) et gestion publicitaire multi-canaux.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => navigate('/tableau-de-bord')}
              className="px-6 py-3 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(0,255,0,0.4)] transition-all cursor-pointer"
            >
              <span>Accéder au Tableau de Bord</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/fonctionnalites')}
              className="px-6 py-3 bg-[#000000] hover:bg-[#161b22] text-white border border-[#30363d] hover:border-[#00ff00] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              Explorer les Fonctionnalités
            </button>
          </div>
        </div>
      </div>

      {/* Grid Modules Clés */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0d1117] border border-[#30363d] p-6 space-y-3">
          <div className="w-10 h-10 bg-[#000000] border border-[#00ff00] text-[#00ff00] flex items-center justify-center font-bold">
            <Zap className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-extrabold text-white">Boîte à Outils Pro</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            17 outils professionnels à accès libre ou payant via jetons (jt tokn) : extraction d'e-mails, mailing en masse, SMS pro, comptes flash v1 & v2.
          </p>
        </div>

        <div className="bg-[#0d1117] border border-[#30363d] p-6 space-y-3">
          <div className="w-10 h-10 bg-[#000000] border border-cyan-400 text-cyan-400 flex items-center justify-center font-bold">
            <Shield className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-extrabold text-white">Vérification & Sécurité</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Modules de contrôle et d'audit : vérification IBAN, cartes bancaires, e-mails, numéros de téléphone et analyse de conformité de sites web.
          </p>
        </div>

        <div className="bg-[#0d1117] border border-[#30363d] p-6 space-y-3">
          <div className="w-10 h-10 bg-[#000000] border border-amber-400 text-amber-400 flex items-center justify-center font-bold">
            <Cpu className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-extrabold text-white">Intelligence Artificielle</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Intégration native Google Gemini API pour la génération de contenu, automatisation marketing et assistants conversationnels sécurisés côté serveur.
          </p>
        </div>
      </div>
    </div>
  );
}
