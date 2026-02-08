
import React from 'react';
import { TeamMember, SystemSettings } from '../types.ts';

interface JoinInviteProps {
  member?: TeamMember;
  system: SystemSettings;
  onAccept: () => void;
}

const JoinInvite: React.FC<JoinInviteProps> = ({ member, system, onAccept }) => {
  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-500">
        <div className="w-24 h-24 bg-rose-50 text-rose-500 rounded-[2rem] flex items-center justify-center text-4xl mb-8 shadow-inner border border-rose-100">⚠️</div>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Invito non valido</h2>
        <p className="text-slate-400 font-bold mt-2 max-w-sm">Questo link di invito è scaduto o non esiste nel database aziendale.</p>
        <button onClick={() => window.location.href = window.location.origin} className="mt-8 px-10 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs">Torna alla Home</button>
      </div>
    );
  }

  const isImageLogo = system.logo.startsWith('data:image');

  return (
    <div className="max-w-xl mx-auto py-12 animate-in zoom-in-95 duration-700">
      <div className="bg-white rounded-[3.5rem] p-12 shadow-2xl border border-slate-100 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
        
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center text-3xl text-white shadow-2xl mb-8 overflow-hidden">
            {isImageLogo ? <img src={system.logo} className="w-full h-full object-cover" /> : system.logo}
          </div>
          
          <h2 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Sei stato invitato!</h2>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] mb-10">Unisciti a {system.name}</p>
          
          <div className="bg-slate-50 w-full rounded-[2.5rem] p-8 border border-slate-100 mb-10">
            <div className="w-20 h-20 rounded-full bg-white border-4 border-white shadow-xl mx-auto mb-4 overflow-hidden flex items-center justify-center">
               <span className="text-2xl font-black text-slate-300">{member.firstName[0]}{member.lastName?.[0] || ''}</span>
            </div>
            <h3 className="text-xl font-black text-slate-800">{member.firstName} {member.lastName}</h3>
            <p className="text-sm font-bold text-slate-400 mb-4">{member.email}</p>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-xl">
               <span className="w-2 h-2 rounded-full bg-blue-500"></span>
               <span className="text-[10px] font-black uppercase tracking-widest">{member.role}</span>
            </div>
          </div>

          <div className="space-y-4 w-full">
            <button 
              onClick={onAccept}
              className="w-full bg-blue-600 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:-translate-y-1 transition-all active:scale-95"
            >
              Accetta Invito e Accedi
            </button>
            <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Procedendo accetti i termini di servizio di {system.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinInvite;
