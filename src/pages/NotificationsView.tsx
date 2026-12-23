import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import {
  CheckCheck,
  Clock,
} from 'lucide-react';

export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useSupabase();
  const [filterType, setFilterType] = useState<'all' | 'credit' | 'tool' | 'security'>('all');

  const filteredNotifications = notifications.filter((n) => {
    if (filterType === 'credit') return n.type === 'credit';
    if (filterType === 'tool') return n.type === 'tool';
    if (filterType === 'security') return n.type === 'security' || n.type === 'account';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 font-mono text-slate-100">
      {/* Header */}
      <div className="pb-4 border-b border-[#30363d] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00] font-bold text-xl">$</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Journal des notifications
            </h1>
            {unreadCount > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-none bg-rose-950 text-rose-300 border border-rose-500/50 uppercase">
                {unreadCount} NEW
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Daemon /var/log/events // Alertes de sécurité, confirmations de recharges et reçus d'exécution
          </p>
        </div>

        <button
          onClick={markAllNotificationsAsRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-none bg-[#000000] border border-[#00ff00] text-[#00ff00] hover:bg-[#00ff00] hover:text-black disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold transition-all self-start sm:self-auto cursor-pointer"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Tout marquer comme lu</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#30363d] pb-3 text-xs">
        {[
          { id: 'all' as const, label: 'Tout' },
          { id: 'credit' as const, label: 'Recharges' },
          { id: 'tool' as const, label: 'Outils' },
          { id: 'security' as const, label: 'Système' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterType(tab.id)}
            className={`px-3.5 py-1.5 rounded-none text-xs font-bold transition-colors cursor-pointer border ${
              filterType === tab.id
                ? 'bg-[#00ff00] text-black border-[#00ff00]'
                : 'bg-[#000000] text-slate-400 border-[#30363d] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-2.5">
        {filteredNotifications.length === 0 ? (
          <div className="py-12 text-center text-slate-600 text-xs bg-[#0d1117] border border-[#30363d]">
            // [EMPTY_LOG] Aucun événement système dans cette catégorie.
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationAsRead(n.id)}
              className={`p-4 border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                !n.isRead
                  ? 'bg-[#0d1117] border-[#00ff00] shadow-[0_0_10px_rgba(0,255,0,0.15)]'
                  : 'bg-[#000000] border-[#30363d] opacity-80 hover:opacity-100'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={!n.isRead ? 'text-[#00ff00] font-bold' : 'text-slate-500'}>
                    &gt;
                  </span>
                  <h3 className="text-sm font-extrabold text-white">{n.title}</h3>
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-none bg-[#00ff00] shadow-[0_0_6px_#00ff00]" />
                  )}
                </div>
                <p className="text-xs text-slate-300 font-mono leading-relaxed pl-4">
                  {n.message}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1 justify-end">
                  <Clock className="w-3 h-3 text-[#00ff00]" />
                  {n.timestamp}
                </span>
                <span className="text-[9px] uppercase font-bold text-slate-500 block mt-1">
                  [{n.type === 'credit' ? 'RECHARGES' : n.type === 'tool' ? 'OUTILS' : 'SYSTÈME'}]
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
