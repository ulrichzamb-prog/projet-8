import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import { FlashClientAccount, FlashAccountActionType } from '../types';
import { ClientPreviewModal, ClientPreviewFrame, BANK_TEMPLATES } from '../components/ClientPreviewModal';
import {
  Zap,
  ArrowLeft,
  Copy,
  Check,
  Coins,
  Search,
  Trash2,
  Eye,
  AlertCircle,
  ShieldCheck,
  Clock,
  Terminal,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldAlert,
  Lock,
  Unlock,
} from 'lucide-react';

export const FlashCompteProV2View: React.FC = () => {
  const {
    user,
    setCurrentPage,
    flashAccounts,
    createFlashAccount,
    updateClientAccount,
    deleteFlashAccount,
    addToast,
  } = useSupabase();

  // Create Client Form State
  const [bankName, setBankName] = useState(BANK_TEMPLATES[0].id);
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [pays, setPays] = useState("Côte d'Ivoire");
  const [ville, setVille] = useState('Abidjan');
  const [adresse, setAdresse] = useState('');
  const [telephone, setTelephone] = useState('+225 ');
  const [langue, setLangue] = useState('Français');
  const [soldeInitial, setSoldeInitial] = useState<number | string>('0.00');
  const [devise, setDevise] = useState('EUR');
  const [alerteActive, setAlerteActive] = useState(true);
  const [emailAlerte, setEmailAlerte] = useState(user.email);
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);
  const [showCreateCreditAlert, setShowCreateCreditAlert] = useState(false);
  const [createTab, setCreateTab] = useState<'form' | 'preview'>('form');

  // Update Client Form State (Feature: "Mettre à jour un accès client v2")
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    flashAccounts[0]?.id || ''
  );
  const [selectedAction, setSelectedAction] = useState<FlashAccountActionType>('incoming');
  const [virementMontant, setVirementMontant] = useState<string>('10000');
  const [virementRecuDe, setVirementRecuDe] = useState<string>('VANTEX');
  const [virementDate, setVirementDate] = useState<string>('');
  const [notifyClientEmail, setNotifyClientEmail] = useState<boolean>(true);
  const [blockReason, setBlockReason] = useState<string>(
    'Conformité réglementaire : Veuillez vous acquitter des frais de déblocage de 250 000 F CFA pour libérer vos fonds.'
  );
  const [unlockFee, setUnlockFee] = useState<string>('250 000 F CFA');
  const [isSubmittingAction, setIsSubmittingAction] = useState<boolean>(false);
  const [actionTerminalError, setActionTerminalError] = useState<string | null>(null);

  // Feed & Preview State
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewAccount, setPreviewAccount] = useState<FlashClientAccount | null>(null);

  // Constants
  const CREATE_COST = 2500;
  const INCOMING_COST = 78200; // 23 000 F CFA ~ 78,200 jt tokn

  const getActionCost = (action: FlashAccountActionType): number => {
    switch (action) {
      case 'block-fee':
        return 15000;
      case 'block-kyc':
      case 'block-suspicious':
        return 10000;
      case 'unblock':
        return 5000;
      case 'security':
        return 1500;
      default:
        return INCOMING_COST;
    }
  };

  const handleActionChange = (nextAction: FlashAccountActionType) => {
    setSelectedAction(nextAction);
    if (nextAction === 'block-fee') {
      setBlockReason(
        'Conformité réglementaire : Veuillez vous acquitter des frais de déblocage de 250 000 F CFA pour libérer vos fonds.'
      );
      setUnlockFee('250 000 F CFA');
    } else if (nextAction === 'block-kyc') {
      setBlockReason(
        'Vérification d’identité (KYC) requise : Votre accès est temporairement restreint jusqu’à validation de vos justificatifs officiels.'
      );
      setUnlockFee('');
    } else if (nextAction === 'block-suspicious') {
      setBlockReason(
        'Sécurité renforcée : Suspension préventive suite à une activité inhabituelle détectée sur votre espace client.'
      );
      setUnlockFee('');
    }
  };

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    addToast('success', 'CLI: LINK_COPIED', `Access URL copied: ${url}`);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  // Submit Handler: Create Client
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (user.credits < CREATE_COST) {
      setShowCreateCreditAlert(true);
      addToast(
        'error',
        'TERMINAL_ERR',
        'jt tokn insuffisants. Veuillez recharger votre compte.'
      );
      return;
    }

    if (!nom.trim() || !prenom.trim()) {
      addToast('warning', 'SYNTAX_ERR', 'Veuillez renseigner le nom et le prénom.');
      return;
    }

    setIsSubmittingCreate(true);
    setShowCreateCreditAlert(false);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const parsedSolde = parseFloat(String(soldeInitial)) || 0;
      const created = await createFlashAccount({
        bankName,
        nom: nom.trim(),
        prenom: prenom.trim(),
        pays,
        ville: ville.trim(),
        adresse: adresse.trim() || 'Non spécifiée',
        telephone: telephone.trim(),
        langue,
        soldeInitial: parsedSolde,
        devise,
        emailAlerte: alerteActive ? emailAlerte : '',
        alerteActive,
      });

      if (created) {
        setNom('');
        setPrenom('');
        setAdresse('');
        setSoldeInitial('0.00');
        if (!selectedAccountId) {
          setSelectedAccountId(created.id);
        }
      }
    } finally {
      setIsSubmittingCreate(false);
    }
  };

  // Submit Handler: Update Client Account Action
  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionTerminalError(null);

    const targetAccount = flashAccounts.find((a) => a.id === selectedAccountId) || flashAccounts[0];
    if (!targetAccount) {
      setActionTerminalError('ERROR: No valid client account selected from storage.');
      return;
    }

    const costNeeded = getActionCost(selectedAction);

    if (user.credits < costNeeded) {
      const err = `ERROR: Solde insuffisant (${costNeeded.toLocaleString('fr-FR')} jt tokn requis).`;
      setActionTerminalError(err);
      addToast('error', 'ERR_INSUFFICIENT_FUNDS', err);
      return;
    }

    setIsSubmittingAction(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));

      const parsedAmount = parseFloat(virementMontant) || 10000;
      const result = await updateClientAccount(targetAccount.id, selectedAction, {
        amount: parsedAmount,
        emitter: virementRecuDe.trim() || 'VANTEX',
        date: virementDate,
        notifyEmail: notifyClientEmail,
        blockReason,
        unlockFee,
      });

      if (!result.success) {
        setActionTerminalError(result.error || 'ERROR: Transaction execution failed.');
      } else {
        setActionTerminalError(null);
      }
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const filteredAccounts = flashAccounts.filter(
    (acc) =>
      acc.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.prenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.token.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.emailAlerte.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.ville.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.pays.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 font-mono text-slate-100">
      {/* Top Banner: Linux CLI Shell Header */}
      <div className="pb-4 border-b border-[#30363d] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <button
            onClick={() => setCurrentPage('boite-a-outils')}
            className="inline-flex items-center gap-1.5 text-xs text-[#00ff00] hover:text-white transition-colors mb-2 cursor-pointer font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>cd /modules/boite-a-outils</span>
          </button>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span className="text-[#00ff00]">$</span>
              <span>Flash Compte Pro v2</span>
            </h1>
            <span className="px-2 py-0.5 rounded-none bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 text-[11px] font-bold uppercase tracking-widest">
              SYS:ONLINE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            CLI Daemon v2.4.9 // Module d'orchestration bancaire et dispatching d'écritures
          </p>
        </div>

        {/* jt tokn Terminal Telemetry Badge with F CFA equivalence */}
        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-none bg-[#0d1117] border border-[#30363d] text-xs flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold">
              <Coins className="w-4 h-4" />
              <span>TOKEN_BALANCE:</span>
              <span className="text-white tabular-nums">{user.credits.toLocaleString()}</span>
              <span className="text-xs text-[#00ff00]">jt tokn</span>
              <span className="text-[11px] text-amber-400 font-normal">
                (~ {(Math.round(user.credits / 2)).toLocaleString('fr-FR')} F CFA)
              </span>
            </div>
            <span className="text-slate-600">|</span>
            <span className="text-xs text-slate-400">HOST: paxwa.roblot.net</span>
          </div>
        </div>
      </div>

      {/* MULTI-COLUMN INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: 2 SECTIONS (Create + Mettre à jour) (5 cols) */}
        <div className="lg:col-span-6 xl:col-span-5 space-y-6">
          {/* SECTION 1: CRÉER L'ACCÈS CLIENT */}
          <div className="bg-[#0d1117] border border-[#30363d] p-5 shadow-2xl space-y-5 rounded-none">
            {/* Terminal Title Bar + Live Split-Preview Tab */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#30363d] text-xs">
              <div className="flex items-center gap-2 text-[#00ff00] font-bold">
                <Terminal className="w-4 h-4" />
                <span>[01] CREATE_NEW_CLIENT_ACCESS</span>
              </div>
              <span className="text-slate-500 text-[11px]">COST: 2,500 jt tokn</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setCreateTab('form')}
                className={`py-2 px-3 border font-extrabold uppercase transition-all cursor-pointer ${
                  createTab === 'form'
                    ? 'bg-[#00ff00] text-black border-[#00ff00]'
                    : 'bg-[#000000] text-slate-400 border-[#30363d] hover:text-white'
                }`}
              >
                [ FORMULAIRE CLIENT ]
              </button>
              <button
                type="button"
                onClick={() => setCreateTab('preview')}
                className={`py-2 px-3 border font-extrabold uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  createTab === 'preview'
                    ? 'bg-[#00ff00] text-black border-[#00ff00]'
                    : 'bg-[#000000] text-[#00ff00] border-[#00ff00]/40 hover:border-[#00ff00]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Aperçu Visuel en Direct</span>
              </button>
            </div>

            {createTab === 'preview' ? (
              <div className="space-y-3">
                <ClientPreviewFrame
                  account={{
                    id: 'live-draft',
                    token: 'tk_live_draft',
                    bankName,
                    nom: nom || 'Traore',
                    prenom: prenom || 'Salimata',
                    pays,
                    ville: ville || 'Abidjan',
                    adresse: adresse || 'Non spécifiée',
                    telephone,
                    langue,
                    soldeInitial: parseFloat(String(soldeInitial)) || 0,
                    devise,
                    emailAlerte,
                    alerteActive,
                    dateCreation: "Aujourd'hui (Aperçu en direct)",
                    trackingUrl: 'https://paxwa.roblot.net/secure-login/apercu-live',
                    status: 'Actif / Connecté',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setCreateTab('form')}
                  className="w-full py-2.5 bg-[#000000] border border-[#00ff00]/60 text-[#00ff00] hover:bg-[#00ff00] hover:text-black text-xs font-extrabold uppercase transition-all cursor-pointer"
                >
                  Fermer l'aperçu (Retour au formulaire)
                </button>
              </div>
            ) : (
              <>
                {/* Blue Action Header Button */}
                <div>
                  <button
                    type="button"
                    className="w-full py-2.5 px-4 rounded-none bg-blue-950/60 border border-blue-500/40 text-blue-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 pointer-events-none"
                  >
                    <Zap className="w-4 h-4 fill-current text-blue-400" />
                    <span>Créer un accès flash compte client v2</span>
                  </button>
                </div>

                {/* Error banner for creation if low tokens */}
                {showCreateCreditAlert && (
                  <div className="p-3 bg-red-950/40 border border-red-500/50 text-red-300 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">jt tokn insuffisants.</span> Veuillez recharger votre compte pour exécuter cette commande.
                    </div>
                  </div>
                )}

                <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
                  {/* Group 1: Informations sur le client */}
                  <div className="space-y-3">
                    <div className="text-[11px] font-bold text-[#00ff00] uppercase tracking-wider flex items-center gap-1.5 border-b border-[#21262d] pb-1">
                      <span>&gt; Informations sur le client</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-300 font-semibold">
                        Modèle d'interface bancaire / Plateforme <span className="text-red-400">*</span>
                      </label>
                      <select
                        required
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full h-9 px-2 bg-[#000000] border border-[#30363d] text-[#00ff00] font-bold focus:border-[#00ff00] focus:outline-none"
                      >
                        {BANK_TEMPLATES.map((tpl) => (
                          <option key={tpl.id} value={tpl.id}>
                            {tpl.label}
                          </option>
                        ))}
                      </select>
                    </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-400">Nom client *</label>
                    <input
                      type="text"
                      required
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      placeholder="Ex: Kouassi"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">Prénom *</label>
                    <input
                      type="text"
                      required
                      value={prenom}
                      onChange={(e) => setPrenom(e.target.value)}
                      placeholder="Ex: Armel"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-400">Pays</label>
                    <select
                      value={pays}
                      onChange={(e) => setPays(e.target.value)}
                      className="w-full h-9 px-2 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
                    >
                      <option value="Côte d'Ivoire">Côte d'Ivoire</option>
                      <option value="Sénégal">Sénégal</option>
                      <option value="France">France</option>
                      <option value="Cameroun">Cameroun</option>
                      <option value="Mali">Mali</option>
                      <option value="Bénin">Bénin</option>
                      <option value="Gabon">Gabon</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">Ville</label>
                    <input
                      type="text"
                      value={ville}
                      onChange={(e) => setVille(e.target.value)}
                      placeholder="Abidjan"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-400">Numéro de téléphone</label>
                    <input
                      type="tel"
                      value={telephone}
                      onChange={(e) => setTelephone(e.target.value)}
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">Langue</label>
                    <select
                      value={langue}
                      onChange={(e) => setLangue(e.target.value)}
                      className="w-full h-9 px-2 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
                    >
                      <option value="Français">Français (FR)</option>
                      <option value="Anglais">English (US)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Group 2: Solde initial */}
              <div className="space-y-3 pt-1 border-t border-[#21262d]">
                <div className="text-[11px] font-bold text-[#00ff00] uppercase tracking-wider flex items-center gap-1.5">
                  <span>&gt; Solde initial du compte</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2 space-y-1">
                    <label className="text-slate-400">Solde de départ</label>
                    <input
                      type="number"
                      step="any"
                      value={soldeInitial}
                      onChange={(e) => setSoldeInitial(e.target.value)}
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white font-bold focus:border-[#00ff00] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">Devises</label>
                    <select
                      value={devise}
                      onChange={(e) => setDevise(e.target.value)}
                      className="w-full h-9 px-2 bg-[#000000] border border-[#30363d] text-[#00ff00] font-bold focus:border-[#00ff00] focus:outline-none"
                    >
                      <option value="EUR">EUR (€)</option>
                      <option value="USD">USD ($)</option>
                      <option value="XOF">XOF (F CFA)</option>
                      <option value="CAD">CAD ($)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Group 3: Email alert */}
              <div className="space-y-2 pt-1 border-t border-[#21262d]">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={alerteActive}
                    onChange={(e) => setAlerteActive(e.target.checked)}
                    className="accent-[#00ff00] rounded-none"
                  />
                  <span>Activer notifications e-mail lors de la première connexion</span>
                </label>

                {alerteActive && (
                  <input
                    type="email"
                    value={emailAlerte}
                    onChange={(e) => setEmailAlerte(e.target.value)}
                    placeholder="email@client.com"
                    className="w-full h-8 px-2.5 bg-[#000000] border border-[#30363d] text-slate-300 focus:border-[#00ff00] focus:outline-none text-[11px]"
                  />
                )}
              </div>

              {/* Submit Button: Créer l'accès client (2500 jt tokn) */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingCreate}
                  className="w-full h-11 bg-[#00ff00] hover:bg-[#00dd00] active:bg-[#00aa00] text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,0,0.3)] cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Créer l'accès client (2500 jt tokn)</span>
                </button>
              </div>
            </form>
              </>
            )}
          </div>

          {/* SECTION 2: METTRE À JOUR UN ACCÈS CLIENT V2 */}
          <div className="bg-[#0d1117] border border-[#00ff00]/50 p-5 shadow-2xl space-y-5 rounded-none relative overflow-hidden">
            {/* Top scanning accent */}
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#00ff00] to-transparent animate-pulse" />

            {/* Title: 🛠️ Mettre à jour un accès client v2 */}
            <div className="pb-3 border-b border-[#30363d] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">🛠️</span>
                <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                  Mettre à jour un accès client v2
                </h3>
              </div>
              <span className="text-[10px] bg-[#00ff00]/20 text-[#00ff00] px-2 py-0.5 border border-[#00ff00]/40 font-bold">
                LIVE_DISPATCHER
              </span>
            </div>

            {/* Terminal error alert */}
            {actionTerminalError && (
              <div className="p-3 bg-red-950/60 border border-red-500 text-red-200 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-red-400 tracking-wider">
                    {actionTerminalError}
                  </div>
                  <p className="text-[11px] text-red-300 mt-0.5">
                    Rechargez vos jt tokn via "Achat de jt tokn" (Packs Mobile Money disponibles).
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleActionSubmit} className="space-y-4 text-xs">
              {/* Dropdown 1: Sélectionner l'accès client . requis */}
              <div className="space-y-1">
                <label className="block text-slate-300 font-semibold text-[11px]">
                  Sélectionner l'accès client <span className="text-red-400">. requis</span>
                </label>
                <select
                  value={selectedAccountId}
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  className="w-full h-10 px-2.5 bg-[#000000] border border-[#30363d] text-[#00ff00] font-mono text-xs focus:border-[#00ff00] focus:outline-none"
                >
                  {flashAccounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.prenom} {account.nom} - {account.emailAlerte || account.telephone}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500">
                  {flashAccounts.length} profil(s) synchronisé(s) depuis le stockage local.
                </p>
              </div>

              {/* Dropdown 2: Liste des action(s) possible(s) sur un accès . requis */}
              <div className="space-y-1">
                <label className="block text-slate-300 font-semibold text-[11px]">
                  Liste des action(s) possible(s) sur un accès <span className="text-red-400">. requis</span>
                </label>
                <select
                  value={selectedAction}
                  onChange={(e) => handleActionChange(e.target.value as FlashAccountActionType)}
                  className="w-full h-10 px-2.5 bg-[#000000] border border-[#30363d] text-white font-mono text-xs focus:border-[#00ff00] focus:outline-none"
                >
                  <option value="incoming">Émettre un virement entrant (78 200 jt tokn)</option>
                  <option value="outgoing">Émettre un virement sortant (78 200 jt tokn)</option>
                  <option value="security">Envoyer une alerte de sécurité (1 500 jt tokn)</option>
                  <option value="block-fee">Bloquer le compte (Frais de déblocage requis) — 15 000 jt tokn</option>
                  <option value="block-kyc">Bloquer le compte (Vérification d'identité / KYC) — 10 000 jt tokn</option>
                  <option value="block-suspicious">Suspendre pour activité suspecte — 10 000 jt tokn</option>
                  <option value="unblock">Débloquer / Rétablir l'accès normal — 5 000 jt tokn</option>
                </select>
              </div>

              {/* Dynamic Action Fields when "Émettre un virement entrant" is selected */}
              {selectedAction === 'incoming' && (
                <div className="space-y-3.5 pt-3 border-t border-[#21262d] animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5 text-[#00ff00] text-[11px] font-bold">
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    <span>PARAMÈTRES DU VIREMENT ENTRANT</span>
                  </div>

                  {/* Input 1: Montant du virement . requis */}
                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Montant du virement <span className="text-red-400">. requis</span>
                    </label>
                    <input
                      type="number"
                      required
                      value={virementMontant}
                      onChange={(e) => setVirementMontant(e.target.value)}
                      placeholder="Ex. 10000"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white font-bold focus:border-[#00ff00] focus:outline-none"
                    />
                  </div>

                  {/* Input 2: Reçu de . requis */}
                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Reçu de <span className="text-red-400">. requis</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={virementRecuDe}
                      onChange={(e) => setVirementRecuDe(e.target.value)}
                      placeholder="Ex. VANTEX"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white focus:border-[#00ff00] focus:outline-none"
                    />
                  </div>

                  {/* Input 3: Choisir une date dans le passé . facultatif */}
                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Choisir une date dans le passé <span className="text-slate-500">. facultatif</span>
                    </label>
                    <input
                      type="datetime-local"
                      value={virementDate}
                      onChange={(e) => setVirementDate(e.target.value)}
                      placeholder="YYYY-MM-DD HH:MM"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-slate-200 focus:border-[#00ff00] focus:outline-none text-[11px]"
                    />
                  </div>

                  {/* Toggle Switch: Envoyer une notification par e-mail au client. */}
                  <div className="pt-1">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifyClientEmail}
                        onChange={(e) => setNotifyClientEmail(e.target.checked)}
                        className="accent-[#00ff00] w-4 h-4 rounded-none"
                      />
                      <span className="text-slate-300 text-xs">
                        Envoyer une notification par e-mail au client.
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Dynamic Action Fields for Outgoing Transfer */}
              {selectedAction === 'outgoing' && (
                <div className="space-y-3.5 pt-3 border-t border-[#21262d] animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5 text-amber-400 text-[11px] font-bold">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>PARAMÈTRES DU VIREMENT SORTANT</span>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Montant du débit <span className="text-red-400">. requis</span>
                    </label>
                    <input
                      type="number"
                      required
                      value={virementMontant}
                      onChange={(e) => setVirementMontant(e.target.value)}
                      placeholder="Ex. 5000"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white font-bold focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Émis vers / Bénéficiaire <span className="text-red-400">. requis</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={virementRecuDe}
                      onChange={(e) => setVirementRecuDe(e.target.value)}
                      placeholder="Ex. FOURNISSEUR TECH"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Action Fields for Security Alert */}
              {selectedAction === 'security' && (
                <div className="space-y-3.5 pt-3 border-t border-[#21262d] animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5 text-rose-400 text-[11px] font-bold">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>TRANSMISSION D'ALERTE DE SÉCURITÉ</span>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Motif de l'alerte
                    </label>
                    <input
                      type="text"
                      value={virementRecuDe}
                      onChange={(e) => setVirementRecuDe(e.target.value)}
                      placeholder="Tentative de connexion IP suspecte"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-white focus:border-rose-400 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Action Fields for Blocking Controls */}
              {(selectedAction === 'block-fee' ||
                selectedAction === 'block-kyc' ||
                selectedAction === 'block-suspicious') && (
                <div className="space-y-3.5 pt-3 border-t border-red-500/40 animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5 text-red-400 text-[11px] font-bold">
                    <Lock className="w-3.5 h-3.5" />
                    <span>PARAMÈTRES DE BLOCAGE & CONFORMITÉ</span>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Motif personnalisé du blocage <span className="text-red-400">. requis</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      className="w-full p-2.5 bg-[#000000] border border-red-500/50 text-xs text-red-200 focus:border-red-400 focus:outline-none resize-y"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-300 font-semibold text-[11px]">
                      Montant à payer pour débloquer <span className="text-slate-500">. facultatif</span>
                    </label>
                    <input
                      type="text"
                      value={unlockFee}
                      onChange={(e) => setUnlockFee(e.target.value)}
                      placeholder="Ex: 250 000 F CFA ou 380 EUR"
                      className="w-full h-9 px-2.5 bg-[#000000] border border-[#30363d] text-amber-300 font-bold focus:border-red-400 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Action Info for Unblock */}
              {selectedAction === 'unblock' && (
                <div className="p-3 bg-[#00ff00]/10 border border-[#00ff00]/40 text-xs text-[#00ff00] flex items-center gap-2">
                  <Unlock className="w-4 h-4 shrink-0" />
                  <span>
                    Lève immédiatement toutes les restrictions de blocage et rétablit les virements sur l’aperçu client.
                  </span>
                </div>
              )}

              {/* Dynamic Action Button with Converted Cost */}
              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSubmittingAction}
                  className={`w-full min-h-[46px] px-3 py-2.5 border-2 font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    selectedAction.startsWith('block-')
                      ? 'bg-red-950/70 hover:bg-red-600 text-red-300 hover:text-white border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                      : 'bg-[#000000] hover:bg-[#00ff00] text-[#00ff00] hover:text-black border-[#00ff00] shadow-[0_0_15px_rgba(0,255,0,0.3)]'
                  }`}
                >
                  {isSubmittingAction ? (
                    <>
                      <div className="w-4 h-4 border-2 border-current border-t-transparent animate-spin" />
                      <span>EXÉCUTION_EN_COURS...</span>
                    </>
                  ) : selectedAction === 'incoming' ? (
                    <span>Approuver le virement entrant (23 000 F CFA ~ 78,200 jt tokn)</span>
                  ) : selectedAction === 'outgoing' ? (
                    <span>Approuver le virement sortant (23 000 F CFA ~ 78,200 jt tokn)</span>
                  ) : selectedAction === 'security' ? (
                    <span>Envoyer l'alerte de sécurité (1 500 jt tokn)</span>
                  ) : selectedAction === 'block-fee' ? (
                    <span>Bloquer le compte — Frais requis (15 000 jt tokn)</span>
                  ) : selectedAction === 'block-kyc' ? (
                    <span>Bloquer le compte — KYC requis (10 000 jt tokn)</span>
                  ) : selectedAction === 'block-suspicious' ? (
                    <span>Suspendre pour activité suspecte (10 000 jt tokn)</span>
                  ) : (
                    <span>Débloquer / Rétablir l'accès normal (5 000 jt tokn)</span>
                  )}
                </button>

                <p className="text-[10px] text-slate-500 mt-2 text-center font-mono">
                  Débit direct de {getActionCost(selectedAction).toLocaleString('fr-FR')} jt tokn sur solde utilisateur · Persisté en LocalStorage
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT PANEL: ⚙️ Liste de vos accès PAXWA clients (7 cols) */}
        <div className="lg:col-span-6 xl:col-span-7 space-y-4">
          <div className="bg-[#0d1117] border border-[#30363d] p-5 shadow-2xl flex flex-col h-full space-y-4 rounded-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#30363d] gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span>⚙️ Liste de vos accès PAXWA clients</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-none bg-[#00ff00]/20 text-[#00ff00] border border-[#00ff00]/40">
                    COUNT: {flashAccounts.length}
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Flux temps réel des sessions et transactions enregistrées
                </p>
              </div>
            </div>

            {/* Terminal search bar */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#00ff00]" />
                <input
                  type="text"
                  placeholder="grep -i 'salimata, kouassi, token...'"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-[#000000] border border-[#30363d] text-xs text-[#00ff00] placeholder-slate-600 focus:outline-none focus:border-[#00ff00]"
                />
              </div>
            </div>

            {/* Dynamic Feed List with Sharp Terminal Boxes */}
            <div className="divide-y divide-[#21262d] max-h-[750px] overflow-y-auto pr-1 space-y-3">
              {filteredAccounts.length === 0 ? (
                <div className="py-12 text-center text-slate-600 text-xs font-mono">
                  // [EMPTY_SET] Aucun profil client trouvé dans la mémoire locale.
                </div>
              ) : (
                filteredAccounts.map((account) => {
                  const isCopied = copiedId === account.id;
                  return (
                    <div
                      key={account.id}
                      className="pt-3.5 pb-3 px-3.5 border border-[#30363d] bg-[#000000]/60 space-y-3 group hover:border-[#00ff00]/60 transition-colors"
                    >
                      {/* Top Row: User name, Country, Status Badge & Balance */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[#00ff00] font-bold text-xs">&gt;</span>
                            <h4 className="font-extrabold text-sm text-white">
                              {account.prenom} {account.nom}
                            </h4>
                            {account.isBlocked || account.status.toLowerCase().includes('bloqué') ? (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 bg-red-950/80 text-red-400 border border-red-500 uppercase font-mono">
                                🔴 BLOQUÉ
                              </span>
                            ) : (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 bg-[#00ff00]/15 text-[#00ff00] border border-[#00ff00]/50 uppercase font-mono">
                                🟢 ACTIF
                              </span>
                            )}
                            {account.bankName && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 bg-[#0d1117] text-cyan-300 border border-[#30363d]">
                                {account.bankName}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-300 mt-1">
                            Email: <strong className="text-white font-mono">{account.emailAlerte || 'N/A'}</strong>
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            Pays: {account.pays} · Ville: {account.ville} · Tél: {account.telephone}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className={`text-sm font-extrabold font-mono tabular-nums ${account.soldeInitial > 0 ? 'text-[#00ff00]' : 'text-slate-400'}`}>
                            {account.soldeInitial.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}{' '}
                            <span className="text-xs text-slate-300">{account.devise}</span>
                          </span>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                            {account.dateCreation}
                          </p>
                        </div>
                      </div>

                      {/* Active Connection Token */}
                      <div className="flex items-center justify-between text-[11px] bg-[#0d1117] px-2.5 py-1 border border-[#21262d] font-mono text-slate-400">
                        <span className="text-slate-500">TOKEN:</span>
                        <span className="text-[#00ff00] font-bold">{account.token}</span>
                      </div>

                      {/* Generated Tracking Link Box with Functional "Copy Link" Button */}
                      <div className="p-2.5 bg-[#0d1117] border border-[#30363d] space-y-2">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-[#00ff00]">
                            ACCÈS SÉCURISÉ CLIENT :
                          </span>
                          <span className="text-slate-500 font-mono">
                            HASH_SHA256
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex-1 min-w-[180px] bg-[#000000] px-2.5 py-1.5 border border-[#30363d] text-xs font-mono text-slate-300 truncate select-all">
                            {account.trackingUrl}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyLink(account.trackingUrl, account.id)}
                            className={`px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer border ${
                              isCopied
                                ? 'bg-[#00ff00] text-black border-[#00ff00]'
                                : 'bg-[#0d1117] hover:bg-[#00ff00] hover:text-black text-[#00ff00] border-[#00ff00]/60'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>COPIÉ</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copier le lien</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setPreviewAccount(account)}
                            className="px-3 py-1.5 text-xs font-extrabold bg-[#00ff00]/15 hover:bg-[#00ff00] text-[#00ff00] hover:text-black border border-[#00ff00] flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
                            title="Aperçu Visuel en Direct (Live Client Preview)"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>👁️ Aperçu Visuel en Direct</span>
                          </button>
                        </div>
                      </div>

                      {/* Latest Transaction Log Feed Item */}
                      {account.transactions && account.transactions.length > 0 && (
                        <div className="p-2 bg-[#000000] border border-[#21262d] text-[11px] space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span className="text-[#00ff00] font-bold">DERNIÈRE ÉCRITURE BANCAIRE :</span>
                            <span>{account.transactions[0].date}</span>
                          </div>
                          <div className="text-slate-300 font-bold flex items-center gap-1.5">
                            <span className="text-[#00ff00]">✔</span>
                            <span>{account.transactions[0].description}</span>
                          </div>
                        </div>
                      )}

                      {/* Bottom action bar */}
                      <div className="flex items-center justify-between pt-1 text-xs">
                        <div className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#00ff00]" />
                          <span className="truncate max-w-[200px]">{account.derniereActivite || 'Prêt'}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setPreviewAccount(account)}
                            className="px-2 py-1 text-xs font-bold text-[#00ff00] hover:bg-[#00ff00]/10 border border-[#00ff00]/40 flex items-center gap-1 transition-colors cursor-pointer"
                            title="Aperçu Visuel en Direct (Live Client Preview)"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Live Client Preview</span>
                          </button>

                          <button
                            onClick={() => deleteFlashAccount(account.id)}
                            className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Révoquer cet accès"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Client Preview Modal */}
      <ClientPreviewModal
        account={previewAccount}
        onClose={() => setPreviewAccount(null)}
        onCopyLink={(url) => {
          navigator.clipboard.writeText(url);
          addToast('success', 'CLI: COPIED', url);
        }}
      />
    </div>
  );
};
