import { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import Dashboard from './components/Dashboard';
import Clients from './components/Clients';
import ProductionPage from './components/ProductionPage';
import StockPage from './components/StockPage';
import RevenusPage from './components/RevenusPage';
import DepensesPage from './components/DepensesPage';
import Finances from './components/FinancesPage';
import AIAssistant from './components/AIAssistant';
import CommandesPage from './components/CommandesPage';
import AnalysesPage from './components/AnalysesPage';
import ExportPage from './components/ExportPage';
import { useStore } from './store';

type Page = 'dashboard' | 'clients' | 'production' | 'revenus' | 'depenses' | 'finances' | 'stock' | 'assistant' | 'commandes' | 'analyses' | 'export';

const TABS: { id: Page; label: string; icon: string; activeColor: string }[] = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: '📊', activeColor: 'from-slate-700 to-slate-900' },
  { id: 'clients', label: 'Clients & Dettes', icon: '👥', activeColor: 'from-amber-500 to-orange-500' },
  { id: 'commandes', label: 'Commandes', icon: '🛒', activeColor: 'from-emerald-600 to-teal-500' },
  { id: 'production', label: 'Production', icon: '🏭', activeColor: 'from-blue-500 to-indigo-600' },
  { id: 'revenus', label: 'Montants Reçus', icon: '💰', activeColor: 'from-emerald-500 to-teal-600' },
  { id: 'depenses', label: 'Dépenses', icon: '💸', activeColor: 'from-rose-500 to-red-600' },
  { id: 'stock', label: 'Stock', icon: '📦', activeColor: 'from-orange-500 to-amber-600' },
  { id: 'finances', label: 'Finances', icon: '📈', activeColor: 'from-violet-500 to-purple-700' },
  { id: 'analyses', label: 'Analyses PME', icon: '🧠', activeColor: 'from-cyan-500 to-blue-600' },
  { id: 'export', label: 'Exporter', icon: '📥', activeColor: 'from-emerald-500 to-teal-600' },
  { id: 'assistant', label: 'Analyste IA', icon: '🤖', activeColor: 'from-indigo-600 to-purple-600' },
];

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);
  const store = useStore();

  useEffect(() => {
    // Vérifier si l'utilisateur revient d'une redirection Google
    getRedirectResult(auth).then((result) => {
      if (result?.user) {
        setUser(result.user);
        setAuthLoading(false);
      }
    }).catch((error) => {
      console.error("Erreur redirect:", error);
      setLoginError(error.message);
      setAuthLoading(false);
    });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setLoginError(null);
      // Essayer d'abord avec le popup
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error("Erreur popup, tentative redirect...", error);
      
      // Si le popup échoue, essayer avec redirection
      if (error.code === 'auth/popup-blocked' || 
          error.code === 'auth/popup-closed-by-user' ||
          error.code === 'auth/cancelled-popup-request') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError: any) {
          setLoginError(redirectError.message || "Erreur de redirection");
          return;
        }
      }

      if (error.code === 'auth/operation-not-allowed') {
        setLoginError("La connexion Google n'est pas activée. Allez sur Firebase Console > Authentication > Sign-in method > Activer Google.");
      } else if (error.code === 'auth/unauthorized-domain') {
        setLoginError("Ce domaine n'est pas autorisé. Ajoutez-le dans Firebase Console > Authentication > Settings > Authorized domains.");
      } else if (error.code === 'auth/configuration-not-found') {
        setLoginError("Configuration Firebase introuvable. Vérifiez que Google est bien activé dans Authentication > Sign-in method et que le projet est correctement configuré.");
      } else {
        setLoginError(`Erreur: ${error.code || ''} - ${error.message || 'Erreur inconnue'}`);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Erreur de déconnexion", error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="animate-spin rounded-full h-14 w-14 border-t-4 border-amber-400 border-solid mb-4"></div>
        <p className="text-sm font-semibold tracking-wider animate-pulse text-slate-300">
          Vérification d'accès sécurisé...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex flex-col items-center justify-center p-4 overflow-hidden relative">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl animate-pulse duration-[10s]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse duration-[6s]"></div>

        <div className="bg-white/10 backdrop-blur-2xl p-8 sm:p-12 rounded-3xl border border-white/10 shadow-2xl max-w-md w-full relative text-center group">
          <div className="w-20 h-20 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-3xl flex items-center justify-center text-4xl shadow-xl shadow-amber-500/30 mx-auto animate-float mb-6">
            🍟
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Chips Gestion <span className="text-amber-400">Pro</span>
          </h1>
          <p className="text-slate-400 text-sm mt-2 mb-8 font-medium">
            Connectez-vous pour accéder à vos finances et stocks en temps réel.
          </p>

          {loginError && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-200 text-xs rounded-xl flex items-start gap-2 text-left">
              <span>⚠️</span>
              <div>
                <p className="font-semibold">Erreur de connexion</p>
                <p className="mt-0.5 text-slate-300">{loginError}</p>
              </div>
            </div>
          )}

          <button
            onClick={handleGoogleLogin}
            className="w-full py-4 px-6 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-2xl flex items-center justify-center gap-4 border border-slate-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
          >
            <svg className="w-6 h-6" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Continuer avec Google
          </button>
          
          <div className="mt-8 pt-6 border-t border-white/5 text-slate-500 text-xs flex justify-center items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            Stockage Cloud Sécurisé
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 flex flex-col">
      {/* ===== HEADER ===== */}
      <header className="relative overflow-hidden">
        {/* Background decoratif */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-amber-400 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-blue-400 rounded-full blur-3xl" />
        </div>

        <div className="relative px-4 sm:px-6 lg:px-8 py-5">
          <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-amber-500/30 animate-float">
                  🍟
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-pulse" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                  Chips Gestion <span className="text-amber-400">Pro</span>
                </h1>
                <p className="text-xs text-slate-400 font-medium">Gestion de Production & Finances</p>
              </div>
            </div>

            {/* Utilisateur et Déconnexion */}
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10">
              {user.photoURL && (
                <img src={user.photoURL} alt={user.displayName || 'Avatar'} className="w-8 h-8 rounded-full border border-amber-400" />
              )}
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-white leading-3">{user.displayName}</p>
                <button 
                  onClick={handleLogout}
                  className="text-[10px] text-rose-400 hover:underline font-semibold cursor-pointer"
                >
                  Déconnexion
                </button>
              </div>
              <button 
                onClick={handleLogout}
                className="sm:hidden p-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-md text-xs font-bold cursor-pointer"
              >
                🚪
              </button>
            </div>

            {/* Stats rapides */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/10">
                <p className="text-[10px] text-slate-300 font-medium uppercase tracking-wider">Disponible Cuisine</p>
                <p className={`text-lg font-bold ${store.montantDisponible >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {formatMoney(store.montantDisponible)} F
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/10 hidden sm:block">
                <p className="text-[10px] text-slate-300 font-medium uppercase tracking-wider">Dettes Clients</p>
                <p className="text-lg font-bold text-amber-400">
                  {formatMoney(store.totalDettesClients)} F
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/10 hidden lg:block">
                <p className="text-[10px] text-slate-300 font-medium uppercase tracking-wider">📦 Stock Balles</p>
                <p className={`text-lg font-bold ${store.stockBallesRestant <= 3 ? 'text-red-400 animate-pulse' : 'text-purple-400'}`}>
                  {store.stockBallesRestant} ({formatMoney(store.valeurStockBalles)} F)
                </p>
              </div>

              {/* Status Cloud */}
              <div className="relative group">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border shadow-sm transition-all duration-300 cursor-pointer ${
                  store.isCloudConnected 
                    ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-500/30 text-rose-300'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${store.isCloudConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                  {store.isCloudConnected ? 'Cloud Connecté' : 'Cloud Déconnecté'}
                </div>

                {/* Bulle explicative si déconnecté */}
                {!store.isCloudConnected && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl p-4 shadow-2xl z-50 text-white text-xs opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-300">
                    <p className="font-bold text-rose-400 mb-2 font-sans animate-bounce">⚠️ Configuration requise</p>
                    <p className="text-slate-300 leading-relaxed mb-3 font-medium">
                      Votre application a besoin que vous autorisiez la base de données Firebase pour la première fois.
                    </p>
                    <p className="font-bold text-emerald-400 mb-1">Comment faire étape par étape :</p>
                    <ol className="list-decimal list-inside text-slate-100 space-y-2 bg-slate-800/50 p-2 rounded-lg border border-slate-700">
                      <li>Allez sur <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="underline text-amber-400 font-bold">Firebase Console</a>.</li>
                      <li>Sélectionnez <span className="text-orange-400 font-semibold">Chips-Gestion</span>.</li>
                      <li>Menu latéral gauche → <span className="font-bold text-white">Firestore Database</span>.</li>
                      <li>Onglet du haut → <span className="font-bold text-amber-400">Rules</span> (Règles).</li>
                      <li>Remplacez <code className="p-0.5 bg-slate-900 text-red-400">false;</code> par <code className="p-0.5 bg-slate-900 text-green-400 font-bold">true;</code></li>
                      <li>Appuyez sur le bouton bleu <span className="text-sky-400 font-bold uppercase">Publish</span> (Publier) qui apparaît en haut.</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ===== BARRE D'ONGLETS ===== */}
      <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto gap-1 py-2 custom-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {TABS.map((tab, idx) => (
              <button
                key={tab.id}
                onClick={() => setCurrentPage(tab.id)}
                className={`relative flex items-center gap-2 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 whitespace-nowrap flex-shrink-0 group ${
                  currentPage === tab.id
                    ? `bg-gradient-to-r ${tab.activeColor} text-white shadow-lg scale-[1.02]`
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100/80'
                }`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <span className="text-base sm:text-lg transition-transform duration-200 group-hover:scale-110">
                  {tab.icon}
                </span>
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ===== DATE BAR ===== */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <p className="text-xs sm:text-sm text-slate-500 font-medium capitalize">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      {/* ===== CONTENU ===== */}
      <main className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-8">
        <div className="max-w-7xl mx-auto animate-slide-up" key={currentPage}>
          {currentPage === 'dashboard' && (
            <Dashboard
              state={store.state}
              totalMontantRecu={store.totalMontantRecu}
              totalDepenses={store.totalDepenses}
              montantDisponible={store.montantDisponible}
              totalDettesClients={store.totalDettesClients}
              totalProduction={store.totalProduction}
              stockFarine={store.stockFarine}
              stockSachetsRouleaux={store.stockSachetsRouleaux}
              stockSachetsGrand={store.stockSachetsGrand}
              stockSachetsPetit={store.stockSachetsPetit}
              totalBallesProduites={store.totalBallesProduites}
              totalBallesVendues={store.totalBallesVendues}
              stockBallesRestant={store.stockBallesRestant}
              valeurStockBalles={store.valeurStockBalles}
              chiffreAffairesBalles={store.chiffreAffairesBalles}
              PRIX_BALLE={store.PRIX_BALLE}
            />
          )}
          {currentPage === 'clients' && (
            <Clients
              clients={store.state.clients}
              onAddClient={store.addClient}
              onUpdateClient={store.updateClient}
              onDeleteClient={store.deleteClient}
              onRevenuDette={store.addRevenu}
            />
          )}
          {currentPage === 'production' && (
            <ProductionPage
              productions={store.state.productions}
              onAddProduction={store.addProduction}
              onDeleteProduction={store.deleteProduction}
            />
          )}
          {currentPage === 'revenus' && (
            <RevenusPage
              revenus={store.state.revenus}
              clients={store.state.clients}
              onAddRevenu={store.addRevenu}
              onDeleteRevenu={store.deleteRevenu}
            />
          )}
          {currentPage === 'depenses' && (
            <DepensesPage
              depenses={store.state.depenses}
              onAddDepense={store.addDepense}
              onDeleteDepense={store.deleteDepense}
            />
          )}
          {currentPage === 'stock' && (
            <StockPage
              entrees={store.state.entreesStock}
              sorties={store.state.sortiesStock}
              onAddEntree={store.addEntreeStock}
              onDeleteEntree={store.deleteEntreeStock}
              onAddSortie={store.addSortieStock}
              onDeleteSortie={store.deleteSortieStock}
              stockFarine={store.stockFarine}
              stockSachetsRouleaux={store.stockSachetsRouleaux}
              stockSachetsGrand={store.stockSachetsGrand}
              stockSachetsPetit={store.stockSachetsPetit}
            />
          )}
          {currentPage === 'finances' && (
            <Finances
              state={store.state}
              totalMontantRecu={store.totalMontantRecu}
              totalDepenses={store.totalDepenses}
              montantDisponible={store.montantDisponible}
              totalDettesClients={store.totalDettesClients}
            />
          )}
          {currentPage === 'commandes' && (
            <CommandesPage />
          )}
          {currentPage === 'analyses' && (
            <AnalysesPage
              state={store.state}
              totalMontantRecu={store.totalMontantRecu}
              totalDepenses={store.totalDepenses}
              montantDisponible={store.montantDisponible}
              totalDettesClients={store.totalDettesClients}
              totalProduction={store.totalProduction}
              totalBallesProduites={store.totalBallesProduites}
              totalBallesVendues={store.totalBallesVendues}
              stockBallesRestant={store.stockBallesRestant}
              valeurStockBalles={store.valeurStockBalles}
              chiffreAffairesBalles={store.chiffreAffairesBalles}
              PRIX_BALLE={store.PRIX_BALLE}
              stockFarine={store.stockFarine}
              stockSachetsRouleaux={store.stockSachetsRouleaux}
              stockSachetsGrand={store.stockSachetsGrand}
              stockSachetsPetit={store.stockSachetsPetit}
            />
          )}
          {currentPage === 'export' && (
            <ExportPage state={store.state} />
          )}
          {currentPage === 'assistant' && (
            <AIAssistant />
          )}
        </div>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="bg-white/60 backdrop-blur-sm border-t border-slate-200/50 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-slate-400">
            Chips Gestion Pro © {new Date().getFullYear()} — Toutes les données sont sauvegardées localement
          </p>
        </div>
      </footer>
    </div>
  );
}

function formatMoney(amount: number): string {
  return amount.toLocaleString('fr-FR');
}
