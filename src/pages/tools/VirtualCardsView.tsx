import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  CreditCard,
  Copy,
  Check,
  Terminal,
  ShieldCheck,
  Trash2,
  Cpu,
} from 'lucide-react';

interface VirtualCardRecord {
  id: string;
  holder: string;
  currency: 'USD' | 'EUR';
  network: 'VISA' | 'MASTERCARD';
  cardNumber: string;
  expiry: string;
  cvv: string;
  createdAt: string;
}

const STORAGE_KEY = 'paxwa_virtual_cards';

const generateLuhnCardNumber = (prefix: string): string => {
  const digits = prefix.split('').map(Number);
  while (digits.length < 15) {
    digits.push(Math.floor(Math.random() * 10));
  }
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let d = digits[14 - i];
    if (i % 2 === 0) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  digits.push(checkDigit);
  return digits.join('').replace(/(.{4})/g, '$1 ').trim();
};

export const VirtualCardsView: React.FC = () => {
  const { setCurrentPage, addToast } = useSupabase();
  const [holderName, setHolderName] = useState<string>('');
  const [currency, setCurrency] = useState<'USD' | 'EUR'>('USD');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cards, setCards] = useState<VirtualCardRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeCardId, setActiveCardId] = useState<string | null>(cards[0]?.id || null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [cards]);

  const activeCard = cards.find((c) => c.id === activeCardId) || cards[0] || null;

  const handleGenerateCard = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = holderName.trim().toUpperCase() || 'PAXWA OPERATOR';
    const isVisa = Math.random() > 0.45;
    const network: 'VISA' | 'MASTERCARD' = isVisa ? 'VISA' : 'MASTERCARD';
    const bin = isVisa ? '453289' : '541275';
    const cardNumber = generateLuhnCardNumber(bin);
    const month = String(Math.floor(1 + Math.random() * 12)).padStart(2, '0');
    const year = String(28 + Math.floor(Math.random() * 4));
    const cvv = String(Math.floor(100 + Math.random() * 899));

    const newCard: VirtualCardRecord = {
      id: `vcc-${Date.now()}`,
      holder: cleanedName,
      currency,
      network,
      cardNumber,
      expiry: `${month}/${year}`,
      cvv,
      createdAt: new Date().toLocaleString('fr-FR'),
    };

    setCards((prev) => [newCard, ...prev]);
    setActiveCardId(newCard.id);
    addToast('success', 'VCC_GENERATED', `Carte virtuelle ${network} (${currency}) générée.`);
  };

  const handleCopyCard = (card: VirtualCardRecord) => {
    const raw = `${card.cardNumber.replace(/\s+/g, '')} | ${card.expiry} | ${card.cvv}`;
    navigator.clipboard.writeText(raw);
    setCopiedId(card.id);
    addToast('info', 'CLI: VCC_COPIED', 'Numéro, date et CVV copiés.');
    setTimeout(() => setCopiedId(null), 2000);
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
              <span>Cartes virtuelles (VCC)</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              NEW // FREE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Générateur BIN Luhn conforme // Cartes Visa & Mastercard cyberpunk multi-devises USD / EUR
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#30363d] text-xs flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#00ff00]" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">0 jt tokn (GRATUIT)</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: VCC Form */}
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleGenerateCard} className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4 text-xs">
            <div className="flex items-center gap-2 text-[#00ff00] font-bold pb-2 border-b border-[#30363d]">
              <Terminal className="w-4 h-4" />
              <span>[01] PARAMÈTRES DE LA CARTE VCC</span>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold block">
                Nom du titulaire <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="text"
                required
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                placeholder="Ex: IBRAHIM TRAORE"
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-white uppercase focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold block">Devise de la carte</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as 'USD' | 'EUR')}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-[#00ff00] font-bold focus:border-[#00ff00] focus:outline-none"
              >
                <option value="USD">USD ($) — Dollar Américain</option>
                <option value="EUR">EUR (€) — Euro SEPA</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Générer une carte virtuelle VCC</span>
            </button>
          </form>

          {/* Saved Cards List */}
          <div className="bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold border-b border-[#30363d] pb-2">
              <span className="text-white">&gt; COFFRE VCC ({cards.length})</span>
              {cards.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCards([]);
                    setActiveCardId(null);
                  }}
                  className="text-[10px] text-slate-500 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Purger</span>
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {cards.length === 0 ? (
                <p className="text-[11px] text-slate-600">// Aucune carte virtuelle générée.</p>
              ) : (
                cards.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCardId(c.id)}
                    className={`w-full text-left p-2.5 border transition-colors cursor-pointer flex items-center justify-between ${
                      activeCard?.id === c.id
                        ? 'bg-[#000000] border-[#00ff00] text-[#00ff00]'
                        : 'bg-[#000000]/60 border-[#30363d] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{c.cardNumber}</div>
                      <div className="text-[10px] text-slate-500">
                        {c.holder} · {c.network} ({c.currency})
                      </div>
                    </div>
                    <span className="text-[10px] font-bold">{c.expiry}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Cyberpunk Virtual Card Render */}
        <div className="lg:col-span-7 bg-[#0d1117] border border-[#30363d] p-5 space-y-5">
          <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
            <span className="text-xs font-bold text-white">[02] RENDU CYBERPUNK DE LA CARTE VCC</span>
            {activeCard && (
              <span className="text-[10px] px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 font-bold">
                LUHN_VERIFIED
              </span>
            )}
          </div>

          {!activeCard ? (
            <div className="py-16 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
              // Entrez le nom du titulaire et cliquez sur "Générer une carte virtuelle VCC".
            </div>
          ) : (
            <div className="space-y-5">
              {/* Cyberpunk Card Visual */}
              <div className="max-w-md mx-auto bg-[#000000] border-2 border-[#00ff00] p-6 relative overflow-hidden shadow-[0_0_25px_rgba(0,255,0,0.25)] space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-6 h-6 text-[#00ff00]" />
                    <span className="text-xs font-extrabold text-white tracking-widest">
                      PAXWA // VCC_PRO
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#00ff00]/15 border border-[#00ff00]/50 text-[#00ff00] text-[10px] font-extrabold">
                      {activeCard.currency}
                    </span>
                    <span className="text-sm font-extrabold text-white tracking-widest">
                      {activeCard.network}
                    </span>
                  </div>
                </div>

                <div className="py-2">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest block mb-1">
                    CARD_NUMBER_16D
                  </span>
                  <div className="text-xl sm:text-2xl font-extrabold text-[#00ff00] tracking-[0.18em] select-all">
                    {activeCard.cardNumber}
                  </div>
                </div>

                <div className="flex items-end justify-between pt-2 border-t border-[#21262d]">
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase block">TITULAIRE</span>
                    <span className="text-xs font-extrabold text-white tracking-wider">
                      {activeCard.holder}
                    </span>
                  </div>

                  <div className="flex items-center gap-5">
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase block">EXP</span>
                      <span className="text-sm font-extrabold text-white select-all">
                        {activeCard.expiry}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase block">CVV</span>
                      <span className="text-sm font-extrabold text-amber-400 select-all">
                        {activeCard.cvv}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Copy & Security Info */}
              <div className="max-w-md mx-auto flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-[#00ff00]" />
                  <span>Format test actif · Compatible passerelles</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyCard(activeCard)}
                  className="px-3.5 py-2 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copiedId === activeCard.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === activeCard.id ? 'Copié' : 'Copier infos VCC'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
