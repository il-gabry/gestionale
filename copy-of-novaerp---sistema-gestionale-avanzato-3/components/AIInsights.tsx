
import React, { useState } from 'react';
import { Product, Sale, Customer } from '../types.ts';
import { getBusinessInsights } from '../services/geminiService.ts';

interface AIInsightsProps {
  products: Product[];
  sales: Sale[];
  customers: Customer[];
}

const AIInsights: React.FC<AIInsightsProps> = ({ products, sales, customers }) => {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<{ analysis: string, suggestions: string[], risks: string } | null>(null);

  const generateReport = async () => {
    setLoading(true);
    const data = await getBusinessInsights(products, sales, customers);
    setInsights(data);
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-1000">
      <div className="relative p-1 rounded-[3rem] bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-2xl shadow-indigo-500/20 overflow-hidden group">
        <div className="relative z-10 p-12 bg-slate-900 rounded-[2.8rem] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-[10px] font-black uppercase tracking-[0.2em] mb-6"><span className="w-2 h-2 rounded-full bg-indigo-400 mr-2"></span>Gemini 3 Flash AI</div>
            <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight leading-tight">Analisi Predittiva <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">Deep Insights</span></h2>
          </div>
          <button onClick={generateReport} disabled={loading} className="bg-white text-slate-900 px-10 py-6 rounded-[2rem] font-black text-lg shadow-xl active:scale-95 disabled:opacity-50 flex items-center gap-4">
            {loading ? 'Analisi in corso...' : 'Avvia Analisi'} ✨
          </button>
        </div>
      </div>

      {insights && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-12 duration-700">
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 italic font-medium text-xl leading-relaxed">"{insights.analysis}"</div>
          <div className="space-y-6">
            {insights.suggestions.map((suggestion, i) => (
              <div key={i} className="p-8 bg-white rounded-[2.5rem] shadow-sm border border-slate-100 flex gap-6 items-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black">{i+1}</div>
                <p className="text-slate-700 text-lg font-bold">{suggestion}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIInsights;
