import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import { PageId } from '../types';
import {
  Menu,
  Coins,
  Bell,
  ChevronRight,
  Shield,
  RotateCcw,
  Plus,
  CheckCheck,
  User as UserIcon,
  Sparkles,
  Terminal,
} from 'lucide-react';

interface HeaderProps {
  onToggleMobile: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobile }) => {
  const {
    user,
    currentPage,
    setCurrentPage,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    resetDemoData,
  } = useSupabase();

  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getPageTitle = (page: PageId) => {
    switch (page) {
      case 'achat-credit':
        return 'Achat de jt tokn';
      case 'boite-a-outils':
        return 'Boîte à outils';
      case 'tool-flash-compte-v2':
        return 'Flash Compte Pro v2';
      case 'tool-sms-pro':
        return 'SMS Pro';
      case 'tool-mail-flash-pro':
        return 'Mail Flash Pro';
      case 'tool-mail-pro-prive':
        return 'Mail Pro Privé';
      case 'tool-flash-compte-v1':
        return 'Flash Compte Pro v1';
      case 'tool-code-coupon':
        return 'Collecte de code coupon';
      case 'tool-verify-iban':
        return 'Vérification IBAN / CB';
      case 'tool-verify-email':
        return "Vérification d'un e-mail";
      case 'tool-verify-phone':
        return "Vérification d'un numéro de téléphone";
      case 'tool-mail-extractor':
        return 'Mail Extractor';
      case 'tool-verify-website':
        return "Vérification d'un site web";
      case 'tool-url-shortener':
        return "Raccourcissement d'URL";
      case 'tool-crypto-usdt':
        return 'Vente de Crypto USDT';
      case 'tool-emailing-masse':
        return 'E-mailing en masse';
      case 'tool-virtual-numbers':
        return 'Numéros virtuels';
      case 'tool-virtual-cards':
        return 'Cartes virtuelles';
      case 'tarifs-flexibles':
        return 'Tarifs flexibles';
      case 'notifications':
        return 'Notifications';
      case 'mon-compte':
        return 'Mon compte';
      case 'p-affiliation':
        return 'Programme P-Affiliation';
      default:
        return 'Console';
    }
  };

  const isToolSubpage = currentPage.startsWith('tool-');

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#0d1117] border-b border-[#30363d] px-4 sm:px-6 flex items-center justify-between font-mono">
      {/* LEFT: Mobile toggle & Breadcrumb Trail */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobile}
          className="p-1.5 rounded-none text-slate-400 hover:text-[#00ff00] hover:bg-[#000000] border border-[#30363d] lg:hidden transition-colors cursor-pointer"
          aria-label="Ouvrir le terminal"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Linux CLI Prompt Breadcrumb */}
        <nav aria-label="Fil d'ariane" className="flex items-center text-xs font-mono text-slate-400">
          <button
            onClick={() => setCurrentPage('achat-credit')}
            className="hover:text-[#00ff00] text-slate-300 font-bold transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5"
          >
            <span className="text-[#00ff00]">root@paxwa:~$</span>
            <span className="hidden sm:inline">modules</span>
          </button>

          <span className="mx-1.5 text-slate-600">/</span>

          {isToolSubpage ? (
            <>
              <button
                onClick={() => setCurrentPage('boite-a-outils')}
                className="hover:text-[#00ff00] transition-colors whitespace-nowrap cursor-pointer"
              >
                boite-a-outils
              </button>
              <span className="mx-1.5 text-slate-600">/</span>
              <span className="text-[#00ff00] font-bold truncate max-w-[160px] sm:max-w-none">
                {currentPage.replace('tool-', '')}
              </span>
            </>
          ) : (
            <span className="text-white font-bold truncate">
              {getPageTitle(currentPage).toLowerCase().replace(/\s+/g, '-')}
            </span>
          )}
        </nav>
      </div>

      {/* RIGHT: Quick Token Balance, Notifications & PR Profile Badge */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Quick Recharge Pill / Balance with jt tokn & F CFA equivalence */}
        <button
          onClick={() => setCurrentPage('achat-credit')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-none bg-[#000000] border border-[#00ff00]/60 hover:border-[#00ff00] hover:bg-[#00ff00]/10 text-white transition-all shadow-[0_0_8px_rgba(0,255,0,0.2)] group cursor-pointer"
          title="Approvisionner votre solde en jt tokn"
        >
          <Coins className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
          <div className="text-xs font-extrabold tabular-nums font-mono text-white flex items-center gap-1.5">
            <span>{user.credits.toLocaleString('fr-FR')} <span className="text-[#00ff00] font-bold">jt tokn</span></span>
            <span className="text-amber-400 font-semibold text-[11px] hidden sm:inline">(~ {(Math.round(user.credits / 2)).toLocaleString('fr-FR')} F CFA)</span>
          </div>
          <div className="hidden md:flex items-center justify-center px-1.5 py-0.2 bg-[#00ff00] text-black text-[10px] font-extrabold">
            +BUY
          </div>
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotificationsDropdown((prev) => !prev)}
            className="relative p-1.5 rounded-none text-slate-400 hover:text-white bg-[#000000] border border-[#30363d] hover:border-slate-500 transition-colors cursor-pointer"
            aria-label="Voir les notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-none bg-rose-500 shadow-[0_0_6px_#f43f5e]" />
            )}
          </button>

          {showNotificationsDropdown && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowNotificationsDropdown(false)}
              />
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-none bg-[#0d1117] border border-[#30363d] shadow-2xl z-40 p-3 text-slate-200 font-mono">
                <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
                  <div className="flex items-center gap-2">
                    <span className="text-[#00ff00] text-xs font-bold">&gt;</span>
                    <h3 className="font-bold text-xs text-white uppercase tracking-wider">SYSTEM_LOGS</h3>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-none bg-rose-950 text-rose-300 border border-rose-500/50">
                        {unreadCount} NEW
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-[11px] text-[#00ff00] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3 h-3" />
                      clear_all
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto py-2 divide-y divide-[#21262d]">
                  {notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationAsRead(n.id)}
                      className={`py-2 px-2 rounded-none cursor-pointer transition-colors ${
                        !n.isRead ? 'bg-[#00ff00]/10 border-l-2 border-[#00ff00]' : 'hover:bg-[#000000]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-white">
                        <span className="truncate">{n.title}</span>
                        <span className="text-[10px] text-slate-500 font-normal shrink-0 ml-2">
                          {n.timestamp.split('à')[0]}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#30363d] text-center">
                  <button
                    onClick={() => {
                      setCurrentPage('notifications');
                      setShowNotificationsDropdown(false);
                    }}
                    className="text-[11px] text-[#00ff00] hover:underline font-bold cursor-pointer"
                  >
                    cat /var/log/notifications
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Demo reset quick action */}
        <button
          onClick={resetDemoData}
          title="Réinitialiser les données de démonstration"
          className="p-1.5 rounded-none text-slate-400 hover:text-white bg-[#000000] border border-[#30363d] hover:border-slate-500 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {/* Stylized "PR" Tech Logo Badge in Top Bar */}
        <button
          onClick={() => setCurrentPage('mon-compte')}
          className="flex items-center gap-2 pl-2 border-l border-[#30363d] hover:opacity-90 transition-opacity cursor-pointer group"
          title="Profil PAXWA"
        >
          <div className="w-7 h-7 rounded-none bg-[#000000] border border-[#00ff00] text-[#00ff00] font-extrabold text-xs flex items-center justify-center shadow-[0_0_8px_rgba(0,255,0,0.25)]">
            PR
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-bold text-white leading-none">
              {user.prenom} {user.nom}
            </p>
            <p className="text-[10px] text-slate-500 leading-tight mt-0.5 font-mono">
              Ref: <span className="text-[#00ff00]">{user.refId}</span>
            </p>
          </div>
        </button>
      </div>
    </header>
  );
};
