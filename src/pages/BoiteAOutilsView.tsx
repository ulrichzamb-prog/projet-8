import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import { ToolItem } from '../types';
import { ToolRunModal } from '../components/ToolRunModal';
import {
  MessageSquare,
  Mail,
  ShieldCheck,
  CreditCard,
  Zap,
  Ticket,
  CheckCircle,
  Smartphone,
  FileSearch,
  Globe,
  Link,
  Coins,
  Send,
  PhoneCall,
  Lock,
  ArrowRight,
  Terminal,
} from 'lucide-react';

export const BoiteAOutilsView: React.FC = () => {
  const { setCurrentPage, addToast } = useSupabase();
  const [activeModalTool, setActiveModalTool] = useState<ToolItem | null>(null);

  // PAID TOOLS LIST (Prices in jt tokn)
  const paidTools: ToolItem[] = [
    {
      id: 'sms-pro',
      title: 'SMS Pro',
      category: 'paid',
      description: 'Envoi groupé ou ciblé avec sender ID personnalisé et accusés de réception en direct.',
      costCredits: 500,
      iconName: 'MessageSquare',
      color: 'bg-[#000000] text-[#00ff00] border-[#00ff00]/40',
      isAvailable: true,
    },
    {
      id: 'mail-flash-pro',
      title: 'Mail Flash Pro',
      category: 'paid',
      description: 'Routeur SMTP ultra-rapide haute délivrabilité pour campagnes prioritaires.',
      costCredits: 1000,
      iconName: 'Mail',
      color: 'bg-[#000000] text-[#00ff00] border-[#00ff00]/40',
      isAvailable: true,
    },
    {
      id: 'mail-pro-prive',
      title: 'Mail Pro Privé',
      category: 'paid',
      description: 'Relais SMTP haute anonymisation chiffré de bout en bout avec option PGP.',
      costCredits: 1000,
      iconName: 'ShieldCheck',
      color: 'bg-[#000000] text-purple-400 border-purple-500/40',
      isAvailable: true,
    },
    {
      id: 'flash-compte-v1',
      title: 'Flash Compte Pro v1',
      category: 'paid',
      description: 'Espace client bancaire de démonstration classique avec suivi de lien legacy.',
      costCredits: 1500,
      iconName: 'CreditCard',
      color: 'bg-[#000000] text-amber-400 border-amber-500/40',
      isAvailable: true,
    },
    {
      id: 'tool-flash-compte-v2',
      title: 'Flash Compte Pro v2',
      category: 'paid',
      badge: 'NEW',
      description: 'Génération v2 : multi-devises, alertes connexion, interface client ultra-réaliste PAXWA.',
      costCredits: 2500,
      iconName: 'Zap',
      color: 'bg-[#000000] text-[#00ff00] border-[#00ff00]',
      isAvailable: true,
    },
    {
      id: 'code-coupon',
      title: 'Collecte de code coupon',
      category: 'paid',
      description: 'Déploiement de portails de collecte PCS, Transcash, Neosurf & Paysafecard.',
      costCredits: 2000,
      iconName: 'Ticket',
      color: 'bg-[#000000] text-rose-400 border-rose-500/40',
      isAvailable: true,
    },
    {
      id: 'verify-iban',
      title: 'Vérification IBAN / CB',
      category: 'paid',
      description: 'Validation de structure ISO 13616, algorithme Luhn et lookup BIN bancaire.',
      costCredits: 300,
      iconName: 'CheckCircle',
      color: 'bg-[#000000] text-teal-400 border-teal-500/40',
      isAvailable: true,
    },
    {
      id: 'verify-email',
      title: "Vérification d'un e-mail",
      category: 'paid',
      description: 'Contrôle DNS MX, détection jetable (disposable mail) et ping SMTP en direct.',
      costCredits: 200,
      iconName: 'Mail',
      color: 'bg-[#000000] text-cyan-400 border-cyan-500/40',
      isAvailable: true,
    },
    {
      id: 'verify-phone',
      title: "Vérification d'un numéro de téléphone",
      category: 'paid',
      description: 'Lookup opérateur HLR mondial, détection ligne fixe / mobile et itinérance.',
      costCredits: 200,
      iconName: 'Smartphone',
      color: 'bg-[#000000] text-sky-400 border-sky-500/40',
      isAvailable: true,
    },
  ];

  // FREE TOOLS LIST
  const freeTools: ToolItem[] = [
    {
      id: 'mail-extractor',
      title: 'Mail Extractor',
      category: 'free',
      description: 'Extrayez instantanément toutes les adresses e-mails d’un fichier brut, dump ou page web.',
      iconName: 'FileSearch',
      color: 'bg-[#000000] text-cyan-400 border-cyan-500/40',
      isAvailable: true,
    },
    {
      id: 'verify-website',
      title: "Vérification d'un site web",
      category: 'free',
      description: 'Analyse d’en-têtes HTTP, certificat SSL, score de réputation et temps de réponse.',
      iconName: 'Globe',
      color: 'bg-[#000000] text-blue-400 border-blue-500/40',
      isAvailable: true,
    },
    {
      id: 'url-shortener',
      title: "Raccourcissement d'URL",
      category: 'free',
      description: 'Générez des liens courts personnalisés avec suivi des clics et masquage de referer.',
      iconName: 'Link',
      color: 'bg-[#000000] text-[#00ff00] border-[#00ff00]/40',
      isAvailable: true,
    },
    {
      id: 'crypto-usdt',
      title: 'Vente de Crypto USDT',
      category: 'free',
      description: 'Calculateur de conversion temps réel USDT TRC20 / ERC20 vers Mobile Money F CFA.',
      iconName: 'Coins',
      color: 'bg-[#000000] text-amber-400 border-amber-500/40',
      isAvailable: true,
    },
    {
      id: 'emailing-masse',
      title: 'E-mailing en masse',
      category: 'free',
      badge: 'NEW',
      description: 'Créateur de templates HTML responsive avec segmentation de liste de diffusion.',
      iconName: 'Send',
      color: 'bg-[#000000] text-fuchsia-400 border-fuchsia-500/40',
      isAvailable: true,
    },
    {
      id: 'virtual-numbers',
      title: 'Numéros virtuels',
      category: 'free',
      description: 'Réception SMS de test gratuite sur pools de numéros publics internationaux.',
      iconName: 'PhoneCall',
      color: 'bg-[#000000] text-indigo-400 border-indigo-500/40',
      isAvailable: true,
    },
    {
      id: 'virtual-cards',
      title: 'Cartes virtuelles',
      category: 'free',
      badge: 'NEW',
      description: 'Simulateur de génération BIN de cartes de test pour environnements de paiement.',
      iconName: 'CreditCard',
      color: 'bg-[#000000] text-rose-400 border-rose-500/40',
      isAvailable: true,
    },
  ];

  // LOCKED TOOLS LIST
  const lockedTools: ToolItem[] = [
    {
      id: 'google-ads',
      title: 'Google Ads',
      category: 'locked',
      description: 'Gestion de budgets de campagnes publicitaires sponsorisées Google Ads.',
      iconName: 'Lock',
      color: 'bg-[#000000] text-red-400 border-red-500/40',
      statusText: 'Indisponible - En maintenance',
      isAvailable: false,
    },
    {
      id: 'bing-ads',
      title: 'Bing Ads',
      category: 'locked',
      description: 'Gestion et automatisation des campagnes Microsoft Bing Advertising.',
      iconName: 'Lock',
      color: 'bg-[#000000] text-red-400 border-red-500/40',
      statusText: 'Indisponible - En maintenance',
      isAvailable: false,
    },
    {
      id: 'facebook-ads',
      title: 'Facebook Ads',
      category: 'locked',
      description: 'Pilotage de comptes publicitaires Meta Business Manager et Pixel.',
      iconName: 'Lock',
      color: 'bg-[#000000] text-red-400 border-red-500/40',
      statusText: 'Indisponible - En maintenance',
      isAvailable: false,
    },
  ];

  const handleToolClick = (tool: ToolItem) => {
    if (!tool.isAvailable) {
      addToast('warning', tool.title, 'Ce module est temporairement indisponible pour maintenance réseau.');
      return;
    }

    if (tool.id === 'tool-flash-compte-v2') {
      setCurrentPage('tool-flash-compte-v2');
      return;
    }

    const toolRouteMap: Record<string, import('../types').PageId> = {
      'sms-pro': 'tool-sms-pro',
      'mail-flash-pro': 'tool-mail-flash-pro',
      'mail-pro-prive': 'tool-mail-pro-prive',
      'flash-compte-v1': 'tool-flash-compte-v1',
      'code-coupon': 'tool-code-coupon',
      'verify-iban': 'tool-verify-iban',
      'verify-email': 'tool-verify-email',
      'verify-phone': 'tool-verify-phone',
      'mail-extractor': 'tool-mail-extractor',
      'verify-website': 'tool-verify-website',
      'url-shortener': 'tool-url-shortener',
      'crypto-usdt': 'tool-crypto-usdt',
      'emailing-masse': 'tool-emailing-masse',
      'virtual-numbers': 'tool-virtual-numbers',
      'virtual-cards': 'tool-virtual-cards',
    };

    if (toolRouteMap[tool.id]) {
      setCurrentPage(toolRouteMap[tool.id]);
      return;
    }

    setActiveModalTool(tool);
  };

  const renderIcon = (name: string, className = 'w-4 h-4') => {
    switch (name) {
      case 'MessageSquare':
        return <MessageSquare className={className} />;
      case 'Mail':
        return <Mail className={className} />;
      case 'ShieldCheck':
        return <ShieldCheck className={className} />;
      case 'CreditCard':
        return <CreditCard className={className} />;
      case 'Zap':
        return <Zap className={className} />;
      case 'Ticket':
        return <Ticket className={className} />;
      case 'CheckCircle':
        return <CheckCircle className={className} />;
      case 'Smartphone':
        return <Smartphone className={className} />;
      case 'FileSearch':
        return <FileSearch className={className} />;
      case 'Globe':
        return <Globe className={className} />;
      case 'Link':
        return <Link className={className} />;
      case 'Coins':
        return <Coins className={className} />;
      case 'Send':
        return <Send className={className} />;
      case 'PhoneCall':
        return <PhoneCall className={className} />;
      default:
        return <Lock className={className} />;
    }
  };

  return (
    <div className="space-y-6 font-mono text-slate-100">
      {/* Page Title & Overview */}
      <div className="pb-4 border-b border-[#30363d] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00] font-bold text-xl">$</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Boîte à outils PAXWA
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            CLI Registry // Modules professionnels à débit instantané en jt tokn et utilitaires libres
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-none bg-[#00ff00] shadow-[0_0_6px_#00ff00]" />
            <span className="text-[#00ff00] font-bold">PAID</span>
          </div>
          <span className="text-slate-600">·</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-none bg-cyan-400" />
            <span className="text-cyan-400 font-bold">FREE</span>
          </div>
          <span className="text-slate-600">·</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-none bg-red-500" />
            <span className="text-red-400 font-bold">OFFLINE</span>
          </div>
        </div>
      </div>

      {/* Two Distinct Grid Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT GRID: Outils à accès payant */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <div className="flex items-center gap-2 text-white font-extrabold text-sm">
              <Terminal className="w-4 h-4 text-[#00ff00]" />
              <span>[01] OUTILS À ACCÈS PAYANT</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              Débit sur solde jt tokn
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paidTools.map((tool) => {
              const isFlashV2 = tool.id === 'tool-flash-compte-v2';
              return (
                <button
                  key={tool.id}
                  onClick={() => handleToolClick(tool)}
                  className={`text-left p-3.5 rounded-none border transition-all flex flex-col justify-between group cursor-pointer ${
                    isFlashV2
                      ? 'border-[#00ff00] bg-[#000000] shadow-[0_0_15px_rgba(0,255,0,0.3)] ring-1 ring-[#00ff00]'
                      : 'border-[#30363d] hover:border-[#00ff00]/60 bg-[#0d1117] hover:bg-[#000000]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div
                        className={`w-7 h-7 rounded-none flex items-center justify-center border ${tool.color}`}
                      >
                        {renderIcon(tool.iconName)}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {tool.badge && (
                          <span className="px-1.5 py-0.2 rounded-none bg-[#00ff00] text-black text-[9px] font-extrabold tracking-widest uppercase">
                            {tool.badge}
                          </span>
                        )}
                        {tool.costCredits && (
                          <span className="text-[10px] font-mono text-[#00ff00] font-bold">
                            {tool.costCredits.toLocaleString()} jt tokn
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="font-extrabold text-xs text-white group-hover:text-[#00ff00] transition-colors flex items-center justify-between">
                      <span>{tool.title}</span>
                      <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-[#00ff00] group-hover:translate-x-0.5 transition-all" />
                    </h3>

                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed font-mono">
                      {tool.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#21262d] flex items-center justify-between text-[10px]">
                    <span className="text-[#00ff00] font-bold">
                      {isFlashV2 ? '> OPEN_MODULE_V2' : '> EXECUTE_TOOL'}
                    </span>
                    <span className="text-slate-500 font-mono">ONLINE</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT GRID: Outils à accès libre + Locked Ads */}
        <div className="space-y-6">
          {/* Outils à accès libre */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
              <div className="flex items-center gap-2 text-white font-extrabold text-sm">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span>[02] OUTILS À ACCÈS LIBRE</span>
              </div>
              <span className="text-[10px] text-cyan-400 font-bold">
                0 TOKENS REQUIS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {freeTools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => handleToolClick(tool)}
                  className="text-left p-3.5 rounded-none border border-[#30363d] bg-[#0d1117] hover:border-cyan-400 hover:bg-[#000000] transition-all flex flex-col justify-between group cursor-pointer"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div
                        className={`w-7 h-7 rounded-none flex items-center justify-center border ${tool.color}`}
                      >
                        {renderIcon(tool.iconName)}
                      </div>

                      {tool.badge && (
                        <span className="px-1.5 py-0.2 rounded-none bg-cyan-400 text-black text-[9px] font-extrabold tracking-widest uppercase">
                          {tool.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-xs text-white group-hover:text-cyan-300 transition-colors flex items-center justify-between">
                      <span>{tool.title}</span>
                      <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                    </h3>

                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed font-mono">
                      {tool.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#21262d] flex items-center justify-between text-[10px]">
                    <span className="text-cyan-400 font-bold">
                      &gt; RUN_FREE
                    </span>
                    <span className="text-slate-500 font-mono">FREEWARE</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Locked Ads Sponsorisés */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
              <div className="flex items-center gap-2 text-red-400 font-extrabold text-xs">
                <Lock className="w-3.5 h-3.5" />
                <span>[03] RÉSEAUX ADS (MAINTENANCE)</span>
              </div>
              <span className="text-[10px] text-red-400 font-mono">
                LOCKED
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {lockedTools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => handleToolClick(tool)}
                  className="p-3 rounded-none border border-red-500/30 bg-[#000000] text-left hover:bg-red-950/20 transition-colors cursor-not-allowed group font-mono"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="w-6 h-6 rounded-none bg-red-950 border border-red-500/50 text-red-400 flex items-center justify-center">
                      <Lock className="w-3 h-3" />
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-widest px-1 py-0.2 bg-red-950 text-red-300 border border-red-500/40">
                      OFF
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-white">{tool.title}</h4>
                  <p className="text-[10px] text-red-400 mt-1">
                    {tool.statusText}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal runner for free & paid tools */}
      <ToolRunModal
        tool={activeModalTool}
        onClose={() => setActiveModalTool(null)}
      />
    </div>
  );
};
