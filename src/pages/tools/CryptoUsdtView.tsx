import React, { useState, useEffect } from 'react';
import { useSupabase } from '../../context/SupabaseSimContext';
import {
  ArrowLeft,
  Coins,
  Copy,
  Check,
  Terminal,
  QrCode,
  ArrowRightLeft,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

interface UsdtDepositOrder {
  id: string;
  usdtAmount: number;
  fcfaAmount: number;
  network: 'TRC20' | 'BEP20';
  walletAddress: string;
  createdAt: string;
}

const STORAGE_KEY = 'paxwa_usdt_orders';
const RATE_FCFA = 615;

export const CryptoUsdtView: React.FC = () => {
  const { setCurrentPage, addToast } = useSupabase();
  const [usdtAmount, setUsdtAmount] = useState<string>('100');
  const [network, setNetwork] = useState<'TRC20' | 'BEP20'>('TRC20');
  const [copied, setCopied] = useState<boolean>(false);
  const [orders, setOrders] = useState<UsdtDepositOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeOrder, setActiveOrder] = useState<UsdtDepositOrder | null>(orders[0] || null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [orders]);

  const parsedUsdt = Math.max(0, parseFloat(usdtAmount) || 0);
  const convertedFcfa = Math.round(parsedUsdt * RATE_FCFA);

  const generateWalletHash = (net: 'TRC20' | 'BEP20'): string => {
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    if (net === 'TRC20') {
      let addr = 'T';
      for (let i = 0; i < 33; i++) {
        addr += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return addr;
    }
    const hex = '0123456789abcdef';
    let addr = '0x';
    for (let i = 0; i < 40; i++) {
      addr += hex.charAt(Math.floor(Math.random() * hex.length));
    }
    return addr;
  };

  const handleGenerateDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedUsdt <= 0) {
      addToast('warning', 'INVALID_AMOUNT', 'Veuillez saisir un montant USDT supérieur à 0.');
      return;
    }

    const order: UsdtDepositOrder = {
      id: `usdt-${Date.now()}`,
      usdtAmount: parsedUsdt,
      fcfaAmount: convertedFcfa,
      network,
      walletAddress: generateWalletHash(network),
      createdAt: new Date().toLocaleString('fr-FR'),
    };

    setActiveOrder(order);
    setOrders((prev) => [order, ...prev].slice(0, 10));
    addToast(
      'success',
      'WALLET_GENERATED',
      `Adresse ${network} générée pour ${parsedUsdt} USDT (${convertedFcfa.toLocaleString('fr-FR')} F CFA).`
    );
  };

  const handleCopyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopied(true);
    addToast('info', 'CLI: ADDRESS_COPIED', 'Adresse de dépôt copiée.');
    setTimeout(() => setCopied(false), 2000);
  };

  // Deterministic pseudo-QR matrix pattern for visual authenticity
  const qrCells = Array.from({ length: 49 }, (_, idx) => {
    const row = Math.floor(idx / 7);
    const col = idx % 7;
    if ((row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2)) {
      return true;
    }
    const seed = activeOrder ? activeOrder.walletAddress.charCodeAt(idx % activeOrder.walletAddress.length) : idx;
    return (seed + idx) % 2 === 0;
  });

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
              <span>Vente de Crypto USDT</span>
            </h1>
            <span className="px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[10px] font-bold uppercase tracking-widest">
              1 USDT = 615 F CFA
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Bridge TRC20 / BEP20 // Conversion en direct USDT vers F CFA & génération de wallet de dépôt
          </p>
        </div>

        <div className="px-3.5 py-2 bg-[#0d1117] border border-[#30363d] text-xs flex items-center gap-2">
          <Coins className="w-4 h-4 text-[#00ff00]" />
          <span className="text-slate-400">COÛT:</span>
          <span className="text-[#00ff00] font-extrabold">0 jt tokn (GRATUIT)</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Calculator & Network Selector */}
        <div className="lg:col-span-6 space-y-5">
          <form onSubmit={handleGenerateDeposit} className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
              <div className="flex items-center gap-2 text-[#00ff00] font-bold">
                <Terminal className="w-4 h-4" />
                <span>[01] CALCULATEUR DE CONVERSION USDT</span>
              </div>
              <span className="text-[10px] text-amber-400 font-bold">TAUX FIXE: 615 F CFA</span>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-bold block">
                Montant en USDT <span className="text-[#00ff00]">. requis</span>
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={usdtAmount}
                onChange={(e) => setUsdtAmount(e.target.value)}
                placeholder="Ex: 100"
                className="w-full h-11 px-3 bg-[#000000] border border-[#30363d] text-base text-white font-extrabold focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-bold block">Sélectionner le réseau blockchain</label>
              <div className="grid grid-cols-2 gap-3">
                {(['TRC20', 'BEP20'] as const).map((net) => (
                  <button
                    key={net}
                    type="button"
                    onClick={() => setNetwork(net)}
                    className={`p-3 border text-left transition-all cursor-pointer ${
                      network === net
                        ? 'bg-[#000000] border-[#00ff00] text-[#00ff00] shadow-[0_0_10px_rgba(0,255,0,0.25)]'
                        : 'bg-[#000000]/60 border-[#30363d] text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    <div className="font-extrabold text-sm">{net}</div>
                    <div className="text-[10px] text-slate-500">
                      {net === 'TRC20' ? 'TRON Network (Frais ~1 USDT)' : 'BNB Smart Chain (Frais ~0.3 USDT)'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Conversion Box */}
            <div className="p-4 bg-[#000000] border border-[#00ff00]/40 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-[#00ff00]" />
                  ÉQUIVALENT NET À RECEVOIR :
                </span>
                <span className="text-slate-500">1 USDT = 615 F CFA</span>
              </div>
              <div className="text-2xl font-extrabold text-[#00ff00] tabular-nums">
                {convertedFcfa.toLocaleString('fr-FR')} <span className="text-sm text-white">F CFA</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,0,0.3)] cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>Générer l'adresse de dépôt</span>
            </button>
          </form>
        </div>

        {/* Right: Wallet Hash, QR Code Placeholder & Order History */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#30363d]">
              <span className="text-xs font-bold text-white">[02] ADRESSE DE DÉPÔT & QR CODE</span>
              {activeOrder && (
                <span className="text-[10px] px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/40 font-bold">
                  NET: {activeOrder.network}
                </span>
              )}
            </div>

            {!activeOrder ? (
              <div className="py-12 text-center text-xs text-slate-600 bg-[#000000] border border-[#21262d]">
                // Saisissez le montant USDT et cliquez sur "Générer l'adresse de dépôt".
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-[#000000] border border-[#00ff00]/50 flex flex-col sm:flex-row items-center gap-5">
                  {/* Terminal QR Code Matrix Placeholder */}
                  <div className="p-2.5 bg-[#000000] border-2 border-[#00ff00] shrink-0">
                    <div className="grid grid-cols-7 gap-1 w-24 h-24">
                      {qrCells.map((on, i) => (
                        <div
                          key={i}
                          className={on ? 'bg-[#00ff00]' : 'bg-[#0d1117]'}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 space-y-2 w-full">
                    <div className="text-[10px] text-slate-400">
                      ENVOYER EXACTEMENT : <strong className="text-[#00ff00]">{activeOrder.usdtAmount} USDT</strong> ({activeOrder.network})
                    </div>
                    <div className="text-[10px] text-slate-400">
                      MONTANT CRÉDITÉ : <strong className="text-white">{activeOrder.fcfaAmount.toLocaleString('fr-FR')} F CFA</strong>
                    </div>

                    <div className="p-2 bg-[#0d1117] border border-[#30363d] text-[11px] text-[#00ff00] font-mono break-all select-all">
                      {activeOrder.walletAddress}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyAddress(activeOrder.walletAddress)}
                      className="px-3 py-1.5 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Adresse copiée' : 'Copier le hash wallet'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00ff00]" />
                  <span>Vérifiez impérativement le réseau ({activeOrder.network}) avant l’envoi.</span>
                </div>
              </div>
            )}
          </div>

          {/* Orders History in LocalStorage */}
          <div className="bg-[#0d1117] border border-[#30363d] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold border-b border-[#30363d] pb-2">
              <span className="text-white">&gt; ORDRES DE DÉPÔT ({orders.length})</span>
              {orders.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setOrders([]);
                    setActiveOrder(null);
                  }}
                  className="text-[10px] text-slate-500 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Purger</span>
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-44 overflow-y-auto">
              {orders.length === 0 ? (
                <p className="text-[11px] text-slate-600">// Aucun ordre enregistré.</p>
              ) : (
                orders.map((ord) => (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => setActiveOrder(ord)}
                    className="w-full text-left p-2.5 bg-[#000000] border border-[#30363d] hover:border-[#00ff00] transition-colors cursor-pointer flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="text-[#00ff00] font-bold">
                        {ord.usdtAmount} USDT ({ord.network})
                      </span>
                      <p className="text-[10px] text-slate-500 truncate max-w-[200px]">
                        {ord.walletAddress}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-white font-bold">{ord.fcfaAmount.toLocaleString('fr-FR')} F CFA</span>
                      <p className="text-[9px] text-slate-500">{ord.createdAt}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
