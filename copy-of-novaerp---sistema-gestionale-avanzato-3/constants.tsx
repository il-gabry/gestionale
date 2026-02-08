
import { Product, Customer, Sale } from './types.ts';

export const INITIAL_PRODUCTS: Product[] = [
  { 
    id: '1', 
    barcode: '12345', 
    name: 'MacBook Pro M3', 
    description: 'Laptop professionale con chip M3, 16GB RAM, 512GB SSD.',
    category: 'Hardware', 
    supplier: 'Apple Distribution',
    purchasePrice: 1900,
    price: 2499, 
    taxRate: 22,
    stock: 15, 
    minStock: 5,
    unit: 'Pz'
  },
  { 
    id: '2', 
    barcode: '67890', 
    name: 'iPhone 15 Pro', 
    description: 'Smartphone con scocca in titanio e fotocamera avanzata.',
    category: 'Mobile', 
    supplier: 'Apple Distribution',
    purchasePrice: 850,
    price: 1199, 
    taxRate: 22,
    stock: 4, 
    minStock: 10,
    unit: 'Pz'
  },
  { 
    id: '3', 
    barcode: '11111', 
    name: 'Monitor Dell 27"', 
    description: 'Monitor 4K HDR con connettività USB-C.',
    category: 'Hardware', 
    supplier: 'Dell Italia',
    purchasePrice: 320,
    price: 450, 
    taxRate: 22,
    stock: 22, 
    minStock: 5,
    unit: 'Pz'
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Mario Rossi', email: 'mario.rossi@email.it', phone: '333 1234567', totalSpent: 4500, lastOrder: '2023-11-20' },
  { id: 'c2', name: 'Giulia Bianchi', email: 'giulia.b@example.com', phone: '345 9876543', totalSpent: 1200, lastOrder: '2023-12-01' },
  { id: 'c3', name: 'Tech Solutions Srl', email: 'info@techsolutions.it', phone: '02 445566', totalSpent: 15600, lastOrder: '2023-12-05' },
];

export const INITIAL_SALES: Sale[] = [
  { id: 's1', date: '2023-12-01', customerId: 'c1', customerName: 'Mario Rossi', amount: 2499, items: 1, status: 'Completato' },
  { id: 's2', date: '2023-12-02', customerId: 'c3', customerName: 'Tech Solutions Srl', amount: 5600, items: 12, status: 'Completato' },
];
