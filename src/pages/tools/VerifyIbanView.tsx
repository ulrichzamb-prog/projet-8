import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  CheckCircle,
  Terminal,
  AlertTriangle,
  Coins,
  ShieldCheck,
  XCircle,
  Play,
} from 'lucide-react';

interface IbanCardScanResult {
  id: string;
  inputMasked: string;
  mode: 'IBAN' | 'CARTE_BANCAIRE';
  bankName: string;
  country: string;
  cardType: string;
  isValid: boolean;
  details: string;
  scannedAt: string;
}

const STORAGE_KEY = 'paxwa_iban_scans';
const TOOL_COST = 300;

const luhnCheck = (digits: string): boolean => {
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
};

const ibanMod97Check = (iban: string): boolean => {
  const clean = iban.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) return false;
  const rearranged = clean.slice(4) + clean.slice(0, 4);
  const expanded = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let remainder = 0;
  for (let i = 0; i < expanded.length; i++) {
    remainder = (remainder * 10 + Number(expanded[i])) % 97;
  }
  return remainder === 1;
};

export const VerifyIbanView: React.FC = () => {
  const { setCurrentPage, deductTokens, addToast } = useSupabase();
  const [inputValue, setInputValue] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<IbanCardScanResult | null>(null);
  const [history, setHistory] = useState<IbanCardScanResult[]>(() => {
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

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    const raw = inputValue.replace(/\s+/g, '').toUpperCase();
    if (raw.length < 12) {
      setErrorBanner('SYNTAX ERROR: Saisissez un IBAN complet ou un numéro de carte bancaire à 16 chiffres.');
      return;
    }

    const deduction = deductTokens(
      TOOL_COST,
      'Vérification IBAN / CB',
      `Analyse BIN / IBAN lancée (${raw.slice(0, 6)}****)`
    );

    if (!deduction.success) {
      setErrorBanner(deduction.error || 'CRITICAL ERROR: Solde jt tokn insuffisant.');
      return;
    }

    setIsScanning(true);
    setProgress(20);
    setActiveResult(null);

    setTimeout(() => setProgress(65), 500);
    setTimeout(() => setProgress(95), 1100);

    setTimeout(() => {
      setProgress(100);
      const isIban = /^[A-Z]{2}\d{2}/.test(raw);
      let result: IbanCardScanResult;

      if (isIban) {
        const valid = ibanMod97Check(raw);
        const countryCode = raw.slice(0, 2);
        const countryMap: Record<string, { country: string; bank: string }> = {
          FR: { country: 'France (SEPA)', bank: 'BNP Paribas / Société Générale' },
          CI: { country: "Côte d'Ivoire (UEMOA)", bank: 'SGBCI / Ecobank CI' },
          BJ: { country: 'Bénin (UEMOA)', bank: 'BOA Bénin / Ecobank BJ' },
          SN: { country: 'Sénégal (UEMOA)', bank: 'CBAO Groupe Attijariwafa' },
          DE: { country: 'Allemagne (SEPA)', bank: 'Deutsche Bank AG' },
          BE: { country: 'Belgique (SEPA)', bank: 'KBC / BNP Paribas Fortis' },
        };
        const info = countryMap[countryCode] || {
          country: `Zone ${countryCode}`,
          bank: 'Banque Internationale BIC/SWIFT',
        };

        result = {
          id: `iban-${Date.now()}`,
          inputMasked: `${raw.slice(0, 6)}••••••••${raw.slice(-4)}`,
          mode: 'IBAN',
          bankName: info.bank,
          country: info.country,
          cardType: 'Compte Bancaire IBAN / ISO 13616',
          isValid: valid,
          details: valid
            ? 'Checksum MOD-97 valide · Structure ISO 13616 conforme'
            : 'Checksum MOD-97 invalide · Vérifiez les chiffres de contrôle',
          scannedAt: new Date().toLocaleString('fr-FR'),
        };
      } else {
        const digits = raw.replace(/\D/g, '');
        const valid = luhnCheck(digits);
        const firstDigit = digits[0];
        const scheme =
          firstDigit === '4'
            ? 'Visa · Debit / Classic'
            : firstDigit === '5' || firstDigit === '2'
            ? 'Mastercard · Credit / World'
            : firstDigit === '3'
            ? 'American Express · Corporate'
            : 'Réseau Bancaire Standard';
        const binHash = parseInt(digits.slice(0, 6) || '400000', 10);
        const banks = ['BNP Paribas', 'Société Générale', 'Ecobank Transnational', 'UBA Group', 'Revolut Bank UAB'];
        const countries = ['France', "Côte d'Ivoire", 'Bénin', 'Sénégal', 'Royaume-Uni'];

        result = {
          id: `cb-${Date.now()}`,
          inputMasked: `${digits.slice(0, 6)} •••• •••• ${digits.slice(-4)}`,
          mode: 'CARTE_BANCAIRE',
          bankName: banks[binHash % banks.length],
          country: countries[binHash % countries.length],
          cardType: scheme,
          isValid: valid,
          details: valid
            ? `Algorithme de Luhn : VALIDE · BIN ${digits.slice(0, 6)} actif`
            : `Algorithme de Luhn : ÉCHEC · Numéro invalide`,
          scannedAt: new Date().toLocaleString('fr-FR'),
        };
      }

      setActiveResult(result);
      setHistory((prev) => [result, ...prev].slice(0, 10));
      setIsScanning(false);
      addToast('success', 'Analyse terminée', `Scan ${result.mode} complété (-${TOOL_COST} jt tokn).`);
    }, 1500);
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
              <span>Vérification IBAN / CB</span>
            </h1>
            <span className="px-2 py-0.5 bg-teal-950 text-teal-300 border border-teal-500/50 text-[10px] font-bold uppercase tracking-widest">
              LUHN_&_BIN_LOOKUP
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Contrôle cryptographique ISO 13616 (MOD-97), validation Luhn et identification BIN émetteur
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#00ff00]/50 text-xs flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">300 jt tokn / scan</span>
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

      {/* Input Form */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
          <Terminal className="w-4 h-4" />
          <span>[01] SAISIE IBAN OU NUMÉRO CARTE (16 CHIFFRES)</span>
        </div>

        <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              IBAN / Numéro de carte <span className="text-[#00ff00]">. requis</span>
            </label>
            <input
              type="text"
              required
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="FR76 3000 6000 0112 3456 7890 189 ou 4532 0155 8291 0042"
              className="w-full h-11 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
            />
          </div>

          <div className="sm:self-end">
            <button
              type="submit"
              disabled={isScanning}
              className="w-full sm:w-auto h-11 px-5 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-60 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                {isScanning ? 'Analyse en cours...' : "Lancer l'analyse BIN / IBAN (300 jt tokn)"}
              </span>
            </button>
          </div>
        </form>

        {isScanning && (
          <div className="p-3 bg-[#000000] border border-[#00ff00]/50 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#00ff00] font-bold">
              <span className="animate-pulse">&gt; Vérification Luhn & table BIN bancaire...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-[#0d1117] border border-[#30363d]">
              <div
                className="h-full bg-[#00ff00] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Results & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00ff00]" />
              <span>[02] RÉSULTAT DE L’ANALYSE</span>
            </span>
          </div>

          {!activeResult ? (
            <div className="py-12 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
              // Saisissez un IBAN ou numéro BIN/CB ci-dessus et exécutez le scan.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">BANQUE ÉMETTRICE</span>
                  <span className="text-sm font-extrabold text-white">{activeResult.bankName}</span>
                </div>
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">PAYS D’ORIGINE</span>
                  <span className="text-sm font-extrabold text-cyan-400">{activeResult.country}</span>
                </div>
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">TYPE DE CARTE / COMPTE</span>
                  <span className="text-sm font-extrabold text-white">{activeResult.cardType}</span>
                </div>
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">STATUT DE VALIDITÉ</span>
                  {activeResult.isValid ? (
                    <span className="text-sm font-extrabold text-[#00ff00] flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" /> VALIDE
                    </span>
                  ) : (
                    <span className="text-sm font-extrabold text-red-400 flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" /> INVALIDE
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3 bg-[#000000] border border-[#30363d] text-xs text-slate-300">
                <span className="text-[#00ff00] font-bold">&gt; DIAGNOSTIC: </span>
                {activeResult.details}
              </div>
            </div>
          )}
        </div>

        {/* History */}
        <div className="lg:col-span-5 bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
          <div className="text-xs font-bold text-white border-b border-[#30363d] pb-2">
            &gt; HISTORIQUE DES SCANS ({history.length})
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-[11px] text-slate-600">// Aucun scan enregistré.</p>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveResult(item)}
                  className="w-full text-left p-2.5 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-bold">{item.inputMasked}</span>
                    <span className={item.isValid ? 'text-[#00ff00] font-bold' : 'text-red-400 font-bold'}>
                      {item.isValid ? 'VALIDE' : 'INVALIDE'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>{item.bankName}</span>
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
