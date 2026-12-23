import React from 'react';
import { FlashClientAccount } from '../types';
import {
  X,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownLeft,
  CreditCard,
  Copy,
  ShieldAlert,
  Globe,
  Lock,
  Send,
  Unlock,
} from 'lucide-react';

interface ClientPreviewModalProps {
  account: FlashClientAccount | null;
  onClose: () => void;
  onCopyLink: (link: string) => void;
}

export interface BankThemeConfig {
  id: string;
  label: string;
  tagline: string;
  headerBg: string;
  headerText: string;
  subText: string;
  cardBg: string;
  accentText: string;
  badgeClass: string;
  buttonClass: string;
  logoBg: string;
  svgLogo: React.ReactNode;
}

export const BANK_TEMPLATES: BankThemeConfig[] = [
  {
    id: 'BNP Paribas',
    label: 'BNP Paribas',
    tagline: 'La banque d’un monde qui change',
    headerBg: 'bg-[#007348] border-b border-[#005937]',
    headerText: 'text-white',
    subText: 'text-emerald-100',
    cardBg: 'bg-gradient-to-br from-[#007348] via-[#00915a] to-[#005937] border-[#00915a]',
    accentText: 'text-emerald-200',
    badgeClass: 'bg-emerald-950/60 text-emerald-100 border-emerald-300/40',
    buttonClass: 'bg-[#007348] hover:bg-[#005937] text-white',
    logoBg: 'bg-white text-[#007348]',
    svgLogo: (
      <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
        <rect width="36" height="36" fill="#00915a" />
        <path d="M18 6l2.4 6.4L27 12l-4.5 4.2L24 23l-6-3.4L12 23l1.5-6.8L9 12l6.6.4L18 6z" fill="#ffffff" />
        <circle cx="9" cy="27" r="1.7" fill="#ffffff" />
        <circle cx="18" cy="29" r="1.7" fill="#ffffff" />
        <circle cx="27" cy="27" r="1.7" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: 'Société Générale',
    label: 'Société Générale',
    tagline: 'Banque en ligne & Particuliers',
    headerBg: 'bg-[#0f0f11] border-b-2 border-[#e60028]',
    headerText: 'text-white',
    subText: 'text-slate-300',
    cardBg: 'bg-gradient-to-br from-[#111111] via-[#1f1f24] to-[#000000] border-[#e60028]',
    accentText: 'text-[#ff4d6a]',
    badgeClass: 'bg-[#e60028]/20 text-red-200 border-[#e60028]/60',
    buttonClass: 'bg-[#e60028] hover:bg-[#c40022] text-white',
    logoBg: 'bg-white',
    svgLogo: (
      <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
        <rect x="0" y="0" width="36" height="18" fill="#e60028" />
        <rect x="0" y="18" width="36" height="18" fill="#111111" />
        <rect x="7" y="16.5" width="22" height="3" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: 'BOA - Bank of Africa',
    label: 'BOA - Bank of Africa',
    tagline: 'Groupe BMCE Bank of Africa',
    headerBg: 'bg-[#005a5b] border-b-2 border-[#d4af37]',
    headerText: 'text-white',
    subText: 'text-teal-100',
    cardBg: 'bg-gradient-to-br from-[#004d4e] via-[#00696b] to-[#003b3c] border-[#d4af37]',
    accentText: 'text-[#f3d164]',
    badgeClass: 'bg-[#d4af37]/20 text-[#f8e08e] border-[#d4af37]/60',
    buttonClass: 'bg-[#005a5b] hover:bg-[#004344] text-[#f8e08e] border border-[#d4af37]',
    logoBg: 'bg-[#003b3c]',
    svgLogo: (
      <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
        <rect width="36" height="36" fill="#004d4e" />
        <circle cx="18" cy="18" r="11" stroke="#d4af37" strokeWidth="2.5" />
        <path d="M12 22c2-6 10-6 12 0M15 13h6" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'Ecobank',
    label: 'Ecobank',
    tagline: 'La Banque Panafricaine',
    headerBg: 'bg-[#003876] border-b-2 border-[#00a9e0]',
    headerText: 'text-white',
    subText: 'text-sky-100',
    cardBg: 'bg-gradient-to-br from-[#002855] via-[#004488] to-[#001d3d] border-[#00a9e0]',
    accentText: 'text-cyan-300',
    badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50',
    buttonClass: 'bg-[#003876] hover:bg-[#002855] text-cyan-200 border border-[#00a9e0]',
    logoBg: 'bg-[#002855]',
    svgLogo: (
      <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
        <rect width="36" height="36" fill="#003876" />
        <path d="M7 22c4-8 10-10 15-7 3 2 5 5 7 7" stroke="#00a9e0" strokeWidth="3" strokeLinecap="round" />
        <path d="M9 26c4-5 9-6 14-3" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'UBA - United Bank for Africa',
    label: 'UBA - United Bank for Africa',
    tagline: 'Africa’s Global Bank',
    headerBg: 'bg-[#b91c1c] border-b border-[#7f1d1d]',
    headerText: 'text-white',
    subText: 'text-red-100',
    cardBg: 'bg-gradient-to-br from-[#991b1b] via-[#dc2626] to-[#7f1d1d] border-red-400',
    accentText: 'text-red-100',
    badgeClass: 'bg-white/15 text-white border-white/40',
    buttonClass: 'bg-[#b91c1c] hover:bg-[#991b1b] text-white',
    logoBg: 'bg-white text-[#b91c1c]',
    svgLogo: (
      <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
        <rect width="36" height="36" fill="#ffffff" />
        <polygon points="18,4 32,18 18,32 4,18" fill="#b91c1c" />
        <text x="18" y="21" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold" fontFamily="sans-serif">
          UBA
        </text>
      </svg>
    ),
  },
  {
    id: 'N26 / Néobanque',
    label: 'N26 / Néobanque',
    tagline: 'Mobile Banking Simplifié',
    headerBg: 'bg-white border-b border-teal-200',
    headerText: 'text-slate-900',
    subText: 'text-slate-500',
    cardBg: 'bg-gradient-to-br from-[#2b7a78] via-[#36a18b] to-[#1f5c5b] border-teal-300',
    accentText: 'text-teal-100',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-300',
    buttonClass: 'bg-[#36a18b] hover:bg-[#2b7a78] text-white',
    logoBg: 'bg-[#36a18b] text-white',
    svgLogo: (
      <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
        <rect width="36" height="36" fill="#ffffff" stroke="#36a18b" strokeWidth="2" />
        <path d="M9 24V12l8 12V12M21 12h6v5h-6v7h6" stroke="#2b7a78" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export const getBankTheme = (bankName?: string): BankThemeConfig => {
  return (
    BANK_TEMPLATES.find((b) => b.id === bankName || b.label === bankName) ||
    BANK_TEMPLATES[0]
  );
};

export const ClientPreviewFrame: React.FC<{
  account: FlashClientAccount;
  onCopyLink?: (link: string) => void;
}> = ({ account, onCopyLink }) => {
  const theme = getBankTheme(account.bankName);
  const fullName = `${account.prenom || 'Client'} ${account.nom || 'Démo'}`.trim();
  const isBlocked = Boolean(account.isBlocked || account.status.toLowerCase().includes('bloqué'));

  return (
    <div className="bg-slate-50 text-slate-900 font-sans border border-slate-300 shadow-xl overflow-hidden">
      {/* Simulated Browser / Secure Portal Bar */}
      <div className="px-4 py-2 bg-slate-900 text-slate-300 flex items-center justify-between text-[11px] font-mono border-b border-slate-800">
        <div className="flex items-center gap-2 truncate">
          <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
          <span className="truncate text-slate-200">{account.trackingUrl}</span>
        </div>
        <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-[9px] font-bold uppercase shrink-0">
          TLS 1.3 SECURE
        </span>
      </div>

      {/* Dynamic Bank Branded Header */}
      <div className={`px-5 py-4 flex items-center justify-between gap-3 ${theme.headerBg}`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 flex items-center justify-center shadow-sm shrink-0 overflow-hidden ${theme.logoBg}`}>
            {theme.svgLogo}
          </div>
          <div>
            <p className={`text-[10px] font-extrabold uppercase tracking-widest ${theme.subText}`}>
              {theme.label} · {theme.tagline}
            </p>
            <h2 className={`text-sm sm:text-base font-extrabold capitalize ${theme.headerText}`}>
              Bienvenue, {fullName}
            </h2>
          </div>
        </div>

        <div className="text-right">
          {isBlocked ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-600 text-white text-[10px] font-extrabold border border-red-200 uppercase shadow-sm">
              <Lock className="w-3 h-3" />
              COMPTE BLOQUÉ
            </span>
          ) : (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold border uppercase ${theme.badgeClass}`}>
              <ShieldCheck className="w-3 h-3" />
              Compte Vérifié
            </span>
          )}
          <p className={`text-[10px] mt-1 flex items-center justify-end gap-1 ${theme.subText}`}>
            <Globe className="w-3 h-3" />
            {account.ville}, {account.pays}
          </p>
        </div>
      </div>

      {/* Main Client Dashboard Body */}
      <div className="p-5 space-y-4">
        {/* LIVE LOCK OVERLAY / PROMINENT RED SECURITY BANNER WHEN BLOCKED */}
        {isBlocked && (
          <div className="p-4 bg-red-50 border-2 border-red-600 text-red-900 shadow-md space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-red-600 text-white flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <span className="inline-block px-2 py-0.5 bg-red-600 text-white text-[10px] font-extrabold tracking-widest uppercase">
                    COMPTE TEMPORAIREMENT BLOQUÉ
                  </span>
                  <p className="text-[11px] text-red-700 font-bold mt-0.5">
                    Alerte Sécurité & Conformité {theme.label}
                  </p>
                </div>
              </div>

              {account.unlockFee && (
                <span className="px-2.5 py-1 bg-white border border-red-400 text-red-700 text-xs font-extrabold">
                  Frais requis : {account.unlockFee}
                </span>
              )}
            </div>

            <p className="text-xs font-semibold text-red-900 bg-white/80 p-3 border border-red-200 leading-relaxed">
              {account.blockReason ||
                'Conformité réglementaire : Votre accès aux virements sortants est temporairement suspendu.'}
            </p>
          </div>
        )}

        {/* Large Balance Card (Bank Theme) */}
        <div className={`p-5 text-white shadow-lg border relative overflow-hidden ${theme.cardBg}`}>
          <div className="flex items-center justify-between text-[11px] text-white/80 mb-2">
            <span className="uppercase tracking-wider font-semibold">Solde disponible du compte</span>
            <span className="font-mono text-[10px] opacity-80">{account.token}</span>
          </div>

          <div className="text-3xl font-extrabold tracking-tight tabular-nums text-white">
            {account.soldeInitial.toLocaleString('fr-FR', { minimumFractionDigits: 0 })}{' '}
            <span className={`text-xl font-bold ${theme.accentText}`}>{account.devise}</span>
          </div>

          <div className="mt-4 pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/90">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              <span>IBAN / Compte Courant {theme.label}</span>
            </div>

            <button
              type="button"
              disabled={isBlocked}
              className={`px-3 py-1.5 text-[11px] font-extrabold uppercase flex items-center gap-1.5 transition-all ${
                isBlocked
                  ? 'bg-slate-400/50 text-slate-200 border border-white/20 cursor-not-allowed opacity-70'
                  : 'bg-white text-slate-900 hover:bg-slate-100 cursor-pointer shadow-sm'
              }`}
            >
              {isBlocked ? <Lock className="w-3 h-3" /> : <Send className="w-3 h-3" />}
              <span>Effectuer un virement</span>
            </button>
          </div>
        </div>

        {/* Clean Transaction History Table */}
        <div className="bg-white border border-slate-200">
          <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              Historique des opérations ({account.transactions?.length || 1})
            </h3>
            <span className="text-[10px] text-slate-500 font-medium">{account.langue}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 uppercase">
                  <th className="py-2 px-3">Opération / Émetteur</th>
                  <th className="py-2 px-3">Date & Heure</th>
                  <th className="py-2 px-3">Statut</th>
                  <th className="py-2 px-3 text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {account.transactions && account.transactions.length > 0 ? (
                  account.transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-6 h-6 flex items-center justify-center border shrink-0 ${
                              tx.type === 'incoming'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                : tx.type === 'outgoing'
                                ? 'bg-amber-50 border-amber-200 text-amber-600'
                                : tx.type === 'block'
                                ? 'bg-red-50 border-red-300 text-red-600'
                                : tx.type === 'unblock'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                : 'bg-rose-50 border-rose-200 text-rose-600'
                            }`}
                          >
                            {tx.type === 'incoming' ? (
                              <ArrowDownLeft className="w-3.5 h-3.5" />
                            ) : tx.type === 'outgoing' ? (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            ) : tx.type === 'block' ? (
                              <Lock className="w-3.5 h-3.5" />
                            ) : tx.type === 'unblock' ? (
                              <Unlock className="w-3.5 h-3.5" />
                            ) : (
                              <ShieldAlert className="w-3.5 h-3.5" />
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{tx.emitter || 'VANTEX'}</p>
                            <p className="text-[11px] text-slate-500">{tx.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-500 whitespace-nowrap">
                        {tx.date}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 border text-[10px] font-bold whitespace-nowrap ${
                            tx.type === 'block'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-extrabold tabular-nums whitespace-nowrap ${
                          tx.type === 'incoming'
                            ? 'text-emerald-600'
                            : tx.type === 'outgoing'
                            ? 'text-amber-600'
                            : tx.type === 'block'
                            ? 'text-red-600'
                            : 'text-slate-600'
                        }`}
                      >
                        {tx.type === 'security' || tx.type === 'block' || tx.type === 'unblock'
                          ? tx.type === 'block'
                            ? 'BLOQUÉ'
                            : tx.type === 'unblock'
                            ? 'RÉTABLI'
                            : 'ALERTE'
                          : `${tx.type === 'incoming' ? '+' : '-'}${tx.amount.toLocaleString('fr-FR')} ${account.devise}`}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 flex items-center justify-center bg-emerald-50 border border-emerald-200 text-emerald-600">
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">Ouverture de compte</p>
                          <p className="text-[11px] text-slate-500">Solde d’ouverture crédité</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-500 whitespace-nowrap">
                      {account.dateCreation}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                        Approuvé
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-extrabold text-emerald-600 tabular-nums whitespace-nowrap">
                      +{account.soldeInitial.toLocaleString('fr-FR')} {account.devise}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Shareable Link Footer inside Frame */}
        {onCopyLink && (
          <div className="p-3 bg-white border border-slate-200 flex items-center justify-between gap-2 text-xs">
            <span className="font-mono text-slate-600 truncate select-all">{account.trackingUrl}</span>
            <button
              type="button"
              onClick={() => onCopyLink(account.trackingUrl)}
              className={`px-3 py-1.5 font-bold text-[11px] flex items-center gap-1.5 shrink-0 cursor-pointer ${theme.buttonClass}`}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copier le lien</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const ClientPreviewModal: React.FC<ClientPreviewModalProps> = ({
  account,
  onClose,
  onCopyLink,
}) => {
  if (!account) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs font-mono">
      <div className="bg-[#0d1117] text-white max-w-2xl w-full border-2 border-[#00ff00] shadow-[0_0_35px_rgba(0,255,0,0.25)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="px-5 py-3 border-b border-[#30363d] flex items-center justify-between bg-[#000000]">
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00] font-bold">&gt;</span>
            <h3 className="text-xs font-extrabold tracking-wider uppercase text-white">
              👁️ APERÇU VISUEL EN DIRECT (LIVE CLIENT PREVIEW) // {account.bankName || 'BNP Paribas'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Fermer l'aperçu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Banking Preview Frame */}
        <div className="p-4 overflow-y-auto bg-[#05070a]">
          <ClientPreviewFrame account={account} onCopyLink={onCopyLink} />
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#30363d] bg-[#000000] flex items-center justify-between">
          <span className="text-[10px] text-slate-500">
            Simulation fidèle du portail client ({account.bankName || 'BNP Paribas'})
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#00ff00] hover:bg-[#00dd00] text-black text-xs font-extrabold uppercase transition-colors cursor-pointer"
          >
            Fermer l'aperçu
          </button>
        </div>
      </div>
    </div>
  );
};
