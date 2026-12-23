import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  FileSearch,
  Copy,
  Check,
  Download,
  Trash2,
  Terminal,
  Sparkles,
  Mail,
} from 'lucide-react';

interface ExtractionLog {
  id: string;
  timestamp: string;
  count: number;
  emails: string[];
}

const STORAGE_KEY = 'paxwa_mail_extractor_logs';

export const MailExtractorView: React.FC = () => {
  const { setCurrentPage, addToast } = useSupabase();
  const [rawText, setRawText] = useState<string>('');
  const [extractedEmails, setExtractedEmails] = useState<string[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [historyLogs, setHistoryLogs] = useState<ExtractionLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(historyLogs));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [historyLogs]);

  const handleExtract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) {
      addToast('warning', 'INPUT_EMPTY', 'Veuillez coller du texte ou du code source à analyser.');
      return;
    }

    const regex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
    const matches = rawText.match(regex) || [];
    const uniqueMap = new Map<string, string>();
    for (const email of matches) {
      const normalized = email.trim().toLowerCase();
      if (!uniqueMap.has(normalized)) {
        uniqueMap.set(normalized, normalized);
      }
    }
    const uniqueEmails = Array.from(uniqueMap.values());
    setExtractedEmails(uniqueEmails);

    if (uniqueEmails.length > 0) {
      const newLog: ExtractionLog = {
        id: `ext-${Date.now()}`,
        timestamp: new Date().toLocaleString('fr-FR'),
        count: uniqueEmails.length,
        emails: uniqueEmails,
      };
      setHistoryLogs((prev) => [newLog, ...prev].slice(0, 10));
      addToast(
        'success',
        'EXTRACTION_COMPLETE',
        `${uniqueEmails.length} adresse(s) e-mail unique(s) extraite(s).`
      );
    } else {
      addToast('info', 'ZERO_MATCHES', 'Aucune adresse e-mail valide détectée dans le texte.');
    }
  };

  const handleLoadSample = () => {
    setRawText(
      `// Dump client export 2026\nContact support: admin@paxwa.roblot.net, sales@vantex-corp.com\nClient 1: "Salimata Traore" <adjasalitraore222@gmail.com>\nClient 2: amad.diallo@outlook.com; duplicate: ADMIN@paxwa.roblot.net\nLog entry: billing@orange-ci.net | devops@cloud-node.io | test.user+01@gmail.com`
    );
  };

  const handleCopyAll = () => {
    if (extractedEmails.length === 0) return;
    navigator.clipboard.writeText(extractedEmails.join('\n'));
    setCopied(true);
    addToast('success', 'CLI: COPIED', `${extractedEmails.length} e-mail(s) copié(s) dans le presse-papiers.`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportTxt = () => {
    if (extractedEmails.length === 0) return;
    const blob = new Blob([extractedEmails.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paxwa-emails-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('success', 'EXPORT_TXT', 'Fichier .TXT généré et téléchargé.');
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
              <span>Mail Extractor</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              FREE_ACCESS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Parser Regex haute vitesse // Extraction, déduplication et export .TXT en local
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#30363d] text-xs flex items-center gap-2">
          <FileSearch className="w-4 h-4 text-[#00ff00]" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">0 jt tokn (GRATUIT)</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Textarea */}
        <div className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00]">
              <Terminal className="w-4 h-4" />
              <span>[01] RAW_INPUT_BUFFER</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="px-2 py-1 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] text-[10px] text-slate-300 hover:text-[#00ff00] transition-colors cursor-pointer flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>Exemple</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRawText('');
                  setExtractedEmails([]);
                }}
                className="px-2 py-1 bg-[#000000] border border-[#30363d] hover:border-red-500 text-[10px] text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
              >
                Vider
              </button>
            </div>
          </div>

          <form onSubmit={handleExtract} className="space-y-4">
            <textarea
              rows={12}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Collez ici votre texte brut, logs serveur, code HTML, fichier CSV ou dump contenant des adresses e-mail..."
              className="w-full p-3 bg-[#000000] border border-[#30363d] text-xs text-[#00ff00] placeholder-slate-600 focus:border-[#00ff00] focus:outline-none font-mono leading-relaxed"
            />

            <button
              type="submit"
              className="w-full h-11 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <FileSearch className="w-4 h-4" />
              <span>Extraire les adresses e-mail</span>
            </button>
          </form>
        </div>

        {/* Right: Output Box & Persistent Logs */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Mail className="w-4 h-4 text-[#00ff00]" />
                <span>[02] RÉSULTATS UNIQUES</span>
              </div>
              <span className="px-2 py-0.5 bg-[#00ff00]/15 border border-[#00ff00]/50 text-[#00ff00] text-xs font-extrabold tabular-nums">
                {extractedEmails.length} TROUVÉ(S)
              </span>
            </div>

            <div className="bg-[#000000] border border-[#30363d] p-3 min-h-[200px] max-h-[300px] overflow-y-auto">
              {extractedEmails.length === 0 ? (
                <div className="h-40 flex items-center justify-center text-xs text-slate-600 text-center">
                  // En attente d'analyse Regex...<br />Les doublons sont filtrés automatiquement.
                </div>
              ) : (
                <pre className="text-xs text-[#00ff00] font-mono select-all leading-relaxed whitespace-pre-wrap">
                  {extractedEmails.join('\n')}
                </pre>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={extractedEmails.length === 0}
                onClick={handleCopyAll}
                className="h-10 bg-[#000000] border border-[#00ff00]/60 hover:bg-[#00ff00] hover:text-black text-[#00ff00] disabled:opacity-40 disabled:cursor-not-allowed font-bold text-xs uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copié' : 'Tout copier'}</span>
              </button>

              <button
                type="button"
                disabled={extractedEmails.length === 0}
                onClick={handleExportTxt}
                className="h-10 bg-[#00ff00] hover:bg-[#00dd00] text-black disabled:opacity-40 disabled:cursor-not-allowed font-extrabold text-xs uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exporter en .TXT</span>
              </button>
            </div>
          </div>

          {/* LocalStorage History */}
          <div className="bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 border-b border-[#21262d] pb-2">
              <span>&gt; HISTORIQUE LOCAL ({historyLogs.length})</span>
              {historyLogs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistoryLogs([])}
                  className="text-[10px] text-slate-500 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Purger</span>
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {historyLogs.length === 0 ? (
                <p className="text-[11px] text-slate-600">// Aucune extraction archivée.</p>
              ) : (
                historyLogs.map((log) => (
                  <div
                    key={log.id}
                    onClick={() => setExtractedEmails(log.emails)}
                    className="p-2.5 bg-[#000000] border border-[#30363d] hover:border-[#00ff00]/60 cursor-pointer flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="text-[#00ff00] font-bold">{log.count} e-mail(s)</span>
                      <p className="text-[10px] text-slate-500">{log.timestamp}</p>
                    </div>
                    <span className="text-[10px] text-slate-400 border border-[#30363d] px-1.5 py-0.5">
                      CHARGER
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
