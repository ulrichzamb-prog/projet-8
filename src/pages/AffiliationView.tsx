import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import {
  Copy,
  Check,
  Users,
  Coins,
  Percent,
  Terminal,
} from 'lucide-react';

export const AffiliationView: React.FC = () => {
  const { user, addToast } = useSupabase();
  const [copiedLink, setCopiedLink] = useState(false);

  const affiliateLink = `https://roblot.net/?ref=${user.refId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(affiliateLink);
    setCopiedLink(true);
    addToast('success', 'CLI: AFFILIATE_LINK_COPIED', affiliateLink);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const recentCommissions = [
    { name: 'Ousmane K.', ref: 'FIL-8812', date: '14/10/2026', totalRecharges: '25 000 F CFA', commissionEarned: '6 500 jt tokn', status: 'Crédité' },
    { name: 'Sylvie B.', ref: 'FIL-4910', date: '10/10/2026', totalRecharges: '10 000 F CFA', commissionEarned: '4 500 jt tokn', status: 'Crédité' },
    { name: 'Mamadou D.', ref: 'FIL-3921', date: '05/10/2026', totalRecharges: '10 000 F CFA', commissionEarned: '4 500 jt tokn', status: 'Crédité' },
    { name: 'Christian M.', ref: 'FIL-1029', date: '28/09/2026', totalRecharges: '5 000 F CFA', commissionEarned: '3 000 jt tokn', status: 'Crédité' },
  ];

  return (
    <div className="space-y-6 font-mono text-slate-100">
      {/* Header */}
      <div className="pb-4 border-b border-[#30363d] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00] font-bold text-xl">$</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Programme P-Affiliation
            </h1>
            <span className="px-2 py-0.5 rounded-none bg-[#00ff00]/20 text-[#00ff00] border border-[#00ff00]/40 text-xs font-bold font-mono">
              COMMISSION: 15%
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Partagez votre lien de parrainage roblot.net et percevez 15% de commission immédiate en jt tokn
          </p>
        </div>

        <div className="px-3 py-1.5 bg-[#0d1117] border border-[#30363d] text-[#00ff00] flex items-center gap-2 text-xs font-bold self-start sm:self-auto">
          <Percent className="w-3.5 h-3.5" />
          <span>PAYOUT_AUTO: INSTANT_CREDIT</span>
        </div>
      </div>

      {/* Referral Link Box */}
      <div className="p-5 bg-[#0d1117] border border-[#30363d] text-white space-y-3 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00]">
          <Terminal className="w-4 h-4" />
          <span>VOTRE LIEN DE PARRAINAGE EXCLUSIF</span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={affiliateLink}
            className="flex-1 bg-[#000000] border border-[#30363d] px-3 py-2 text-xs text-[#00ff00] font-bold font-mono select-all focus:outline-none focus:border-[#00ff00]"
          />
          <button
            onClick={copyLink}
            className="px-4 py-2 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase flex items-center gap-1.5 transition-colors cursor-pointer shadow-[0_0_10px_rgba(0,255,0,0.3)] shrink-0"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Lien copié' : 'Copier le lien'}</span>
          </button>
        </div>
        <p className="text-[10px] text-slate-500 font-mono">
          Les commissions sont reversées directement en jt tokn sur votre solde dès validation du paiement Mobile Money.
        </p>
      </div>

      {/* 3 Terminal KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-[#0d1117] border border-[#30363d] space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-bold">
            <span>Filleuls inscrits</span>
            <Users className="w-4 h-4 text-[#00ff00]" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            14
          </div>
          <p className="text-[10px] text-slate-500">Filleuls inscrits (14)</p>
        </div>

        <div className="p-4 bg-[#0d1117] border border-[#30363d] space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-bold">
            <span>Gains totaux</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-[#00ff00] font-mono">
            18 500 <span className="text-xs text-slate-400 font-normal">jt tokn</span>
          </div>
          <p className="text-[10px] text-slate-500">Gains totaux (18 500 jt tokn)</p>
        </div>

        <div className="p-4 bg-[#0d1117] border border-[#30363d] space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-bold">
            <span>Commission actuelle</span>
            <Percent className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            15%
          </div>
          <p className="text-[10px] text-slate-500">Commission actuelle (15%)</p>
        </div>
      </div>

      {/* Referrals Table */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            &gt; COMMISSIONS RÉCENTES D’AFFILIATION ({recentCommissions.length})
          </h3>
          <span className="text-[10px] text-[#00ff00] font-mono">LIVE_FEED</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#30363d] text-slate-500 text-[10px] uppercase">
                <th className="py-2 pr-3">Filleul</th>
                <th className="py-2 pr-3">Référence</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Recharge effectuée</th>
                <th className="py-2 pr-3">Commission perçue</th>
                <th className="py-2 text-right">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#21262d]">
              {recentCommissions.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#000000]/60 transition-colors">
                  <td className="py-2.5 pr-3 text-white font-bold">{item.name}</td>
                  <td className="py-2.5 pr-3 text-slate-400 font-mono">{item.ref}</td>
                  <td className="py-2.5 pr-3 text-slate-500 text-[11px]">{item.date}</td>
                  <td className="py-2.5 pr-3 text-slate-300">{item.totalRecharges}</td>
                  <td className="py-2.5 pr-3 text-[#00ff00] font-bold">{item.commissionEarned}</td>
                  <td className="py-2.5 text-right">
                    <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 text-[10px] font-bold">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
