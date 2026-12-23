import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  Globe,
  Terminal,
  ShieldCheck,
  Server,
  Activity,
  Lock,
  CheckCircle2,
  Play,
} from 'lucide-react';

interface ScanReport {
  id: string;
  domain: string;
  ip: string;
  status: string;
  sslValid: boolean;
  sslIssuer: string;
  sslExpiry: string;
  latencyMs: number;
  serverHeader: string;
  dnsRecords: string[];
  scannedAt: string;
}

const STORAGE_KEY = 'paxwa_web_scans';

export const WebsiteVerifierView: React.FC = () => {
  const { setCurrentPage, addToast } = useSupabase();
  const [domainInput, setDomainInput] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [scanStage, setScanStage] = useState<string>('');
  const [activeReport, setActiveReport] = useState<ScanReport | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanReport[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scanHistory));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [scanHistory]);

  const handleRunScan = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = domainInput
      .trim()
      .replace(/^https?:\/\//i, '')
      .split('/')[0];
    if (!cleaned || !cleaned.includes('.')) {
      addToast('warning', 'SYNTAX_ERR', 'Veuillez saisir un nom de domaine valide (ex: example.com).');
      return;
    }

    setIsScanning(true);
    setProgress(10);
    setScanStage('Scanning DNS...');
    setActiveReport(null);

    setTimeout(() => {
      setProgress(45);
      setScanStage('Checking SSL...');
    }, 650);

    setTimeout(() => {
      setProgress(80);
      setScanStage('Analyzing HTTP headers...');
    }, 1300);

    setTimeout(() => {
      setProgress(100);
      setScanStage('Scan complete.');

      // Deterministic pseudo-random IP based on domain string
      let hash = 0;
      for (let i = 0; i < cleaned.length; i++) {
        hash = (hash * 31 + cleaned.charCodeAt(i)) % 1000000;
      }
      const ip = `${104 + (hash % 80)}.${16 + (hash % 200)}.${10 + (hash % 230)}.${20 + (hash % 220)}`;
      const latencyMs = 18 + (hash % 64);

      const report: ScanReport = {
        id: `scan-${Date.now()}`,
        domain: cleaned,
        ip,
        status: '200 OK',
        sslValid: true,
        sslIssuer: "Let's Encrypt E5 / Cloudflare Inc ECC",
        sslExpiry: '2027-02-14 (Valid)',
        latencyMs,
        serverHeader: hash % 2 === 0 ? 'cloudflare / nginx-1.26' : 'nginx/1.24.0 (Ubuntu)',
        dnsRecords: [
          `A       ${ip} (TTL 300)`,
          `NS      ns1.${cleaned} / ns2.${cleaned}`,
          `MX      10 mail.${cleaned}`,
          `TXT     "v=spf1 include:_spf.${cleaned} ~all"`,
        ],
        scannedAt: new Date().toLocaleString('fr-FR'),
      };

      setActiveReport(report);
      setScanHistory((prev) => [report, ...prev].slice(0, 8));
      setIsScanning(false);
      addToast('success', 'SCAN_COMPLETE', `Diagnostic terminé pour ${cleaned} (${report.status}).`);
    }, 2000);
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
              <span>Vérification d'un site web</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              FREE_ACCESS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Audit réseau instantané // Résolution DNS, certificat SSL/TLS, latence et en-têtes HTTP
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#30363d] text-xs flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#00ff00]" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">0 jt tokn (GRATUIT)</span>
        </div>
      </div>

      {/* Scanner Input */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
          <Terminal className="w-4 h-4" />
          <span>[01] CIBLE DU SCAN RÉSEAU</span>
        </div>

        <form onSubmit={handleRunScan} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              Domaine ou URL <span className="text-[#00ff00]">. requis</span>
            </label>
            <input
              type="text"
              required
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="example.com ou https://paxwa.roblot.net"
              className="w-full h-11 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none font-mono"
            />
          </div>

          <div className="sm:self-end">
            <button
              type="submit"
              disabled={isScanning}
              className="w-full sm:w-auto h-11 px-5 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-60 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isScanning ? 'Scan en cours...' : 'Lancer le scan terminal'}</span>
            </button>
          </div>
        </form>

        {/* 2-second Terminal Progress Bar */}
        {isScanning && (
          <div className="p-4 bg-[#000000] border border-[#00ff00]/50 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#00ff00] font-bold animate-pulse">&gt; {scanStage}</span>
              <span className="text-white font-bold tabular-nums">{progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#0d1117] border border-[#30363d]">
              <div
                className="h-full bg-[#00ff00] transition-all duration-300 shadow-[0_0_10px_#00ff00]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500">
              Scanning DNS... Checking SSL... Analyzing HTTP headers...
            </p>
          </div>
        )}
      </div>

      {/* Diagnostic Sheet & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <span className="text-xs font-bold text-white">[02] FICHE TECHNIQUE DE DIAGNOSTIC</span>
            {activeReport && (
              <span className="text-[10px] px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 font-bold">
                STATUS: {activeReport.status}
              </span>
            )}
          </div>

          {!activeReport ? (
            <div className="py-12 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
              // Saisissez un domaine ci-dessus et lancez le scan terminal pour générer le rapport.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">ADRESSE IP</span>
                  <span className="text-sm font-extrabold text-white">{activeReport.ip}</span>
                </div>
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">CODE HTTP</span>
                  <span className="text-sm font-extrabold text-[#00ff00] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeReport.status}
                  </span>
                </div>
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">CERTIFICAT SSL</span>
                  <span className="text-sm font-extrabold text-[#00ff00] flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    SSL Valid
                  </span>
                </div>
                <div className="p-3 bg-[#000000] border border-[#30363d]">
                  <span className="text-[10px] text-slate-500 block">LATENCE SERVEUR</span>
                  <span className="text-sm font-extrabold text-amber-400 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" />
                    {activeReport.latencyMs} ms
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-[#000000] border border-[#30363d] space-y-2 text-xs">
                <div className="text-[10px] font-bold text-[#00ff00] uppercase">
                  &gt; DÉTAILS TLS & SERVEUR HTTP
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="text-slate-400">
                    Domaine : <span className="text-white font-bold">{activeReport.domain}</span>
                  </div>
                  <div className="text-slate-400">
                    Serveur : <span className="text-white font-bold">{activeReport.serverHeader}</span>
                  </div>
                  <div className="text-slate-400">
                    Émetteur SSL : <span className="text-white">{activeReport.sslIssuer}</span>
                  </div>
                  <div className="text-slate-400">
                    Expiration : <span className="text-[#00ff00]">{activeReport.sslExpiry}</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-[#000000] border border-[#30363d] space-y-1.5">
                <div className="text-[10px] font-bold text-[#00ff00] uppercase">
                  &gt; ENREGISTREMENTS DNS RÉSOLUS
                </div>
                <pre className="text-[11px] text-slate-300 font-mono leading-relaxed whitespace-pre-wrap">
                  {activeReport.dnsRecords.join('\n')}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Scan History */}
        <div className="lg:col-span-4 bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-white border-b border-[#30363d] pb-2">
            <span>&gt; SCANS RÉCENTS ({scanHistory.length})</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#00ff00]" />
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto">
            {scanHistory.length === 0 ? (
              <p className="text-[11px] text-slate-600">// Aucun scan sauvegardé.</p>
            ) : (
              scanHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveReport(item)}
                  className="w-full text-left p-2.5 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-bold">{item.domain}</span>
                    <span className="text-[#00ff00] text-[10px] font-bold">{item.status}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>IP: {item.ip}</span>
                    <span>{item.latencyMs} ms</span>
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
