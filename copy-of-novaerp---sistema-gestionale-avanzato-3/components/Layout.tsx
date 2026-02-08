
import React, { useState } from 'react';
import { ViewType, UserProfile, SystemSettings } from '../types.ts';

interface LayoutProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  user: UserProfile;
  system: SystemSettings;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, setView, user, system, children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', roles: ['CEO', 'Admin', 'Manager'] },
    { id: 'barcode', label: 'Scanner', icon: '🔦', roles: ['CEO', 'Admin', 'Manager', 'Staff'] },
    { id: 'inventory', label: 'Magazzino', icon: '📦', roles: ['CEO', 'Admin', 'Manager', 'Staff'] },
    { id: 'team', label: 'Team', icon: '👥', roles: ['CEO', 'Admin'] },
    { id: 'ai-insights', label: 'AI Intel', icon: '✨', roles: ['CEO', 'Admin'] },
    { id: 'profile', label: 'Profilo', icon: '👤', roles: ['CEO', 'Admin', 'Manager', 'Staff'] }
  ];

  const navItems = allNavItems.filter(item => item.roles.includes(user.role));
  const isImageLogo = system.logo.startsWith('data:image');

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden">
      {/* SIDEBAR RETRAIBILE */}
      <aside 
        className={`${
          isCollapsed ? 'w-24' : 'w-72'
        } sidebar-gradient text-white flex flex-col hidden md:flex shadow-2xl relative z-20 transition-all duration-500 ease-in-out border-r border-white/5`}
      >
        {/* Pulsante Toggle Sidebar */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-24 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center shadow-lg border-2 border-white z-50 hover:bg-blue-500 transition-colors"
        >
          <span className={`text-[10px] transition-transform duration-500 ${isCollapsed ? 'rotate-180' : ''}`}>◀</span>
        </button>

        <div className={`p-8 border-b border-white/10 flex items-center ${isCollapsed ? 'justify-center' : 'gap-4'} transition-all`}>
          <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center font-black text-xl shadow-lg shadow-blue-500/20 overflow-hidden shrink-0">
            {isImageLogo ? <img src={system.logo} className="w-full h-full object-cover" /> : system.logo}
          </div>
          {!isCollapsed && (
            <h1 className="text-xl font-black tracking-tight truncate animate-in fade-in duration-500">
              {system.name}
            </h1>
          )}
        </div>
        
        <nav className="flex-1 p-6 space-y-2 mt-4 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewType)}
              title={isCollapsed ? item.label : ''}
              className={`w-full flex items-center transition-all group ${
                isCollapsed ? 'justify-center px-0 py-4' : 'px-6 py-4 gap-4'
              } rounded-2xl ${
                currentView === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className={`text-xl transition-transform group-hover:scale-110 duration-300 ${isCollapsed ? 'mx-auto' : ''}`}>{item.icon}</span>
              {!isCollapsed && (
                <span className="font-bold text-sm whitespace-nowrap animate-in fade-in duration-500">
                  {item.label}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 space-y-4">
          <button 
            onClick={() => setView('cloud-status')}
            title={isCollapsed ? 'Stato Cloud' : ''}
            className={`w-full p-4 rounded-2xl border flex items-center transition-all group ${
              isCollapsed ? 'justify-center border-transparent bg-transparent' : 'justify-between bg-white/5 border-white/5 hover:bg-white/10'
            } ${
              currentView === 'cloud-status' && !isCollapsed ? 'bg-blue-600/20 border-blue-500/50' : ''
            }`}
          >
             {!isCollapsed ? (
               <div className="flex flex-col text-left animate-in fade-in duration-500">
                 <p className="text-[10px] font-black text-slate-500 uppercase group-hover:text-slate-300">Cloud Status</p>
                 <p className="text-[10px] font-bold text-emerald-400">In Sync</p>
               </div>
             ) : null}
             <div className={`rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981] ${isCollapsed ? 'w-4 h-4' : 'w-2 h-2'}`}></div>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <header className="h-20 glass sticky top-0 flex items-center justify-between px-10 z-30 shrink-0">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">
              {allNavItems.find(i => i.id === currentView)?.label || (currentView === 'cloud-status' ? 'Cloud Status' : 'App')}
            </h2>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-800 leading-none">{user.firstName} {user.lastName}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-slate-100 text-[8px] font-black text-slate-500 uppercase tracking-widest">{user.role}</span>
             </div>
             <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center font-black text-slate-400">
                {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : user.firstName[0]}
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
