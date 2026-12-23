export type PageId =
  | 'achat-credit'
  | 'boite-a-outils'
  | 'tool-flash-compte-v2'
  | 'tool-sms-pro'
  | 'tool-mail-flash-pro'
  | 'tool-mail-pro-prive'
  | 'tool-flash-compte-v1'
  | 'tool-code-coupon'
  | 'tool-verify-iban'
  | 'tool-verify-email'
  | 'tool-verify-phone'
  | 'tool-mail-extractor'
  | 'tool-verify-website'
  | 'tool-url-shortener'
  | 'tool-crypto-usdt'
  | 'tool-emailing-masse'
  | 'tool-virtual-numbers'
  | 'tool-virtual-cards'
  | 'tarifs-flexibles'
  | 'notifications'
  | 'mon-compte'
  | 'p-affiliation';

export interface UserProfile {
  id: string;
  refId: string;
  email: string;
  nom: string;
  prenom: string;
  role: string;
  credits: number;
  telephone: string;
  dateInscription: string;
}

export interface CreditPack {
  id: string;
  priceXOF: number;
  displayPrice: string;
  credits: number;
  displayCredits: string;
  popular?: boolean;
  bonus?: string;
}

export interface RechargeTransaction {
  id: string;
  amountXOF: number;
  creditsAdded: number;
  paymentMethod: string;
  dateStr: string;
  timestamp: string;
  status: 'Approuvé' | 'En attente' | 'Échoué';
  reference: string;
  rawDescription: string;
}

export type FlashAccountActionType =
  | 'incoming'
  | 'outgoing'
  | 'security'
  | 'block-fee'
  | 'block-kyc'
  | 'block-suspicious'
  | 'unblock';

export interface FlashTransaction {
  id: string;
  type: 'incoming' | 'outgoing' | 'security' | 'block' | 'unblock';
  amount: number;
  emitter?: string;
  description: string;
  date: string;
  status: 'Approuvé' | 'Exécuté' | 'Alerte transmise' | 'Compte bloqué' | 'Accès rétabli';
}

export interface FlashClientAccount {
  id: string;
  token: string;
  bankName?: string;
  nom: string;
  prenom: string;
  pays: string;
  ville: string;
  adresse: string;
  telephone: string;
  langue: string;
  soldeInitial: number;
  devise: string;
  emailAlerte: string;
  alerteActive: boolean;
  dateCreation: string;
  trackingUrl: string;
  status: 'Actif / Connecté' | 'Bloqué' | 'Expiré' | 'En attente' | 'Connecté' | 'Actif' | string;
  isBlocked?: boolean;
  blockType?: string;
  blockReason?: string;
  unlockFee?: string;
  derniereActivite?: string;
  transactions?: FlashTransaction[];
}

export interface ToolItem {
  id: string;
  title: string;
  category: 'paid' | 'free' | 'locked';
  description: string;
  badge?: string;
  costCredits?: number;
  iconName: string;
  color: string;
  statusText?: string;
  isAvailable: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'credit' | 'tool' | 'account' | 'security';
  isRead: boolean;
}
