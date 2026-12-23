import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  Send,
  Terminal,
  CheckCircle2,
  Trash2,
  Mail,
} from 'lucide-react';

interface EmailCampaign {
  id: string;
  subject: string;
  recipientsCount: number;
  recipients: string[];
  sentAt: string;
  status: string;
}

const STORAGE_KEY = 'paxwa_email_campaigns';

export const EmailingMasseView: React.FC = () => {
  const { setCurrentPage, addToast } = useSupabase();
  const [subject, setSubject] = useState<string>('');
  const [recipientsRaw, setRecipientsRaw] = useState<string>('');
  const [messageBody, setMessageBody] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [campaigns]);

  const handleLaunchCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = recipientsRaw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.includes('@'));

    if (!subject.trim() || list.length === 0 || !messageBody.trim()) {
      addToast(
        'warning',
        'INVALID_PAYLOAD',
        'Renseignez un sujet, un message et au moins un destinataire valide.'
      );
      return;
    }

    setIsSending(true);
    setConsoleLogs([
      `> Initializing SMTP Batch Engine...`,
      `> Subject: "${subject.trim()}" | Targets: ${list.length}`,
      `> Connecting to relay smtp-01.paxwa.roblot.net:587 [TLS 1.3]...`,
    ]);

    for (let i = 0; i < list.length; i++) {
      await new Promise((res) => setTimeout(res, 350));
      const target = list[i];
      setConsoleLogs((prev) => [
        ...prev,
        `[OK] Sent to ${target} (250 2.0.0 OK queued)`,
      ]);
    }

    await new Promise((res) => setTimeout(res, 250));
    setConsoleLogs((prev) => [
      ...prev,
      `> BATCH_COMPLETE: ${list.length}/${list.length} e-mails délivrés avec succès.`,
    ]);

    const newCampaign: EmailCampaign = {
      id: `cmp-${Date.now()}`,
      subject: subject.trim(),
      recipientsCount: list.length,
      recipients: list,
      sentAt: new Date().toLocaleString('fr-FR'),
      status: 'Terminé',
    };

    setCampaigns((prev) => [newCampaign, ...prev]);
    setIsSending(false);
    addToast('success', 'CAMPAIGN_DISPATCHED', `${list.length} e-mail(s) envoyé(s) avec succès.`);
  };

  const loadSample = () => {
    setSubject('Notification importante PAXWA.roblot');
    setRecipientsRaw('user1@mail.com, user2@mail.com, adjasalitraore222@gmail.com, amad.diallo@outlook.com');
    setMessageBody('<h1>Bonjour,</h1><p>Votre accès client sécurisé est prêt.</p>');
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
              <span>E-mailing en masse</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              NEW // FREE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dispatcher SMTP multi-destinataires avec console de suivi en direct et archivage local
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#30363d] text-xs flex items-center gap-2">
          <Send className="w-4 h-4 text-[#00ff00]" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">0 jt tokn (GRATUIT)</span>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Form */}
        <div className="lg:col-span-6 bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00ff00]">
              <Terminal className="w-4 h-4" />
              <span>[01] CONFIGURATION DE CAMPAGNE</span>
            </div>
            <button
              type="button"
              onClick={loadSample}
              className="px-2 py-1 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] text-[10px] text-slate-300 hover:text-[#00ff00] cursor-pointer"
            >
              Pré-remplir
            </button>
          </div>

          <form onSubmit={handleLaunchCampaign} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="text-slate-300 font-bold block">
                Sujet <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ex: Confirmation de votre virement entrant"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold block">
                Liste des destinataires (séparés par virgule) <span className="text-[#00ff00]">. requis</span>
              </label>
              <textarea
                rows={3}
                required
                value={recipientsRaw}
                onChange={(e) => setRecipientsRaw(e.target.value)}
                placeholder="user1@mail.com, user2@mail.com, client3@outlook.com"
                className="w-full p-2.5 bg-[#000000] border border-[#30363d] text-[#00ff00] focus:border-[#00ff00] focus:outline-none font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold block">
                Message HTML/Texte <span className="text-[#00ff00]">. requis</span>
              </label>
              <textarea
                rows={6}
                required
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="<p>Bonjour, voici votre message HTML ou texte brut...</p>"
                className="w-full p-2.5 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full h-11 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-60 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSending ? 'Envoi batch en cours...' : 'Lancer la campagne'}</span>
            </button>
          </form>
        </div>

        {/* Right: Black Terminal Console + Campaign Log */}
        <div className="lg:col-span-6 space-y-5">
          {/* Live Black Console */}
          <div className="bg-[#000000] border border-[#00ff00]/50 p-4 space-y-3 shadow-[0_0_15px_rgba(0,255,0,0.15)]">
            <div className="flex items-center justify-between pb-2 border-b border-[#30363d] text-xs">
              <span className="text-[#00ff00] font-bold">&gt; CONSOLE SMTP EN DIRECT</span>
              <span className={`text-[10px] font-bold ${isSending ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`}>
                {isSending ? 'STREAMING...' : 'IDLE'}
              </span>
            </div>

            <div className="min-h-[210px] max-h-[260px] overflow-y-auto space-y-1 text-xs font-mono">
              {consoleLogs.length === 0 ? (
                <p className="text-slate-600">// Prêt. En attente du lancement de la campagne...</p>
              ) : (
                consoleLogs.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('[OK]')
                        ? 'text-[#00ff00] font-bold'
                        : line.startsWith('> BATCH_COMPLETE')
                        ? 'text-white font-extrabold pt-1'
                        : 'text-slate-400'
                    }
                  >
                    {line}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Saved Campaigns in LocalStorage */}
          <div className="bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#30363d] text-xs font-bold">
              <span className="text-white flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#00ff00]" />
                HISTORIQUE DES CAMPAGNES ({campaigns.length})
              </span>
              {campaigns.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCampaigns([])}
                  className="text-[10px] text-slate-500 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Purger</span>
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {campaigns.length === 0 ? (
                <p className="text-[11px] text-slate-600">// Aucune campagne enregistrée.</p>
              ) : (
                campaigns.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-[#000000] border border-[#30363d] space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white truncate max-w-[240px]">
                        {c.subject}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.2 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        {c.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{c.recipientsCount} destinataire(s)</span>
                      <span>{c.sentAt}</span>
                    </div>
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
