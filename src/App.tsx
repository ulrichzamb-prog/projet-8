import React, { useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { SupabaseProvider, useSupabase } from './context/SupabaseSimContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ToastContainer } from './components/Toast';
import { TerminalLoginScreen } from './components/TerminalLoginScreen';
import { ErrorBoundary } from './components/ErrorBoundary';

// Pages principales & vues SaaS
import { AchatCreditView } from './pages/AchatCreditView';
import { BoiteAOutilsView } from './pages/BoiteAOutilsView';
import { FlashCompteProV2View } from './pages/FlashCompteProV2View';
import { SmsProView } from './pages/tools/SmsProView';
import { MailFlashProView } from './pages/tools/MailFlashProView';
import { MailProPriveView } from './pages/tools/MailProPriveView';
import { FlashCompteV1View } from './pages/tools/FlashCompteV1View';
import { CodeCouponView } from './pages/tools/CodeCouponView';
import { VerifyIbanView } from './pages/tools/VerifyIbanView';
import { VerifyEmailView } from './pages/tools/VerifyEmailView';
import { VerifyPhoneView } from './pages/tools/VerifyPhoneView';
import { MailExtractorView } from './pages/tools/MailExtractorView';
import { WebsiteVerifierView } from './pages/tools/WebsiteVerifierView';
import { UrlShortenerView } from './pages/tools/UrlShortenerView';
import { CryptoUsdtView } from './pages/tools/CryptoUsdtView';
import { EmailingMasseView } from './pages/tools/EmailingMasseView';
import { VirtualNumbersView } from './pages/tools/VirtualNumbersView';
import { VirtualCardsView } from './pages/tools/VirtualCardsView';
import { TarifsFlexiblesView } from './pages/TarifsFlexiblesView';
import { NotificationsView } from './pages/NotificationsView';
import MonCompteView from './pages/MonCompteView';
import { AffiliationView } from './pages/AffiliationView';
import FeaturesPage from './pages/FeaturesPage';
import ContactPage from './pages/ContactPage';
import HomePage from './pages/HomePage';

import { Terminal, Menu, X, Coins, Sparkles, Shield, ChevronRight } from 'lucide-react';

const TopNavBar: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-[#0d1117] border-b border-[#30363d] px-4 sm:px-8 py-3 font-mono">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo / Brand */}
        <Link to="/" className="flex items-center gap-2 text-white font-extrabold text-sm tracking-tight group">
          <div className="w-8 h-8 bg-[#000000] border-2 border-[#00ff00] text-[#00ff00] flex items-center justify-center font-bold text-xs shadow-[0_0_10px_rgba(0,255,0,0.3)]">
            PR
          </div>
          <span className="group-hover:text-[#00ff00] transition-colors">PAXWA.roblot</span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-bold">
          <Link
            to="/"
            className={`transition-colors py-1 px-2 ${isActive('/') ? 'text-[#00ff00] border-b-2 border-[#00ff00]' : 'text-slate-300 hover:text-white'}`}
          >
            Accueil
          </Link>
          <Link
            to="/tableau-de-bord"
            className={`transition-colors py-1 px-2 ${isActive('/tableau-de-bord') ? 'text-[#00ff00] border-b-2 border-[#00ff00]' : 'text-slate-300 hover:text-white'}`}
          >
            Tableau de Bord
          </Link>
          <Link
            to="/fonctionnalites"
            className={`transition-colors py-1 px-2 ${isActive('/fonctionnalites') ? 'text-[#00ff00] border-b-2 border-[#00ff00]' : 'text-slate-300 hover:text-white'}`}
          >
            Fonctionnalités
          </Link>
          <Link
            to="/contact"
            className={`transition-colors py-1 px-2 ${isActive('/contact') ? 'text-[#00ff00] border-b-2 border-[#00ff00]' : 'text-slate-300 hover:text-white'}`}
          >
            Contact & Support
          </Link>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/tableau-de-bord"
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,255,0,0.3)]"
          >
            <span>Console OS</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 text-slate-300 hover:text-[#00ff00] bg-[#000000] border border-[#30363d]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-[#30363d] space-y-2 text-xs font-bold">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 text-slate-300 hover:bg-[#000000] hover:text-[#00ff00]"
          >
            Accueil
          </Link>
          <Link
            to="/tableau-de-bord"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 text-slate-300 hover:bg-[#000000] hover:text-[#00ff00]"
          >
            Tableau de Bord
          </Link>
          <Link
            to="/fonctionnalites"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 text-slate-300 hover:bg-[#000000] hover:text-[#00ff00]"
          >
            Fonctionnalités
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 text-slate-300 hover:bg-[#000000] hover:text-[#00ff00]"
          >
            Contact & Support
          </Link>
          <div className="pt-2">
            <Link
              to="/tableau-de-bord"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2 bg-[#00ff00] text-black font-extrabold flex items-center justify-center gap-1"
            >
              <span>Console OS</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

const DashboardLayout: React.FC = () => {
  const { isLocked, currentPage, setSidebarMobileOpen } = useSupabase();

  if (isLocked) {
    return <TerminalLoginScreen />;
  }

  return (
    <div className="flex h-screen bg-[#000000] text-slate-100 overflow-hidden font-mono selection:bg-[#00ff00] selection:text-black">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header onToggleMobile={() => setSidebarMobileOpen((prev: boolean) => !prev)} />

        <main className="flex-1 overflow-y-auto bg-[#000000] p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {currentPage === 'achat-credit' && <AchatCreditView />}
            {currentPage === 'boite-a-outils' && <BoiteAOutilsView />}
            {currentPage === 'tool-flash-compte-v2' && <FlashCompteProV2View />}
            {currentPage === 'tool-sms-pro' && <SmsProView />}
            {currentPage === 'tool-mail-flash-pro' && <MailFlashProView />}
            {currentPage === 'tool-mail-pro-prive' && <MailProPriveView />}
            {currentPage === 'tool-flash-compte-v1' && <FlashCompteV1View />}
            {currentPage === 'tool-code-coupon' && <CodeCouponView />}
            {currentPage === 'tool-verify-iban' && <VerifyIbanView />}
            {currentPage === 'tool-verify-email' && <VerifyEmailView />}
            {currentPage === 'tool-verify-phone' && <VerifyPhoneView />}
            {currentPage === 'tool-mail-extractor' && <MailExtractorView />}
            {currentPage === 'tool-verify-website' && <WebsiteVerifierView />}
            {currentPage === 'tool-url-shortener' && <UrlShortenerView />}
            {currentPage === 'tool-crypto-usdt' && <CryptoUsdtView />}
            {currentPage === 'tool-emailing-masse' && <EmailingMasseView />}
            {currentPage === 'tool-virtual-numbers' && <VirtualNumbersView />}
            {currentPage === 'tool-virtual-cards' && <VirtualCardsView />}
            {currentPage === 'tarifs-flexibles' && <TarifsFlexiblesView />}
            {currentPage === 'notifications' && <NotificationsView />}
            {currentPage === 'mon-compte' && <MonCompteView />}
            {currentPage === 'p-affiliation' && <AffiliationView />}
          </div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};

export const AppContent: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#000000] text-slate-100 flex flex-col font-mono selection:bg-[#00ff00] selection:text-black">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tableau-de-bord/*" element={<DashboardLayout />} />
        <Route path="/fonctionnalites" element={<FeaturesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <SupabaseProvider>
        <AppContent />
      </SupabaseProvider>
    </ErrorBoundary>
  );
}
