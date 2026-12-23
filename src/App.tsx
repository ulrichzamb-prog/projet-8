import React, { useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { SupabaseProvider, useSupabase } from './context/SupabaseSimContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ToastContainer } from './components/Toast';
import { TerminalLoginScreen } from './components/TerminalLoginScreen';
import { ErrorBoundary } from './components/ErrorBoundary';

// Pages principales & vues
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
        </div>
      )}
    </header>
  );
};

const DashboardLayout: React.FC = () => {
  const { currentPage, isAuthenticated } = useSupabase();
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);

  if (!isAuthenticated) {
    return <TerminalLoginScreen />;
  }

  const renderCurrentView = () => {
    switch (currentPage) {
      case 'achat-credit':
        return <AchatCreditView />;
      case 'boite-a-outils':
        return <BoiteAOutilsView />;
      case 'tool-flash-compte-v2':
        return <FlashCompteProV2View />;
      case 'tool-sms-pro':
        return <SmsProView />;
      case 'tool-mail-flash-pro':
        return <MailFlashProView />;
      case 'tool-mail-pro-prive':
        return <MailProPriveView />;
      case 'tool-flash-compte-v1':
        return <FlashCompteV1View />;
      case 'tool-code-coupon':
        return <CodeCouponView />;
      case 'tool-verify-iban':
        return <VerifyIbanView />;
      case 'tool-verify-email':
        return <VerifyEmailView />;
      case 'tool-verify-phone':
        return <VerifyPhoneView />;
      case 'tool-mail-extractor':
        return <MailExtractorView />;
      case 'tool-verify-website':
        return <WebsiteVerifierView />;
      case 'tool-url-shortener':
        return <UrlShortenerView />;
      case 'tool-crypto-usdt':
        return <CryptoUsdtView />;
      case 'tool-emailing-masse':
        return <EmailingMasseView />;
      case 'tool-virtual-numbers':
        return <VirtualNumbersView />;
      case 'tool-virtual-cards':
        return <VirtualCardsView />;
      case 'tarifs-flexibles':
        return <TarifsFlexiblesView />;
      case 'notifications':
        return <NotificationsView />;
      case 'mon-compte':
        return <MonCompteView />;
      case 'p-affiliation':
        return <AffiliationView />;
      default:
        return <AchatCreditView />;
    }
  };

  return (
    <div className="flex flex-1 min-h-[calc(100vh-60px)]">
      <Sidebar mobileOpen={mobileSidebarOpen} setMobileOpen={setMobileSidebarOpen} />
      <div className="lg:pl-72 flex flex-col flex-1 min-w-0 bg-[#000000]">
        <Header onToggleMobile={() => setMobileSidebarOpen((prev) => !prev)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderCurrentView()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <SupabaseProvider>
        <div className="min-h-screen bg-[#000000] text-slate-100 flex flex-col font-mono selection:bg-[#00ff00] selection:text-black">
          <TopNavBar />
          <div className="flex-1 flex flex-col">
            <Routes>
              <Route path="/" element={<div className="p-4 sm:p-8"><HomePage /></div>} />
              <Route path="/tableau-de-bord" element={<DashboardLayout />} />
              <Route path="/fonctionnalites" element={<div className="p-4 sm:p-8"><FeaturesPage /></div>} />
              <Route path="/contact" element={<div className="p-4 sm:p-8"><ContactPage /></div>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <footer className="py-3 px-6 border-t border-[#30363d] bg-[#0d1117] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#00ff00] animate-ping" />
              <span className="text-[#00ff00]">PAXWA.roblot // TTY1 // ROOT_AUTH</span>
            </div>
            <div>
              <span>SYSTEM_STATUS: <strong className="text-white">OPERATIONAL</strong></span>
              <span className="mx-2 text-[#30363d]">|</span>
              <span>TOKEN_LEDGER: <strong className="text-[#00ff00]">jt tokn</strong></span>
            </div>
          </footer>
          <ToastContainer />
        </div>
      </SupabaseProvider>
    </ErrorBoundary>
  );
}
