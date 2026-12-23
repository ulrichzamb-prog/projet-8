import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  MessageSquare,
  Terminal,
  Send,
  AlertTriangle,
  CheckCircle2,
  Coins,
  Trash2,
} from 'lucide-react';

interface SmsLogEntry {
  id: string;
  senderId: string;
  recipient: string;
  message: string;
  charCount: number;
  carrier: string;
  cost: number;
  status: 'Délivré';
  sentAt: string;
}

const STORAGE_KEY = 'paxwa_sms_pro_logs';
const TOOL_COST = 500;

export const SmsProView: React.FC = () => {
  const { user, setCurrentPage, deductTokens, addToast } = useSupabase();
  const [senderId, setSenderId] = useState<string>('BANQUE');
  const [recipient, setRecipient] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [logs, setLogs] = useState<SmsLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [logs]);

  const detectCarrier = (phone: string): string => {
    const clean = phone.replace(/\s+/g, '');
    if (clean.startsWith('+225')) return 'Orange / MTN CI SMPP Gateway';
    if (clean.startsWith('+229')) return 'MTN / Moov Bénin Direct';
    if (clean.startsWith('+221')) return 'Sonatel / Orange SN Route';
    if (clean.startsWith('+33')) return 'SFR / Orange FR Tier-1';
    if (clean.startsWith('+1')) return 'Twilio / Bandwidth US-East';
    return 'Global SS7 Tier-1 Carrier';
  };

  const handleSendSms = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    const cleanSender = senderId.trim().slice(0, 11);
    const cleanRecipient = recipient.trim();
    const cleanMessage = message.trim();

    if (!cleanSender || !cleanRecipient || !cleanMessage) {
      setErrorBanner('SYNTAX ERROR: Veuillez remplir le Sender ID, le numéro destinataire et le message.');
      return;
    }

    const deduction = deductTokens(
      TOOL_COST,
      'SMS Pro',
      `SMS Flash "${cleanSender}" envoyé vers ${cleanRecipient}`
    );

    if (!deduction.success) {
      setErrorBanner(deduction.error || 'CRITICAL ERROR: Solde jt tokn insuffisant.');
      return;
    }

    setIsSending(true);
    const carrier = detectCarrier(cleanRecipient);
    setConsoleLogs([
      `[INIT] Allocating SMPP v3.4 session for SenderID="${cleanSender}"...`,
      `[AUTH] Deducted ${TOOL_COST} jt tokn. Remaining balance: ${(user.credits - TOOL_COST).toLocaleString('fr-FR')} jt tokn.`,
    ]);

    setTimeout(() => {
      setConsoleLogs((prev) => [
        ...prev,
        `[ROUTE] Resolving HLR destination ${cleanRecipient} -> ${carrier}`,
        `[ENCODE] GSM-7 / UCS-2 payload (${cleanMessage.length} chars) packed.`,
      ]);
    }, 500);

    setTimeout(() => {
      setConsoleLogs((prev) => [
        ...prev,
        `[TRANSMIT] SUBMIT_SM sent to SMSC node #42...`,
      ]);
    }, 1000);

    setTimeout(() => {
      const txId = `MSG-${Math.floor(1000000 + Math.random() * 9000000)}`;
      setConsoleLogs((prev) => [
        ...prev,
        `[DELIVER_SM] Status: DELIVRD (${txId}) // Accusé opérateur confirmé.`,
      ]);

      const newEntry: SmsLogEntry = {
        id: `sms-${Date.now()}`,
        senderId: cleanSender,
        recipient: cleanRecipient,
        message: cleanMessage,
        charCount: cleanMessage.length,
        carrier,
        cost: TOOL_COST,
        status: 'Délivré',
        sentAt: new Date().toLocaleString('fr-FR'),
      };

      setLogs((prev) => [newEntry, ...prev]);
      setIsSending(false);
      addToast('success', 'SMS Délivré', `Message transmis à ${cleanRecipient} (-${TOOL_COST} jt tokn).`);
    }, 1500);
  };

  const segments = Math.max(1, Math.ceil(message.length / 160));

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
              <span>SMS Pro</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              SMPP_DIRECT
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Passerelle SMS Flash // Sender ID alphanumérique personnalisé et routage direct opérateur
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#00ff00]/50 text-xs flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">500 jt tokn / envoi</span>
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

      {/* Main Grid: Form + Live Carrier Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSendSms}
          className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
            <MessageSquare className="w-4 h-4" />
            <span>[01] CONFIGURATION DU SMS FLASH</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Sender ID (Expéditeur) <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="text"
                maxLength={11}
                required
                value={senderId}
                onChange={(e) => setSenderId(e.target.value)}
                placeholder="BANQUE, INFO, PAXWA..."
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Max 11 caractères alphanumériques</span>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Numéro destinataire (indicatif) <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="tel"
                required
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="+225 07 48 92 11 05"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Format international E.164</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <label className="text-slate-400 uppercase font-bold">
                Message SMS <span className="text-[#00ff00]">. requis</span>
              </label>
              <span className="text-[#00ff00] font-bold tabular-nums">
                {message.length} caractères · {segments} segment(s)
              </span>
            </div>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Votre code de sécurité ou alerte bancaire..."
              className="w-full p-3 bg-[#000000] border border-[#30363d] text-xs text-[#00ff00] focus:border-[#00ff00] focus:outline-none resize-y"
            />
          </div>

          <button
            type="submit"
            disabled={isSending}
            className="w-full py-3 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-60 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {isSending
                ? 'Routage opérateur en cours...'
                : 'Envoyer le SMS Flash (500 jt tokn)'}
            </span>
          </button>
        </form>

        {/* Live Carrier Routing Console */}
        <div className="lg:col-span-5 bg-[#000000] border border-[#30363d] p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d] text-xs font-bold text-[#00ff00]">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              <span>CARRIER_ROUTING_CONSOLE</span>
            </span>
            <span className="text-[10px] text-slate-500">SMPP v3.4</span>
          </div>

          <div className="h-64 overflow-y-auto p-3 bg-[#05070a] border border-[#21262d] text-[11px] space-y-1.5 font-mono">
            {consoleLogs.length === 0 ? (
              <p className="text-slate-600">
                // En attente d’une instruction d’envoi SMS Flash...
              </p>
            ) : (
              consoleLogs.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.includes('[DELIVER_SM]')
                      ? 'text-[#00ff00] font-bold'
                      : line.includes('[ROUTE]')
                      ? 'text-cyan-400'
                      : 'text-slate-300'
                  }
                >
                  &gt; {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Persistent History Table */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
          <span className="text-xs font-bold text-white uppercase">
            [02] HISTORIQUE DES ENVOIS SMS PRO ({logs.length})
          </span>
          {logs.length > 0 && (
            <button
              onClick={() => setLogs([])}
              className="text-[10px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" /> Vider
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#30363d] text-slate-500 text-[10px] uppercase">
                <th className="py-2 pr-3">DATE</th>
                <th className="py-2 pr-3">SENDER ID</th>
                <th className="py-2 pr-3">DESTINATAIRE</th>
                <th className="py-2 pr-3">OPÉRATEUR</th>
                <th className="py-2 pr-3">MESSAGE</th>
                <th className="py-2 text-right">STATUT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#21262d]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-600">
                    // Aucun SMS envoyé pour le moment.
                  </td>
                </tr>
              ) : (
                logs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#000000]/60">
                    <td className="py-2.5 pr-3 text-slate-400 text-[11px] whitespace-nowrap">
                      {entry.sentAt}
                    </td>
                    <td className="py-2.5 pr-3 text-white font-bold">{entry.senderId}</td>
                    <td className="py-2.5 pr-3 text-cyan-400 font-bold whitespace-nowrap">
                      {entry.recipient}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-400 text-[11px]">{entry.carrier}</td>
                    <td className="py-2.5 pr-3 text-slate-300 max-w-xs truncate">
                      {entry.message}
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
