import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  CreditCard,
  Terminal,
  Copy,
  Check,
  AlertTriangle,
  Coins,
  Trash2,
  Link2,
} from 'lucide-react';

interface FlashV1Account {
  id: string;
  clientName: string;
  initialBalance: number;
  currency: string;
  bankTemplate: string;
  trackingUrl: string;
  createdAt: string;
}

const STORAGE_KEY = 'paxwa_flash_v1_accounts';
const TOOL_COST = 1500;

const BANK_TEMPLATES = [
  'BNP Paribas Classic v1',
  'Société Générale Afrique (SGBCI)',
  'Ecobank Transnational v1',
  'Bank of Africa (BOA) Classic',
  'Crédit Agricole Legacy',
];

export const FlashCompteV1View: React.FC = () => {
  const { setCurrentPage, deductTokens, addToast } = useSupabase();
  const [clientName, setClientName] = useState<string>('');
  const [initialBalance, setInitialBalance] = useState<string>('250000');
  const [currency, setCurrency] = useState<string>('F CFA');
  const [bankTemplate, setBankTemplate] = useState<string>(BANK_TEMPLATES[0]);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<FlashV1Account[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [accounts]);

  const handleGenerateV1 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    if (!clientName.trim()) {
      setErrorBanner('SYNTAX ERROR: Veuillez saisir le nom complet du client.');
      return;
    }

    const balanceNum = Number(initialBalance) || 0;
    const deduction = deductTokens(
      TOOL_COST,
      'Flash Compte Pro v1',
      `Accès v1 généré pour ${clientName.trim()} (${balanceNum.toLocaleString('fr-FR')} ${currency})`
    );

    if (!deduction.success) {
      setErrorBanner(deduction.error || 'CRITICAL ERROR: Solde jt tokn insuffisant.');
      return;
    }

    const legacySlug = Math.random().toString(36).substring(2, 8);
    const newEntry: FlashV1Account = {
      id: `v1-${Date.now()}`,
      clientName: clientName.trim(),
      initialBalance: balanceNum,
      currency,
      bankTemplate,
      trackingUrl: `https://paxwa.roblot.net/v1-legacy/${legacySlug}`,
      createdAt: new Date().toLocaleString('fr-FR'),
    };

    setAccounts((prev) => [newEntry, ...prev]);
    setClientName('');
    addToast('success', 'Accès v1 généré !', `Lien legacy créé pour ${newEntry.clientName} (-${TOOL_COST} jt tokn).`);
  };

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    addToast('info', 'LIEN_COPIÉ', url);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6 font-mono text-slate-100">
      {/* Top Bar */}
      <div className="pb-4 border-b border-[#30363d] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <button
            onClick={() => setCurrentPage('boite-a-outils')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 mb-3 bg-[#0d1117] border border-[#00ff00]/60 text-xs text-[#00ff00] hover:bg-[#00ff00] hover:text-black transition-all cursor-pointer font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>← Retour à la Boîte à outils</span>
          </button>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span className="text-[#00ff00]">$</span>
              <span>Flash Compte Pro v1</span>
            </h1>
            <span className="px-2 py-0.5 bg-amber-950 text-amber-300 border border-amber-500/50 text-[10px] font-bold uppercase tracking-widest">
              LEGACY_V1
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Version classique simplifiée // Génération rapide de lien bancaire v1 avec modèle prédéfini
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#00ff00]/50 text-xs flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">1 500 jt tokn / génération</span>
        </div>
      </div>

      {/* Error Banner */}
      {errorBanner && (
        <div className="p-3.5 bg-red-950/70 border border-red-500 text-red-300 text-xs font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorBanner}</span>
          </div>
          <button
            onClick={() => setCurrentPage('achat-credit')}
            className="px-2.5 py-1 bg-red-500 text-black font-extrabold text-[10px] uppercase hover:bg-red-400 shrink-0 cursor-pointer"
          >
            Recharger
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleGenerateV1}
          className="lg:col-span-5 bg-[#0d1117] border border-[#30363d] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
            <CreditCard className="w-4 h-4" />
            <span>[01] GÉNÉRATEUR CLASSIQUE V1</span>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              Nom du client (Client Name) <span className="text-[#00ff00]">. requis</span>
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Ex: Kouamé Jean-Marc"
              className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Solde initial
              </label>
              <input
                type="number"
                min="0"
                required
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-[#00ff00] font-bold focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Devise
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              >
                <option value="F CFA">F CFA (XOF)</option>
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              Modèle bancaire (Bank Template)
            </label>
            <select
              value={bankTemplate}
              onChange={(e) => setBankTemplate(e.target.value)}
              className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
            >
              {BANK_TEMPLATES.map((tpl) => (
                <option key={tpl} value={tpl}>
                  {tpl}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
          >
            <Terminal className="w-4 h-4" />
            <span>Générer accès v1 (1 500 jt tokn)</span>
          </button>
        </form>

        {/* Legacy Tracking Links List */}
        <div className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#00ff00]" />
              <span>[02] LIENS DE SUIVI LEGACY V1 ({accounts.length})</span>
            </span>
            {accounts.length > 0 && (
              <button
                onClick={() => setAccounts([])}
                className="text-[10px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Tout effacer
              </button>
            )}
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto">
            {accounts.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
                // Aucun accès v1 généré pour le moment.
              </div>
            ) : (
              accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-3.5 bg-[#000000] border border-[#30363d] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-white">{acc.clientName}</p>
                      <p className="text-[10px] text-slate-400">
                        {acc.bankTemplate} · {acc.createdAt}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#00ff00]">
                      {acc.initialBalance.toLocaleString('fr-FR')} {acc.currency}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 p-2 bg-[#0d1117] border border-[#21262d] text-[11px]">
                    <span className="text-cyan-400 truncate font-bold">{acc.trackingUrl}</span>
                    <button
                      onClick={() => handleCopy(acc.id, acc.trackingUrl)}
                      className="px-2 py-1 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] text-[#00ff00] text-[10px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedId === acc.id ? (
                        <>
                          <Check className="w-3 h-3" /> COPIÉ
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> COPIER
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
