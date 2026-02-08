
import React, { useState, useMemo } from 'react';
import { Product, Category } from '../types.ts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface InventoryProps {
  products: Product[];
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  onDeleteProduct: (id: string) => void;
  onUpdateProduct: (product: Product) => void;
  onAddProduct: (product: Product) => void;
}

const UNITS = ['Pz', 'Kg', 'L', 'm', 'Mq'];
const BRAND_ICONS = ['📦', '🏗️', '💻', '🔌', '⌨️', '📱', '🔋', '🛠️', '🔬', '🎨', '👔', '👠', '🍕', '💊'];

const Inventory: React.FC<InventoryProps> = ({ products, categories, setCategories, onDeleteProduct, onUpdateProduct, onAddProduct }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCatManagerOpen, setIsCatManagerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('📦');

  const initialFormState: Omit<Product, 'id'> = {
    barcode: '',
    name: '',
    description: '',
    category: categories[0]?.label || 'Materie Prime',
    supplier: '',
    purchasePrice: 0,
    price: 0,
    taxRate: 22,
    stock: 0,
    minStock: 5,
    unit: 'Pz'
  };

  const [newProduct, setNewProduct] = useState<Omit<Product, 'id'>>(initialFormState);

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      const tableColumn = ["Codice", "Nome Articolo", "Categoria", "Giacenza", "Prezzo"];
      const tableRows: any[] = products.map(p => [
        p.barcode,
        p.name,
        p.category,
        `${p.stock} ${p.unit}`,
        `EUR ${p.price.toFixed(2)}`
      ]);

      doc.setFontSize(20);
      doc.text("REPORT MAGAZZINO NOVA-ERP", 14, 22);
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [15, 23, 42] },
      });
      doc.save(`magazzino_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      alert("Errore generazione PDF.");
    }
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatLabel.trim()) return;
    const newCat = { id: `cat-${Date.now()}`, label: newCatLabel.trim(), icon: newCatIcon };
    setCategories(prev => [...prev, newCat]);
    setNewCatLabel('');
    setNewCatIcon('📦');
  };

  const handleOpenModal = (product?: Product) => {
    setIsCatManagerOpen(false);
    if (product) {
      setEditingId(product.id);
      setNewProduct({ ...product });
    } else {
      setEditingId(null);
      setNewProduct({ ...initialFormState, category: categories[0]?.label || 'Materie Prime' });
    }
    setIsModalOpen(true);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.barcode) return;
    if (editingId) {
      onUpdateProduct({ ...newProduct, id: editingId } as Product);
    } else {
      onAddProduct({ ...newProduct, id: `PROD-${Math.random().toString(36).substr(2, 6).toUpperCase()}` } as Product);
    }
    setIsModalOpen(false);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.barcode.includes(searchTerm)
  );

  const margin = newProduct.price - newProduct.purchasePrice;
  const marginPercent = newProduct.price > 0 ? (margin / newProduct.price) * 100 : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700">
      {/* HEADER AZIONI */}
      <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
        <div className="relative w-full lg:max-w-2xl">
          <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl opacity-30">🔍</span>
          <input 
            placeholder="Cerca per nome o codice..."
            className="w-full pl-16 pr-8 py-5 bg-white border border-slate-100 rounded-[1.5rem] font-bold outline-none shadow-sm transition-all focus:ring-4 focus:ring-blue-500/5"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <button onClick={handleExportPDF} className="bg-blue-50 text-blue-600 px-8 py-5 rounded-[1.2rem] font-black text-[10px] uppercase tracking-widest border border-blue-100 hover:bg-blue-600 hover:text-white transition-all">📄 PDF</button>
          <button onClick={() => { setIsModalOpen(false); setIsCatManagerOpen(true); }} className="bg-white text-slate-600 px-8 py-5 rounded-[1.2rem] font-black text-[10px] uppercase tracking-widest border hover:bg-slate-50 transition-all">🏷️ CATEGORIE</button>
          <button onClick={() => handleOpenModal()} className="bg-[#0f172a] text-white px-8 py-5 rounded-[1.2rem] font-black text-[10px] uppercase tracking-widest shadow-xl hover:-translate-y-1 transition-all active:scale-95">＋ AGGIUNGI</button>
        </div>
      </div>

      {/* TABELLA PRODOTTI CON MARGINE */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              <th className="px-10 py-6 text-[9px] font-black text-slate-400 uppercase tracking-widest">Prodotto</th>
              <th className="px-10 py-6 text-[9px] font-black text-slate-400 uppercase tracking-widest">Info</th>
              <th className="px-10 py-6 text-[9px] font-black text-slate-400 uppercase tracking-widest">Stock</th>
              <th className="px-10 py-6 text-[9px] font-black text-emerald-500 uppercase tracking-widest font-black">Margine</th>
              <th className="px-10 py-6 text-[9px] font-black text-slate-400 uppercase tracking-widest">Prezzo</th>
              <th className="px-10 py-6 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredProducts.map(p => {
              const currentMargin = p.price - p.purchasePrice;
              return (
                <tr key={p.id} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-10 py-6 font-bold text-slate-800">{p.name} <br/><span className="text-[10px] text-slate-300">#{p.barcode}</span></td>
                  <td className="px-10 py-6 italic text-[9px] text-slate-400 uppercase font-black">{p.category}</td>
                  <td className="px-10 py-6 font-black text-slate-800">{p.stock} <span className="text-[10px] text-slate-400">{p.unit}</span></td>
                  <td className={`px-10 py-6 font-black ${currentMargin >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>€{currentMargin.toFixed(2)}</td>
                  <td className="px-10 py-6 font-black text-slate-800">€{p.price.toFixed(2)}</td>
                  <td className="px-10 py-6 flex justify-center gap-3">
                    <button onClick={() => handleOpenModal(p)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all">📝</button>
                    <button onClick={() => setProductToDelete(p)} className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all">🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODALE GESTIONE CATEGORIE */}
      {isCatManagerOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[3.5rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 border border-white/20">
            <div className="p-10 border-b border-slate-50 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Gestione Categorie</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Configura le etichette di sistema</p>
              </div>
              <button onClick={() => setIsCatManagerOpen(false)} className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center font-bold hover:bg-rose-50 hover:text-rose-500 transition-all">✕</button>
            </div>
            
            <div className="p-10 space-y-10">
              <form onSubmit={handleSaveCategory} className="flex gap-4">
                <div className="flex-1 space-y-2">
                   <label className="text-[9px] font-black text-slate-400 uppercase ml-2">Nuova Etichetta</label>
                   <div className="flex gap-2">
                     <select value={newCatIcon} onChange={e => setNewCatIcon(e.target.value)} className="w-16 h-14 bg-slate-50 border-none rounded-xl text-xl text-center outline-none cursor-pointer hover:bg-slate-100 transition-colors">
                       {BRAND_ICONS.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                     </select>
                     <input className="flex-1 px-6 py-4 bg-slate-50 rounded-xl border-2 border-transparent focus:border-blue-500 outline-none font-bold" value={newCatLabel} onChange={e => setNewCatLabel(e.target.value)} placeholder="es. Elettronica..." />
                   </div>
                </div>
                <button type="submit" className="self-end bg-blue-600 text-white px-8 py-4 h-14 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-500/20 active:scale-95 transition-all">Aggiungi</button>
              </form>

              <div className="grid grid-cols-2 gap-4 max-h-[350px] overflow-y-auto custom-scrollbar pr-2">
                {categories.map(cat => (
                  <div key={cat.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-blue-200 transition-all">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl drop-shadow-sm">{cat.icon}</span>
                      <span className="font-bold text-slate-700 text-sm">{cat.label}</span>
                    </div>
                    <button onClick={() => setCategories(prev => prev.filter(c => c.id !== cat.id))} className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 opacity-0 group-hover:opacity-100 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all text-xs">🗑️</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALE ANAGRAFICA PRODOTTO - CON MARGINE UNITARIO PROMINENTE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm overflow-y-auto flex items-start justify-center p-4 md:p-8 custom-scrollbar">
          <div className="relative bg-white rounded-[3rem] w-full max-w-7xl flex flex-col lg:flex-row overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500 border border-white/20 my-auto">
            
            {/* Sidebar Analitica Modale (Sticky su Desktop) */}
            <div className="w-full lg:w-[400px] bg-slate-50/50 p-8 md:p-12 flex flex-col border-r border-slate-100 shrink-0">
               <div className="mb-10">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">ANALISI MARGINE</h4>
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 space-y-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Margine Unitario</p>
                        <p className={`text-4xl font-black ${margin >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>€{margin.toFixed(2)}</p>
                      </div>
                      <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl shadow-inner font-black">€</div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-end">
                        <p className="text-[9px] font-black text-slate-400 uppercase">Resa Lorda (%)</p>
                        <p className="text-sm font-black text-slate-800">{marginPercent.toFixed(1)}%</p>
                      </div>
                      <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-700 ${marginPercent > 30 ? 'bg-emerald-500' : marginPercent > 10 ? 'bg-blue-500' : 'bg-rose-500'}`} style={{ width: `${Math.min(Math.max(marginPercent, 0), 100)}%` }}></div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-50">
                       <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Valore Stock Totale</p>
                       <p className="text-xl font-black text-slate-800">€{(newProduct.price * newProduct.stock).toLocaleString()}</p>
                    </div>
                  </div>
               </div>

               <div className="hidden lg:block lg:flex-1">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">ANTEPRIMA ETICHETTA</h4>
                  <div className="bg-[#0f172a] p-8 rounded-[2.5rem] shadow-2xl text-white space-y-8 relative overflow-hidden h-[300px] flex flex-col justify-between group">
                    <div className="flex justify-between items-start">
                      <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-4xl border border-white/5 shadow-inner">
                        {categories.find(c => c.label === newProduct.category)?.icon || '📦'}
                      </div>
                      <span className="px-4 py-1.5 bg-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20">{newProduct.unit}</span>
                    </div>
                    <div>
                      <h5 className="text-3xl font-black truncate mb-1 tracking-tight">{newProduct.name || 'Articolo'}</h5>
                      <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">{newProduct.category}</p>
                    </div>
                    <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                      <div><p className="text-[9px] font-black text-white/40 uppercase">VENDITA</p><p className="text-3xl font-black text-blue-400">€{newProduct.price.toFixed(2)}</p></div>
                      <div className="text-right"><p className="text-[9px] font-black text-white/40 uppercase">DISPONIBILE</p><p className="text-3xl font-black">{newProduct.stock}</p></div>
                    </div>
                  </div>
               </div>
            </div>

            {/* Form Principale */}
            <div className="flex-1 p-8 md:p-14 bg-white">
              <div className="flex justify-between items-start mb-12">
                <div>
                  <h3 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight leading-none">Anagrafica Articolo</h3>
                  <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mt-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> DATABASE PERMANENTE NOVA-ERP
                  </p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 hover:text-slate-900 flex items-center justify-center font-bold transition-all hover:bg-slate-100">✕</button>
              </div>

              <form onSubmit={handleSaveSubmit} className="space-y-12">
                
                {/* Sezione 1: Identità */}
                <div className="space-y-8">
                  <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-sm font-black">1</div><h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">IDENTIFICAZIONE E CLASSIFICAZIONE</h4></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase ml-2">CODICE A BARRE (EAN)</label><input className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-black text-lg tracking-wider shadow-inner" value={newProduct.barcode} onChange={e => setNewProduct({...newProduct, barcode: e.target.value})} required placeholder="000000000000" /></div>
                    <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase ml-2">NOME ARTICOLO / TITOLO</label><input className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-lg" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required placeholder="es. MacBook Pro M3..." /></div>
                  </div>
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                    {categories.map(cat => (
                      <button key={cat.id} type="button" onClick={() => setNewProduct({...newProduct, category: cat.label})} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${newProduct.category === cat.label ? 'bg-slate-900 border-slate-900 text-white shadow-xl -translate-y-1' : 'bg-slate-50 border-transparent text-slate-400 hover:bg-slate-100'}`}>
                        <span className="text-xl">{cat.icon}</span><span className="text-[8px] font-black uppercase text-center leading-tight">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sezione 2: Dati Economici con calcolo live margine */}
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-sm font-black">2</div><h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">VALORI ECONOMICI E FISCALI</h4></div>
                    <div className="px-6 py-3 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-4 shadow-sm">
                       <span className="text-[10px] font-black text-emerald-600 uppercase">MARGINE UNITARIO:</span>
                       <span className={`text-xl font-black ${margin >= 0 ? 'text-emerald-700' : 'text-rose-500'}`}>€{margin.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase ml-2">PREZZO D'ACQUISTO (NETTO)</label><div className="relative"><span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-400">€</span><input type="number" step="0.01" className="w-full pl-10 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-2xl outline-none font-black text-lg" value={newProduct.purchasePrice || ''} onChange={e => setNewProduct({...newProduct, purchasePrice: parseFloat(e.target.value) || 0})} /></div></div>
                    <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase ml-2">PREZZO DI VENDITA (IVATO)</label><div className="relative"><span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-400">€</span><input type="number" step="0.01" className="w-full pl-10 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-black text-lg text-blue-600" value={newProduct.price || ''} onChange={e => setNewProduct({...newProduct, price: parseFloat(e.target.value) || 0})} /></div></div>
                    <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase ml-2">ALIQUOTA IVA (%)</label><select className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none font-black text-lg appearance-none" value={newProduct.taxRate} onChange={e => setNewProduct({...newProduct, taxRate: parseInt(e.target.value)})}>{[22, 10, 4, 0].map(v => <option key={v} value={v}>{v}%</option>)}</select></div>
                  </div>
                </div>

                {/* Sezione 3: Logistica */}
                <div className="space-y-8">
                  <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-sm font-black">3</div><h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">LOGISTICA E GIACENZA</h4></div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase block text-center">UNITÀ DI MISURA</label><div className="flex gap-1">{UNITS.map(u => <button key={u} type="button" onClick={() => setNewProduct({...newProduct, unit: u})} className={`flex-1 py-3 rounded-xl text-[10px] font-black border-2 transition-all ${newProduct.unit === u ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-slate-50 border-transparent text-slate-400'}`}>{u}</button>)}</div></div>
                    <div className="space-y-2 text-center"><label className="text-[9px] font-black text-slate-400 uppercase block">STOCK ATTUALE</label><input type="number" className="w-full px-6 py-4 bg-slate-50 rounded-2xl text-center font-black text-xl border-2 border-transparent focus:border-indigo-500 outline-none" value={newProduct.stock || ''} onChange={e => setNewProduct({...newProduct, stock: parseInt(e.target.value) || 0})} /></div>
                    <div className="space-y-2 text-center"><label className="text-[9px] font-black text-slate-400 uppercase block">LIMITE SOTTOSCORTA</label><input type="number" className="w-full px-6 py-4 bg-slate-50 rounded-2xl text-center font-black text-xl text-rose-500 border-2 border-transparent focus:border-rose-500 outline-none" value={newProduct.minStock || ''} onChange={e => setNewProduct({...newProduct, minStock: parseInt(e.target.value) || 0})} /></div>
                  </div>
                </div>

                {/* Sezione 4: Extra */}
                <div className="space-y-8">
                  <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center text-sm font-black">4</div><h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">DETTAGLI E FORNITURA</h4></div>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase ml-2">FORNITORE PRINCIPALE</label><input className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-slate-800 rounded-2xl outline-none font-bold text-lg" value={newProduct.supplier} onChange={e => setNewProduct({...newProduct, supplier: e.target.value})} placeholder="Nome azienda fornitrice..." /></div>
                    <div className="space-y-2"><label className="text-[9px] font-black text-slate-400 uppercase ml-2">DESCRIZIONE DETTAGLIATA</label><textarea rows={3} className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-slate-800 rounded-2xl outline-none font-medium text-lg resize-none" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} placeholder="Inserisci specifiche tecniche, varianti, etc..." /></div>
                  </div>
                </div>

                <div className="pt-10 border-t border-slate-50 flex flex-col md:flex-row justify-end gap-6 pb-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-10 py-4 font-black text-[10px] uppercase text-slate-400 hover:text-slate-600 tracking-widest transition-colors order-2 md:order-1">Annulla</button>
                  <button type="submit" className="px-12 py-5 bg-[#0f172a] text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all hover:bg-slate-800 order-1 md:order-2">💾 SALVA NEL DATABASE PERMANENTE</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CONFERMA ELIMINAZIONE */}
      {productToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] w-full max-w-md p-10 shadow-2xl text-center animate-in zoom-in-95">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-[2rem] flex items-center justify-center text-3xl mx-auto mb-8 border border-rose-100 shadow-inner">🗑️</div>
            <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">Elimina Prodotto?</h3>
            <p className="text-slate-400 font-bold mb-10 text-xs uppercase tracking-widest leading-relaxed">Questa azione è irreversibile e rimuoverà l'articolo dal database.</p>
            <div className="flex flex-col gap-3">
              <button onClick={() => { onDeleteProduct(productToDelete.id); setProductToDelete(null); }} className="w-full bg-rose-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-rose-700 transition-all">ELIMINA DEFINITIVAMENTE</button>
              <button onClick={() => setProductToDelete(null)} className="w-full bg-slate-100 text-slate-400 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all">Annulla</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
