
export interface Product {
  id: string;
  barcode: string;
  name: string;
  description?: string;
  category: string;
  supplier?: string;
  purchasePrice: number;
  price: number;
  taxRate: number;
  stock: number;
  minStock: number;
  unit: string;
  lastUpdated?: string; // Timestamp dell'ultima modifica manuale o di sistema
}

export interface Category {
  id: string;
  label: string;
  icon: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalSpent: number;
  lastOrder: string;
}

export interface Sale {
  id: string;
  date: string;
  customerId: string;
  customerName: string;
  amount: number;
  items: number;
  status: 'Completato' | 'In Lavorazione' | 'Annullato';
  operatorName?: string;
}

export interface Activity {
  id: string;
  userName: string;
  action: string;
  target: string;
  timestamp: string;
  type: 'sale' | 'inventory' | 'team' | 'system';
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  role: 'CEO' | 'Admin' | 'Manager' | 'Staff';
  avatar: string;
}

export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'CEO' | 'Admin' | 'Manager' | 'Staff';
  status: 'Attivo' | 'Invitato';
  avatar?: string;
}

export interface SystemSettings {
  name: string;
  logo: string;
}

export type ViewType = 'dashboard' | 'inventory' | 'barcode' | 'customers' | 'sales' | 'ai-insights' | 'profile' | 'team' | 'cloud-status';
