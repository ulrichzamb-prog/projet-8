import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  Mail,
  Terminal,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Coins,
  Trash2,
} from 'lucide-react';

interface MailFlashLog {
  id: string;
  senderName: string;
  senderEmail: string;
  targetEmail: string;
  subject: string;
  bodyPreview: string;
  smtpNode: string;
  status: string;
  sentAt: string;
}

const STORAGE_KEY = 'paxwa_mail_flash_logs';
const TOOL_COST = 1000;

export const MailFlashProView: React.FC = () => {
  const { user, setCurrentPage, deductTokens, addToast } = useSupabase();
  const [senderName, setSenderName] = useState<string>('Service Sécurité PAXWA');
  const [senderEmail, setSenderEmail] = useState<string>('no-reply@securite-alert.com');
  const [targetEmail, setTargetEmail] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [body, setBody] = useState<string>('<p>Bonjour,</p>\n<p>Une connexion inhabituelle a été détectée sur votre espace client.</p>');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [handshakeLogs, setHandshakeLogs] = useState<string[]>([]);
  const [history, setHistory] = useState<MailFlashLog[]>(() => {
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

  const handleExecuteFlash = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    if (!senderName.trim() || !senderEmail.trim() || !targetEmail.trim() || !subject.trim() || !body.trim()) {
      setErrorBanner('SYNTAX ERROR: Tous les champs SMTP sont obligatoires.');
      return;
    }

    const deduction = deductTokens(
      TOOL_COST,
      'Mail Flash Pro',
      `Envoi Flash spoofé "${senderName}" -> ${targetEmail}`
    );

    if (!deduction.success) {
      setErrorBanner(deduction.error || 'CRITICAL ERROR: Solde jt tokn insuffisant.');
      return;
    }

    setIsSending(true);
    const domain = targetEmail.split('@')[1] || 'mx.target.net';
    const smtpNode = `relay-hot-0${1 + Math.floor(Math.random() * 8)}.paxwa-smtp.net`;

    setHandshakeLogs([
      `[TCP] Connecting to ${smtpNode}:587 (IP reputation: 99.4%)...`,
      `[TOKEN] Debited ${TOOL_COST} jt tokn. New balance: ${(user.credits - TOOL_COST).toLocaleString('fr-FR')} jt tokn.`,
    ]);

    setTimeout(() => {
      setHandshakeLogs((prev) => [
        ...prev,
        `< 220 ${smtpNode} ESMTP Postfix (PAXWA-Flash)`,
        `> EHLO paxwa.roblot.net`,
        `< 250-STARTTLS / 250-AUTH PLAIN`,
        `> MAIL FROM:<${senderEmail.trim()}>`,
        `< 250 2.1.0 Ok`,
      ]);
    }, 550);

    setTimeout(() => {
      setHandshakeLogs((prev) => [
        ...prev,
        `> RCPT TO:<${targetEmail.trim()}> (MX: mail.${domain})`,
        `< 250 2.1.5 Ok`,
        `> DATA // Injecting spoofed From: "${senderName.trim()}" <${senderEmail.trim()}>`,
      ]);
    }, 1100);

    setTimeout(() => {
      const queueId = Math.random().toString(36).substring(2, 10).toUpperCase();
      setHandshakeLogs((prev) => [
        ...prev,
        `< 250 2.0.0 Ok: queued as ${queueId} // Delivered to INBOX`,
      ]);

      const report: MailFlashLog = {
        id: `mflash-${Date.now()}`,
        senderName: senderName.trim(),
        senderEmail: senderEmail.trim(),
        targetEmail: targetEmail.trim(),
        subject: subject.trim(),
        bodyPreview: body.replace(/<[^>]+>/g, ' ').trim().slice(0, 80),
        smtpNode,
        status: `250 OK (${queueId})`,
        sentAt: new Date().toLocaleString('fr-FR'),
      };

      setHistory((prev) => [report, ...prev]);
      setIsSending(false);
      addToast('success', 'Mail Flash transmis', `Email envoyé vers ${targetEmail.trim()} (-${TOOL_COST} jt tokn).`);
    }, 1650);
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
              <span>Mail Flash Pro</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              HIGH_DELIVERABILITY
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Routeur SMTP à IP chaudes // En-têtes d’expéditeur personnalisés et corps HTML riche
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#00ff00]/50 text-xs flex items-center gap-2">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">1 000 jt tokn / envoi</span>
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
          onSubmit={handleExecuteFlash}
          className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
            <Mail className="w-4 h-4" />
            <span>[01] PARAMÈTRES SMTP FLASH</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Nom d’expéditeur (Spoofed Name) <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Ex: Support Bancaire"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                E-mail d’expéditeur (Sender Email) <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="alert@domain-officiel.com"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                E-mail cible (Target Email) <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="email"
                required
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="cible@gmail.com"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Sujet (Subject) <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Notification urgente de vérification"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              Corps HTML / Texte <span className="text-[#00ff00]">. requis</span>
            </label>
            <textarea
              rows={6}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full p-3 bg-[#000000] border border-[#30363d] text-xs text-[#00ff00] focus:border-[#00ff00] focus:outline-none resize-y"
            />
          </div>

          <button
            type="submit"
            disabled={isSending}
            className="w-full py-3 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-60 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>
              {isSending
                ? 'Handshake SMTP en cours...'
                : "Exécuter l'envoi Flash (1 000 jt tokn)"}
            </span>
          </button>
        </form>

        {/* SMTP Handshake Console */}
        <div className="lg:col-span-5 bg-[#000000] border border-[#30363d] p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d] text-xs font-bold text-[#00ff00]">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              <span>SMTP_HANDSHAKE_LOGS</span>
            </span>
            <span className="text-[10px] text-slate-500">PORT 587 / TLS</span>
          </div>

          <div className="h-80 overflow-y-auto p-3 bg-[#05070a] border border-[#21262d] text-[11px] space-y-1.5 font-mono">
            {handshakeLogs.length === 0 ? (
              <p className="text-slate-600">
                // Prêt à ouvrir une session ESMTP sur les serveurs Flash Pro...
              </p>
            ) : (
              handshakeLogs.map((line, idx) => (
                <div
                  key={idx}
                  className={
                    line.includes('250 2.0.0 Ok')
                      ? 'text-[#00ff00] font-bold'
                      : line.startsWith('<')
                      ? 'text-cyan-400'
                      : 'text-slate-300'
                  }
                >
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* History */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
          <span className="text-xs font-bold text-white uppercase">
            [02] RAPPORTS D’ENVOI MAIL FLASH PRO ({history.length})
          </span>
          {history.length > 0 && (
            <button
              onClick={() => setHistory([])}
              className="text-[10px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" /> Vider
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {history.length === 0 ? (
            <p className="text-xs text-slate-600 py-4 text-center">
              // Aucun rapport d’envoi enregistré.
            </p>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-[#000000] border border-[#30363d] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-white font-bold">{item.subject}</span>
                    <span className="text-[10px] text-slate-500">({item.smtpNode})</span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    De: <span className="text-cyan-400">{item.senderName} &lt;{item.senderEmail}&gt;</span> → À:{' '}
                    <span className="text-white font-bold">{item.targetEmail}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] text-slate-500">{item.sentAt}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    {item.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
