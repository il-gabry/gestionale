
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Product, Sale, Category } from '../types.ts';

interface BarcodeScannerProps {
  products: Product[];
  categories: Category[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  onSale: (sale: Sale) => void;
}

type ScanMode = 'vendita' | 'carico' | 'scarico';

interface CartItem {
  product: Product;
  quantity: number;
}

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ products, categories, setProducts, onSale }) => {
  const [mode, setMode] = useState<ScanMode>('vendita');
  const [barcode, setBarcode] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Mantiene il focus sull'input per scansioni continue
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, [mode, cart, error]);

  // Determina quale prezzo usare in base alla modalità
  const getRelevantPrice = (product: Product) => {
    return mode === 'carico' ? product.purchasePrice : product.price;
  };

  const handleScan = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return;

    const product = products.find(p => p.barcode === cleanBarcode);
    
    if (!product) {
      setError(`Prodotto non trovato: ${cleanBarcode}`);
      setBarcode('');
      return;
    }

    const existingInCart = cart.find(item => item.product.barcode === cleanBarcode);
    const currentQty = existingInCart ? existingInCart.quantity : 0;

    // Controllo stock per Vendita o Scarico
    if (mode !== 'carico' && product.stock <= currentQty) {
      setError(`Giacenza insufficiente per "${product.name}" (${product.stock} disp.)`);
      setBarcode('');
      return;
    }

    if (existingInCart) {
      setCart(prev => prev.map(item => 
        item.product.barcode === cleanBarcode 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart(prev => [...prev, { product, quantity: 1 }]);
    }

    setLastScanned(product.name);
    setBarcode('');
  };

  const updateQuantity = (id: string, delta: number) => {
    setError(null);
    setCart(prev => {
      const updatedCart = prev.map(item => {
        if (item.product.id === id) {
          const nextQty = item.quantity + delta;
          
          if (nextQty < 1) return { ...item, quantity: 0 };

          if (delta > 0 && mode !== 'carico') {
            const liveStock = products.find(p => p.id === id)?.stock || 0;
            if (nextQty > liveStock) {
              setError(`Limite stock raggiunto per ${item.product.name}`);
              return item;
            }
          }
          return { ...item, quantity: nextQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
      
      return updatedCart;
    });
  };

  // Calcolo totali dinamico in base alla modalità
  const totals = useMemo(() => {
    return cart.reduce((acc, item) => {
      const unitPrice = getRelevantPrice(item.product);
      const lineNet = unitPrice * item.quantity;
      const lineTax = (lineNet * item.product.taxRate) / 100;
      return {
        net: acc.net + lineNet,
        tax: acc.tax + lineTax,
        total: acc.total + (lineNet + lineTax),
        items: acc.items + item.quantity
      };
    }, { net: 0, tax: 0, total: 0, items: 0 });
  }, [cart, mode]);

  const commitTransaction = () => {
    if (cart.length === 0) return;
    setIsProcessing(true);

    setProducts(prev => prev.map(p => {
      const inCart = cart.find(item => item.product.barcode === p.barcode);
      if (!inCart) return p;
      const change = mode === 'carico' ? inCart.quantity : -inCart.quantity;
      return { ...p, stock: p.stock + change };
    }));

    if (mode === 'vendita') {
      onSale({
        id: `TRX-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        date: new Date().toISOString().split('T')[0],
        customerId: 'GUEST',
        customerName: 'Cliente Banco',
        amount: totals.total,
        items: totals.items,
        status: 'Completato'
      });
    }

    setTimeout(() => {
      setCart([]);
      setIsProcessing(false);
      setLastScanned(null);
      setError(null);
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden flex flex-col justify-center min-h-[300px]">
          <div className="relative z-10 space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-black tracking-tight">Scanner Terminal</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`w-2 h-2 rounded-full animate-pulse ${mode === 'carico' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {mode === 'carico' ? 'Modalità Carico Stock' : 'Sistema Vendita Attivo'}
                  </span>
                </div>
              </div>
              <div className="flex bg-white/5 p-1 rounded-2xl gap-1">
                {(['vendita', 'carico', 'scarico'] as ScanMode[]).map(m => (
                  <button
                    key={m}
                    onClick={() => { setMode(m); setCart([]); setError(null); }}
                    className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      mode === m ? 'bg-blue-600 text-white shadow-lg' : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleScan} className="flex gap-4">
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="Scansiona o digita EAN..."
                  className="w-full bg-white/10 border-2 border-white/5 rounded-3xl px-8 py-6 text-2xl font-bold outline-none focus:bg-white focus:text-slate-900 transition-all placeholder:text-white/20"
                />
              </div>
              <button 
                type="submit"
                className="bg-blue-600 hover:bg-blue-500 text-white px-8 rounded-3xl font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-blue-500/20"
              >
                Aggiungi
              </button>
            </form>

            {error && (
              <div className="p-4 bg-rose-500/20 border border-rose-500/50 rounded-2xl text-rose-300 font-bold text-sm flex items-center gap-3 animate-in shake">
                <span>⚠️</span> {error}
              </div>
            )}
            
            {lastScanned && !error && (
              <div className="text-emerald-400 text-sm font-bold animate-in slide-in-from-left">
                ✓ Inserito nel riepilogo: <span className="text-white">{lastScanned}</span>
              </div>
            )}
          </div>
          
          <div className="absolute top-1/2 right-0 -translate-y-1/2 opacity-5 pointer-events-none text-white">
            <svg className="w-64 h-64" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h2v16H4V4zm4 0h1v16H8V4zm3 0h3v16h-3V4zm5 0h2v16h-2V4zm3 0h1v16h-1V4z"/></svg>
          </div>
        </div>

        {/* Action Panel con Totali */}
        <div className="bg-white rounded-[3rem] p-10 shadow-xl border border-slate-100 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Riepilogo Operazione</h3>
               <span className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase ${mode === 'carico' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                 {mode === 'carico' ? 'Valore d\'Acquisto' : 'Valore di Vendita'}
               </span>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-sm font-bold text-slate-500">Imponibile Netto</span>
                <span className="text-lg font-black text-slate-800">€{totals.net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-sm font-bold text-slate-500">Imposta IVA Totale</span>
                <span className="text-lg font-black text-slate-800">€{totals.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-between items-end">
                <span className="text-sm font-black text-slate-400 uppercase">Quantità Totale</span>
                <span className="text-xl font-black text-blue-600">{totals.items} pezzi</span>
              </div>
            </div>
          </div>

          <div className="mt-10 space-y-6">
            <div className="bg-slate-900 p-8 rounded-[2rem] text-center shadow-inner relative overflow-hidden">
              <div className="relative z-10">
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-2">Totale Complessivo</p>
                <h4 className="text-4xl font-black text-white">€{totals.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h4>
              </div>
              <div className={`absolute top-0 right-0 w-24 h-24 blur-3xl opacity-20 -mr-12 -mt-12 ${mode === 'carico' ? 'bg-amber-400' : 'bg-blue-400'}`}></div>
            </div>
            <button 
              onClick={commitTransaction}
              disabled={cart.length === 0 || isProcessing}
              className={`w-full text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95 disabled:opacity-20 flex items-center justify-center gap-4 ${
                mode === 'carico' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isProcessing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>Concludi Operazione</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Cart Table */}
      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-xl font-black text-slate-800 tracking-tight">Articoli in Coda</h3>
          <button onClick={() => setCart([])} className="text-xs font-bold text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-xl transition-all uppercase tracking-widest">Svuota Carrello</button>
        </div>
        
        {cart.length === 0 ? (
          <div className="py-32 flex flex-col items-center justify-center text-slate-300">
            <span className="text-6xl mb-4 opacity-20">🛒</span>
            <p className="font-bold uppercase text-[10px] tracking-widest">In attesa di scansione barcode</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Dettaglio Prodotto</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Quantità</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Unitario</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">IVA</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right font-black">Totale Riga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {cart.map((item) => {
                  const unitPrice = getRelevantPrice(item.product);
                  const lineNet = unitPrice * item.quantity;
                  const lineTotal = lineNet * (1 + item.product.taxRate / 100);
                  return (
                    <tr key={item.product.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800">{item.product.name}</span>
                          <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest inline-flex items-center gap-2">
                             {categories.find(c => c.label === item.product.category)?.icon || '📦'} {item.product.category} | CODE: {item.product.barcode}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center justify-center gap-4">
                          <button 
                            type="button"
                            onClick={() => updateQuantity(item.product.id, -1)}
                            className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                          >-</button>
                          <span className="w-8 text-center font-black text-slate-800 text-lg">{item.quantity}</span>
                          <button 
                            type="button"
                            onClick={() => updateQuantity(item.product.id, 1)}
                            className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-500 hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                          >+</button>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-600">€{unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                          <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">
                            {mode === 'carico' ? 'Costo Acquisto' : 'Prezzo Vendita'}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right font-bold text-slate-400">
                        {item.product.taxRate}%
                      </td>
                      <td className="px-8 py-6 text-right">
                        <span className="font-black text-slate-900 text-xl animate-in fade-in duration-300">
                          €{lineTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BarcodeScanner;
