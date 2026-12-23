import React, { useState, useEffect } from 'react';
import { CreditPack } from '../types';
import {
  X,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Clock,
  Radio,
  Coins,
  Terminal,
} from 'lucide-react';

export interface MobileMoneyOperator {
  id: 'momo' | 'orange' | 'wave' | 'moov';
  name: string;
  shortName: string;
  validatorTag: string;
  color: string;
  bgLight: string;
  borderLight: string;
  accentColor: string;
  ussdCode: string;
  countries: string;
}

export const OPERATORS: MobileMoneyOperator[] = [
  {
    id: 'momo',
    name: 'MTN Mobile Money (MoMo)',
    shortName: 'MTN MoMo',
    validatorTag: '-momo-',
    color: 'text-amber-400',
    bgLight: 'bg-amber-500/10',
    borderLight: 'border-amber-500/40',
    accentColor: 'bg-amber-500',
    ussdCode: '*133#',
    countries: 'Bénin, Côte d’Ivoire, Cameroun, Ghana...',
  },
  {
    id: 'orange',
    name: 'Orange Money',
    shortName: 'Orange Money',
    validatorTag: '-orange-',
    color: 'text-orange-400',
    bgLight: 'bg-orange-500/10',
    borderLight: 'border-orange-500/40',
    accentColor: 'bg-orange-500',
    ussdCode: '#144#',
    countries: 'Côte d’Ivoire, Sénégal, Mali, Burkina...',
  },
  {
    id: 'wave',
    name: 'Wave',
    shortName: 'Wave Money',
    validatorTag: '-wave-',
    color: 'text-sky-400',
    bgLight: 'bg-sky-500/10',
    borderLight: 'border-sky-500/40',
    accentColor: 'bg-sky-500',
    ussdCode: 'App Wave',
    countries: 'Côte d’Ivoire, Sénégal (0% frais)',
  },
  {
    id: 'moov',
    name: 'Moov Money',
    shortName: 'Moov Money',
    validatorTag: '-moov-',
    color: 'text-blue-400',
    bgLight: 'bg-blue-500/10',
    borderLight: 'border-blue-500/40',
    accentColor: 'bg-blue-600',
    ussdCode: '*155#',
    countries: 'Bénin, Côte d’Ivoire, Togo, Gabon...',
  },
];

interface MobileMoneyPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  pack: CreditPack;
  initialOperatorId?: 'momo' | 'orange' | 'wave' | 'moov';
  onPaymentSuccess: (pack: CreditPack, operator: MobileMoneyOperator, phone: string) => void;
}

export const MobileMoneyPaymentModal: React.FC<MobileMoneyPaymentModalProps> = ({
  isOpen,
  onClose,
  pack,
  initialOperatorId = 'momo',
  onPaymentSuccess,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>(initialOperatorId);
  const [phonePrefix, setPhonePrefix] = useState('+229');
  const [phoneNumber, setPhoneNumber] = useState('97 00 00 00');
  const [countdown, setCountdown] = useState(4);
  const [hasTriggeredSuccess, setHasTriggeredSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedOperatorId(initialOperatorId);
      setCountdown(4);
      setHasTriggeredSuccess(false);
    }
  }, [isOpen, initialOperatorId]);

  const selectedOperator =
    OPERATORS.find((op) => op.id === selectedOperatorId) || OPERATORS[0];

  const fullPhone = `${phonePrefix} ${phoneNumber.trim()}`;

  // Step 2 Countdown Simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 2 && !hasTriggeredSuccess) {
      if (countdown > 0) {
        timer = setTimeout(() => {
          setCountdown((prev) => prev - 1);
        }, 1000);
      } else {
        setHasTriggeredSuccess(true);
        setStep(3);
        onPaymentSuccess(pack, selectedOperator, fullPhone);
      }
    }
    return () => clearTimeout(timer);
  }, [step, countdown, hasTriggeredSuccess, onPaymentSuccess, pack, selectedOperator, fullPhone]);

  if (!isOpen) return null;

  const handleStartPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) return;
    setCountdown(4);
    setStep(2);
  };

  const handleInstantSimulateSuccess = () => {
    setCountdown(0);
    setHasTriggeredSuccess(true);
    setStep(3);
    onPaymentSuccess(pack, selectedOperator, fullPhone);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs font-mono animate-in fade-in">
      <div className="bg-[#0d1117] text-slate-100 rounded-none max-w-lg w-full border-2 border-[#30363d] shadow-[0_0_30px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col">
        {/* Terminal Header */}
        <div className="px-5 py-3 border-b border-[#30363d] flex items-center justify-between bg-[#000000]">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <span className="text-[#00ff00]">$</span>
            <Terminal className="w-4 h-4 text-[#00ff00]" />
            <span>GATEWAY // TELECOM_USSD_DISPATCHER</span>
          </div>

          {step !== 2 && (
            <button
              onClick={onClose}
              className="p-1 rounded-none text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Stepper Progress: Terminal Style */}
        <div className="px-5 py-2 bg-[#000000]/60 border-b border-[#30363d] flex items-center justify-between text-[11px] font-bold">
          <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-[#00ff00]' : 'text-slate-600'}`}>
            <span>[01]</span>
            <span>IDENTIFIANT_TEL</span>
          </div>
          <span className="text-slate-600">&gt;&gt;</span>
          <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-amber-400' : 'text-slate-600'}`}>
            <span>[02]</span>
            <span>WAITING_USSD</span>
          </div>
          <span className="text-slate-600">&gt;&gt;</span>
          <div className={`flex items-center gap-1.5 ${step === 3 ? 'text-[#00ff00]' : 'text-slate-600'}`}>
            <span>[03]</span>
            <span>CREDITED</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5">
          {/* STEP 1: Form to enter phone number and select operator */}
          {step === 1 && (
            <form onSubmit={handleStartPayment} className="space-y-4">
              {/* Pack Recap */}
              <div className="p-3 bg-[#000000] border border-[#30363d] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    PACK SÉLECTIONNÉ
                  </span>
                  <div className="text-lg font-extrabold text-white font-mono">
                    {pack.displayPrice}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-[#00ff00] uppercase tracking-widest block">
                    TOKENS À LIVRER
                  </span>
                  <div className="text-base font-extrabold text-[#00ff00] font-mono">
                    {pack.displayCredits}
                  </div>
                </div>
              </div>

              {/* Operator Selection */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Sélectionnez l'opérateur Mobile Money
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {OPERATORS.map((op) => {
                    const isSelected = selectedOperatorId === op.id;
                    return (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => setSelectedOperatorId(op.id)}
                        className={`p-2.5 rounded-none border text-left transition-all flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#000000] border-[#00ff00] shadow-[0_0_8px_rgba(0,255,0,0.3)]'
                            : 'bg-[#000000]/60 border-[#30363d] hover:border-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-extrabold ${isSelected ? 'text-[#00ff00]' : 'text-slate-300'}`}>
                            {op.shortName}
                          </span>
                          {isSelected && <span className="text-[10px] text-[#00ff00] font-bold">✔</span>}
                        </div>
                        <span className="text-[10px] text-slate-500 truncate">
                          {op.countries.split(',')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Phone Number Input with Prefixes */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Numéro de téléphone Mobile Money <span className="text-[#00ff00]">. requis</span>
                </label>
                <div className="flex gap-2">
                  <select
                    value={phonePrefix}
                    onChange={(e) => setPhonePrefix(e.target.value)}
                    className="w-28 h-10 px-2 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none text-xs font-mono font-bold"
                  >
                    <option value="+229">+229 (Bénin)</option>
                    <option value="+225">+225 (RCI)</option>
                    <option value="+221">+221 (Sénégal)</option>
                    <option value="+226">+226 (Burkina)</option>
                    <option value="+223">+223 (Mali)</option>
                    <option value="+237">+237 (Cameroun)</option>
                    <option value="+241">+241 (Gabon)</option>
                    <option value="+228">+228 (Togo)</option>
                  </select>

                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="97 00 00 00"
                    className="flex-1 h-10 px-3 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none text-xs font-mono font-bold"
                  />
                </div>
                <p className="text-[10px] text-slate-500">
                  L'invite de paiement push USSD sera envoyée sur ce numéro.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-11 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 text-black" />
                  <span>Envoyer la requête USSD ({pack.displayPrice})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Realistic USSD / Loading Simulation */}
          {step === 2 && (
            <div className="py-6 px-2 text-center space-y-5">
              <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
                <div className="absolute inset-0 border-2 border-[#00ff00]/20 animate-ping rounded-none" />
                <div className="w-14 h-14 border-2 border-[#00ff00] border-t-transparent animate-spin flex items-center justify-center">
                  <span className="font-extrabold text-sm text-[#00ff00] font-mono">{countdown}s</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-extrabold text-white tracking-wide uppercase">
                  Validation USSD en cours...
                </h4>
                <div className="p-3 bg-[#000000] border border-[#30363d] text-left text-[11px] text-slate-300 space-y-1.5 font-mono">
                  <p className="text-[#00ff00] font-bold">
                    &gt; Requête transmise à : {selectedOperator.name}
                  </p>
                  <p className="text-slate-400">
                    &gt; Numéro cible : {fullPhone}
                  </p>
                  <p className="text-amber-400 font-bold animate-pulse">
                    &gt; En attente de la validation USSD ou de l'application sur votre téléphone...
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Tapez votre code secret Mobile Money sur votre combiné pour autoriser le débit.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleInstantSimulateSuccess}
                  className="px-4 py-2 bg-[#000000] border border-[#00ff00] text-[#00ff00] hover:bg-[#00ff00] hover:text-black font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_10px_rgba(0,255,0,0.25)]"
                >
                  [SIMULER APPROBATION USSD IMMÉDIATE]
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Success Confirmation State */}
          {step === 3 && (
            <div className="py-4 text-center space-y-5">
              <div className="w-14 h-14 bg-[#000000] border-2 border-[#00ff00] text-[#00ff00] mx-auto flex items-center justify-center shadow-[0_0_15px_rgba(0,255,0,0.4)]">
                <CheckCircle2 className="w-8 h-8 text-[#00ff00]" />
              </div>

              <div className="space-y-1.5">
                <h4 className="text-base font-extrabold text-white uppercase tracking-wider">
                  Recharge Validée !
                </h4>
                <p className="text-xs text-slate-400">
                  La transaction a été approuvée par l'opérateur avec succès.
                </p>
              </div>

              <div className="p-3 bg-[#000000] border border-[#30363d] text-left space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400">
                  <span>PACK DÉLIVRÉ :</span>
                  <span className="text-white font-bold">{pack.displayPrice}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>CRÉDITS AJOUTÉS :</span>
                  <span className="text-[#00ff00] font-extrabold text-sm tabular-nums">
                    +{pack.displayCredits}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>OPÉRATEUR :</span>
                  <span className="text-amber-400 font-bold">{selectedOperator.shortName}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400 pt-1.5 border-t border-[#21262d]">
                  <span>VALIDATEUR :</span>
                  <span className="text-xs text-[#00ff00] font-bold">{selectedOperator.validatorTag}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(0,255,0,0.3)]"
              >
                <span>Retour au tableau de bord</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
