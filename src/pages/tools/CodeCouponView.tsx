import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  Ticket,
  Terminal,
  Copy,
  Check,
  AlertTriangle,
  Coins,
  Trash2,
  Link2,
} from 'lucide-react';

interface CouponCampaign {
  id: string;
  brand: string;
  pageTitle: string;
  redirectUrl: string;
  collectorUrl: string;
  createdAt: string;
}

interface CouponSubmission {
  id: string;
  brand: string;
  maskedCode: string;
  amount: string;
  status: string;
  receivedAt: string;
}

const CAMPAIGNS_KEY = 'paxwa_coupon_campaigns';
const ENTRIES_KEY = 'paxwa_coupon_entries';
const TOOL_COST = 2000;

const COUPON_BRANDS = ['PCS', 'Transcash', 'Neosurf', 'Paysafecard', 'Google Play'];

const INITIAL_ENTRIES: CouponSubmission[] = [
  {
    id: 'cp-sample-1',
    brand: 'PCS',
    maskedCode: 'PCSX-8492-****-9104',
    amount: '100 EUR',
    status: 'En attente de contrôle',
    receivedAt: '05/10/2026 à 09:14 UTC',
  },
  {
    id: 'cp-sample-2',
    brand: 'Transcash',
    maskedCode: 'TRCH-3910-****-4472',
    amount: '150 EUR',
    status: 'Vérifié (Format valide)',
    receivedAt: '05/10/2026 à 11:42 UTC',
  },
];

export const CodeCouponView: React.FC = () => {
  const { setCurrentPage, deductTokens, addToast } = useSupabase();
  const [brand, setBrand] = useState<string>(COUPON_BRANDS[0]);
  const [pageTitle, setPageTitle] = useState<string>('Vérification Coupon Prépayé');
  const [redirectUrl, setRedirectUrl] = useState<string>('https://paxwa.roblot.net/merci');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [campaigns, setCampaigns] = useState<CouponCampaign[]>(() => {
    try {
      const saved = localStorage.getItem(CAMPAIGNS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [entries, setEntries] = useState<CouponSubmission[]>(() => {
    try {
      const saved = localStorage.getItem(ENTRIES_KEY);
      if (saved) return JSON.parse(saved);
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(INITIAL_ENTRIES));
      return INITIAL_ENTRIES;
    } catch {
      return INITIAL_ENTRIES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(campaigns));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [campaigns]);

  useEffect(() => {
    try {
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [entries]);

  const handleDeployPortal = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    if (!pageTitle.trim() || !redirectUrl.trim()) {
      setErrorBanner('SYNTAX ERROR: Le titre de la page et l’URL de redirection sont requis.');
      return;
    }

    const deduction = deductTokens(
      TOOL_COST,
      'Collecte de code coupon',
      `Portail déployé pour ${brand} (${pageTitle.trim()})`
    );

    if (!deduction.success) {
      setErrorBanner(deduction.error || 'CRITICAL ERROR: Solde jt tokn insuffisant.');
      return;
    }

    const slug = Math.random().toString(36).substring(2, 8);
    const newCampaign: CouponCampaign = {
      id: `camp-${Date.now()}`,
      brand,
      pageTitle: pageTitle.trim(),
      redirectUrl: redirectUrl.trim(),
      collectorUrl: `https://pxw.ro/coupon/${brand.toLowerCase().replace(/\s+/g, '-')}-${slug}`,
      createdAt: new Date().toLocaleString('fr-FR'),
    };

    setCampaigns((prev) => [newCampaign, ...prev]);
    addToast('success', 'Portail déployé', `Lien de collecte ${brand} généré (-${TOOL_COST.toLocaleString('fr-FR')} jt tokn).`);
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
              <span>Collecte de code coupon</span>
            </h1>
            <span className="px-2 py-0.5 bg-rose-950 text-rose-300 border border-rose-500/50 text-[10px] font-bold uppercase tracking-widest">
              COUPON_HUB
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Gestionnaire de campagnes de bons prépayés // Déploiement de liens et suivi des soumissions
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#00ff00]/50 text-xs flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">2 000 jt tokn / campagne</span>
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
          onSubmit={handleDeployPortal}
          className="lg:col-span-5 bg-[#0d1117] border border-[#30363d] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
            <Ticket className="w-4 h-4" />
            <span>[01] PARAMÈTRES DE LA CAMPAGNE</span>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              Marque de coupon (Coupon Brand)
            </label>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
            >
              {COUPON_BRANDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              Titre personnalisé de la page <span className="text-[#00ff00]">. requis</span>
            </label>
            <input
              type="text"
              required
              value={pageTitle}
              onChange={(e) => setPageTitle(e.target.value)}
              placeholder="Portail de validation ticket"
              className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              URL de redirection finale <span className="text-[#00ff00]">. requis</span>
            </label>
            <input
              type="url"
              required
              value={redirectUrl}
              onChange={(e) => setRedirectUrl(e.target.value)}
              placeholder="https://example.com/confirmation"
              className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
          >
            <Terminal className="w-4 h-4" />
            <span>Déployer le portail de collecte (2 000 jt tokn)</span>
          </button>
        </form>

        {/* Active Collector Links */}
        <div className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#00ff00]" />
              <span>[02] LIENS DE COLLECTE DÉPLOYÉS ({campaigns.length})</span>
            </span>
            {campaigns.length > 0 && (
              <button
                onClick={() => setCampaigns([])}
                className="text-[10px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Vider
              </button>
            )}
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {campaigns.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
                // Aucune campagne déployée pour le moment.
              </div>
            ) : (
              campaigns.map((c) => (
                <div key={c.id} className="p-3 bg-[#000000] border border-[#30363d] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-bold">
                      [{c.brand}] {c.pageTitle}
                    </span>
                    <span className="text-[10px] text-slate-500">{c.createdAt}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 p-2 bg-[#0d1117] border border-[#21262d] text-[11px]">
                    <span className="text-[#00ff00] font-bold truncate">{c.collectorUrl}</span>
                    <button
                      onClick={() => handleCopy(c.id, c.collectorUrl)}
                      className="px-2 py-1 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] text-[#00ff00] text-[10px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedId === c.id ? (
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
                  <div className="text-[10px] text-slate-400 truncate">
                    Redirection : {c.redirectUrl}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Live Intercepted Codes Table */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
          <span className="text-xs font-bold text-white uppercase">
            [03] CODES INTERCEPTÉS ({entries.length})
          </span>
          <span className="text-[10px] text-[#00ff00] font-bold">FLUX_SIMULÉ_LOCAL</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#30363d] text-slate-500 text-[10px] uppercase">
                <th className="py-2 pr-3">DATE</th>
                <th className="py-2 pr-3">MARQUE</th>
                <th className="py-2 pr-3">CODE MASQUÉ</th>
                <th className="py-2 pr-3">VALEUR</th>
                <th className="py-2 text-right">STATUT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#21262d]">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#000000]/60">
                  <td className="py-2.5 pr-3 text-slate-400 text-[11px]">{entry.receivedAt}</td>
                  <td className="py-2.5 pr-3 text-white font-bold">{entry.brand}</td>
                  <td className="py-2.5 pr-3 text-[#00ff00] font-bold tracking-wider">
                    {entry.maskedCode}
                  </td>
                  <td className="py-2.5 pr-3 text-amber-400 font-bold">{entry.amount}</td>
                  <td className="py-2.5 text-right">
                    <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 text-[10px] font-bold">
                      {entry.status}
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
