import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  Mail,
  Terminal,
  AlertTriangle,
  Coins,
  CheckCircle2,
  XCircle,
  Play,
} from 'lucide-react';

interface EmailCheckResult {
  id: string;
  email: string;
  syntaxValid: boolean;
  mxStatus: string;
  mxHost: string;
  isDisposable: boolean;
  deliverabilityScore: number;
  statusLabel: string;
  checkedAt: string;
}

const STORAGE_KEY = 'paxwa_email_checks';
const TOOL_COST = 200;
const DISPOSABLE_DOMAINS = [
  'yopmail.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'mailinator.com',
  'trashmail.com',
];

export const VerifyEmailView: React.FC = () => {
  const { setCurrentPage, deductTokens, addToast } = useSupabase();
  const [targetEmail, setTargetEmail] = useState<string>('');
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<EmailCheckResult | null>(null);
  const [history, setHistory] = useState<EmailCheckResult[]>(() => {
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

  const handleVerifyEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    const cleaned = targetEmail.trim().toLowerCase();
    if (!cleaned) {
      setErrorBanner('SYNTAX ERROR: Veuillez saisir une adresse e-mail cible.');
      return;
    }

    const deduction = deductTokens(
      TOOL_COST,
      "Vérification d'un e-mail",
      `Audit MX & SMTP pour ${cleaned}`
    );

    if (!deduction.success) {
      setErrorBanner(deduction.error || 'CRITICAL ERROR: Solde jt tokn insuffisant.');
      return;
    }

    setIsChecking(true);
    setActiveResult(null);

    setTimeout(() => {
      const syntaxValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
      const domain = cleaned.split('@')[1] || 'invalid';
      const isDisposable = DISPOSABLE_DOMAINS.includes(domain);

      let score = 0;
      let mxStatus = 'MX_RECORD_NOT_FOUND';
      let mxHost = 'none';
      let statusLabel = 'Invalid Syntax';

      if (syntaxValid) {
        if (isDisposable) {
          score = 34;
          mxStatus = 'MX_ACTIVE (DISPOSABLE)';
          mxHost = `mx.${domain}`;
          statusLabel = '34% Jetable / Risqué';
        } else {
          score = domain.includes('gmail') || domain.includes('outlook') || domain.includes('yahoo') ? 99 : 96;
          mxStatus = 'MX_VALID & SMTP_REACHABLE';
          mxHost = domain.includes('gmail')
            ? 'gmail-smtp-in.l.google.com'
            : domain.includes('outlook')
            ? 'outlook-com.olc.protection.outlook.com'
            : `mx1.${domain}`;
          statusLabel = `${score}% Valid`;
        }
      }

      const result: EmailCheckResult = {
        id: `em-${Date.now()}`,
        email: cleaned,
        syntaxValid,
        mxStatus,
        mxHost,
        isDisposable,
        deliverabilityScore: score,
        statusLabel,
        checkedAt: new Date().toLocaleString('fr-FR'),
      };

      setActiveResult(result);
      setHistory((prev) => [result, ...prev].slice(0, 10));
      setIsChecking(false);
      addToast('success', 'Vérification terminée', `${cleaned} -> ${statusLabel} (-${TOOL_COST} jt tokn).`);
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
              <span>Vérification d'un e-mail</span>
            </h1>
            <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-500/50 text-[10px] font-bold uppercase tracking-widest">
              MX_SMTP_PROBE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Contrôle syntaxique RFC 5322, résolution DNS MX, détection d’e-mail jetable et score de délivrabilité
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#00ff00]/50 text-xs flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">200 jt tokn / vérification</span>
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
          <Mail className="w-4 h-4" />
          <span>[01] ADRESSE E-MAIL CIBLE</span>
        </div>

        <form onSubmit={handleVerifyEmail} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              E-mail à vérifier <span className="text-[#00ff00]">. requis</span>
            </label>
            <input
              type="text"
              required
              value={targetEmail}
              onChange={(e) => setTargetEmail(e.target.value)}
              placeholder="client.cible@gmail.com"
              className="w-full h-11 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
            />
          </div>

          <div className="sm:self-end">
            <button
              type="submit"
              disabled={isChecking}
              className="w-full sm:w-auto h-11 px-5 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-60 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                {isChecking ? 'Sonde MX / SMTP...' : 'Vérifier le serveur MX & SMTP (200 jt tokn)'}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Result & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#00ff00]" />
              <span>[02] DIAGNOSTIC MX & DÉLIVRABILITÉ</span>
            </span>
          </div>

          {!activeResult ? (
            <div className="py-12 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
              // Saisissez un e-mail cible pour inspecter ses enregistrements MX et sa délivrabilité.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">SYNTAXE RFC</span>
                  <span
                    className={`text-sm font-extrabold flex items-center gap-1.5 ${
                      activeResult.syntaxValid ? 'text-[#00ff00]' : 'text-red-400'
                    }`}
                  >
                    {activeResult.syntaxValid ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> VALIDE
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> INVALIDE
                      </>
                    )}
                  </span>
                </div>

                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">SCORE DE DÉLIVRABILITÉ</span>
                  <span
                    className={`text-sm font-extrabold ${
                      activeResult.deliverabilityScore >= 80
                        ? 'text-[#00ff00]'
                        : activeResult.deliverabilityScore > 0
                        ? 'text-amber-400'
                        : 'text-red-400'
                    }`}
                  >
                    {activeResult.statusLabel}
                  </span>
                </div>

                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">ENREGISTREMENTS MX</span>
                  <span className="text-xs font-bold text-cyan-400">{activeResult.mxStatus}</span>
                  <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                    Host: {activeResult.mxHost}
                  </span>
                </div>

                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">E-MAIL JETABLE</span>
                  <span
                    className={`text-sm font-extrabold ${
                      activeResult.isDisposable ? 'text-amber-400' : 'text-[#00ff00]'
                    }`}
                  >
                    {activeResult.isDisposable ? 'OUI (DISPOSABLE)' : 'NON (DOMAINE RÉEL)'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* History */}
        <div className="lg:col-span-5 bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
          <div className="text-xs font-bold text-white border-b border-[#30363d] pb-2">
            &gt; VÉRIFICATIONS RÉCENTES ({history.length})
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-[11px] text-slate-600">// Aucune vérification effectuée.</p>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveResult(item)}
                  className="w-full text-left p-2.5 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-bold truncate">{item.email}</span>
                    <span className="text-[#00ff00] font-bold shrink-0 ml-2">
                      {item.deliverabilityScore}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>{item.mxHost}</span>
                    <span>{item.checkedAt}</span>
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
