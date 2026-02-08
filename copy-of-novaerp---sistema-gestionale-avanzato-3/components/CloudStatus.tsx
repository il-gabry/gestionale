
import React, { useState, useEffect, useRef } from 'react';
import { Activity, Product } from '../types.ts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface CloudStatusProps {
  activities: Activity[];
  lastSyncTime: string;
  fullData: {
    products: Product[];
    sales: any[];
    categories: any[];
    team: any[];
    system: any;
    user: any;
  };
  onImport: (data: any) => void;
  onManualSync: () => void;
}

const CloudStatus: React.FC<CloudStatusProps> = ({ activities, lastSyncTime, fullData, onImport, onManualSync }) => {
  const [localStorageSize, setLocalStorageSize] = useState<string>('0 KB');
  const [isFloppySaving, setIsFloppySaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    calculateSize();
  }, [fullData]);

  const calculateSize = () => {
    let total = 0;
    for (const x in localStorage) {
      if (localStorage.hasOwnProperty(x)) {
        total += (localStorage[x].length + x.length) * 2;
      }
    }
    setLocalStorageSize((total / 1024).toFixed(2) + ' KB');
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      const tableColumn = ["EAN", "Descrizione", "Categoria", "Stock", "P. Vendita"];
      const tableRows = fullData.products.map(p => [
        p.barcode,
        p.name,
        p.category,
        `${p.stock} ${p.unit}`,
        `€${p.price.toFixed(2)}`
      ]);
      doc.setFontSize(22);
      doc.text(`DATABASE ${fullData.system.name || 'NOVA-ERP'}`, 14, 20);
      autoTable(doc, { 
        head: [tableColumn], 
        body: tableRows, 
        startY: 35, 
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42] }
      });
      doc.save(`dump_database_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      alert("Errore nell'esportazione PDF.");
    }
  };

  const handleDownloadJSON = () => {
    try {
      const dataStr = JSON.stringify(fullData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = `backup_nova_erp_${new Date().toISOString().split('T')[0]}.json`;

      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (e) {
      alert("Errore nel download del backup.");
    }
  };

  const handleFloppyClick = () => {
    setIsFloppySaving(true);
    onManualSync();
    setTimeout(() => setIsFloppySaving(false), 1500);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700">
      <input type="file" ref={fileInputRef} onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => onImport(JSON.parse(event.target?.result as string));
          reader.readAsText(file);
        }
      }} className="hidden" accept=".json" />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group border border-white/5">
          <div className="relative z-10"><p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-4">Sicurezza Dati</p><h3 className="text-4xl font-black tracking-tighter mb-2">IMMUTABILE</h3><p className="text-xs font-bold text-white/40 italic leading-relaxed">Protezione attiva contro i deploy.</p></div>
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/20 blur-[80px] rounded-full"></div>
          <div className="absolute bottom-8 right-10">
             <button onClick={handleFloppyClick} disabled={isFloppySaving} className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-2xl transition-all active:scale-90 border-2 ${isFloppySaving ? 'bg-blue-600 border-blue-400 text-white animate-pulse' : 'bg-white/5 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white'}`}><span className={isFloppySaving ? "" : "animate-bounce"}>💾</span></button>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between">
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Volume Database</p><h3 className="text-4xl font-black text-slate-800 tracking-tighter mb-1">{fullData.products.length} Articoli</h3><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Peso Locale: {localStorageSize}</p></div>
          <div className="mt-6 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }}></div></div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between">
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Ultimo Snapshot</p><h3 className="text-4xl font-black text-slate-800 tracking-tighter mb-1">{lastSyncTime}</h3><p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Restore automatico attivo</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-[3.5rem] p-10 shadow-sm border border-slate-100 flex flex-col h-[500px]">
          <h3 className="text-xl font-black text-slate-800 tracking-tight mb-8 px-2">Log di Sistema</h3>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-6">
            {activities.map(act => (
              <div key={act.id} className="flex gap-6 items-start group">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${act.type === 'system' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>{act.type === 'system' ? '🛡️' : '📝'}</div>
                <div><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{act.timestamp}</span><p className="text-sm font-bold text-slate-700">{act.action}: "{act.target}"</p></div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white flex flex-col h-[500px] justify-between relative overflow-hidden">
          <div className="relative z-10"><h3 className="text-4xl font-black tracking-tight mb-6 leading-tight">Esportazione <br/>Dati Fisica</h3><p className="text-slate-400 font-medium text-lg">Scarica il database completo per sicurezza extra.</p></div>
          <div className="mt-auto grid grid-cols-3 gap-4 relative z-10">
            <button onClick={handleExportPDF} className="p-6 bg-blue-600/10 rounded-[2rem] border border-blue-500/20 hover:bg-blue-600/20 transition-all text-center flex flex-col items-center gap-3">
              <span className="text-3xl">🖨️</span>
              <p className="text-[9px] font-black uppercase tracking-widest">PDF DUMP</p>
            </button>
            <button onClick={handleDownloadJSON} className="p-6 bg-white/5 rounded-[2rem] border border-white/5 hover:bg-white/10 transition-all text-center flex flex-col items-center gap-3">
              <span className="text-3xl">💾</span>
              <p className="text-[9px] font-black uppercase tracking-widest">JSON BACKUP</p>
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="p-6 bg-emerald-600/10 rounded-[2rem] border border-emerald-500/20 hover:bg-emerald-600/20 transition-all text-center flex flex-col items-center gap-3">
              <span className="text-3xl">📥</span>
              <p className="text-[9px] font-black uppercase tracking-widest">RESTORE</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloudStatus;
