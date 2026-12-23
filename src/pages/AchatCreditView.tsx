import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import { CreditPack } from '../types';
import {
  MobileMoneyPaymentModal,
  MobileMoneyOperator,
  OPERATORS,
} from '../components/MobileMoneyPaymentModal';
import {
  Coins,
  CheckCircle2,
  Smartphone,
  CreditCard,
  ArrowRight,
  ShieldCheck,
  Search,
  Sparkles,
  Zap,
  Info,
  Clock,
  Lock,
  Terminal,
  AlertCircle,
} from 'lucide-react';

export const AchatCreditView: React.FC = () => {
  const { user, creditPacks, rechargeHistory, buyCreditPack, addToast } = useSupabase();

  const [selectedPackId, setSelectedPackId] = useState<string>('pack-5000');
  const [useCustomAmount, setUseCustomAmount] = useState<boolean>(false);
  const [customAmountInput, setCustomAmountInput] = useState<string>('');
  const [customError, setCustomError] = useState<string | null>(null);

  const [selectedOperatorId, setSelectedOperatorId] = useState<'momo' | 'orange' | 'wave' | 'moov'>('momo');
  const [searchHistory, setSearchHistory] = useState<string>('');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);

  // Active pack or custom pack
  const standardPack = creditPacks.find((p) => p.id === selectedPackId) || creditPacks[0];

  const parsedCustom = parseFloat(customAmountInput) || 0;
  const calculatedCustomTokens = Math.round(parsedCustom * 2.4);

  const activePack: CreditPack = useCustomAmount
    ? {
        id: `custom-${parsedCustom}`,
        priceXOF: parsedCustom,
        displayPrice: `${parsedCustom.toLocaleString('fr-FR')} F CFA`,
        credits: calculatedCustomTokens,
        displayCredits: `+ ${calculatedCustomTokens.toLocaleString('fr-FR')} jt tokn`,
      }
    : standardPack;

  const handleCustomInputChange = (val: string) => {
    setCustomAmountInput(val);
    setUseCustomAmount(true);
    const num = parseFloat(val);
    if (!val.trim()) {
      setCustomError(null);
    } else if (isNaN(num) || num < 5000) {
      setCustomError('CRITICAL ERROR: Le montant minimum de recharge est de 5 000 F CFA.');
    } else {
      setCustomError(null);
    }
  };

  const handleSelectStandardPack = (packId: string) => {
    setSelectedPackId(packId);
    setUseCustomAmount(false);
    setCustomError(null);
  };

  const handleOpenPaymentModal = (e: React.FormEvent) => {
    e.preventDefault();

    if (useCustomAmount) {
      const num = parseFloat(customAmountInput);
      if (isNaN(num) || num < 5000) {
        const errMsg = 'CRITICAL ERROR: Le montant minimum de recharge est de 5 000 F CFA.';
        setCustomError(errMsg);
        addToast('error', 'CRITICAL ERROR', errMsg);
        return;
      }
    }

    if (activePack.priceXOF < 5000) {
      const errMsg = 'CRITICAL ERROR: Le montant minimum de recharge est de 5 000 F CFA.';
      setCustomError(errMsg);
      addToast('error', 'CRITICAL ERROR', errMsg);
      return;
    }

    setCustomError(null);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = async (
    pack: CreditPack,
    operator: MobileMoneyOperator,
    phone: string
  ) => {
    await buyCreditPack(pack.id, operator.validatorTag, phone, pack);
  };

  const filteredHistory = rechargeHistory.filter((item) =>
    item.rawDescription.toLowerCase().includes(searchHistory.toLowerCase()) ||
    item.reference.toLowerCase().includes(searchHistory.toLowerCase()) ||
    item.paymentMethod.toLowerCase().includes(searchHistory.toLowerCase())
  );

  return (
    <div className="space-y-6 font-mono text-slate-100">
      {/* Title & Banner: PAXWA.roblot Achat de jt tokn with Equivalence */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#30363d]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00] font-bold text-xl">$</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Achat de jt tokn
            </h1>
            <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50">
              MIN 5 000 F CFA
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Approvisionnement direct de compte en jt tokn via passerelles Mobile Money sécurisées
          </p>
        </div>

        {/* Current Available jt tokn Banner with dual format */}
        <div className="inline-flex items-center gap-3 px-4 py-2.5 bg-[#0d1117] border border-[#30363d] self-start sm:self-auto shadow-lg">
          <div className="w-8 h-8 bg-[#000000] border border-[#00ff00] text-[#00ff00] flex items-center justify-center">
            <Coins className="w-4 h-4 text-[#00ff00]" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
              &gt; jt tokn disponible :
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-white font-mono tabular-nums leading-tight">
                {user.credits.toLocaleString('fr-FR')}{' '}
                <span className="text-xs text-[#00ff00]">jt tokn</span>
              </span>
              <span className="text-xs text-amber-400 font-bold font-mono">
                (~ {(Math.round(user.credits / 2)).toLocaleString('fr-FR')} F CFA)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Achat de jt tokn (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#0d1117] border border-[#30363d] p-5 shadow-2xl space-y-5 rounded-none">
            <div className="flex items-center justify-between pb-3 border-b border-[#30363d]">
              <div>
                <h2 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#00ff00]" />
                  <span>[01] SÉLECTIONNER UN PACK DE RECHARGE</span>
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Recharge minimum : 5 000 F CFA · Approvisionnement direct sans délai
                </p>
              </div>
              <span className="text-[10px] text-[#00ff00] font-mono border border-[#00ff00]/40 px-2 py-0.5">
                MIN_ORDER: 5 000 F CFA
              </span>
            </div>

            {/* Grid of 3 Card Packages strictly starting at 5 000 F CFA */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {creditPacks.map((pack) => {
                const isSelected = !useCustomAmount && selectedPackId === pack.id;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => handleSelectStandardPack(pack.id)}
                    className={`relative text-left p-3.5 rounded-none border-2 transition-all flex flex-col justify-between group cursor-pointer ${
                      isSelected
                        ? 'border-[#00ff00] bg-[#000000] shadow-[0_0_15px_rgba(0,255,0,0.25)]'
                        : 'border-[#30363d] hover:border-slate-500 bg-[#000000]/60 hover:bg-[#000000]'
                    }`}
                  >
                    {pack.popular && (
                      <div className="absolute -top-2.5 right-2 px-1.5 py-0.2 bg-[#00ff00] text-black text-[8px] font-extrabold tracking-widest uppercase">
                        POPULAIRE
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                          PACK
                        </span>
                        <div
                          className={`w-3.5 h-3.5 border flex items-center justify-center ${
                            isSelected
                              ? 'border-[#00ff00] bg-[#00ff00]'
                              : 'border-[#30363d]'
                          }`}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 bg-black" />}
                        </div>
                      </div>

                      <div className="text-lg font-extrabold text-white tracking-tight font-mono">
                        {pack.displayPrice}
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#21262d] flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-[#00ff00] shrink-0" />
                        <span className="text-xs font-bold text-[#00ff00] font-mono tabular-nums">
                          {pack.displayCredits}
                        </span>
                      </div>
                    </div>

                    {pack.bonus && (
                      <div className="mt-1 text-[9px] text-amber-400 font-mono truncate">
                        &gt; {pack.bonus}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Amount Input Option */}
            <div className="p-3.5 bg-[#000000] border border-[#30363d] space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span>&gt; Saisir un montant personnalisé (F CFA)</span>
                </label>
                <span className="text-[10px] text-slate-500">
                  Minimum : 5 000 F CFA
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="number"
                  min="5000"
                  step="500"
                  placeholder="Ex. 15000 (Min. 5 000 F CFA)"
                  value={customAmountInput}
                  onChange={(e) => handleCustomInputChange(e.target.value)}
                  className={`flex-1 h-10 px-3 bg-[#0d1117] border text-xs text-white font-mono focus:outline-none ${
                    customError ? 'border-red-500 focus:border-red-500 text-red-200' : 'border-[#30363d] focus:border-[#00ff00]'
                  }`}
                />
                {useCustomAmount && parsedCustom >= 5000 && (
                  <div className="px-3 h-10 bg-[#00ff00]/15 border border-[#00ff00]/50 text-[#00ff00] text-xs font-bold flex items-center">
                    +{calculatedCustomTokens.toLocaleString('fr-FR')} jt tokn
                  </div>
                )}
              </div>

              {/* Flashing Red Terminal Error Banner if under 5 000 F CFA */}
              {customError && (
                <div className="p-3 bg-red-950/80 border-2 border-red-500 text-red-200 text-xs font-mono font-bold animate-pulse flex items-center gap-2 shadow-[0_0_15px_rgba(255,0,0,0.5)]">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{customError}</span>
                </div>
              )}
            </div>

            {/* Payment Method & Submission Form */}
            <form onSubmit={handleOpenPaymentModal} className="space-y-4 pt-2 border-t border-[#30363d]">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Payer par Mobile Money <span className="text-[#00ff00]">. requis</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedOperatorId}
                    onChange={(e) => setSelectedOperatorId(e.target.value as any)}
                    className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none text-xs font-mono font-bold"
                  >
                    <option value="momo">MTN Mobile Money (MoMo)</option>
                    <option value="orange">Orange Money</option>
                    <option value="wave">Wave</option>
                    <option value="moov">Moov Money</option>
                  </select>
                </div>
                <p className="text-[10px] text-slate-500">
                  Règlement automatique par requête USSD sans frais additionnels.
                </p>
              </div>

              {/* Operator Quick Selector */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {OPERATORS.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => setSelectedOperatorId(op.id)}
                    className={`py-2 px-1 text-center rounded-none border text-xs font-bold transition-all cursor-pointer font-mono ${
                      selectedOperatorId === op.id
                        ? 'bg-[#000000] border-[#00ff00] text-[#00ff00] shadow-[0_0_8px_rgba(0,255,0,0.3)]'
                        : 'bg-[#000000] border-[#30363d] text-slate-400 hover:text-white hover:border-slate-500'
                    }`}
                  >
                    {op.shortName}
                  </button>
                ))}
              </div>

              {/* Transaction Summary Card */}
              <div className="p-3 bg-[#000000] border border-[#30363d] space-y-1.5 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400">
                  <span>MONTANT RECHARGE :</span>
                  <span className="font-bold text-white">
                    {activePack.displayPrice}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>CRÉDITS LIVRÉS :</span>
                  <span className="font-extrabold text-[#00ff00] tabular-nums">
                    {activePack.displayCredits}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400 pt-1.5 border-t border-[#21262d]">
                  <span>ACCOUNT_REF :</span>
                  <span className="text-amber-400 font-bold">{user.refId}</span>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={Boolean(customError)}
                className={`w-full h-11 font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,255,0,0.35)] ${
                  customError
                    ? 'bg-red-950 text-red-400 border border-red-500 cursor-not-allowed opacity-75'
                    : 'bg-[#00ff00] hover:bg-[#00dd00] active:bg-[#00aa00] text-black'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Payer {activePack.displayPrice} par Mobile Money</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00ff00]" />
                <span>Validation USSD sécurisée · Solde jt tokn rechargé instantanément</span>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Historique des recharges (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0d1117] border border-[#30363d] p-5 shadow-2xl flex flex-col h-full rounded-none">
            <div className="flex items-center justify-between pb-3 border-b border-[#30363d]">
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span>[02] HISTORIQUE DES RECHARGES</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 bg-[#00ff00]/20 text-[#00ff00] border border-[#00ff00]/40">
                    {rechargeHistory.length}
                  </span>
                </h2>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Derniers rechargements de jt tokn enregistrés en LocalStorage
                </p>
              </div>
            </div>

            {/* Quick search in history */}
            <div className="pt-2 pb-1">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#00ff00]" />
                <input
                  type="text"
                  placeholder="grep 'momo, wave, 5000...'"
                  value={searchHistory}
                  onChange={(e) => setSearchHistory(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-[#000000] border border-[#30363d] text-xs text-[#00ff00] placeholder-slate-600 focus:outline-none focus:border-[#00ff00]"
                />
              </div>
            </div>

            {/* Scrollable list of recent activities */}
            <div className="mt-2 divide-y divide-[#21262d] max-h-[580px] overflow-y-auto pr-1 space-y-2">
              {filteredHistory.length === 0 ? (
                <div className="py-12 text-center text-slate-600 text-xs font-mono">
                  // [EMPTY_SET] Aucun historique de recharge trouvé.
                </div>
              ) : (
                filteredHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-[#000000]/60 border border-[#30363d] hover:border-[#00ff00]/50 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Green badge saying "Approuvé" */}
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 text-[10px] font-bold uppercase">
                          <CheckCircle2 className="w-3 h-3 text-[#00ff00]" />
                          Approuvé
                        </span>
                      </div>

                      <span className="text-[10px] text-slate-500 font-mono tabular-nums">
                        REF: {item.reference}
                      </span>
                    </div>

                    {/* Exact format required */}
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed font-mono">
                      {item.rawDescription}
                    </p>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span className="text-[#00ff00] font-bold">+{item.creditsAdded.toLocaleString('fr-FR')} jt tokn</span>
                      <span className="text-slate-500">{item.amountXOF.toLocaleString('fr-FR')} F CFA</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 mt-auto border-t border-[#30363d] text-center">
              <span className="text-[10px] text-slate-600 font-mono">
                PAXWA.roblot Core · Transactions chiffrées & persistantes
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Mobile Money Payment Modal */}
      <MobileMoneyPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        pack={activePack}
        initialOperatorId={selectedOperatorId}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};
