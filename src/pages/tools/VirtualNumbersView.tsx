import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  PhoneCall,
  Copy,
  Check,
  RefreshCw,
  Terminal,
  MessageSquare,
  Trash2,
} from 'lucide-react';

interface SmsMessage {
  id: string;
  sender: string;
  code: string;
  body: string;
  receivedAt: string;
}

interface VirtualNumberRecord {
  id: string;
  country: string;
  service: string;
  phoneNumber: string;
  createdAt: string;
  messages: SmsMessage[];
}

const STORAGE_KEY = 'paxwa_virtual_numbers';

const COUNTRY_CODES: Record<string, { prefix: string; flag: string; format: () => string }> = {
  France: {
    prefix: '+33',
    flag: 'FR',
    format: () => `6 ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)}`,
  },
  USA: {
    prefix: '+1',
    flag: 'US',
    format: () => `(${Math.floor(200 + Math.random() * 799)}) ${Math.floor(200 + Math.random() * 799)}-${Math.floor(1000 + Math.random() * 8999)}`,
  },
  "Côte d'Ivoire": {
    prefix: '+225',
    flag: 'CI',
    format: () => `07 ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)}`,
  },
  Bénin: {
    prefix: '+229',
    flag: 'BJ',
    format: () => `97 ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)}`,
  },
};

export const VirtualNumbersView: React.FC = () => {
  const { setCurrentPage, addToast } = useSupabase();
  const [country, setCountry] = useState<string>('France');
  const [service, setService] = useState<string>('WhatsApp');
  const [copied, setCopied] = useState<boolean>(false);
  const [numbers, setNumbers] = useState<VirtualNumberRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeId, setActiveId] = useState<string | null>(numbers[0]?.id || null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(numbers));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [numbers]);

  const activeNumber = numbers.find((n) => n.id === activeId) || numbers[0] || null;

  const generateOtpMessage = (svc: string): SmsMessage => {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const bodyMap: Record<string, string> = {
      WhatsApp: `Votre code WhatsApp : ${otp.slice(0, 3)}-${otp.slice(3)}. Ne partagez ce code avec personne.`,
      Telegram: `Telegram code: ${otp}. You can also tap on this link to log in: https://t.me/login/${otp}`,
      Google: `G-${otp} est votre code de validation Google. Ne le communiquez à personne.`,
    };
    return {
      id: `sms-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender: svc.toUpperCase(),
      code: otp,
      body: bodyMap[svc] || `Code de vérification ${svc}: ${otp}`,
      receivedAt: new Date().toLocaleTimeString('fr-FR'),
    };
  };

  const handleGenerateNumber = (e: React.FormEvent) => {
    e.preventDefault();
    const cfg = COUNTRY_CODES[country] || COUNTRY_CODES.France;
    const phoneNumber = `${cfg.prefix} ${cfg.format()}`;
    const newId = `vnum-${Date.now()}`;

    const record: VirtualNumberRecord = {
      id: newId,
      country,
      service,
      phoneNumber,
      createdAt: new Date().toLocaleString('fr-FR'),
      messages: [],
    };

    setNumbers((prev) => [record, ...prev]);
    setActiveId(newId);
    addToast('success', 'NUM_ALLOCATED', `Numéro temporaire ${phoneNumber} (${service}) activé.`);

    // Simulate incoming verification SMS after 1.2s
    setTimeout(() => {
      const initialSms = generateOtpMessage(service);
      setNumbers((prev) =>
        prev.map((n) =>
          n.id === newId ? { ...n, messages: [initialSms, ...n.messages] } : n
        )
      );
      addToast('info', `SMS_RECEIVED [${service}]`, `Nouveau code OTP reçu: ${initialSms.code}`);
    }, 1200);
  };

  const handleSimulateSms = () => {
    if (!activeNumber) return;
    const sms = generateOtpMessage(activeNumber.service);
    setNumbers((prev) =>
      prev.map((n) =>
        n.id === activeNumber.id ? { ...n, messages: [sms, ...n.messages] } : n
      )
    );
    addToast('info', 'SMS_PUSHED', `Nouveau SMS intercepté (${sms.code}).`);
  };

  const handleCopyNumber = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopied(true);
    addToast('success', 'CLI: COPIED', `${num} copié.`);
    setTimeout(() => setCopied(false), 2000);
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
              <span>Numéros virtuels</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              FREE_ACCESS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Pool GSM temporaire // Réception OTP SMS en direct pour WhatsApp, Telegram et Google
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#30363d] text-xs flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-[#00ff00]" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">0 jt tokn (GRATUIT)</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Generator Form & Saved Numbers */}
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleGenerateNumber} className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4 text-xs">
            <div className="flex items-center gap-2 text-[#00ff00] font-bold pb-2 border-b border-[#30363d]">
              <Terminal className="w-4 h-4" />
              <span>[01] ALLOUER UN NUMÉRO TEMPORAIRE</span>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold block">Pays du réseau</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
              >
                <option value="France">France (+33)</option>
                <option value="USA">USA (+1)</option>
                <option value="Côte d'Ivoire">Côte d'Ivoire (+225)</option>
                <option value="Bénin">Bénin (+229)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold block">Service cible</label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-[#00ff00] font-bold focus:border-[#00ff00] focus:outline-none"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Telegram">Telegram</option>
                <option value="Google">Google</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Générer un numéro temporaire</span>
            </button>
          </form>

          {/* Saved Numbers List */}
          <div className="bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold border-b border-[#30363d] pb-2">
              <span className="text-white">&gt; NUMÉROS ACTIFS ({numbers.length})</span>
              {numbers.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setNumbers([]);
                    setActiveId(null);
                  }}
                  className="text-[10px] text-slate-500 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Libérer</span>
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {numbers.length === 0 ? (
                <p className="text-[11px] text-slate-600">// Aucun numéro alloué.</p>
              ) : (
                numbers.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className={`w-full text-left p-2.5 border transition-colors cursor-pointer flex items-center justify-between ${
                      activeNumber?.id === item.id
                        ? 'bg-[#000000] border-[#00ff00] text-[#00ff00]'
                        : 'bg-[#000000]/60 border-[#30363d] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold">{item.phoneNumber}</div>
                      <div className="text-[10px] text-slate-500">
                        {item.country} · {item.service}
                      </div>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 font-bold">
                      {item.messages.length} SMS
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Active Phone & Live Simulated SMS Inbox */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
              <span className="text-xs font-bold text-white">[02] NUMÉRO ACTIF & BOÎTE DE RÉCEPTION SMS</span>
              {activeNumber && (
                <span className="text-[10px] text-[#00ff00] font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[#00ff00] animate-ping" />
                  ONLINE
                </span>
              )}
            </div>

            {!activeNumber ? (
              <div className="py-16 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
                // Sélectionnez un pays et un service à gauche puis générez un numéro temporaire.
              </div>
            ) : (
              <div className="space-y-4">
                {/* Active Number Display */}
                <div className="p-4 bg-[#000000] border border-[#00ff00]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">
                      {activeNumber.country} · SERVICE: {activeNumber.service}
                    </span>
                    <div className="text-2xl font-extrabold text-[#00ff00] tracking-wider select-all">
                      {activeNumber.phoneNumber}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyNumber(activeNumber.phoneNumber)}
                      className="px-3 py-2 bg-[#0d1117] border border-[#00ff00]/60 hover:bg-[#00ff00] hover:text-black text-[#00ff00] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'COPIÉ' : 'Copier'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSimulateSms}
                      className="px-3 py-2 bg-[#00ff00] hover:bg-[#00dd00] text-black text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Actualiser / Recevoir SMS</span>
                    </button>
                  </div>
                </div>

                {/* Live SMS Inbox Box */}
                <div className="bg-[#000000] border border-[#30363d] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs border-b border-[#21262d] pb-2">
                    <span className="text-[#00ff00] font-bold flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      BOÎTE DE RÉCEPTION SMS EN DIRECT
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {activeNumber.messages.length} message(s)
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto">
                    {activeNumber.messages.length === 0 ? (
                      <div className="py-8 text-center text-xs text-amber-400 animate-pulse">
                        &gt; En attente du premier SMS OTP pour {activeNumber.service}...
                      </div>
                    ) : (
                      activeNumber.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className="p-3 bg-[#0d1117] border border-[#30363d] space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="px-1.5 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 font-bold">
                              FROM: {msg.sender}
                            </span>
                            <span className="text-slate-500">{msg.receivedAt}</span>
                          </div>
                          <p className="text-white font-mono leading-relaxed">{msg.body}</p>
                          <div className="text-[11px] text-[#00ff00] font-extrabold">
                            OTP_CODE: <span className="select-all bg-[#000000] px-1.5 py-0.5 border border-[#00ff00]/40">{msg.code}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
