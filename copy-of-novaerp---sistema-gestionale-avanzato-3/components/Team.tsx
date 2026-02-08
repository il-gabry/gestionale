
import React, { useState } from 'react';
import { TeamMember } from '../types.ts';

interface TeamProps {
  members: TeamMember[];
  systemName: string;
  onInvite: (member: Omit<TeamMember, 'id' | 'status'>) => string;
  onRemove: (id: string) => void;
}

const Team: React.FC<TeamProps> = ({ members, systemName, onInvite, onRemove }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const [newMember, setNewMember] = useState<Omit<TeamMember, 'id' | 'status'>>({
    firstName: '',
    lastName: '',
    email: '',
    role: 'Staff'
  });

  const getInviteUrl = (id: string, member: Omit<TeamMember, 'id' | 'status'>) => {
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    params.set('invite', id);
    params.set('fn', member.firstName);
    params.set('ln', member.lastName || '');
    params.set('em', member.email);
    params.set('ro', member.role);
    return `${baseUrl}?${params.toString()}`;
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.firstName || !newMember.email) return;

    setIsProcessing(true);
    
    // Simuliamo la creazione del profilo sul cloud
    setTimeout(() => {
      const memberId = onInvite(newMember);
      const url = getInviteUrl(memberId, newMember);
      
      const subject = encodeURIComponent(`Accesso Gestionale ${systemName}`);
      const body = encodeURIComponent(
        `Ciao ${newMember.firstName},\n\n` +
        `Il tuo profilo per ${systemName} è pronto.\n` +
        `Accedi cliccando qui: ${url}\n\n` +
        `Ruolo assegnato: ${newMember.role}`
      );

      window.location.href = `mailto:${newMember.email}?subject=${subject}&body=${body}`;
      
      setIsProcessing(false);
      setIsModalOpen(false);
      setNewMember({ firstName: '', lastName: '', email: '', role: 'Staff' });
    }, 1000);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Team */}
      <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Gestione Organico</h2>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Crea e gestisci i profili di accesso</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:-translate-y-1 active:scale-95 transition-all flex items-center gap-3"
        >
          <span>👤</span> Crea Nuovo Profilo
        </button>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {members.map((member) => (
          <div key={member.id} className="group bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-xl font-black text-slate-300">
                {member.firstName[0]}{member.lastName?.[0] || ''}
              </div>
              <span className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${
                member.status === 'Attivo' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
              }`}>
                {member.status}
              </span>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-black text-slate-800">{member.firstName} {member.lastName}</h3>
              <p className="text-sm font-bold text-slate-400">{member.email}</p>
              <div className="mt-3 inline-block px-3 py-1 bg-slate-900 text-white text-[9px] font-black rounded-lg uppercase tracking-widest">
                {member.role}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
              <button 
                onClick={() => {
                  const url = getInviteUrl(member.id, member);
                  navigator.clipboard.writeText(url);
                  setCopiedId(member.id);
                  setTimeout(() => setCopiedId(null), 2000);
                }}
                className={`text-[9px] font-black uppercase tracking-widest transition-all ${
                  copiedId === member.id ? 'text-emerald-500' : 'text-blue-500 hover:underline'
                }`}
              >
                {copiedId === member.id ? 'Chiave Copiata! ✅' : 'Copia Chiave Accesso'}
              </button>
              
              {member.id !== 'T-MASTER' && (
                <button 
                  onClick={() => onRemove(member.id)}
                  className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500 hover:text-white"
                >
                  🗑️
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal Creazione Profilo */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[3.5rem] w-full max-w-xl p-12 shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
            {isProcessing && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-in fade-in">
                <div className="w-16 h-16 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="font-black text-xs uppercase tracking-widest">Generazione Chiave Profilo...</p>
              </div>
            )}

            <div className="flex justify-between items-center mb-10">
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">Crea Profilo</h3>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center font-bold text-slate-400">✕</button>
            </div>

            <form onSubmit={handleCreateProfile} className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Nome</label>
                  <input className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold" required value={newMember.firstName} onChange={e => setNewMember({...newMember, firstName: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Cognome</label>
                  <input className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold" value={newMember.lastName} onChange={e => setNewMember({...newMember, lastName: e.target.value})} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email Accesso</label>
                <input type="email" className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold" required value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Permessi Operativi</label>
                <div className="grid grid-cols-3 gap-3">
                  {['Admin', 'Manager', 'Staff'].map(r => (
                    <button key={r} type="button" onClick={() => setNewMember({...newMember, role: r as any})} className={`py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${newMember.role === r ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-slate-50 border-transparent text-slate-400'}`}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full bg-blue-600 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:-translate-y-1 transition-all active:scale-95">
                Salva Profilo e Invia Accesso
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;
