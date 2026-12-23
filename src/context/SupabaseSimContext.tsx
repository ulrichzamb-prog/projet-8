import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  CreditPack,
  RechargeTransaction,
  FlashClientAccount,
  FlashTransaction,
  FlashAccountActionType,
  AppNotification,
  PageId,
} from '../types';

interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
}

interface SupabaseContextType {
  user: UserProfile;
  currentPage: PageId;
  setCurrentPage: (page: PageId) => void;
  rechargeHistory: RechargeTransaction[];
  flashAccounts: FlashClientAccount[];
  notifications: AppNotification[];
  creditPacks: CreditPack[];
  toasts: ToastMessage[];
  addToast: (type: 'success' | 'info' | 'warning' | 'error', title: string, message?: string) => void;
  removeToast: (id: string) => void;
  buyCreditPack: (packId: string, paymentMethod: string, phone: string, customPack?: CreditPack) => Promise<boolean>;
  createFlashAccount: (data: Omit<FlashClientAccount, 'id' | 'token' | 'dateCreation' | 'trackingUrl' | 'status'>) => Promise<FlashClientAccount | null>;
  updateClientAccount: (
    accountId: string,
    actionType: FlashAccountActionType,
    details: {
      amount?: number;
      emitter?: string;
      date?: string;
      notifyEmail?: boolean;
      blockReason?: string;
      unlockFee?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  deleteFlashAccount: (id: string) => void;
  deductTokens: (cost: number, toolTitle: string, detailMessage: string) => { success: boolean; error?: string };
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  resetDemoData: () => void;
  updateUserProfile: (data: Partial<UserProfile>) => void;
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
}

const DEFAULT_USER: UserProfile = {
  id: 'usr_c6fe73_9941',
  refId: 'C6FE73',
  email: 'client.c6fe73@paxwa.roblot',
  nom: 'Traoré',
  prenom: 'Ibrahim',
  role: 'Membre Pro Vérifié',
  credits: 8000,
  telephone: '+225 07 48 92 11 05',
  dateInscription: '15/01/2026',
};

const CREDIT_PACKS: CreditPack[] = [
  {
    id: 'pack-5000',
    priceXOF: 5000,
    displayPrice: '5 000 F CFA',
    credits: 12000,
    displayCredits: '+ 12 000 jt tokn',
    popular: true,
    bonus: '+2 000 jt tokn bonus',
  },
  {
    id: 'pack-10000',
    priceXOF: 10000,
    displayPrice: '10 000 F CFA',
    credits: 30000,
    displayCredits: '+ 30 000 jt tokn',
    bonus: '+10 000 jt tokn bonus',
  },
  {
    id: 'pack-25000',
    priceXOF: 25000,
    displayPrice: '25 000 F CFA',
    credits: 85000,
    displayCredits: '+ 85 000 jt tokn',
    bonus: 'Pack Élite (+35 000 bonus)',
  },
];

const INITIAL_HISTORY: RechargeTransaction[] = [
  {
    id: 'tx-01',
    amountXOF: 5000,
    creditsAdded: 12000,
    paymentMethod: 'momo',
    dateStr: '05/10/2026 à 08:05 UTC',
    timestamp: '2026-10-05T08:05:00Z',
    status: 'Approuvé',
    reference: 'MOMO-749281-CI',
    rawDescription: "Achat d'un pack de 5000 F CFA (12000 jt tokn ajoutés) validé par -momo- le 05/10/2026 à 08:05 UTC",
  },
  {
    id: 'tx-03',
    amountXOF: 10000,
    creditsAdded: 30000,
    paymentMethod: 'orange',
    dateStr: '28/09/2026 à 19:40 UTC',
    timestamp: '2026-09-28T19:40:00Z',
    status: 'Approuvé',
    reference: 'OM-992104-CI',
    rawDescription: "Achat d'un pack de 10000 F CFA (30000 jt tokn ajoutés) validé par -orange- le 28/09/2026 à 19:40 UTC",
  },
  {
    id: 'tx-04',
    amountXOF: 25000,
    creditsAdded: 85000,
    paymentMethod: 'momo',
    dateStr: '18/09/2026 à 11:15 UTC',
    timestamp: '2026-09-18T11:15:00Z',
    status: 'Approuvé',
    reference: 'MOMO-102948-CM',
    rawDescription: "Achat d'un pack de 25000 F CFA (85000 jt tokn ajoutés) validé par -momo- le 18/09/2026 à 11:15 UTC",
  },
  {
    id: 'tx-05',
    amountXOF: 5000,
    creditsAdded: 12000,
    paymentMethod: 'wave',
    dateStr: '10/09/2026 à 16:30 UTC',
    timestamp: '2026-09-10T16:30:00Z',
    status: 'Approuvé',
    reference: 'WAVE-583019-CI',
    rawDescription: "Achat d'un pack de 5000 F CFA (12000 jt tokn ajoutés) validé par -wave- le 10/09/2026 à 16:30 UTC",
  },
];

const INITIAL_FLASH_ACCOUNTS: FlashClientAccount[] = [
  {
    id: 'fa-salimata',
    token: 'tk_live_st88a1f',
    nom: 'traore',
    prenom: 'salimata',
    pays: "Côte d'Ivoire",
    ville: 'Abidjan',
    adresse: 'Cocody Angré, Rue L14',
    telephone: '+225 0707123456',
    langue: 'Français',
    soldeInitial: 150000.0,
    devise: 'F CFA',
    emailAlerte: 'adjasalitraore222@gmail.com',
    alerteActive: true,
    dateCreation: '05/10/2026 à 07:11:42 UTC',
    trackingUrl: 'https://paxwa.roblot.net/secure-login/st-88a1f',
    status: 'Actif / Connecté',
    derniereActivite: 'Session active',
    transactions: [
      {
        id: 'tx-s1',
        type: 'incoming',
        amount: 150000,
        emitter: 'VANTEX GLOBAL',
        description: 'Virement entrant de +150 000 F CFA reçu de VANTEX GLOBAL',
        date: '05/10/2026 à 07:11:42 UTC',
        status: 'Approuvé',
      },
    ],
  },
  {
    id: 'fa-amadou',
    token: 'tk_live_ad44b2c',
    nom: 'Diallo',
    prenom: 'Amadou',
    pays: 'Sénégal',
    ville: 'Dakar',
    adresse: 'Plateau, Av. Pompidou',
    telephone: '+221 771234567',
    langue: 'Français',
    soldeInitial: 0.0,
    devise: 'F CFA',
    emailAlerte: 'amad.diallo@outlook.com',
    alerteActive: false,
    dateCreation: '04/10/2026 à 14:22:10 UTC',
    trackingUrl: 'https://paxwa.roblot.net/secure-login/ad-44b2c',
    status: 'Expiré',
    derniereActivite: 'Session expirée',
    transactions: [],
  },
];

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'jt tokn rechargés avec succès',
    message: '+12 000 jt tokn ajoutés via Mobile Money (MoMo). Référence: MOMO-749281-CI',
    timestamp: '05/10/2026 à 08:05 UTC',
    type: 'credit',
    isRead: false,
  },
  {
    id: 'notif-2',
    title: 'Nouveau Flash Compte Pro v2 actif',
    message: 'Le client Armel Kouassi a ouvert sa session via le lien sécurisé PAXWA.',
    timestamp: '14/10/2026 à 18:38 UTC',
    type: 'tool',
    isRead: false,
  },
  {
    id: 'notif-3',
    title: 'Mise à jour Boîte à outils PAXWA.roblot',
    message: 'La version Flash Compte Pro v2 et E-mailing en masse sont désormais disponibles !',
    timestamp: '01/10/2026 à 10:00 UTC',
    type: 'security',
    isRead: true,
  },
];

const SupabaseContext = createContext<SupabaseContextType | null>(null);

export const SupabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageId>('achat-credit');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  // LocalStorage-backed state with initial fallback (8 000 jt tokn = 4 000 F CFA)
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const v = localStorage.getItem('paxwa_v4_migrated_credits');
      const saved = localStorage.getItem('kitscms_user');
      if (saved && v === 'true') {
        const parsed = JSON.parse(saved);
        if (typeof parsed.credits !== 'number' || isNaN(parsed.credits) || parsed.credits < 8000) {
          parsed.credits = 8000;
        }
        return parsed;
      }
      localStorage.setItem('paxwa_v4_migrated_credits', 'true');
      localStorage.setItem('kitscms_user', JSON.stringify(DEFAULT_USER));
      return DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  });

  const [rechargeHistory, setRechargeHistory] = useState<RechargeTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('kitscms_history');
      if (saved) {
        return JSON.parse(saved);
      }
      localStorage.setItem('kitscms_history', JSON.stringify(INITIAL_HISTORY));
      return INITIAL_HISTORY;
    } catch {
      return INITIAL_HISTORY;
    }
  });

  const [flashAccounts, setFlashAccounts] = useState<FlashClientAccount[]>(() => {
    try {
      const v = localStorage.getItem('paxwa_v4_flash_migrated');
      const saved = localStorage.getItem('kitscms_flash_accounts');
      if (saved && v === 'true') {
        return JSON.parse(saved);
      }
      localStorage.setItem('paxwa_v4_flash_migrated', 'true');
      localStorage.setItem('kitscms_flash_accounts', JSON.stringify(INITIAL_FLASH_ACCOUNTS));
      return INITIAL_FLASH_ACCOUNTS;
    } catch {
      return INITIAL_FLASH_ACCOUNTS;
    }
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('kitscms_notifications');
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem('kitscms_user', JSON.stringify(user));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('kitscms_history', JSON.stringify(rechargeHistory));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [rechargeHistory]);

  useEffect(() => {
    try {
      localStorage.setItem('kitscms_flash_accounts', JSON.stringify(flashAccounts));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [flashAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem('kitscms_notifications', JSON.stringify(notifications));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }
  }, [notifications]);

  const addToast = (type: 'success' | 'info' | 'warning' | 'error', title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const updateUserProfile = (data: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...data }));
    addToast('success', 'Profil mis à jour', 'Vos informations ont été enregistrées.');
  };

  const buyCreditPack = async (packId: string, paymentMethodOrValidator: string, phone: string, customPack?: CreditPack): Promise<boolean> => {
    const pack = customPack || CREDIT_PACKS.find((p) => p.id === packId);
    if (!pack) {
      addToast('error', 'Erreur de sélection', 'Le pack sélectionné est introuvable.');
      return false;
    }

    // Strictly enforce minimum 5 000 F CFA rule
    if (pack.priceXOF < 5000) {
      addToast('error', 'CRITICAL ERROR', 'Le montant minimum de recharge est de 5 000 F CFA.');
      return false;
    }

    // Generate formatted date
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getUTCHours()).padStart(2, '0');
    const minutes = String(now.getUTCMinutes()).padStart(2, '0');
    const dateStr = `${day}/${month}/${year} à ${hours}:${minutes} UTC`;

    // Standardize validator tag (e.g. -momo-, -orange-, -wave-, -moov-)
    let validatorTag = '-momo-';
    let cleanMethod = 'momo';

    const lower = paymentMethodOrValidator.toLowerCase();
    if (lower.includes('orange')) {
      validatorTag = '-orange-';
      cleanMethod = 'orange';
    } else if (lower.includes('wave')) {
      validatorTag = '-wave-';
      cleanMethod = 'wave';
    } else if (lower.includes('moov')) {
      validatorTag = '-moov-';
      cleanMethod = 'moov';
    } else {
      validatorTag = '-momo-';
      cleanMethod = 'momo';
    }

    const refNumber = `${cleanMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const newTx: RechargeTransaction = {
      id: `tx-${Date.now()}`,
      amountXOF: pack.priceXOF,
      creditsAdded: pack.credits,
      paymentMethod: cleanMethod,
      dateStr,
      timestamp: now.toISOString(),
      status: 'Approuvé',
      reference: refNumber,
      rawDescription: `Achat d'un pack de ${pack.priceXOF} F CFA (${pack.credits} jt tokn ajoutés) validé par ${validatorTag} le ${dateStr}`,
    };

    // Update state (add credits and prepend history)
    const updatedCredits = user.credits + pack.credits;
    const updatedUser = { ...user, credits: updatedCredits };
    const updatedHistory = [newTx, ...rechargeHistory];

    setUser(updatedUser);
    setRechargeHistory(updatedHistory);

    // Save to LocalStorage immediately
    try {
      localStorage.setItem('kitscms_user', JSON.stringify(updatedUser));
      localStorage.setItem('kitscms_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }

    // Add notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Recharge validée avec succès',
      message: `+${pack.credits.toLocaleString('fr-FR')} jt tokn crédités sur votre compte (${pack.displayPrice}).`,
      timestamp: dateStr,
      type: 'credit',
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    addToast(
      'success',
      'Paiement validé !',
      `+${pack.credits.toLocaleString('fr-FR')} jt tokn ont été ajoutés à votre solde.`
    );

    return true;
  };

  const createFlashAccount = async (
    data: Omit<FlashClientAccount, 'id' | 'token' | 'dateCreation' | 'trackingUrl' | 'status'>
  ): Promise<FlashClientAccount | null> => {
    const COST = 2500;

    if (user.credits < COST) {
      addToast(
        'error',
        'jt tokn insuffisants',
        'jt tokn insuffisants. Veuillez recharger votre compte.'
      );
      return null;
    }

    // Deduct 2500 jt tokn
    const updatedCredits = user.credits - COST;
    const updatedUser = { ...user, credits: updatedCredits };
    setUser(updatedUser);

    const randomId = Math.random().toString(36).substring(2, 7);
    const fullToken = `tk_live_${randomId}`;
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getUTCHours()).padStart(2, '0');
    const minutes = String(now.getUTCMinutes()).padStart(2, '0');
    const dateCreation = `${day}/${month}/${year} à ${hours}:${minutes} UTC`;

    // Format requested: https://paxwa.roblot.net/secure-login/[random_id]
    const trackingUrl = `https://paxwa.roblot.net/secure-login/${randomId}`;

    const newAccount: FlashClientAccount = {
      ...data,
      id: `fa-${Date.now()}`,
      token: fullToken,
      dateCreation,
      trackingUrl,
      status: 'En attente',
      derniereActivite: 'Créé à l’instant',
    };

    const updatedFlashAccounts = [newAccount, ...flashAccounts];
    setFlashAccounts(updatedFlashAccounts);

    // Save to LocalStorage immediately
    try {
      localStorage.setItem('kitscms_user', JSON.stringify(updatedUser));
      localStorage.setItem('kitscms_flash_accounts', JSON.stringify(updatedFlashAccounts));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }

    // Add notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Flash Compte Pro v2 généré',
      message: `Accès créé pour ${data.prenom} ${data.nom} (${data.soldeInitial.toLocaleString()} ${data.devise}). Coût: 2 500 jt tokn.`,
      timestamp: dateCreation,
      type: 'tool',
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    addToast(
      'success',
      'Flash Compte Pro v2 créé !',
      `Le lien d'accès a été généré avec succès. 2 500 jt tokn débités.`
    );

    return newAccount;
  };

  const updateClientAccount = async (
    accountId: string,
    actionType: FlashAccountActionType,
    details: {
      amount?: number;
      emitter?: string;
      date?: string;
      notifyEmail?: boolean;
      blockReason?: string;
      unlockFee?: string;
    }
  ): Promise<{ success: boolean; error?: string }> => {
    const targetAccount = flashAccounts.find((a) => a.id === accountId);
    if (!targetAccount) {
      const err = 'ERROR: Target client access profile not found.';
      addToast('error', 'TERMINAL_ERROR', err);
      return { success: false, error: err };
    }

    // Cost logic
    let requiredCost = 78200;
    if (actionType === 'security') requiredCost = 1500;
    else if (actionType === 'block-fee') requiredCost = 15000;
    else if (actionType === 'block-kyc') requiredCost = 10000;
    else if (actionType === 'block-suspicious') requiredCost = 10000;
    else if (actionType === 'unblock') requiredCost = 5000;

    if (user.credits < requiredCost) {
      const errMsg = `ERROR: Solde insuffisant (${requiredCost.toLocaleString('fr-FR')} jt tokn requis).`;
      addToast('error', 'ERR_INSUFFICIENT_FUNDS', errMsg);
      return { success: false, error: errMsg };
    }

    // Deduct cost from balance
    const updatedCredits = user.credits - requiredCost;
    const updatedUser = { ...user, credits: updatedCredits };
    setUser(updatedUser);

    const now = new Date();
    const dateFormatted = details.date
      ? new Date(details.date).toLocaleString('fr-FR', { timeZone: 'UTC' }) + ' UTC'
      : `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} à ${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')} UTC`;

    let newBalance = targetAccount.soldeInitial;
    let desc = '';
    const transferAmount = details.amount || 10000;
    const emitterName = details.emitter || 'VANTEX';

    let nextIsBlocked = targetAccount.isBlocked ?? false;
    let nextStatus = targetAccount.status;
    let nextBlockType = targetAccount.blockType;
    let nextBlockReason = targetAccount.blockReason;
    let nextUnlockFee = targetAccount.unlockFee;
    let txType: FlashTransaction['type'] = 'security';
    let txStatus: FlashTransaction['status'] = 'Approuvé';

    if (actionType === 'incoming') {
      newBalance += transferAmount;
      desc = `Virement entrant de +${transferAmount.toLocaleString('fr-FR')} ${targetAccount.devise} reçu de ${emitterName}`;
      txType = 'incoming';
      txStatus = 'Approuvé';
    } else if (actionType === 'outgoing') {
      newBalance -= transferAmount;
      desc = `Virement sortant de -${transferAmount.toLocaleString('fr-FR')} ${targetAccount.devise} émis vers ${emitterName}`;
      txType = 'outgoing';
      txStatus = 'Approuvé';
    } else if (actionType === 'security') {
      desc = `Alerte de sécurité transmise au client (${targetAccount.emailAlerte || 'SMS/Mail'})`;
      txType = 'security';
      txStatus = 'Alerte transmise';
    } else if (
      actionType === 'block-fee' ||
      actionType === 'block-kyc' ||
      actionType === 'block-suspicious'
    ) {
      nextIsBlocked = true;
      nextStatus = 'Bloqué';
      nextBlockType = actionType;
      nextBlockReason =
        details.blockReason?.trim() ||
        'Conformité réglementaire : Compte temporairement restreint par le service sécurité.';
      nextUnlockFee = details.unlockFee?.trim() || '';
      const label =
        actionType === 'block-fee'
          ? 'Blocage (Frais de déblocage requis)'
          : actionType === 'block-kyc'
          ? 'Blocage (Vérification KYC)'
          : 'Suspension pour activité suspecte';
      desc = `${label}${nextUnlockFee ? ` · Frais: ${nextUnlockFee}` : ''}`;
      txType = 'block';
      txStatus = 'Compte bloqué';
    } else if (actionType === 'unblock') {
      nextIsBlocked = false;
      nextStatus = 'Actif / Connecté';
      nextBlockType = undefined;
      nextBlockReason = undefined;
      nextUnlockFee = undefined;
      desc = 'Compte débloqué et accès normal rétabli par le contrôle sécurité';
      txType = 'unblock';
      txStatus = 'Accès rétabli';
    }

    const newTx: FlashTransaction = {
      id: `tx-${Date.now()}`,
      type: txType,
      amount: transferAmount,
      emitter: actionType === 'incoming' || actionType === 'outgoing' ? emitterName : 'SÉCURITÉ',
      description: desc,
      date: dateFormatted,
      status: txStatus,
    };

    const updatedAccount: FlashClientAccount = {
      ...targetAccount,
      soldeInitial: newBalance,
      status: nextStatus,
      isBlocked: nextIsBlocked,
      blockType: nextBlockType,
      blockReason: nextBlockReason,
      unlockFee: nextUnlockFee,
      derniereActivite: `${desc} · ${dateFormatted}`,
      transactions: [newTx, ...(targetAccount.transactions || [])],
    };

    const updatedList = flashAccounts.map((a) => (a.id === accountId ? updatedAccount : a));
    setFlashAccounts(updatedList);

    // Save to LocalStorage immediately
    try {
      localStorage.setItem('kitscms_user', JSON.stringify(updatedUser));
      localStorage.setItem('kitscms_flash_accounts', JSON.stringify(updatedList));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }

    // Add notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Action exécutée sur accès client v2',
      message: `${desc} sur le compte de ${targetAccount.prenom} ${targetAccount.nom}. Coût: ${requiredCost.toLocaleString()} jt tokn.`,
      timestamp: dateFormatted,
      type: 'tool',
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    addToast(
      'success',
      'Action exécutée avec succès',
      `${desc}. ${requiredCost.toLocaleString()} jt tokn débités.`
    );

    return { success: true };
  };

  const deleteFlashAccount = (id: string) => {
    setFlashAccounts((prev) => prev.filter((a) => a.id !== id));
    addToast('info', 'Compte supprimé', 'L’accès flash a été révoqué avec succès.');
  };

  const deductTokens = (
    cost: number,
    toolTitle: string,
    detailMessage: string
  ): { success: boolean; error?: string } => {
    if (user.credits < cost) {
      const errMsg = `CRITICAL ERROR: Solde insuffisant (${user.credits.toLocaleString('fr-FR')} jt tokn disponible, ${cost.toLocaleString('fr-FR')} jt tokn requis). Veuillez recharger votre compte.`;
      addToast('error', 'ERR_INSUFFICIENT_JT_TOKN', errMsg);
      return { success: false, error: errMsg };
    }

    const updatedCredits = user.credits - cost;
    const updatedUser = { ...user, credits: updatedCredits };
    setUser(updatedUser);

    try {
      localStorage.setItem('kitscms_user', JSON.stringify(updatedUser));
    } catch (e) {
      console.warn('LocalStorage error', e);
    }

    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} à ${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')} UTC`;

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      title: `${toolTitle} exécuté (-${cost.toLocaleString('fr-FR')} jt tokn)`,
      message: detailMessage,
      timestamp: dateStr,
      type: 'tool',
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return { success: true };
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    addToast('info', 'Notifications lues', 'Toutes les notifications sont marquées comme lues.');
  };

  const login = () => {
    setIsAuthenticated(true);
    addToast('success', 'SESSION_UNLOCKED', `Authentification réussie pour ${user.prenom} ${user.nom} (${user.refId}).`);
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const resetDemoData = () => {
    setUser(DEFAULT_USER);
    setRechargeHistory(INITIAL_HISTORY);
    setFlashAccounts(INITIAL_FLASH_ACCOUNTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    const keysToClear = [
      'kitscms_user',
      'kitscms_history',
      'kitscms_flash_accounts',
      'kitscms_notifications',
      'paxwa_api_key',
      'paxwa_2fa_enabled',
      'paxwa_sms_pro_logs',
      'paxwa_mail_flash_logs',
      'paxwa_mail_prive_logs',
      'paxwa_flash_v1_accounts',
      'paxwa_coupon_campaigns',
      'paxwa_coupon_entries',
      'paxwa_iban_scans',
      'paxwa_email_checks',
      'paxwa_phone_lookups',
      'paxwa_mail_extractor_logs',
      'paxwa_short_urls',
      'paxwa_web_scans',
      'paxwa_email_campaigns',
      'paxwa_virtual_numbers',
      'paxwa_virtual_cards',
      'paxwa_usdt_orders',
    ];
    keysToClear.forEach((k) => localStorage.removeItem(k));
    localStorage.setItem('paxwa_v4_migrated_credits', 'true');
    localStorage.setItem('paxwa_v4_flash_migrated', 'true');
    addToast('info', 'RESET_COMPLETE', 'Toutes les données locales ont été réinitialisées.');
  };

  return (
    <SupabaseContext.Provider
      value={{
        user,
        currentPage,
        setCurrentPage,
        rechargeHistory,
        flashAccounts,
        notifications,
        creditPacks: CREDIT_PACKS,
        toasts,
        addToast,
        removeToast,
        buyCreditPack,
        createFlashAccount,
        updateClientAccount,
        deleteFlashAccount,
        deductTokens,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        resetDemoData,
        updateUserProfile,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </SupabaseContext.Provider>
  );
};

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};
