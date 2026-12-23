import React from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import { PageId } from '../types';
import {
  CreditCard,
  Wrench,
  BadgePercent,
  Bell,
  User,
  Share2,
  LogOut,
  Coins,
  Copy,
  Check,
  ChevronRight,
  ShieldCheck,
  Zap,
  Terminal,
  Activity,
  Cpu,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const { user, currentPage, setCurrentPage, notifications, addToast, logout } = useSupabase();
  const [copiedRef, setCopiedRef] = React.useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleCopyRef = () => {
    navigator.clipboard.writeText(user.refId);
    setCopiedRef(true);
    addToast('info', 'REF_COPIED', `User identifier ${user.refId} copied to clipboard.`);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const menuItems: { id: PageId; label: string; cmd: string; icon: React.ComponentType<{ className?: string }>; badge?: number | string }[] = [
    {
      id: 'achat-credit',
      label: 'Achat de jt tokn',
      cmd: 'tokn --buy',
      icon: CreditCard,
    },
    {
      id: 'boite-a-outils',
      label: 'Boîte à outils',
      cmd: 'tools --list',
      icon: Wrench,
    },
    {
      id: 'tarifs-flexibles',
      label: 'Tarifs flexibles',
      cmd: 'rates --view',
      icon: BadgePercent,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      cmd: 'alerts --tail',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      id: 'mon-compte',
      label: 'Mon compte',
      cmd: 'user --whoami',
      icon: User,
    },
    {
      id: 'p-affiliation',
      label: 'P-Affiliation',
      cmd: 'affil --stats',
      icon: Share2,
      badge: '15%',
    },
  ];

  const handleNavClick = (pageId: PageId) => {
    setCurrentPage(pageId);
    setMobileOpen(false);
  };

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    addToast('info', 'SESSION_LOCKED', 'Terminal verrouillé. Authentification requise.');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container: Linux Hacker Terminal Aesthetic */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0d1117] text-slate-200 flex flex-col border-r border-[#30363d] font-mono transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* 1. BRAND LOGO: PAXWA.roblot CLI Header */}
        <div className="px-5 py-4 border-b border-[#30363d] bg-[#000000] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-none bg-[#000000] border-2 border-[#00ff00] text-[#00ff00] flex items-center justify-center font-extrabold text-sm tracking-wider shadow-[0_0_10px_rgba(0,255,0,0.3)]">
              PR
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight text-white font-mono">
                  PAXWA<span className="text-[#00ff00]">.roblot</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded-none bg-[#00ff00]/20 text-[#00ff00] border border-[#00ff00]/40">
                  CLI
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
                Daemon // v2.4.9
              </p>
            </div>
          </div>
        </div>

        {/* 2. USER INFO WIDGET: jt tokn Balance & Ref */}
        <div className="p-3.5 mx-3.5 my-3.5 rounded-none bg-[#000000] border border-[#30363d] shadow-lg relative group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <span className="text-[#00ff00]">&gt;</span> Solde : {user.credits.toLocaleString('fr-FR')} jt tokn
            </span>
            <button
              onClick={() => handleNavClick('achat-credit')}
              className="text-[10px] font-bold text-[#00ff00] hover:text-white flex items-center gap-0.5 transition-colors cursor-pointer"
            >
              [RECHARGE]
            </button>
          </div>

          <div className="flex items-baseline justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-none bg-[#0d1117] border border-[#00ff00]/40 flex items-center justify-center text-[#00ff00]">
                <Coins className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-base font-extrabold text-white tabular-nums tracking-tight font-mono">
                  {user.credits.toLocaleString('fr-FR')}{' '}
                  <span className="text-xs font-bold text-[#00ff00]">jt tokn</span>
                </div>
                <div className="text-[11px] font-bold text-amber-400 font-mono mt-0.5">
                  (~ {(Math.round(user.credits / 2)).toLocaleString('fr-FR')} F CFA)
                </div>
              </div>
            </div>
          </div>

          {/* User Reference ID */}
          <div className="mt-2.5 pt-2.5 border-t border-[#21262d] flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 text-[10px]">REF:</span>
              <span className="text-white font-bold tracking-wider">
                {user.refId}
              </span>
            </div>
            <button
              onClick={handleCopyRef}
              title="Copier la référence"
              className="px-1.5 py-0.5 rounded-none bg-[#0d1117] border border-[#30363d] text-[10px] text-slate-400 hover:text-[#00ff00] hover:border-[#00ff00] transition-colors cursor-pointer font-bold"
            >
              {copiedRef ? (
                <span className="text-[#00ff00] flex items-center gap-1">
                  <Check className="w-3 h-3" /> OK
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Copy className="w-3 h-3" /> COPY
                </span>
              )}
            </button>
          </div>
        </div>

        {/* 3. NAVIGATION MENU: Terminal CLI Commands */}
        <div className="flex-1 px-2.5 py-1 space-y-1 overflow-y-auto">
          <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-600 flex items-center justify-between">
            <span>COMMAND_MENU</span>
            <span className="text-[9px] text-[#00ff00]">TTY0</span>
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              currentPage === item.id ||
              (item.id === 'boite-a-outils' && currentPage.startsWith('tool-'));

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-none text-xs font-mono transition-all group cursor-pointer border ${
                  isActive
                    ? 'bg-[#00ff00] text-black border-[#00ff00] font-extrabold shadow-[0_0_12px_rgba(0,255,0,0.35)]'
                    : 'bg-[#000000]/60 border-transparent text-slate-300 hover:text-[#00ff00] hover:border-[#30363d] hover:bg-[#000000]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={isActive ? 'text-black' : 'text-[#00ff00]'}>
                    $
                  </span>
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-black' : 'text-slate-400 group-hover:text-[#00ff00]'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.2 rounded-none uppercase ${
                      isActive
                        ? 'bg-black text-[#00ff00]'
                        : typeof item.badge === 'string'
                        ? 'bg-[#00ff00]/20 text-[#00ff00] border border-[#00ff00]/40'
                        : 'bg-rose-950 text-rose-300 border border-rose-500/50'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 4. FOOTER: Profile & Déconnexion (CLI terminal style) */}
        <div className="p-3 border-t border-[#30363d] space-y-2 bg-[#000000]">
          <div className="flex items-center gap-2 px-2.5 py-1.5 bg-[#0d1117] border border-[#30363d] text-[11px] text-slate-400">
            <span className="w-2 h-2 rounded-none bg-[#00ff00] shadow-[0_0_6px_#00ff00]" />
            <div className="truncate flex-1">
              <span className="text-white font-bold truncate block">{user.prenom} {user.nom}</span>
              <span className="text-[10px] text-slate-500 font-mono truncate block">{user.email}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-none text-xs font-bold text-slate-400 hover:text-red-400 bg-[#0d1117] hover:bg-red-950/30 border border-[#30363d] hover:border-red-500/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>exit 0 (Déconnexion)</span>
          </button>
        </div>
      </aside>
    </>
  );
};
