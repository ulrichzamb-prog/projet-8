import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import {
  Coins,
  Terminal,
  Calculator,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

export const TarifsFlexiblesView: React.FC = () => {
  const { setCurrentPage } = useSupabase();
  const [budgetFcfa, setBudgetFcfa] = useState<string>('10000');

  const parsedBudget = Number(budgetFcfa) || 0;
  const isBudgetTooLow = parsedBudget > 0 && parsedBudget < 5000;

  // Compute jt tokn received using PAXWA pack bonus curve (min 5 000 F CFA)
  const calculateTokensForBudget = (fcfa: number): number => {
    if (fcfa < 5000) return 0;
    if (fcfa >= 25000) return Math.round((fcfa / 25000) * 85000);
    if (fcfa >= 10000) return Math.round((fcfa / 10000) * 30000);
    return Math.round((fcfa / 5000) * 12000);
  };

  const simulatedTokens = calculateTokensForBudget(parsedBudget);

  const pricingTiers = [
    {
      name: 'Business Starter',
      credits: '12 000 jt tokn',
      price: '5 000 F CFA',
      target: 'Pour débuter et exécuter jusqu’à 4 accès Flash Compte v2',
      bonus: '+2 000 jt tokn offerts',
      features: [
        'Accès complet à la Boîte à outils PAXWA',
        '4 Flash Compte Pro v2 ou 24 SMS Pro',
        '60 vérifications e-mail / téléphone',
        'Outils gratuits à accès illimité',
      ],
      ctaText: 'Acheter 5 000 F CFA',
      popular: true,
    },
    {
      name: 'Business Pro',
      credits: '30 000 jt tokn',
      price: '10 000 F CFA',
      target: 'Pour les équipes actives et campagnes régulières',
      bonus: '+10 000 jt tokn offerts',
      features: [
        '12 Flash Compte Pro v2 complets',
        '60 envois SMS Pro ou 30 Mail Flash Pro',
        '100 analyses IBAN / CB (BIN Lookup)',
        'Accès prioritaire aux relais privés',
      ],
      ctaText: 'Acheter 10 000 F CFA',
      popular: false,
    },
    {
      name: 'Elite Scale',
      credits: '85 000 jt tokn',
      price: '25 000 F CFA',
      target: 'Pour les grands volumes et agences marketing',
      bonus: '+35 000 jt tokn offerts',
      features: [
        'Meilleur taux unitaire PAXWA.roblot',
        '34 Flash Compte Pro v2 simultanés',
        '170 envois SMS Pro ou 85 Mail Flash Pro',
        'Intégration API REST Webhook dédiée',
      ],
      ctaText: 'Acheter 25 000 F CFA',
      popular: false,
    },
  ];

  // 1 F CFA = 2 jt tokn equivalence reference
  const toolsCostTable = [
    {
      service: 'Flash Compte Pro v2',
      costNum: 2500,
      fcfaEq: '1 250 F CFA',
      note: 'Accès client réaliste v2 avec aperçu et écritures bancaires',
    },
    {
      service: 'Collecte de code coupon',
      costNum: 2000,
      fcfaEq: '1 000 F CFA',
      note: 'Déploiement de portail PCS, Transcash, Neosurf & Paysafecard',
    },
    {
      service: 'Flash Compte Pro v1',
      costNum: 1500,
      fcfaEq: '750 F CFA',
      note: 'Génération compte démo bancaire classique legacy',
    },
    {
      service: 'Mail Flash Pro',
      costNum: 1000,
      fcfaEq: '500 F CFA',
      note: 'Serveurs SMTP IP chaudes haute délivrabilité',
    },
    {
      service: 'Mail Pro Privé',
      costNum: 1000,
      fcfaEq: '500 F CFA',
      note: 'Relais SMTP haute anonymisation avec chiffrement PGP',
    },
    {
      service: 'SMS Pro',
      costNum: 500,
      fcfaEq: '250 F CFA',
      note: 'Routage SMPP direct avec Sender ID personnalisé',
    },
    {
      service: 'Vérification IBAN / CB',
      costNum: 300,
      fcfaEq: '150 F CFA',
      note: 'Validation algorithme Luhn, ISO 13616 et lookup BIN',
    },
    {
      service: 'Vérification d’un e-mail',
      costNum: 200,
      fcfaEq: '100 F CFA',
      note: 'Test DNS MX, détection jetable & score délivrabilité',
    },
    {
      service: 'Vérification numéro de téléphone',
      costNum: 200,
      fcfaEq: '100 F CFA',
      note: 'Lookup réseau mondial HLR & détection opérateur',
    },
    {
      service: 'Virement entrant / sortant (v2)',
      costNum: 78200,
      fcfaEq: '23 000 F CFA',
      note: 'Injection écriture bancaire directe sur accès client v2',
    },
    {
      service: 'Outils à accès libre',
      costNum: 0,
      fcfaEq: '0 F CFA',
      note: 'Mail Extractor, URL Shortener, USDT, VCC, Numéros virtuels',
    },
  ];

  return (
    <div className="space-y-6 font-mono text-slate-100">
      {/* Page Header */}
      <div className="pb-4 border-b border-[#30363d] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00] font-bold text-xl">$</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Tarifs flexibles PAXWA
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Grille tarifaire unitaire en jt tokn (équivalence F CFA) et simulateur de budget interactif
          </p>
        </div>

        <button
          onClick={() => setCurrentPage('achat-credit')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase shadow-[0_0_12px_rgba(0,255,0,0.3)] transition-all cursor-pointer"
        >
          <Coins className="w-4 h-4 text-black" />
          <span>Acheter des jt tokn</span>
        </button>
      </div>

      {/* Interactive Budget Simulator */}
      <div className="bg-[#0d1117] border border-[#00ff00]/60 p-5 space-y-4 shadow-[0_0_20px_rgba(0,255,0,0.08)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#30363d]">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#00ff00] uppercase">
            <Calculator className="w-4 h-4" />
            <span>SIMULATEUR DE BUDGET (MINIMUM 5 000 F CFA)</span>
          </div>
          <span className="text-[11px] text-slate-400">
            Taux de base : 1 F CFA = 2 jt tokn + bonus de volume
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400 uppercase font-bold">
                Montant à investir (en F CFA)
              </label>
              <input
                type="number"
                min="0"
                step="500"
                value={budgetFcfa}
                onChange={(e) => setBudgetFcfa(e.target.value)}
                className="w-full h-11 px-3 bg-[#000000] border border-[#30363d] text-base font-extrabold text-[#00ff00] focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            {isBudgetTooLow && (
              <div className="p-2.5 bg-red-950/70 border border-red-500 text-red-300 text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>Montant minimum requis : 5 000 F CFA.</span>
              </div>
            )}

            <div className="p-4 bg-[#000000] border border-[#30363d] space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">
                SOLDE ESTIMÉ OBTENU
              </span>
              <div className="text-2xl font-extrabold text-[#00ff00] tabular-nums">
                {simulatedTokens.toLocaleString('fr-FR')}{' '}
                <span className="text-xs text-white font-bold">jt tokn</span>
              </div>
              <button
                onClick={() => setCurrentPage('achat-credit')}
                className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#00ff00] hover:underline font-bold cursor-pointer"
              >
                <span>Passer au rechargement Mobile Money</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#000000] border border-[#30363d] p-4 space-y-3">
            <div className="text-[11px] font-bold text-white uppercase border-b border-[#21262d] pb-2">
              &gt; CAPACITÉ D’EXÉCUTION AVEC {simulatedTokens.toLocaleString('fr-FR')} JT TOKN :
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {toolsCostTable
                .filter((t) => t.costNum > 0 && t.costNum <= 5000)
                .map((tool) => {
                  const ops = Math.floor(simulatedTokens / tool.costNum);
                  return (
                    <div
                      key={tool.service}
                      className="p-2.5 bg-[#0d1117] border border-[#21262d] space-y-1"
                    >
                      <span className="text-[10px] text-slate-400 block truncate" title={tool.service}>
                        {tool.service}
                      </span>
                      <span className="text-base font-extrabold text-[#00ff00] tabular-nums block">
                        {ops.toLocaleString('fr-FR')} <span className="text-[10px] text-slate-400 font-normal">ops</span>
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Cards Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {pricingTiers.map((tier) => (
          <div
            key={tier.name}
            className={`border p-5 flex flex-col justify-between bg-[#0d1117] transition-all relative ${
              tier.popular
                ? 'border-[#00ff00] shadow-[0_0_15px_rgba(0,255,0,0.25)]'
                : 'border-[#30363d]'
            }`}
          >
            {tier.popular && (
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.2 bg-[#00ff00] text-black text-[9px] font-extrabold uppercase tracking-widest">
                PLUS POPULAIRE
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-white uppercase">{tier.name}</h3>
                <span className="text-xs font-bold text-[#00ff00] font-mono">{tier.credits}</span>
              </div>

              <div className="text-2xl font-extrabold text-white font-mono">
                {tier.price}
              </div>

              <p className="text-[11px] text-slate-400 font-mono">
                {tier.target}
              </p>

              {tier.bonus && (
                <div className="p-1.5 bg-[#000000] border border-[#00ff00]/40 text-[#00ff00] text-[10px] font-bold">
                  &gt; {tier.bonus}
                </div>
              )}

              <ul className="space-y-2 pt-2 border-t border-[#21262d] text-xs">
                {tier.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-300">
                    <span className="text-[#00ff00] font-bold mt-0.5">&gt;</span>
                    <span className="text-[11px]">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 mt-4 border-t border-[#21262d]">
              <button
                onClick={() => setCurrentPage('achat-credit')}
                className={`w-full py-2.5 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  tier.popular
                    ? 'bg-[#00ff00] hover:bg-[#00dd00] text-black shadow-[0_0_10px_rgba(0,255,0,0.3)]'
                    : 'bg-[#000000] border border-[#30363d] hover:border-[#00ff00] text-white hover:text-[#00ff00]'
                }`}
              >
                {tier.ctaText}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Consumption Rates Table with F CFA equivalence */}
      <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-white uppercase">
          <Terminal className="w-4 h-4 text-[#00ff00]" />
          <span>GRILLE TARIFAIRE DES OUTILS (JT TOKN & ÉQUIVALENCE F CFA)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#30363d] text-slate-500 text-[10px] uppercase">
                <th className="py-2 pr-3">SERVICE / OUTIL</th>
                <th className="py-2 pr-3">COÛT EN JT TOKN</th>
                <th className="py-2 pr-3">ÉQUIVALENCE F CFA</th>
                <th className="py-2">DÉTAIL / MODALITÉS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#21262d]">
              {toolsCostTable.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#000000]/60 transition-colors">
                  <td className="py-2.5 pr-3 text-white font-bold">{row.service}</td>
                  <td className="py-2.5 pr-3 text-[#00ff00] font-extrabold">
                    {row.costNum === 0 ? '0 jt tokn (GRATUIT)' : `${row.costNum.toLocaleString('fr-FR')} jt tokn`}
                  </td>
                  <td className="py-2.5 pr-3 text-amber-400 font-bold">~ {row.fcfaEq}</td>
                  <td className="py-2.5 text-slate-400 text-[11px]">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
