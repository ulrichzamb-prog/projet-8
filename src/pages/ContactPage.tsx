import React from 'react';
import { Terminal, Send, CheckCircle2, Mail, Phone, MapPin } from 'lucide-react';

export default function ContactPage() {
  const [sent, setSent] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="space-y-8 font-mono text-slate-100 max-w-4xl mx-auto pb-16">
      <div className="bg-[#0d1117] border border-[#30363d] p-6 sm:p-8">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Support & Contact Technique</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Notre équipe d'ingénieurs et d'architectes répond à toutes vos demandes d'intégration sur mesure et de support VIP.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-2">
          <Mail className="w-5 h-5 text-[#00ff00]" />
          <h2 className="text-xs font-bold text-white uppercase">E-mail Support</h2>
          <p className="text-xs text-slate-400">support@paxwa.roblot</p>
        </div>

        <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-2">
          <Phone className="w-5 h-5 text-[#00ff00]" />
          <h2 className="text-xs font-bold text-white uppercase">Ligne Directe</h2>
          <p className="text-xs text-slate-400">+229 01 00 00 00</p>
        </div>

        <div className="bg-[#0d1117] border border-[#30363d] p-5 space-y-2">
          <MapPin className="w-5 h-5 text-[#00ff00]" />
          <h2 className="text-xs font-bold text-white uppercase">Serveur Central</h2>
          <p className="text-xs text-slate-400">Cotonou / Cloud Render</p>
        </div>
      </div>

      <div className="bg-[#0d1117] border border-[#30363d] p-6 sm:p-8">
        {sent ? (
          <div className="p-4 bg-[#00ff00]/10 border border-[#00ff00] text-[#00ff00] text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-bold">Message transmis avec succès !</p>
              <p className="text-slate-300">Un ticket de support a été ouvert dans le système.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-sm font-extrabold text-white mb-4">Envoyer un message au support</h2>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 font-bold uppercase">Votre E-mail</label>
              <input type="email" required className="w-full h-10 px-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none" placeholder="nom@entreprise.com" />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 font-bold uppercase">Message</label>
              <textarea rows={4} required className="w-full p-3 bg-[#000000] border border-[#30363d] text-xs text-white focus:border-[#00ff00] focus:outline-none" placeholder="Décrivez votre besoin technique..." />
            </div>

            <button type="submit" className="px-6 py-3 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer">
              <Send className="w-4 h-4" />
              <span>Transmettre la requête</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
