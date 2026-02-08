
import React, { useState, useEffect } from 'react';
import { UserProfile, SystemSettings } from '../types.ts';

interface ProfileProps {
  user: UserProfile;
  onUpdate: (updatedUser: UserProfile) => void;
  system: SystemSettings;
  onSystemUpdate: (updatedSystem: SystemSettings) => void;
}

// Funzione di compressione molto aggressiva per salvare spazio
const compressImage = (base64: string, maxWidth = 200, quality = 0.6): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = (maxWidth / width) * height;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
      }
      // Usiamo JPEG per massima compressione rispetto a PNG
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(base64);
  });
};

const Profile: React.FC<ProfileProps> = ({ user, onUpdate, system, onSystemUpdate }) => {
  const [formData, setFormData] = useState<UserProfile>(user);
  const [systemData, setSystemData] = useState<SystemSettings>(system);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => { setFormData(user); }, [user]);
  useEffect(() => { setSystemData(system); }, [system]);

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSystemChange = (field: keyof SystemSettings, value: string) => {
    setSystemData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string, 150);
        handleInputChange('avatar', compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSystemLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string, 200);
        handleSystemChange('logo', compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    // Piccolo delay per feedback visivo
    setTimeout(() => {
      onUpdate(formData);
      onSystemUpdate(systemData);
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 500);
  };

  const isSystemImage = systemData.logo.startsWith('data:image');

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-slate-900 to-slate-800 relative">
          <div className="absolute -bottom-16 left-12 flex items-end gap-6">
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl bg-white p-1 shadow-2xl overflow-hidden">
                <img 
                  src={formData.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'} 
                  className="w-full h-full object-cover rounded-[1.4rem]" 
                  alt="Avatar"
                />
              </div>
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <span className="text-white text-[10px] font-black uppercase tracking-widest">Cambia</span>
                <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
              </label>
            </div>
            <div className="pb-4">
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">{formData.firstName} {formData.lastName}</h2>
              <p className="text-slate-500 font-bold uppercase text-xs tracking-[0.2em]">{formData.role}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-12 pt-24 space-y-12">
          {showSuccess && <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl font-bold flex items-center gap-3 animate-in fade-in">✅ Profilo e Sistema salvati con successo!</div>}

          <div className="space-y-8">
            <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-sm">👤</div><h3 className="text-xl font-black text-slate-800 tracking-tight">Informazioni Utente</h3></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Nome</label><input className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-blue-500" value={formData.firstName} onChange={(e) => handleInputChange('firstName', e.target.value)} /></div>
              <div className="space-y-3"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Cognome</label><input className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none outline-none font-bold focus:ring-2 focus:ring-blue-500" value={formData.lastName} onChange={(e) => handleInputChange('lastName', e.target.value)} /></div>
            </div>
            <div className="space-y-3"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email</label><input className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none outline-none font-bold opacity-60" value={formData.email} readOnly /></div>
          </div>

          <div className="space-y-8 pt-8 border-t border-slate-50">
            <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm">🏢</div><h3 className="text-xl font-black text-slate-800 tracking-tight">Impostazioni Sistema</h3></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Nome Azienda</label><input className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none outline-none font-black text-slate-800" value={systemData.name} onChange={(e) => handleSystemChange('name', e.target.value)} /></div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Logo Aziendale</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-2xl text-white overflow-hidden shadow-lg shrink-0">
                    {isSystemImage ? <img src={systemData.logo} className="w-full h-full object-cover" /> : systemData.logo}
                  </div>
                  <label className="flex-1 py-3 bg-white border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:bg-indigo-50 transition-all text-center">
                    <span className="text-[10px] font-black uppercase text-slate-500">Cambia Logo</span>
                    <input type="file" className="hidden" onChange={handleSystemLogoUpload} accept="image/*" />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-50 flex justify-end">
            <button type="submit" disabled={isSaving} className="bg-slate-900 text-white px-12 py-4 rounded-2xl font-black shadow-xl hover:-translate-y-1 active:scale-95 transition-all disabled:opacity-50">
              {isSaving ? 'Salvataggio...' : 'Aggiorna Database'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
