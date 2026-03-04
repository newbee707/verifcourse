import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import Webcam from 'react-webcam';
import { 
  Camera, 
  ShoppingCart, 
  History, 
  AlertCircle, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  ChevronRight,
  ScanLine,
  X,
  Loader2,
  Globe,
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeItemImage, ScannedItem } from './services/gemini';

// Utility for class merging
const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

// Translations
const translations = {
  fr: {
    appName: "verifcourses",
    scan: "Scanner",
    cart: "Panier",
    history: "Historique",
    totalCart: "Total Panier",
    addManual: "Ajout Manuel",
    productName: "Nom du produit",
    unitPrice: "Prix unitaire (€)",
    addToCart: "Ajouter au panier",
    estimatedTotal: "Total estimé",
    cashierTotal: "Total affiché en caisse",
    validate: "Valider mes courses",
    save: "Enregistrer",
    wantToSave: "Enregistrer ?",
    yes: "Oui",
    no: "Non",
    saveSession: "Enregistrer la session",
    emptyCart: "Votre panier est vide",
    startScanning: "Commencez à scanner des articles",
    noHistory: "Aucun historique disponible",
    discrepancy: "d'écart",
    onboardingTitle: "Bienvenue sur verifcourses",
    onboarding1: "1. Scannez l'article et son prix en rayon",
    onboarding2: "2. Vérifiez ou ajustez le prix détecté",
    onboarding3: "3. Comparez le total avec la caisse",
    getStarted: "C'est parti !",
    confirmScan: "Confirmer l'article",
    scanPlaceholder: "Ex: Sandwich Poulet",
    identifyError: "Le scan n'a pas pu identifier l'article.",
    captureError: "Impossible de capturer l'image.",
    analysisError: "Erreur lors de l'analyse.",
    storeName: "Mon Magasin",
    storeNameLabel: "Nom du magasin",
    historyTitle: "Historique des courses",
    clearFilter: "Effacer le filtre",
    help: "Aide",
    howItWorks: "Comment ça marche ?",
    masterBudget: "Maîtrisez votre budget en trois étapes simples.",
    step1Title: "1. Photo du produit",
    step1Desc: "Prenez une photo claire du produit et de son nom.",
    step2Title: "2. Incluez le prix rayon",
    step2Desc: "L'IA doit voir le produit ET l'étiquette de prix en même temps.",
    step3Title: "3. Vérifiez & Comparez",
    step3Desc: "Le total se calcule tout seul. Comparez-le avec le ticket de caisse à la fin !",
    gotIt: "C'est compris, je commence !",
    lang: "Langue",
    historyOfDiscrepancies: "Historique des Écarts",
    clear: "EFFACER",
    entries: "PASSAGES",
    totalDiscrepancy: "ÉCART TOTAL",
    storeStatsTitle: "CUMUL PAR MAGASIN (CLIQUEZ POUR FILTRER)",
    correct: "CORRECTS",
    over: "TROP CHER",
    under: "MOINS CHER",
    lastEntries: "DERNIERS PASSAGES",
    checkoutVerification: "Vérification Caisse",
    cashierPlaceholder: "Total caissière...",
    productLabel: "PRODUIT",
    idealScanFrame: "CADRE DE SCAN IDÉAL",
    shelf: "Rayon",
    entriesCount: "PASSAGES : ",
    totalLabel: "Total: ",
    sessionDetails: "Détails de la session",
    items: "Articles",
    confirmClear: "Voulez-vous vraiment tout effacer ?",
    confirmDeleteStore: "Effacer ce magasin ?"
  },
  en: {
    appName: "verifcourses",
    scan: "Scan",
    cart: "Cart",
    history: "History",
    totalCart: "Cart Total",
    addManual: "Manual Add",
    productName: "Product Name",
    unitPrice: "Unit Price (€)",
    addToCart: "Add to Cart",
    estimatedTotal: "Estimated Total",
    cashierTotal: "Total at Checkout",
    validate: "Validate Shopping",
    save: "Save",
    wantToSave: "Save?",
    yes: "Yes",
    no: "No",
    saveSession: "Save Session",
    emptyCart: "Your cart is empty",
    startScanning: "Start scanning items",
    noHistory: "No history available",
    discrepancy: "difference",
    onboardingTitle: "Welcome to verifcourses",
    onboarding1: "1. Scan the item and its shelf price",
    onboarding2: "2. Check or adjust the detected price",
    onboarding3: "3. Compare the total at checkout",
    getStarted: "Let's go!",
    confirmScan: "Confirm Item",
    scanPlaceholder: "Ex: Chicken Sandwich",
    identifyError: "Scan could not identify the item.",
    captureError: "Could not capture image.",
    analysisError: "Error during analysis.",
    storeName: "My Store",
    storeNameLabel: "Store Name",
    historyTitle: "Shopping History",
    clearFilter: "Clear Filter",
    help: "Help",
    howItWorks: "How does it work?",
    masterBudget: "Master your budget in three simple steps.",
    step1Title: "1. Product Photo",
    step1Desc: "Take a clear photo of the product and its name.",
    step2Title: "2. Include Shelf Price",
    step2Desc: "The AI must see the product AND the price tag at the same time.",
    step3Title: "3. Check & Compare",
    step3Desc: "The total calculates itself. Compare it with the receipt at the end!",
    gotIt: "Got it, let's start!",
    lang: "Language",
    historyOfDiscrepancies: "History of Discrepancies",
    clear: "CLEAR",
    entries: "ENTRIES",
    totalDiscrepancy: "TOTAL DISCREPANCY",
    storeStatsTitle: "TOTAL BY STORE (CLICK TO FILTER)",
    correct: "CORRECT",
    over: "OVER",
    under: "UNDER",
    lastEntries: "LAST ENTRIES",
    checkoutVerification: "Checkout Verification",
    cashierPlaceholder: "Cashier total...",
    productLabel: "PRODUCT",
    idealScanFrame: "IDEAL SCAN FRAME",
    shelf: "Shelf",
    entriesCount: "ENTRIES : ",
    totalLabel: "Total: ",
    sessionDetails: "Session Details",
    items: "Items",
    confirmClear: "Are you sure you want to clear everything?",
    confirmDeleteStore: "Delete this store?"
  },
  de: {
    appName: "verifcourses",
    scan: "Scannen",
    cart: "Warenkorb",
    history: "Verlauf",
    totalCart: "Gesamtsumme",
    addManual: "Manuell hinzufügen",
    productName: "Produktname",
    unitPrice: "Einzelpreis (€)",
    addToCart: "In den Warenkorb",
    estimatedTotal: "Geschätzte Summe",
    cashierTotal: "Summe an der Kasse",
    validate: "Einkauf bestätigen",
    save: "Speichern",
    wantToSave: "Speichern?",
    yes: "Ja",
    no: "Nein",
    saveSession: "Sitzung speichern",
    emptyCart: "Ihr Warenkorb ist leer",
    startScanning: "Fangen Sie an, Artikel zu scannen",
    noHistory: "Kein Verlauf verfügbar",
    discrepancy: "Differenz",
    onboardingTitle: "Willkommen bei verifcourses",
    onboarding1: "1. Scannen Sie den Artikel und den Preis",
    onboarding2: "2. Prüfen oder passen Sie den Preis an",
    onboarding3: "3. Vergleichen Sie die Summe an der Kasse",
    getStarted: "Los geht's!",
    confirmScan: "Artikel bestätigen",
    scanPlaceholder: "Z.B. Hähnchen-Sandwich",
    identifyError: "Scan konnte den Artikel nicht identifizieren.",
    captureError: "Bild konnte nicht erfasst werden.",
    analysisError: "Fehler bei der Analyse.",
    storeName: "Mein Geschäft",
    storeNameLabel: "Geschäftsname",
    historyTitle: "Einkaufsverlauf",
    clearFilter: "Filter löschen",
    help: "Hilfe",
    howItWorks: "Wie funktioniert es?",
    masterBudget: "Meistern Sie Ihr Budget in drei einfachen Schritten.",
    step1Title: "1. Produktfoto",
    step1Desc: "Machen Sie ein klares Foto des Produkts und seines Namens.",
    step2Title: "2. Regalpreis einbeziehen",
    step2Desc: "Die KI muss das Produkt UND das Preisschild gleichzeitig sehen.",
    step3Title: "3. Prüfen & Vergleichen",
    step3Desc: "Die Summe berechnet sich von selbst. Vergleichen Sie sie am Ende mit dem Kassenbon!",
    gotIt: "Verstanden, fangen wir an!",
    lang: "Sprache",
    historyOfDiscrepancies: "Abweichungsverlauf",
    clear: "LÖSCHEN",
    entries: "DURCHGÄNGE",
    totalDiscrepancy: "GESAMTABWEICHUNG",
    storeStatsTitle: "SUMME PRO GESCHÄFT (ZUM FILTERN KLICKEN)",
    correct: "KORREKT",
    over: "ZU TEUER",
    under: "GÜNSTIGER",
    lastEntries: "LETZTE DURCHGÄNGE",
    checkoutVerification: "Kassenprüfung",
    cashierPlaceholder: "Kassensumme...",
    productLabel: "PRODUKT",
    idealScanFrame: "IDEALER SCAN-RAHMEN",
    shelf: "Regal",
    entriesCount: "DURCHGÄNGE : ",
    totalLabel: "Gesamt: ",
    sessionDetails: "Sitzungsdetails",
    items: "Artikel",
    confirmClear: "Möchten Sie wirklich alles löschen?",
    confirmDeleteStore: "Dieses Geschäft löschen?"
  }
};

export interface CheckoutSession {
  id: string;
  timestamp: number;
  storeName: string;
  items: ScannedItem[];
  appTotal: number;
  cashierTotal: number;
  discrepancy: number;
}

export default function App() {
  const [language, setLanguage] = useState<'fr' | 'en' | 'de'>(() => {
    const saved = localStorage.getItem('verifcourses_lang');
    return (saved as any) || 'fr';
  });

  const [items, setItems] = useState<ScannedItem[]>(() => {
    const saved = localStorage.getItem('verifcourses_items');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentStoreName, setCurrentStoreName] = useState<string>(() => {
    return localStorage.getItem('verifcourses_store_name') || '';
  });
  const [history, setHistory] = useState<CheckoutSession[]>(() => {
    const saved = localStorage.getItem('verifcourses_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedSession, setSelectedSession] = useState<CheckoutSession | null>(null);
  const [view, setView] = useState<'scan' | 'cart' | 'help'>('scan');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [isManualEntry, setIsManualEntry] = useState(false);
  const [isReviewingScan, setIsReviewingScan] = useState(false);
  const [isSavingSession, setIsSavingSession] = useState(false);
  const [isCashierVerified, setIsCashierVerified] = useState(false);
  const [manualData, setManualData] = useState({ name: '', price: '' });
  const [cashierTotal, setCashierTotal] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [lastScanned, setLastScanned] = useState<ScannedItem | null>(null);
  const [historyFilter, setHistoryFilter] = useState<string | null>(null);

  const webcamRef = useRef<Webcam>(null);
  const t = translations[language];

  // Persist data
  useEffect(() => {
    localStorage.setItem('verifcourses_items', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('verifcourses_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('verifcourses_store_name', currentStoreName);
  }, [currentStoreName]);

  useEffect(() => {
    localStorage.setItem('verifcourses_lang', language);
  }, [language]);

  const storeStats = useMemo(() => {
    const stats: Record<string, { count: number; discrepancy: number; correct: number; over: number; under: number }> = {};
    history.forEach(session => {
      const name = session.storeName || t.storeName;
      if (!stats[name]) {
        stats[name] = { count: 0, discrepancy: 0, correct: 0, over: 0, under: 0 };
      }
      stats[name].count++;
      stats[name].discrepancy += session.discrepancy;
      if (session.discrepancy === 0) stats[name].correct++;
      else if (session.discrepancy > 0) stats[name].over++;
      else stats[name].under++;
    });
    return stats;
  }, [history, t.storeName]);

  const filteredHistory = useMemo(() => {
    if (!historyFilter) return history;
    return history.filter(session => session.storeName === historyFilter);
  }, [history, historyFilter]);

  const capture = useCallback(async () => {
    if (!webcamRef.current || isScanning) return;
    
    setIsScanning(true);
    setScanProgress(0);
    setError(null);
    
    const progressInterval = setInterval(() => {
      setScanProgress(prev => Math.min(prev + 5, 90));
    }, 50);

    await new Promise(resolve => setTimeout(resolve, 1000));
    clearInterval(progressInterval);
    
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      setError(t.captureError);
      setIsScanning(false);
      return;
    }

    setScanProgress(95);
    const base64Data = imageSrc.split(',')[1];
    
    try {
      const result = await analyzeItemImage(base64Data);
      setScanProgress(100);

      if (result && result.name && result.name.trim() !== "") {
        setManualData({ 
          name: result.name, 
          price: result.actualPrice ? result.actualPrice.toString() : '' 
        });
        setIsReviewingScan(true);
      } else {
        setError(t.identifyError);
      }
    } catch (err) {
      setError(t.analysisError);
    } finally {
      setIsScanning(false);
      setTimeout(() => setScanProgress(0), 500);
    }
  }, [webcamRef, isScanning, t]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(manualData.price.replace(',', '.'));
    if (!manualData.name || isNaN(price)) return;

    const newItem: ScannedItem = {
      id: Math.random().toString(36).substring(7),
      name: manualData.name,
      displayedPrice: price,
      actualPrice: price,
      timestamp: Date.now(),
    };

    setItems(prev => [newItem, ...prev]);
    setLastScanned(newItem);
    setIsManualEntry(false);
    setIsReviewingScan(false);
    setManualData({ name: '', price: '' });
    setTimeout(() => setLastScanned(null), 3000);
  };

  const totalActual = items.reduce((sum, item) => sum + item.actualPrice, 0);
  const currentCashierTotal = parseFloat(cashierTotal.replace(',', '.'));
  const currentDiscrepancy = !isNaN(currentCashierTotal) ? currentCashierTotal - totalActual : 0;

  const handleVerifyCashier = () => {
    if (!cashierTotal) return;
    setIsCashierVerified(true);
  };

  const validateCheckout = () => {
    if (items.length === 0) return;
    
    const newSession: CheckoutSession = {
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
      storeName: currentStoreName || t.storeName,
      items: [...items],
      appTotal: totalActual,
      cashierTotal: isNaN(currentCashierTotal) ? totalActual : currentCashierTotal,
      discrepancy: currentDiscrepancy
    };
    
    setHistory(prev => [newSession, ...prev]);
    setItems([]);
    setCashierTotal('');
    setIsCashierVerified(false);
    setView('help');
  };

  const clearHistory = () => {
    if (window.confirm(t.confirmClear)) {
      setHistory([]);
      setHistoryFilter(null);
    }
  };

  const removeHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(session => session.id !== id));
  };

  const removeStoreHistory = (storeName: string) => {
    if (window.confirm(t.confirmDeleteStore)) {
      setHistory(prev => prev.filter(session => session.storeName !== storeName));
      if (historyFilter === storeName) setHistoryFilter(null);
    }
  };

  const totalHistoryDiscrepancy = history.reduce((sum, session) => sum + session.discrepancy, 0);

  return (
    <div className="min-h-screen text-stone-900 font-sans selection:bg-emerald-100 relative">
      {/* Background Image with Tint */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1920")',
        }}
      >
        <div className="absolute inset-0 bg-emerald-900/40 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-stone-200/50 z-50 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
              <ScanLine size={24} />
            </div>
            <div>
              <h1 className="font-display font-semibold text-xl tracking-tight text-stone-800 leading-none mb-1">verifcourses</h1>
              <p className="text-[8px] font-semibold text-emerald-600 tracking-widest uppercase">I.K.B CRÉATIONS</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setView('help')}
              className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 hover:bg-emerald-100 transition-colors"
            >
              <History size={20} />
            </button>
            <div className="text-right">
              <p className="text-[10px] font-semibold text-stone-600 uppercase tracking-widest leading-none mb-1">{t.totalCart}</p>
              <p className="text-xl font-display font-semibold text-emerald-600 leading-none">
                {totalActual.toFixed(2)} <span className="text-sm">€</span>
              </p>
            </div>
            <button 
              onClick={() => {
                const langs: ('fr' | 'en' | 'de')[] = ['fr', 'en', 'de'];
                const next = langs[(langs.indexOf(language) + 1) % langs.length];
                setLanguage(next);
              }}
              className="w-8 h-8 bg-stone-100/50 rounded-full text-stone-400 flex items-center justify-center"
            >
              <Globe size={14} />
            </button>
          </div>
        </header>

        <main className="pt-20 pb-24 px-4 max-w-md mx-auto">
          <AnimatePresence mode="wait">
            {view === 'scan' && (
              <motion.div
                key="scan"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="relative aspect-[3/4] rounded-[2.5rem] overflow-hidden bg-black shadow-2xl border-4 border-white">
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{ facingMode: "environment" }}
                    className="w-full h-full object-cover"
                    mirrored={false}
                    imageSmoothing={true}
                    forceScreenshotSourceSize={true}
                    disablePictureInPicture={true}
                    onUserMedia={() => {}}
                    onUserMediaError={() => {}}
                    screenshotQuality={1}
                  />
                  
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                    <div className="w-64 h-64 border-2 border-white/30 rounded-2xl relative">
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-lg" />
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-lg" />
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-lg" />
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-lg" />
                      
                      {isScanning && (
                        <motion.div 
                          initial={{ top: "0%" }}
                          animate={{ top: "100%" }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                          className="absolute left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.8)]"
                        />
                      )}
                    </div>
                  </div>

                  <div className="absolute bottom-8 left-0 right-0 flex flex-col items-center gap-4">
                    {error && (
                      <div className="bg-red-500/90 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-medium shadow-lg">
                        {error}
                      </div>
                    )}
                    <button
                      onClick={capture}
                      disabled={isScanning}
                      className={cn(
                        "w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-all active:scale-95",
                        isScanning ? "bg-stone-400" : "bg-emerald-500 hover:bg-emerald-600"
                      )}
                    >
                      {isScanning ? <Loader2 className="text-white animate-spin" size={32} /> : <Camera className="text-white" size={32} />}
                    </button>
                  </div>
                </div>

                <button 
                  onClick={() => setIsManualEntry(true)}
                  className="w-full py-4 bg-white/90 backdrop-blur-md border-2 border-stone-200/50 rounded-2xl text-stone-600 font-semibold flex items-center justify-center gap-2 hover:bg-stone-50 transition-colors shadow-lg"
                >
                  <Plus size={20} />
                  {t.addManual}
                </button>
              </motion.div>
            )}

            {view === 'cart' && (
              <motion.div
                key="cart"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Total Card */}
                <div className="bg-emerald-600 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
                  <ShoppingCart size={120} className="absolute -top-4 -right-4 opacity-10 rotate-12" />
                  <div className="relative z-10">
                    <p className="text-5xl font-display font-semibold mb-8">{totalActual.toFixed(2)} €</p>
                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <p className="text-[10px] uppercase tracking-widest font-semibold opacity-60 mb-1">TOTAL RAYON</p>
                        <p className="text-xl font-display font-semibold">{totalActual.toFixed(2)} €</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest font-semibold opacity-60 mb-1">DIFFÉRENCE</p>
                        <p className={cn("text-xl font-display font-semibold", isCashierVerified && currentDiscrepancy > 0 ? "text-red-300" : isCashierVerified && currentDiscrepancy < 0 ? "text-emerald-300" : "")}>
                          {isCashierVerified ? (currentDiscrepancy > 0 ? '+' : '') + currentDiscrepancy.toFixed(2) : '0.00'} €
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {items.length > 0 ? (
                  <>
                    {/* Cashier Verification Card */}
                    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-stone-200/50">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                          <History size={20} />
                        </div>
                        <h2 className="text-lg font-display font-semibold">{t.checkoutVerification}</h2>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-600 mb-2">{t.cashierTotal}</p>
                          <div className="relative">
                            <input 
                              type="text" 
                              value={cashierTotal}
                              onChange={(e) => {
                                setCashierTotal(e.target.value);
                                setIsCashierVerified(false);
                              }}
                              placeholder={t.cashierPlaceholder}
                              className="w-full bg-stone-50 border-2 border-stone-100 rounded-2xl p-5 pr-16 text-lg font-display font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                            />
                            <button 
                              onClick={handleVerifyCashier}
                              className={cn(
                                "absolute right-2 top-2 bottom-2 px-4 rounded-xl font-semibold text-xs transition-all",
                                isCashierVerified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                              )}
                            >
                              {isCashierVerified ? <CheckCircle2 size={16} /> : "OK"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Save Button - Only visible after verification */}
                    <AnimatePresence>
                      {isCashierVerified && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="flex gap-3"
                        >
                          <div className="flex-1 bg-white/90 backdrop-blur-md rounded-[2rem] px-6 py-5 flex items-center gap-3 border-2 border-emerald-100 shadow-lg">
                            <HelpCircle size={20} className="text-emerald-600" />
                            <span className="font-semibold text-stone-700">{t.wantToSave}</span>
                          </div>
                          <button 
                            onClick={() => setIsSavingSession(true)}
                            className="px-8 py-5 bg-emerald-600 text-white rounded-[2rem] font-semibold shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
                          >
                            {t.yes}
                          </button>
                          <button 
                            onClick={() => {
                              setItems([]);
                              setCashierTotal('');
                              setIsCashierVerified(false);
                            }}
                            className="px-8 py-5 bg-red-500 text-white rounded-[2rem] font-semibold shadow-xl shadow-red-500/20 active:scale-95 transition-all"
                          >
                            {t.no}
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Items List */}
                    <div className="space-y-4">
                      {items.map(item => (
                        <div key={item.id} className="bg-white rounded-[2.5rem] p-6 shadow-md border border-stone-200/50 flex items-center gap-4">
                          <div className="w-12 h-12 bg-stone-50 rounded-2xl flex items-center justify-center text-stone-400">
                            <ShoppingCart size={20} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-display font-semibold text-stone-800 truncate tracking-tight">{item.name}</p>
                            <p className="text-[10px] text-stone-600 font-medium">{t.shelf}: {item.actualPrice.toFixed(2)} €</p>
                          </div>
                          <div className="text-right">
                            <p className="font-display font-semibold text-stone-800">{item.actualPrice.toFixed(2)} €</p>
                            <button onClick={() => setItems(prev => prev.filter(i => i.id !== item.id))} className="text-stone-200 hover:text-red-400 transition-colors p-1">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="py-12 flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-emerald-500 shadow-lg mb-4 border border-stone-100">
                      <ShoppingCart size={24} />
                    </div>
                    <h3 className="text-xl font-display font-semibold text-stone-400 mb-1">{t.emptyCart}</h3>
                    <p className="text-emerald-500 text-[10px] font-semibold uppercase tracking-[0.2em] mt-2">{t.startScanning}</p>
                  </div>
                )}
              </motion.div>
            )}

            {view === 'help' && (
              <motion.div
                key="help"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                {/* History Stats Card - Only visible if history exists */}
                {history.length > 0 && (
                  <div className="bg-white/95 backdrop-blur-sm rounded-[2.5rem] p-8 shadow-xl border border-stone-200/50">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3">
                        <History size={20} className="text-emerald-600" />
                        <h2 className="text-lg font-display font-semibold text-stone-800 tracking-tight">{t.historyOfDiscrepancies}</h2>
                      </div>
                      <button onClick={clearHistory} className="text-[10px] font-semibold text-red-400 tracking-widest uppercase hover:opacity-70 transition-opacity">{t.clear}</button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-stone-50 rounded-3xl p-6 border border-stone-100">
                        <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-600 mb-2">{t.entries}</p>
                        <p className="text-3xl font-display font-semibold text-stone-800">{history.length}</p>
                      </div>
                      <div className="bg-emerald-50/50 rounded-3xl p-6 border border-emerald-100">
                        <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-600 mb-2">{t.totalDiscrepancy}</p>
                        <p className={cn("text-3xl font-display font-semibold", totalHistoryDiscrepancy > 0 ? "text-red-500" : "text-emerald-500")}>
                          {totalHistoryDiscrepancy > 0 ? '+' : ''}{totalHistoryDiscrepancy.toFixed(2)} €
                        </p>
                      </div>
                    </div>

                    <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-600 mb-4">{t.storeStatsTitle}</p>
                    
                    <div className="space-y-4 mb-8">
                      {Object.entries(storeStats).map(([name, stats]) => {
                        const s = stats as { count: number; discrepancy: number; correct: number; over: number; under: number };
                        return (
                          <div key={name} className="relative group">
                            <button 
                              onClick={() => setHistoryFilter(historyFilter === name ? null : name)}
                              className={cn(
                                "w-full text-left bg-stone-50 rounded-3xl p-6 border transition-all active:scale-[0.98]",
                                historyFilter === name ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-stone-100 hover:border-stone-200"
                              )}
                            >
                              <div className="flex justify-between items-start mb-4">
                                <h3 className="font-display font-semibold text-lg text-stone-800 tracking-tight">{name}</h3>
                                <p className={cn("font-display font-semibold text-lg", s.discrepancy > 0 ? "text-red-500" : "text-emerald-500")}>
                                  {s.discrepancy > 0 ? '+' : ''}{s.discrepancy.toFixed(2)} €
                                </p>
                              </div>
                              <div className="grid grid-cols-4 gap-2 text-center">
                                <div>
                                  <p className="text-[8px] uppercase font-semibold text-stone-600 mb-1">{t.entries}</p>
                                  <p className="text-xs font-semibold text-stone-800">{s.count}</p>
                                </div>
                                <div>
                                  <p className="text-[8px] uppercase font-semibold text-stone-600 mb-1">{t.correct}</p>
                                  <p className="text-xs font-semibold text-emerald-500">{s.correct}</p>
                                </div>
                                <div>
                                  <p className="text-[8px] uppercase font-semibold text-stone-600 mb-1">{t.over}</p>
                                  <p className="text-xs font-semibold text-red-500">{s.over}</p>
                                </div>
                                <div>
                                  <p className="text-[8px] uppercase font-semibold text-stone-600 mb-1">{t.under}</p>
                                  <p className="text-xs font-semibold text-emerald-500">{s.under}</p>
                                </div>
                              </div>
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                removeStoreHistory(name);
                              }}
                              className="absolute top-4 right-4 p-2 bg-red-50 text-red-500 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100 z-10"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-600">
                        {historyFilter ? `${t.entriesCount}${historyFilter}` : t.lastEntries}
                      </p>
                      {historyFilter && (
                        <button 
                          onClick={() => setHistoryFilter(null)}
                          className="text-[10px] font-semibold text-emerald-600 tracking-widest uppercase hover:opacity-70 transition-opacity"
                        >
                          {t.clearFilter}
                        </button>
                      )}
                    </div>
                    <div className="space-y-6">
                      {filteredHistory.slice(0, historyFilter ? undefined : 5).map(session => (
                        <div key={session.id} className="relative group">
                          <button 
                            onClick={() => setSelectedSession(session)}
                            className="w-full flex items-center justify-between group text-left active:scale-[0.98] transition-transform pr-10"
                          >
                            <div>
                              <p className="font-display font-semibold text-stone-800 tracking-tight">{session.storeName} <span className="text-[10px] text-stone-600 font-normal ml-2">{new Date(session.timestamp).toLocaleDateString()}</span></p>
                              <p className="text-[10px] text-stone-600 font-medium">{t.totalLabel}{session.cashierTotal.toFixed(2)} €</p>
                            </div>
                            <div className="flex items-center gap-4">
                              <p className={cn("font-display font-semibold", session.discrepancy > 0 ? "text-red-500" : "text-emerald-500")}>
                                {session.discrepancy > 0 ? '+' : ''}{session.discrepancy.toFixed(2)} €
                              </p>
                              <div className="text-stone-200 group-hover:text-emerald-500 transition-colors">
                                <ChevronRight size={16} />
                              </div>
                            </div>
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              removeHistoryItem(session.id);
                            }}
                            className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-stone-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 z-10"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* How it works header */}
                <div className="mb-8 px-2 text-center">
                  <h2 className="text-3xl font-display font-semibold text-white mb-2 tracking-tight">{t.howItWorks}</h2>
                  <p className="text-stone-200 text-sm font-medium">{t.masterBudget}</p>
                </div>

                {/* Steps Cards */}
                <div className="space-y-4">
                  <div className="bg-white/95 backdrop-blur-sm rounded-[2rem] p-6 shadow-xl border border-stone-200/50 flex items-center gap-6">
                    <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0 shadow-sm">
                      <Camera size={32} />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-stone-800 mb-1 tracking-tight">{t.step1Title}</h3>
                      <p className="text-stone-600 text-xs leading-relaxed">{t.step1Desc}</p>
                    </div>
                  </div>

                  <div className="bg-white/95 backdrop-blur-sm rounded-[2rem] p-6 shadow-xl border border-stone-200/50 flex items-center gap-6">
                    <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-600/20">
                      <ScanLine size={32} />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-stone-800 mb-1 tracking-tight">{t.step2Title}</h3>
                      <p className="text-stone-600 text-xs leading-relaxed">
                        {t.step2Desc}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white/95 backdrop-blur-sm rounded-[2rem] p-6 shadow-xl border border-stone-200/50 flex items-center gap-6">
                    <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0 shadow-sm">
                      <CheckCircle2 size={32} />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-stone-800 mb-1 tracking-tight">{t.step3Title}</h3>
                      <p className="text-stone-600 text-xs leading-relaxed">{t.step3Desc}</p>
                    </div>
                  </div>
                </div>

                {/* Scan Frame Preview */}
                <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white/50 aspect-[4/3]">
                  <img 
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1920" 
                    alt="Scan preview" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {/* Green Filter Overlay */}
                  <div className="absolute inset-0 bg-emerald-900/60 backdrop-blur-[1px]" />
                  
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                    <div className="w-full h-full border-2 border-emerald-400/50 rounded-3xl relative">
                      <div className="absolute top-4 left-4 bg-stone-800/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/20">
                        <p className="text-[10px] font-display font-semibold text-white uppercase tracking-widest">{t.productLabel}</p>
                      </div>
                      <div className="absolute bottom-4 right-4 bg-emerald-500/90 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20 shadow-lg">
                        <p className="text-lg font-display font-semibold text-white">2.50 €</p>
                      </div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 border-2 border-emerald-400 rounded-full flex items-center justify-center">
                        <Camera size={32} className="text-emerald-400" />
                      </div>
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                        <p className="text-[8px] font-display font-semibold text-emerald-400 uppercase tracking-[0.2em]">{t.idealScanFrame}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <button 
                  onClick={() => setView('scan')}
                  className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-display font-semibold text-lg shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 active:scale-95 transition-all group tracking-tight"
                >
                  {t.gotIt}
                  <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Session Details Modal */}
        <AnimatePresence>
          {selectedSession && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
            >
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl max-h-[80vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xl font-display font-semibold tracking-tight">{selectedSession.storeName}</h3>
                    <p className="text-xs text-stone-500">{new Date(selectedSession.timestamp).toLocaleString()}</p>
                  </div>
                  <button onClick={() => setSelectedSession(null)} className="p-2 bg-stone-100 rounded-full text-stone-400">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-stone-50 rounded-2xl p-4 border border-stone-100">
                      <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-600 mb-1">{t.cashierTotal}</p>
                      <p className="text-lg font-display font-semibold text-stone-800">{selectedSession.cashierTotal.toFixed(2)} €</p>
                    </div>
                    <div className={cn("rounded-2xl p-4 border", selectedSession.discrepancy > 0 ? "bg-red-50 border-red-100" : "bg-emerald-50 border-emerald-100")}>
                      <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-600 mb-1">{t.discrepancy}</p>
                      <p className={cn("text-lg font-display font-semibold", selectedSession.discrepancy > 0 ? "text-red-500" : "text-emerald-500")}>
                        {selectedSession.discrepancy > 0 ? '+' : ''}{selectedSession.discrepancy.toFixed(2)} €
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-600 mb-3">{t.items}</p>
                    <div className="space-y-3">
                      {selectedSession.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-stone-50 rounded-xl border border-stone-100">
                          <p className="font-display font-semibold text-stone-800 text-sm">{item.name}</p>
                          <p className="font-display font-semibold text-stone-800 text-sm">{item.actualPrice.toFixed(2)} €</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      if (confirm('Supprimer cette session ?')) {
                        removeHistoryItem(selectedSession.id);
                        setSelectedSession(null);
                      }
                    }}
                    className="w-full py-3 text-red-500 font-semibold text-sm hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 size={16} />
                    {t.clear}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Manual Entry or Review Scan Modal */}
        <AnimatePresence>
          {(isManualEntry || isReviewingScan) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
            >
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl"
              >
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-display font-semibold">{isReviewingScan ? t.confirmScan : t.addManual}</h3>
                  <button onClick={() => { setIsManualEntry(false); setIsReviewingScan(false); }} className="p-2 bg-stone-100 rounded-full text-stone-400">
                    <X size={20} />
                  </button>
                </div>
                
                <form onSubmit={handleManualSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-semibold text-stone-600">{t.productName}</label>
                    <input 
                      autoFocus
                      type="text" 
                      value={manualData.name}
                      onChange={(e) => setManualData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder={t.scanPlaceholder}
                      className="w-full p-4 bg-stone-50 border-2 border-stone-100 rounded-2xl focus:border-emerald-500 focus:outline-none transition-colors"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-semibold text-stone-600">{t.unitPrice}</label>
                    <input 
                      type="text" 
                      inputMode="decimal"
                      value={manualData.price}
                      onChange={(e) => setManualData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="0.00"
                      className="w-full p-4 bg-stone-50 border-2 border-stone-100 rounded-2xl focus:border-emerald-500 focus:outline-none transition-colors font-display font-semibold text-xl"
                    />
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-display font-semibold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-colors"
                  >
                    {t.addToCart}
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Save Session Modal */}
        <AnimatePresence>
          {isSavingSession && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
            >
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl"
              >
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-display font-semibold">{t.saveSession}</h3>
                  <button onClick={() => setIsSavingSession(false)} className="p-2 bg-stone-100 rounded-full text-stone-400">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-semibold text-stone-600">{t.storeNameLabel}</label>
                    <input 
                      autoFocus
                      type="text" 
                      list="store-suggestions"
                      value={currentStoreName}
                      onChange={(e) => setCurrentStoreName(e.target.value)}
                      placeholder={t.storeName}
                      className="w-full p-4 bg-stone-50 border-2 border-stone-100 rounded-2xl focus:border-emerald-500 focus:outline-none transition-colors"
                    />
                    <datalist id="store-suggestions">
                      {Array.from(new Set(history.map(s => s.storeName))).map(name => (
                        <option key={name} value={name} />
                      ))}
                    </datalist>
                  </div>
                  
                  <button 
                    onClick={() => {
                      validateCheckout();
                      setIsSavingSession(false);
                    }}
                    className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-display font-semibold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-colors"
                  >
                    {t.save}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Session Details Modal */}
        <AnimatePresence>
          {selectedSession && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
            >
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl max-h-[85vh] overflow-hidden flex flex-col"
              >
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xl font-display font-semibold text-stone-800 tracking-tight">{selectedSession.storeName}</h3>
                    <p className="text-xs text-stone-500">{new Date(selectedSession.timestamp).toLocaleString()}</p>
                  </div>
                  <button onClick={() => setSelectedSession(null)} className="p-2 bg-stone-100 rounded-full text-stone-400">
                    <X size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
                    <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-500 mb-1">{t.cashierTotal}</p>
                    <p className="text-lg font-display font-semibold text-stone-800">{selectedSession.cashierTotal.toFixed(2)} €</p>
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl border",
                    selectedSession.discrepancy === 0 ? "bg-emerald-50 border-emerald-100" : 
                    selectedSession.discrepancy > 0 ? "bg-red-50 border-red-100" : "bg-emerald-50 border-emerald-100"
                  )}>
                    <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-500 mb-1">ÉCART</p>
                    <p className={cn(
                      "text-lg font-display font-semibold",
                      selectedSession.discrepancy === 0 ? "text-emerald-600" : 
                      selectedSession.discrepancy > 0 ? "text-red-600" : "text-emerald-600"
                    )}>
                      {(selectedSession.discrepancy > 0 ? '+' : '') + selectedSession.discrepancy.toFixed(2)} €
                    </p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 mb-6 pr-2 custom-scrollbar">
                  <p className="text-[10px] uppercase tracking-widest font-semibold text-stone-500 mb-2">{t.items}</p>
                  {selectedSession.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-stone-50 rounded-xl border border-stone-100">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-stone-400 border border-stone-200">
                          <ShoppingCart size={14} />
                        </div>
                        <p className="text-sm font-medium text-stone-700 truncate max-w-[150px]">{item.name}</p>
                      </div>
                      <p className="text-sm font-display font-semibold text-stone-800">{item.actualPrice.toFixed(2)} €</p>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => {
                    removeHistoryItem(selectedSession.id);
                    setSelectedSession(null);
                  }}
                  className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
                >
                  <Trash2 size={18} />
                  {t.clear}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-stone-200/50 z-50 px-6 py-4">
          <div className="max-w-md mx-auto flex justify-between items-center">
            <button 
              onClick={() => setView('scan')}
              className={cn("flex flex-col items-center gap-1 transition-colors", view === 'scan' ? "text-emerald-600" : "text-stone-600")}
            >
              <Camera size={24} strokeWidth={view === 'scan' ? 2.5 : 2} />
              <span className="text-[10px] font-semibold uppercase tracking-wider">{t.scan}</span>
            </button>
            
            <div className="w-px h-8 bg-stone-100" />

            <button 
              onClick={() => setView('help')}
              className={cn("flex flex-col items-center gap-1 transition-colors", view === 'help' ? "text-emerald-600" : "text-stone-600")}
            >
              <History size={24} strokeWidth={view === 'help' ? 2.5 : 2} />
              <span className="text-[10px] font-semibold uppercase tracking-wider">{t.help}</span>
            </button>
            
            <div className="w-px h-8 bg-stone-100" />

            <button 
              onClick={() => setView('cart')}
              className={cn("flex flex-col items-center gap-1 transition-colors relative", view === 'cart' ? "text-emerald-600" : "text-stone-600")}
            >
              <ShoppingCart size={24} strokeWidth={view === 'cart' ? 2.5 : 2} />
              <span className="text-[10px] font-semibold uppercase tracking-wider">{t.cart}</span>
              {items.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 text-white text-[10px] font-semibold rounded-full flex items-center justify-center border-2 border-white">
                  {items.length}
                </span>
              )}
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
