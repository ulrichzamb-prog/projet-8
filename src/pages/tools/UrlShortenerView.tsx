import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  Link as LinkIcon,
  Copy,
  Check,
  Trash2,
  Terminal,
  MousePointerClick,
  ExternalLink,
} from 'lucide-react';

interface ShortUrlEntry {
  id: string;
  longUrl: string;
  shortUrl: string;
  code: string;
  clicks: number;
  createdAt: string;
}

const STORAGE_KEY = 'paxwa_short_urls';

const INITIAL_URLS: ShortUrlEntry[] = [
  {
    id: 'url-init-1',
    longUrl: 'https://paxwa.roblot.net/secure-login/st-88a1f?session=verified',
    shortUrl: 'https://pxw.ro/st88a',
    code: 'st88a',
    clicks: 42,
    createdAt: '16/11/2026 à 14:20',
  },
];

export const UrlShortenerView: React.FC = () => {
  const { setCurrentPage, addToast } = useSupabase();
  const [longUrl, setLongUrl] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [urls, setUrls] = useState<ShortUrlEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_URLS;
    } catch {
      return INITIAL_URLS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(urls));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [urls]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    let trimmed = longUrl.trim();
    if (!trimmed) {
      addToast('warning', 'INPUT_REQUIRED', 'Veuillez saisir une URL longue.');
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      trimmed = `https://${trimmed}`;
    }

    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const newEntry: ShortUrlEntry = {
      id: `url-${Date.now()}`,
      longUrl: trimmed,
      shortUrl: `https://pxw.ro/${code}`,
      code,
      clicks: 0,
      createdAt: new Date().toLocaleString('fr-FR'),
    };

    setUrls((prev) => [newEntry, ...prev]);
    setLongUrl('');
    addToast('success', 'SHORT_LINK_CREATED', `Lien généré: ${newEntry.shortUrl}`);
  };

  const handleCopy = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    addToast('info', 'CLI: COPIED', `${url} copié dans le presse-papiers.`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSimulateClick = (id: string) => {
    setUrls((prev) =>
      prev.map((item) => (item.id === id ? { ...item, clicks: item.clicks + 1 } : item))
    );
    addToast('info', 'PING_TRACKED', '+1 clic enregistré dans les statistiques.');
  };

  const handleDelete = (id: string) => {
    setUrls((prev) => prev.filter((item) => item.id !== id));
    addToast('info', 'LINK_REVOKED', 'Lien court supprimé de l’historique.');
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
            <span>Retour à la Boîte à outils</span>
          </button>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span className="text-[#00ff00]">$</span>
              <span>Raccourcissement d'URL</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              FREE_ACCESS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Routeur pxw.ro // Génération de liens courts anonymisés avec suivi de clics en temps réel
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#30363d] text-xs flex items-center gap-2">
          <LinkIcon className="w-4 h-4 text-[#00ff00]" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">0 jt tokn (GRATUIT)</span>
        </div>
      </div>

      {/* Generator Box */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
          <Terminal className="w-4 h-4" />
          <span>[01] NOUVEAU LIEN COURT PAXWA (pxw.ro)</span>
        </div>

        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              URL longue <span className="text-[#00ff00]">. requis</span>
            </label>
            <input
              type="text"
              required
              value={longUrl}
              onChange={(e) => setLongUrl(e.target.value)}
              placeholder="https://votre-domaine-destination.com/campagne/offre-speciale?ref=2026"
              className="w-full h-11 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none font-mono"
            />
          </div>

          <div className="sm:self-end">
            <button
              type="submit"
              className="w-full sm:w-auto h-11 px-5 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <LinkIcon className="w-4 h-4" />
              <span>Générer le lien court PAXWA</span>
            </button>
          </div>
        </form>
      </div>

      {/* Persistent History Table */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <span>[02] HISTORIQUE DES LIENS GÉNÉRÉS</span>
            <span className="px-1.5 py-0.2 bg-[#00ff00]/20 text-[#00ff00] border border-[#00ff00]/40 text-[10px]">
              {urls.length}
            </span>
          </div>
          <span className="text-[10px] text-slate-500">PERSISTED_IN_LOCALSTORAGE</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#30363d] text-slate-500 text-[10px] uppercase">
                <th className="py-2 pr-3">LIEN COURT PAXWA</th>
                <th className="py-2 pr-3">URL CIBLE</th>
                <th className="py-2 pr-3">CLICS</th>
                <th className="py-2 pr-3">DATE</th>
                <th className="py-2 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#21262d]">
              {urls.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-600">
                    // Aucun lien court généré pour le moment.
                  </td>
                </tr>
              ) : (
                urls.map((item) => {
                  const isCopied = copiedId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-[#000000]/60 transition-colors">
                      <td className="py-3 pr-3 font-extrabold text-[#00ff00] whitespace-nowrap">
                        {item.shortUrl}
                      </td>
                      <td className="py-3 pr-3 text-slate-300 max-w-[260px] truncate">
                        {item.longUrl}
                      </td>
                      <td className="py-3 pr-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#000000] border border-[#30363d] text-amber-400 font-bold tabular-nums">
                          <MousePointerClick className="w-3 h-3" />
                          {item.clicks}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-[11px] text-slate-500 whitespace-nowrap">
                        {item.createdAt}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSimulateClick(item.id)}
                            title="Simuler un clic"
                            className="px-2 py-1 bg-[#000000] border border-[#30363d] hover:border-amber-400 text-amber-400 text-[10px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>+1 Clic</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopy(item.shortUrl, item.id)}
                            className={`px-2.5 py-1 border text-[10px] font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                              isCopied
                                ? 'bg-[#00ff00] text-black border-[#00ff00]'
                                : 'bg-[#000000] text-[#00ff00] border-[#00ff00]/60 hover:bg-[#00ff00] hover:text-black'
                            }`}
                          >
                            {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{isCopied ? 'COPIÉ' : 'Copier'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-1 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
