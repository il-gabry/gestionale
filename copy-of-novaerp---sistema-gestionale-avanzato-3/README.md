# NovaERP - Sistema Gestionale Avanzato 🚀

NovaERP è una Progressive Web App (PWA) completa per la gestione aziendale, progettata per essere veloce, sicura e intelligente.

## ✨ Caratteristiche Principali
- **Dashboard Analitica**: Monitoraggio in tempo reale di fatturato, margini e stock.
- **Gestione Magazzino**: Calcolo automatico del **Margine Unitario** e della resa lorda.
- **Scanner Barcode**: Terminale integrato per vendite e carico/scarico merci.
- **AI Insights**: Analisi predittiva del business potenziata da **Google Gemini AI**.
- **Gestione Team**: Sistema di inviti e ruoli (CEO, Admin, Staff).
- **Cloud Sync**: Sincronizzazione locale immutabile con supporto per export/import JSON e PDF.

## 🛠️ Tecnologie Utilizzate
- **React 19** & **TypeScript**
- **Tailwind CSS** (UI/UX di alta qualità)
- **Google Gemini API** (Intelligenza Artificiale)
- **Recharts** (Visualizzazione dati)
- **jsPDF** (Generazione report)

## 🚀 Installazione e Deployment
Il progetto è pronto per essere ospitato su **Vercel**, **Netlify** o **GitHub Pages**.

1. Carica i file sul tuo repository GitHub.
2. Collega il repository a Vercel.
3. Configura la variabile d'ambiente `API_KEY` con la tua chiave delle API di Google Gemini su [ai.google.dev](https://ai.google.dev/).

## 📊 Business Logic
L'applicazione calcola il **Margine Unitario** come:
`Margine = Prezzo di Vendita - Prezzo d'Acquisto`
Fornendo anche la percentuale di resa lorda per ogni singolo articolo in magazzino.

---
Sviluppato con precisione da NovaERP Team.
