
import React, { useState, useEffect } from 'react';
import { ViewType, Product, Customer, Sale, UserProfile, Category, SystemSettings, TeamMember, Activity } from './types.ts';
import { INITIAL_PRODUCTS, INITIAL_CUSTOMERS, INITIAL_SALES } from './constants.tsx';
import Layout from './components/Layout.tsx';
import Dashboard from './components/Dashboard.tsx';
import Inventory from './components/Inventory.tsx';
import BarcodeScanner from './components/BarcodeScanner.tsx';
import AIInsights from './components/AIInsights.tsx';
import Profile from './components/Profile.tsx';
import Team from './components/Team.tsx';
import JoinInvite from './components/JoinInvite.tsx';
import CloudStatus from './components/CloudStatus.tsx';

const DB_VERSION = "8.0_STABLE_STORAGE";

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat1', label: 'Materie Prime', icon: '📦' },
  { id: 'cat2', label: 'Prodotti Finiti', icon: '🏗️' },
  { id: 'cat3', label: 'Hardware', icon: '💻' },
  { id: 'cat4', label: 'Elettronica', icon: '🔌' },
  { id: 'cat5', label: 'Accessori', icon: '⌨️' }
];

const INITIAL_TEAM: TeamMember[] = [
  { id: 'T-MASTER', firstName: 'Amministratore', lastName: 'Sistema', email: 'admin@nova-erp.com', role: 'CEO', status: 'Attivo' }
];

const storage = {
  get: <T,>(key: string, defaultValue: T): T => {
    try {
      const saved = localStorage.getItem(key);
      if (saved && saved !== "undefined" && saved !== "null") {
        return JSON.parse(saved);
      }
    } catch (e) { 
      console.error(`Storage Load Error [${key}]:`, e); 
    }
    return defaultValue;
  },
  set: <T,>(key: string, value: T) => {
    try { 
      localStorage.setItem(key, JSON.stringify(value)); 
    } catch (e) { 
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        console.warn("Storage Pieno! Eseguo pulizia di emergenza...");
        localStorage.removeItem('nova_erp_activities');
        // Proviamo a rimuovere vecchi residui se presenti
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k?.includes('safety_backup')) localStorage.removeItem(k);
        }
        try { localStorage.setItem(key, JSON.stringify(value)); } catch(e2) {}
      }
    }
  }
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewType | 'join-invite'>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.has('invite') ? 'join-invite' : 'dashboard';
  });
  
  const [lastSyncTime, setLastSyncTime] = useState<string>(() => storage.get('nova_erp_last_sync', new Date().toLocaleTimeString()));
  
  const [products, setProducts] = useState<Product[]>(() => storage.get('nova_erp_products', INITIAL_PRODUCTS));
  const [categories, setCategories] = useState<Category[]>(() => storage.get('nova_erp_categories', DEFAULT_CATEGORIES));
  const [sales, setSales] = useState<Sale[]>(() => storage.get('nova_erp_sales', INITIAL_SALES));
  const [user, setUser] = useState<UserProfile>(() => storage.get('nova_erp_user', {
    firstName: 'Mario',
    lastName: 'Rossi',
    email: 'm.rossi@nova-erp.com',
    role: 'CEO',
    avatar: ''
  }));
  const [system, setSystem] = useState<SystemSettings>(() => storage.get('nova_erp_system', {
    name: 'NovaERP',
    logo: 'N'
  }));
  const [team, setTeam] = useState<TeamMember[]>(() => storage.get('nova_erp_team', INITIAL_TEAM));
  const [activities, setActivities] = useState<Activity[]>(() => storage.get('nova_erp_activities', []));
  const [customers] = useState<Customer[]>(INITIAL_CUSTOMERS);

  // PULIZIA CHIAVI OBSOLETE ALL'AVVIO
  useEffect(() => {
    const keysToKill = [
      'nova_erp_safety_backup_products', 'nova_erp_safety_backup_sales',
      'nova_erp_safety_backup_categories', 'nova_erp_safety_backup_user',
      'nova_erp_safety_backup_system', 'nova_erp_recovery_vault'
    ];
    keysToKill.forEach(k => localStorage.removeItem(k));
    storage.set('nova_erp_db_version', DB_VERSION);
  }, []);

  // Persistenza reattiva ottimizzata
  useEffect(() => { storage.set('nova_erp_user', user); }, [user]);
  useEffect(() => { storage.set('nova_erp_system', system); }, [system]);
  useEffect(() => { storage.set('nova_erp_products', products); }, [products]);
  useEffect(() => { storage.set('nova_erp_categories', categories); }, [categories]);
  useEffect(() => { storage.set('nova_erp_sales', sales); }, [sales]);
  useEffect(() => { storage.set('nova_erp_team', team); }, [team]);
  useEffect(() => { storage.set('nova_erp_activities', activities); }, [activities]);

  const addActivity = (action: string, target: string, type: Activity['type']) => {
    const newAct: Activity = {
      id: `ACT-${Date.now()}`,
      userName: `${user.firstName} ${user.lastName}`,
      action,
      target,
      timestamp: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }),
      type
    };
    // Limitiamo a 20 per risparmiare spazio
    setActivities(prev => [newAct, ...prev].slice(0, 20));
    const now = new Date().toLocaleTimeString();
    setLastSyncTime(now);
    storage.set('nova_erp_last_sync', now);
  };

  const handleManualSync = () => {
    addActivity("Salvataggio", "Database allineato", 'system');
  };

  const handleImportDatabase = (data: any) => {
    if (data.products) setProducts(data.products);
    if (data.categories) setCategories(data.categories);
    if (data.sales) setSales(data.sales);
    if (data.team) setTeam(data.team);
    if (data.system) setSystem(data.system);
    if (data.user) setUser(data.user);
    addActivity("Restore", "Database importato", 'system');
  };

  const handleSale = (newSale: Sale) => {
    const saleWithOp = { ...newSale, operatorName: `${user.firstName} ${user.lastName}` };
    setSales(prev => [saleWithOp, ...prev]);
    addActivity("Vendita", `TRX ${newSale.id}`, 'sale');
  };

  const renderView = () => {
    switch (view) {
      case 'dashboard': return <Dashboard products={products} sales={sales} customers={customers} categories={categories} activities={activities} />;
      case 'inventory': return <Inventory products={products} categories={categories} setCategories={setCategories} onDeleteProduct={(id) => { const p = products.find(x => x.id === id); setProducts(prev => prev.filter(x => x.id !== id)); if(p) addActivity("Rimozione", p.name, 'inventory'); }} onUpdateProduct={(p) => { const updatedP = { ...p, lastUpdated: new Date().toLocaleString() }; setProducts(prev => prev.map(x => x.id === p.id ? updatedP : x)); addActivity("Modifica", p.name, 'inventory'); }} onAddProduct={(p) => { const newP = { ...p, id: `PROD-${Date.now()}`, lastUpdated: new Date().toLocaleString() }; setProducts(prev => [newP, ...prev]); addActivity("Inserimento", p.name, 'inventory'); }} />;
      case 'barcode': return <BarcodeScanner products={products} setProducts={setProducts} onSale={handleSale} categories={categories} />;
      case 'team': return <Team members={team} systemName={system.name} onInvite={(m) => { const id = `T-${Date.now()}`; setTeam(prev => [...prev, {...m, id, status: 'Invitato'}]); return id; }} onRemove={(id) => setTeam(prev => prev.filter(m => m.id !== id))} />;
      case 'ai-insights': return <AIInsights products={products} sales={sales} customers={customers} />;
      case 'profile': return <Profile user={user} onUpdate={setUser} system={system} onSystemUpdate={setSystem} />;
      case 'cloud-status': return <CloudStatus activities={activities} lastSyncTime={lastSyncTime} fullData={{products, sales, categories, team, system, user}} onImport={handleImportDatabase} onManualSync={handleManualSync} />;
      default: return <Dashboard products={products} sales={sales} customers={customers} categories={categories} activities={activities} />;
    }
  };

  return (
    <Layout currentView={view === 'join-invite' ? 'dashboard' : view} setView={setView} user={user} system={system}>
      {renderView()}
    </Layout>
  );
};

export default App;
