import React, { useState } from 'react';
import { useSupabase } from '../context/SupabaseSimContext';
import { Terminal, Lock, ShieldCheck, ArrowRight, User, KeyRound } from 'lucide-react';

export const TerminalLoginScreen: React.FC = () => {
  const { user, login } = useSupabase();
  const [identifier, setIdentifier] = useState<string>(user.email);
  const [password, setPassword] = useState<string>('••••••••••••••••');
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setTimeout(() => {
      setIsAuthenticating(false);
      login();
    }, 450);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-slate-100 font-mono flex items-center justify-center p-4 relative overflow-hidden selection:bg-[#00ff00] selection:text-black">
      {/* Subtle matrix grid backdrop */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #00ff00 1px, transparent 1px), linear-gradient(to bottom, #00ff00 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative z-10 max-w-md w-full bg-[#0d1117] border-2 border-[#00ff00] shadow-[0_0_40px_rgba(0,255,0,0.2)]">
        {/* Terminal Top Bar */}
        <div className="px-4 py-3 bg-[#000000] border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#00ff00]" />
            <span className="text-xs font-extrabold text-[#00ff00] tracking-wider uppercase">
              TTY1 // LOCK_SCREEN
            </span>
          </div>
          <span className="px-2 py-0.5 bg-red-950/80 border border-red-500/60 text-red-400 text-[10px] font-bold uppercase">
            SESSION_LOCKED
          </span>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#000000] border-2 border-[#00ff00] text-[#00ff00] flex items-center justify-center font-extrabold text-base shadow-[0_0_12px_rgba(0,255,0,0.3)]">
              PR
            </div>
            <div>
              <h1 className="text-base font-extrabold text-white tracking-tight">
                PAXWA.roblot OS v2.4
              </h1>
              <p className="text-xs text-[#00ff00] font-bold">
                Authentication Required
              </p>
            </div>
          </div>

          <div className="p-3 bg-[#000000] border border-[#30363d] text-[11px] text-slate-400 space-y-1">
            <div>&gt; Kernel: Linux paxwa-core 6.8.0-sec #1 SMP</div>
            <div>&gt; Ref ID: <span className="text-white font-bold">{user.refId}</span></div>
            <div>&gt; Demo credentials pre-filled for instant access.</div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#00ff00]" />
                <span>Identifiant / E-mail</span>
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#00ff00]" />
                <span>Clé d’accès / Mot de passe</span>
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-[#00ff00] focus:border-[#00ff00] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full py-3 bg-[#00ff00] hover:bg-[#00dd00] disabled:opacity-70 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,255,0,0.35)] cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isAuthenticating ? 'AUTHENTICATING_TOKEN...' : 'Se reconnecter au Terminal'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-[#21262d] flex items-center justify-between text-[10px] text-slate-500">
            <span className="flex items-center gap-1 text-[#00ff00]">
              <ShieldCheck className="w-3.5 h-3.5" />
              TLS 1.3 ENCRYPTED
            </span>
            <span>PAXWA.roblot // TTY1</span>
          </div>
        </div>
      </div>
    </div>
  );
};
