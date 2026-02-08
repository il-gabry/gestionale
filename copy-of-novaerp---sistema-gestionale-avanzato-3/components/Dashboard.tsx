
import React from 'react';
import { Product, Sale, Customer, Category, Activity } from '../types.ts';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  products: Product[];
  sales: Sale[];
  customers: Customer[];
  categories: Category[];
  activities: Activity[];
}

const Dashboard: React.FC<DashboardProps> = ({ products, sales, customers, categories, activities }) => {
  const totalRevenue = sales.reduce((sum, s) => sum + s.amount, 0);
  const totalStockValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const totalPotentialMargin = products.reduce((sum, p) => sum + ((p.price - p.purchasePrice) * p.stock), 0);
  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;

  const chartData = [
    { name: 'Lun', sales: 1200 },
    { name: 'Mar', sales: 1900 },
    { name: 'Mer', sales: 1500 },
    { name: 'Gio', sales: 2500 },
    { name: 'Ven', sales: 3200 },
    { name: 'Sab', sales: 4100 },
    { name: 'Dom', sales: 2800 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Fatturato Totale', value: `€${totalRevenue.toLocaleString()}`, icon: '💰', gradient: 'from-blue-500 to-indigo-600' },
          { label: 'Margine Potenziale', value: `€${totalPotentialMargin.toLocaleString()}`, icon: '📈', gradient: 'from-emerald-400 to-emerald-600' },
          { label: 'Clienti Attivi', value: customers.length, icon: '👥', gradient: 'from-violet-500 to-purple-600' },
          { label: 'Sotto Scorta', value: lowStockCount, icon: '⚠️', gradient: 'from-amber-400 to-orange-600' },
        ].map((stat, i) => (
          <div key={i} className="group bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-xl mb-4 text-white shadow-lg`}>
              {stat.icon}
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-2xl font-black mt-1 text-slate-800 tracking-tight">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 h-[450px]">
            <h3 className="text-xl font-black text-slate-800 mb-8">Andamento Vendite</h3>
            <ResponsiveContainer width="100%" height="85%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} />
                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-800">Transazioni Recenti</h3>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50/30">
                <tr>
                  <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">ID</th>
                  <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Operatore</th>
                  <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Valore</th>
                  <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sales.slice(0, 5).map(sale => (
                  <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-4 font-mono text-xs text-slate-400">#{sale.id}</td>
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center text-[8px] font-black">{sale.operatorName?.charAt(0) || 'U'}</div>
                        <span className="text-xs font-bold text-slate-700">{sale.operatorName || 'System'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-4 text-xs font-black text-slate-800">€{sale.amount.toLocaleString()}</td>
                    <td className="px-8 py-4">
                      <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${sale.status === 'Completato' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                        {sale.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl flex flex-col h-full max-h-[850px]">
          <div className="flex items-center justify-between mb-8 shrink-0">
            <h3 className="text-xl font-black tracking-tight uppercase tracking-widest text-blue-400">Attività Team</h3>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]"></span>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6">
            {activities.length > 0 ? activities.map(act => (
              <div key={act.id} className="relative pl-6 border-l-2 border-white/10 group">
                <div className="absolute left-[-5px] top-0 w-2 h-2 rounded-full bg-blue-500 group-hover:scale-150 transition-transform"></div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{act.userName}</p>
                    <span className="text-[9px] font-bold text-white/30">{act.timestamp}</span>
                  </div>
                  <p className="text-sm font-bold text-white/80">{act.action}: <span className="text-white font-black">{act.target}</span></p>
                </div>
              </div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center text-white/20">
                <span className="text-4xl mb-4">🛰️</span>
                <p className="text-[10px] font-black uppercase tracking-widest">In ascolto...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
