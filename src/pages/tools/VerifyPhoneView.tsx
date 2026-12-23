import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  Smartphone,
  Terminal,
  AlertTriangle,
  Coins,
  Radio,
  Play,
} from 'lucide-react';

interface PhoneLookupResult {
  id: string;
  phoneNumber: string;
  country: string;
  carrier: string;
  lineType: 'Mobile' | 'Fixe (Landline)' | 'VoIP';
  activeStatus: string;
  roamingStatus: string;
  checkedAt: string;
}

const STORAGE_KEY = 'paxwa_phone_lookups';
const TOOL_COST = 200;

export const VerifyPhoneView: React.FC = () => {
  const { setCurrentPage, deductTokens, addToast } = useSupabase();
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [isLookingUp, setIsLookingUp] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<PhoneLookupResult | null>(null);
  const [history, setHistory] = useState<PhoneLookupResult[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [history]);

  const resolveHlrData = (rawPhone: string): Omit<PhoneLookupResult, 'id' | 'checkedAt'> => {
    const clean = rawPhone.replace(/\s+/g, '');
    if (clean.startsWith('+229')) {
      const prefix = clean.slice(4, 6);
      const carrier = ['90', '91', '96', '97', '61', '62', '66', '67'].includes(prefix)
        ? 'MTN Bénin'
        : ['94', '95', '98', '99', '60', '63', '64', '65'].includes(prefix)
        ? 'Moov Africa Bénin'
        : 'Celtiis Bénin (SBIN)';
      return {
        phoneNumber: rawPhone.trim(),
        country: 'Bénin (+229)',
        carrier,
        lineType: 'Mobile',
        activeStatus: 'ACTIVE / REACHABLE',
        roamingStatus: 'Non (Réseau local)',
      };
    }

    if (clean.startsWith('+225')) {
      const prefix = clean.slice(4, 6);
      const carrier = prefix === '07'
        ? 'Orange Côte d’Ivoire'
        : prefix === '05'
        ? 'MTN Côte d’Ivoire'
        : 'Moov Africa Côte d’Ivoire';
      return {
        phoneNumber: rawPhone.trim(),
        country: "Côte d'Ivoire (+225)",
        carrier,
        lineType: 'Mobile',
        activeStatus: 'ACTIVE / REACHABLE',
        roamingStatus: 'Non (Réseau local)',
      };
    }

    if (clean.startsWith('+33')) {
      const isMobile = clean.startsWith('+336') || clean.startsWith('+337');
      const carriers = ['Orange France', 'Free Mobile', 'SFR', 'Bouygues Telecom'];
      const idx = parseInt(clean.slice(-2), 10) || 0;
      return {
        phoneNumber: rawPhone.trim(),
        country: 'France (+33)',
        carrier: carriers[idx % carriers.length],
        lineType: isMobile ? 'Mobile' : 'Fixe (Landline)',
        activeStatus: 'ACTIVE / REACHABLE',
        roamingStatus: isMobile && idx % 4 === 0 ? 'Oui (Itinérance UE)' : 'Non (Réseau local)',
      };
    }

    if (clean.startsWith('+221')) {
      return {
        phoneNumber: rawPhone.trim(),
        country: 'Sénégal (+221)',
        carrier: clean.startsWith('+22177') || clean.startsWith('+22178') ? 'Orange SN (Sonatel)' : 'Free Sénégal',
        lineType: 'Mobile',
        activeStatus: 'ACTIVE / REACHABLE',
        roamingStatus: 'Non (Réseau local)',
      };
    }

    return {
      phoneNumber: rawPhone.trim(),
      country: clean.startsWith('+1') ? 'États-Unis / Canada (+1)' : 'Réseau International',
      carrier: clean.startsWith('+1') ? 'AT&T / T-Mobile US' : 'Opérateur SS7 Global',
      lineType: 'Mobile',
      activeStatus: 'ACTIVE / REACHABLE',
      roamingStatus: 'Non (Réseau local)',
    };
  };

  const handleHlrLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    const cleaned = phoneInput.trim();
    if (!cleaned || cleaned.replace(/\D/g, '').length < 7) {
      setErrorBanner('SYNTAX ERROR: Veuillez saisir un numéro international valide (ex: +229..., +33...).');
      return;
    }

    const deduction = deductTokens(
      TOOL_COST,
      "Vérification d'un numéro de téléphone",
      `HLR Lookup exécuté sur ${cleaned}`
    );

    if (!deduction.success) {
      setErrorBanner(deduction.error || 'CRITICAL ERROR: Solde jt tokn insuffisant.');
      return;
    }

    setIsLookingUp(true);
    setActiveResult(null);

    setTimeout(() => {
      const hlr = resolveHlrData(cleaned);
      const result: PhoneLookupResult = {
        id: `hlr-${Date.now()}`,
        ...hlr,
        checkedAt: new Date().toLocaleString('fr-FR'),
      };

      setActiveResult(result);
      setHistory((prev) => [result, ...prev].slice(0, 10));
      setIsLookingUp(false);
      addToast('success', 'HLR Lookup terminé', `${result.carrier} (${result.country}) (-${TOOL_COST} jt tokn).`);
    }, 1000);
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
              <span>Vérification d'un numéro de téléphone</span>
            </h1>
            <span className="px-2 py-0.5 bg-sky-950 text-sky-300 border border-sky-500/50 text-[10px] font-bold uppercase tracking-widest">
              SS7_HLR_LOOKUP
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Interrogation HLR opérateur en direct // Pays, opérateur d’origine, type de ligne et statut d’itinérance
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#00ff00]/50 text-xs flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">200 jt tokn / lookup</span>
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

      {/* Lookup Form */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
          <Smartphone className="w-4 h-4" />
          <span>[01] NUMÉRO INTERNATIONAL À INTERROGER</span>
        </div>

        <form onSubmit={handleHlrLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              Numéro avec indicatif pays <span className="text-[#00ff00]">. requis</span>
            </label>
            <input
              type="tel"
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+229 97 00 11 22 ou +33 6 12 34 56 78"
              className="w-full h-11 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
            />
          </div>

          <div className="sm:self-end">
            <button
              type="submit"
              disabled={isLookingUp}
              className="w-full sm:w-auto h-11 px-5 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-60 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                {isLookingUp ? 'Requête HLR...' : 'Exécuter HLR Lookup (200 jt tokn)'}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Results & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#00ff00]" />
              <span>[02] RÉSULTAT HLR OPÉRATEUR</span>
            </span>
          </div>

          {!activeResult ? (
            <div className="py-12 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
              // Saisissez un numéro international ci-dessus pour obtenir le rapport HLR complet.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-[#000000] border border-[#30363d]">
                <span className="text-[10px] text-slate-500 block">PAYS</span>
                <span className="text-sm font-extrabold text-white">{activeResult.country}</span>
              </div>
              <div className="p-3 bg-[#000000] border border-[#30363d]">
                <span className="text-[10px] text-slate-500 block">OPÉRATEUR D’ORIGINE</span>
                <span className="text-sm font-extrabold text-cyan-400">{activeResult.carrier}</span>
              </div>
              <div className="p-3 bg-[#000000] border border-[#30363d]">
                <span className="text-[10px] text-slate-500 block">TYPE DE LIGNE</span>
                <span className="text-sm font-extrabold text-white">{activeResult.lineType}</span>
              </div>
              <div className="p-3 bg-[#000000] border border-[#30363d]">
                <span className="text-[10px] text-slate-500 block">STATUT ACTIF / ROAMING</span>
                <span className="text-xs font-extrabold text-[#00ff00] flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5" />
                  {activeResult.activeStatus}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Itinérance : {activeResult.roamingStatus}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* History */}
        <div className="lg:col-span-5 bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
          <div className="text-xs font-bold text-white border-b border-[#30363d] pb-2">
            &gt; LOOKUPS RÉCENTS ({history.length})
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-[11px] text-slate-600">// Aucun lookup HLR effectué.</p>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveResult(item)}
                  className="w-full text-left p-2.5 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-bold">{item.phoneNumber}</span>
                    <span className="text-[#00ff00] text-[10px] font-bold">{item.lineType}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>{item.carrier}</span>
                    <span>{item.country}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
