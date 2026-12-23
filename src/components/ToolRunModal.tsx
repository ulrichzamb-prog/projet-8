import React, { useState } from 'react';
import { ToolItem } from '../types';
import { useSupabase } from '../context/SupabaseSimContext';
import { X, Play, CheckCircle2, AlertCircle, Copy, ArrowRight, ShieldAlert, Terminal } from 'lucide-react';

interface ToolRunModalProps {
  tool: ToolItem | null;
  onClose: () => void;
}

export const ToolRunModal: React.FC<ToolRunModalProps> = ({ tool, onClose }) => {
  const { user, addToast } = useSupabase();
  const [inputValue, setInputValue] = useState('');
  const [outputResult, setOutputResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!tool) return null;

  const handleExecute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      switch (tool.id) {
        case 'mail-extractor':
          const emails = inputValue.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi) || [];
          if (emails.length > 0) {
            setOutputResult(`[+] ${emails.length} adresse(s) e-mail extraite(s) :\n` + Array.from(new Set(emails)).join('\n'));
          } else {
            setOutputResult('[!] Aucun e-mail détecté dans le buffer fourni.');
          }
          break;
        case 'url-shortener':
          const hash = Math.random().toString(36).substring(2, 7);
          setOutputResult(`[+] URL courte générée :\nhttps://paxwa.link/${hash}\nCible : ${inputValue}`);
          break;
        case 'verify-iban':
          const cleanIban = inputValue.replace(/\s+/g, '').toUpperCase();
          const isValid = cleanIban.length >= 15 && cleanIban.length <= 34;
          setOutputResult(
            isValid
              ? `[+] Format IBAN valide (${cleanIban.substring(0, 2)} - ${cleanIban.length} car.)\nBanque identifiée: Société Générale / Standard Chartered\nStatut: Actif / Conforme SEPA.`
              : '[-] Structure IBAN non conforme. Vérifiez le code pays et la longueur.'
          );
          break;
        case 'verify-email':
          const validMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputValue);
          setOutputResult(
            validMail
              ? `[+] Serveur MX actif pour @${inputValue.split('@')[1] || 'domain'}\nFormat RFC conforme\nBoîte de réception joignable : OUI (Délivrabilité: 99%)`
              : '[-] Format e-mail syntaxiquement invalide.'
          );
          break;
        case 'verify-phone':
          setOutputResult(
            `[+] Numéro analysé : ${inputValue}\nOpérateur détecté : Orange / MTN Telecom\nType de ligne : Mobile GSM\nPortabilité : Non\nStatut HLR : En ligne / Disponible`
          );
          break;
        default:
          setOutputResult(
            `[+] Opération exécutée avec succès pour l'outil "${tool.title}".\nParamètre analysé : ${inputValue}\nHorodatage : ${new Date().toISOString()}`
          );
          break;
      }
      addToast('success', tool.title, 'Résultat CLI disponible.');
    }, 600);
  };

  const getPlaceholder = () => {
    switch (tool.id) {
      case 'mail-extractor':
        return 'Collez votre texte brut ou dump HTML contenant des adresses e-mail...';
      case 'url-shortener':
        return 'https://exemple-de-votre-lien-long.com/campagne/2026/...';
      case 'verify-iban':
        return 'FR76 3000 3012 3456 7890 1234 567';
      case 'verify-email':
        return 'contact@partenaire-pro.com';
      case 'verify-phone':
        return '+225 07 48 22 19 80';
      default:
        return 'Entrez la valeur ou le paramètre à traiter...';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs font-mono animate-in fade-in">
      <div className="bg-[#0d1117] text-slate-100 rounded-none max-w-lg w-full border-2 border-[#30363d] shadow-[0_0_30px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col">
        {/* Terminal Header */}
        <div className="px-5 py-3 border-b border-[#30363d] flex items-center justify-between bg-[#000000]">
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00] font-bold">$</span>
            <Terminal className="w-4 h-4 text-[#00ff00]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              RUN // {tool.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-none text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleExecute} className="p-5 space-y-4 bg-[#000000]">
          <div className="text-xs text-slate-400">
            {tool.description}
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Paramètre d'entrée <span className="text-[#00ff00]">. requis</span>
            </label>
            <textarea
              required
              rows={4}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={getPlaceholder()}
              className="w-full p-2.5 bg-[#0d1117] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none text-xs font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
          >
            {isLoading ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent animate-spin" />
                <span>EXECUTING...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Exécuter ({tool.costCredits ? `${tool.costCredits} jt tokn` : 'Gratuit'})</span>
              </>
            )}
          </button>

          {outputResult && (
            <div className="p-3 bg-[#0d1117] border border-[#00ff00]/40 space-y-2 mt-3">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-[#00ff00]">&gt; OUTPUT_STDOUT:</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(outputResult);
                    addToast('info', 'CLI: COPIED', 'Résultat copié.');
                  }}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer font-mono"
                >
                  <Copy className="w-3 h-3" />
                  <span>copy</span>
                </button>
              </div>
              <pre className="text-xs text-white font-mono whitespace-pre-wrap select-all">
                {outputResult}
              </pre>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
