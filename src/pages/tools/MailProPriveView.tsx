import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  ShieldCheck,
  Terminal,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Coins,
  Trash2,
  KeyRound,
} from 'lucide-react';

interface PrivateMailReport {
  id: string;
  relayNode: string;
  fromAlias: string;
  targetEmail: string;
  subject: string;
  pgpEnabled: boolean;
  pgpFingerprint?: string;
  status: string;
  sentAt: string;
}

const STORAGE_KEY = 'paxwa_mail_prive_logs';
const TOOL_COST = 1000;

const RELAY_NODES = [
  'CH-ZURICH-ONION-01 (Swiss Privacy)',
  'IS-REYKJAVIK-04 (Offshore Zero-Log)',
  'RO-BUCHAREST-02 (Encrypted Tunnel)',
  'NL-AMSTERDAM-09 (Stealth Tor Exit)',
];

export const MailProPriveView: React.FC = () => {
  const { user, setCurrentPage, deductTokens, addToast } = useSupabase();
  const [relayNode, setRelayNode] = useState<string>(RELAY_NODES[0]);
  const [fromAlias, setFromAlias] = useState<string>('ghost-relay@proton-sec.ch');
  const [targetEmail, setTargetEmail] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [messageBody, setMessageBody] = useState<string>('');
  const [pgpEnabled, setPgpEnabled] = useState<boolean>(true);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [relayLogs, setRelayLogs] = useState<string[]>([]);
  const [reports, setReports] = useState<PrivateMailReport[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [reports]);

  const handleTransmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    if (!fromAlias.trim() || !targetEmail.trim() || !subject.trim() || !messageBody.trim()) {
      setErrorBanner('SYNTAX ERROR: Veuillez compléter l’alias, le destinataire, le sujet et le message.');
      return;
    }

    const deduction = deductTokens(
      TOOL_COST,
      'Mail Pro Privé',
      `Transmission relais privé (${pgpEnabled ? 'PGP ON' : 'TLS ONLY'}) -> ${targetEmail}`
    );

    if (!deduction.success) {
      setErrorBanner(deduction.error || 'CRITICAL ERROR: Solde jt tokn insuffisant.');
      return;
    }

    setIsSending(true);
    const fingerprint = pgpEnabled
      ? `0x${Math.random().toString(16).substring(2, 10).toUpperCase()}${Math.random().toString(16).substring(2, 10).toUpperCase()}`
      : undefined;

    setRelayLogs([
      `[TUNNEL] Opening SOCKS5/Tor circuit via ${relayNode}...`,
      `[TOKEN] Debited ${TOOL_COST} jt tokn. Balance: ${(user.credits - TOOL_COST).toLocaleString('fr-FR')} jt tokn.`,
    ]);

    setTimeout(() => {
      setRelayLogs((prev) => [
        ...prev,
        `[TLSv1.3] Cipher: TLS_AES_256_GCM_SHA384 // X-Originating-IP stripped.`,
        pgpEnabled
          ? `[PGP/MIME] Signing & encrypting payload with RSA-4096 key (${fingerprint})...`
          : `[MIME] Preparing zero-metadata plain encrypted envelope...`,
      ]);
    }, 600);

    setTimeout(() => {
      setRelayLogs((prev) => [
        ...prev,
        `> MAIL FROM:<${fromAlias.trim()}>`,
        `> RCPT TO:<${targetEmail.trim()}>`,
        `< 250 2.0.0 OK // Relayed anonymously, zero local trace kept.`,
      ]);

      const newReport: PrivateMailReport = {
        id: `mpriv-${Date.now()}`,
        relayNode,
        fromAlias: fromAlias.trim(),
        targetEmail: targetEmail.trim(),
        subject: subject.trim(),
        pgpEnabled,
        pgpFingerprint: fingerprint,
        status: pgpEnabled ? 'PGP Chiffré & Transmis' : 'Transmis (Anonyme)',
        sentAt: new Date().toLocaleString('fr-FR'),
      };

      setReports((prev) => [newReport, ...prev]);
      setIsSending(false);
      addToast('success', 'Relais privé exécuté', `Message transmis anonymement à ${targetEmail.trim()}.`);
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
              <span>Mail Pro Privé</span>
            </h1>
            <span className="px-2 py-0.5 bg-purple-950 text-purple-300 border border-purple-500/50 text-[10px] font-bold uppercase tracking-widest">
              PGP_STEALTH_RELAY
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Relais SMTP haute anonymisation sans logs // Suppression des en-têtes IP & chiffrement PGP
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
        <form
          onSubmit={handleTransmit}
          className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00] pb-2 border-b border-[#30363d]">
            <ShieldCheck className="w-4 h-4" />
            <span>[01] TUNNEL RELAIS ANONYME & PGP</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Nœud de sortie SMTP chiffré
              </label>
              <select
                value={relayNode}
                onChange={(e) => setRelayNode(e.target.value)}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              >
                {RELAY_NODES.map((node) => (
                  <option key={node} value={node}>
                    {node}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Alias expéditeur chiffré <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="email"
                required
                value={fromAlias}
                onChange={(e) => setFromAlias(e.target.value)}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Destinataire <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="email"
                required
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="destinataire@domain.com"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Objet confidentiel <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Transmission chiffrée #409"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>
          </div>

          {/* PGP Encryption Toggle */}
          <div className="p-3 bg-[#000000] border border-[#30363d] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <KeyRound className={`w-4 h-4 ${pgpEnabled ? 'text-[#00ff00]' : 'text-slate-500'}`} />
              <div>
                <p className="text-xs font-bold text-white">Chiffrement PGP / OpenPGP (RSA-4096)</p>
                <p className="text-[10px] text-slate-400">
                  Encapsule automatiquement le corps dans un bloc -----BEGIN PGP MESSAGE-----
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPgpEnabled((prev) => !prev)}
              className={`px-3 py-1.5 text-[11px] font-extrabold border transition-colors cursor-pointer ${
                pgpEnabled
                  ? 'bg-[#00ff00] text-black border-[#00ff00]'
                  : 'bg-[#0d1117] text-slate-400 border-[#30363d]'
              }`}
            >
              {pgpEnabled ? 'PGP: ON' : 'PGP: OFF'}
            </button>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400 uppercase font-bold">
              Contenu du message confidentiel <span className="text-[#00ff00]">. requis</span>
            </label>
            <textarea
              rows={5}
              required
              value={messageBody}
              onChange={(e) => setMessageBody(e.target.value)}
              placeholder="Saisissez votre message confidentiel..."
              className="w-full p-3 bg-[#000000] border border-[#30363d] text-xs text-[#00ff00] focus:border-[#00ff00] focus:outline-none resize-y"
            />
          </div>

          <button
            type="submit"
            disabled={isSending}
            className="w-full py-3 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-60 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>
              {isSending
                ? 'Chiffrement et relais en cours...'
                : 'Transmettre via relais privé (1 000 jt tokn)'}
            </span>
          </button>
        </form>

        {/* Relay Handshake Console */}
        <div className="lg:col-span-5 bg-[#000000] border border-[#30363d] p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d] text-xs font-bold text-[#00ff00]">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              <span>ZERO_LOG_RELAY_STREAM</span>
            </span>
            <span className="text-[10px] text-purple-400">TLS 1.3</span>
          </div>

          <div className="h-80 overflow-y-auto p-3 bg-[#05070a] border border-[#21262d] text-[11px] space-y-1.5 font-mono">
            {relayLogs.length === 0 ? (
              <p className="text-slate-600">
                // Relais privé en veille. Aucune métadonnée IP conservée après transmission.
              </p>
            ) : (
              relayLogs.map((line, idx) => (
                <div
                  key={idx}
                  className={
                    line.includes('250 2.0.0 OK')
                      ? 'text-[#00ff00] font-bold'
                      : line.includes('[PGP/MIME]')
                      ? 'text-purple-400'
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

      {/* Reports */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
          <span className="text-xs font-bold text-white uppercase">
            [02] RAPPORTS DE TRANSMISSION ANONYME ({reports.length})
          </span>
          {reports.length > 0 && (
            <button
              onClick={() => setReports([])}
              className="text-[10px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" /> Purger
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {reports.length === 0 ? (
            <p className="text-xs text-slate-600 py-4 text-center">
              // Aucun message transmis via le relais privé.
            </p>
          ) : (
            reports.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-[#000000] border border-[#30363d] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-white font-bold">{item.subject}</span>
                    {item.pgpFingerprint && (
                      <span className="text-[10px] px-1.5 py-0.2 bg-purple-950 text-purple-300 border border-purple-500/40">
                        PGP {item.pgpFingerprint}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Nœud: <span className="text-cyan-400">{item.relayNode.split(' ')[0]}</span> · Cible:{' '}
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
