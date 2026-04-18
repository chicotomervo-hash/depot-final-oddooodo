import { useState, useEffect, useCallback } from 'react';
import { AppState, Client, Production, Revenu, Depense, EntreeStock, SortieStock, CategorieStock } from './types';
import { db } from './firebase';
import { doc, onSnapshot, setDoc, getDoc } from 'firebase/firestore';

const STORAGE_KEY = 'chips_gestion_data';

// Récupérer l'état initial
function loadState(): AppState {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Erreur chargement local:', e);
  }
  return {
    clients: [],
    productions: [],
    revenus: [],
    depenses: [],
    entreesStock: [],
    sortiesStock: [],
    commandes: [],
  };
}

export function useStore() {
  const [state, setState] = useState<AppState>(loadState);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);

  // Écouter les changements Firestore en temps réel
  useEffect(() => {
    const docRef = doc(db, 'chips_state', 'default');
    
    // Premier essai de connexion et initialisation
    getDoc(docRef).then((docSnap) => {
      setIsCloudConnected(true);
      setCloudError(null);
      
      // Si le document n'existe pas dans le cloud, l'initialiser avec les données actuelles
      if (!docSnap.exists()) {
        const initialState = loadState();
        setDoc(docRef, initialState)
          .then(() => console.log('Base de données initialisée sur Firestore'))
          .catch(err => console.error('Erreur initialisation Firestore:', err));
      } else {
        // Mettre à jour le cache local si des données existent sur le cloud
        const cloudData = docSnap.data() as AppState;
        setState(cloudData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudData));
      }
    }).catch(err => {
      console.warn('Firebase connection error or rules missing, fallback to local:', err);
      setIsCloudConnected(false);
      // Donner une erreur plus lisible et intuitive à l'utilisateur
      setCloudError(err.message || 'Impossible de se connecter à Firestore. Vérifiez les règles de sécurité.');
    });

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const cloudData = docSnap.data() as AppState;
        setState(cloudData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudData));
        setIsCloudConnected(true);
      }
    }, (error) => {
      console.error("Firestore Listen Error: ", error);
      setIsCloudConnected(false);
    });

    return () => unsubscribe();
  }, []);

  // Sauvegarde dans Firebase
  const saveToFirebase = useCallback(async (newState: AppState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      const docRef = doc(db, 'chips_state', 'default');
      await setDoc(docRef, newState);
      setIsCloudConnected(true);
    } catch (e) {
      console.error('Sauvegarde Cloud échouée:', e);
      setIsCloudConnected(false);
    }
  }, []);

  // Clients
  const addClient = useCallback((client: Omit<Client, 'id'>) => {
    setState(prev => {
      const newState = {
        ...prev,
        clients: [...prev.clients, { ...client, id: Date.now().toString() }]
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const updateClient = useCallback((id: string, updates: Partial<Client>) => {
    setState(prev => {
      const newState = {
        ...prev,
        clients: prev.clients.map(c => c.id === id ? { ...c, ...updates } : c)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const deleteClient = useCallback((id: string) => {
    setState(prev => {
      const newState = {
        ...prev,
        clients: prev.clients.filter(c => c.id !== id)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  // Production
  const addProduction = useCallback((prod: Omit<Production, 'id' | 'total'>) => {
    setState(prev => {
      const newState = {
        ...prev,
        productions: [...prev.productions, {
          ...prod,
          id: Date.now().toString(),
          total: prod.produitFemmes + prod.produitHommes,
          ballesProduites: prod.ballesProduites || 0
        }]
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const deleteProduction = useCallback((id: string) => {
    setState(prev => {
      const newState = {
        ...prev,
        productions: prev.productions.filter(p => p.id !== id)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  // Revenus
  const addRevenu = useCallback((rev: Omit<Revenu, 'id'>) => {
    setState(prev => {
      const newState = {
        ...prev,
        revenus: [...prev.revenus, { ...rev, id: Date.now().toString() }]
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const deleteRevenu = useCallback((id: string) => {
    setState(prev => {
      const newState = {
        ...prev,
        revenus: prev.revenus.filter(r => r.id !== id)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  // Depenses
  const addDepense = useCallback((dep: Omit<Depense, 'id'>) => {
    setState(prev => {
      const newState = {
        ...prev,
        depenses: [...prev.depenses, { ...dep, id: Date.now().toString() }]
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const deleteDepense = useCallback((id: string) => {
    setState(prev => {
      const newState = {
        ...prev,
        depenses: prev.depenses.filter(d => d.id !== id)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  // Entrées Stock
  const addEntreeStock = useCallback((entree: Omit<EntreeStock, 'id'>) => {
    setState(prev => {
      const newState = {
        ...prev,
        entreesStock: [...prev.entreesStock, { ...entree, id: Date.now().toString() }]
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const deleteEntreeStock = useCallback((id: string) => {
    setState(prev => {
      const newState = {
        ...prev,
        entreesStock: prev.entreesStock.filter(e => e.id !== id)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  // Sorties Stock
  const addSortieStock = useCallback((sortie: Omit<SortieStock, 'id'>) => {
    setState(prev => {
      const newState = {
        ...prev,
        sortiesStock: [...prev.sortiesStock, { ...sortie, id: Date.now().toString() }]
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const deleteSortieStock = useCallback((id: string) => {
    setState(prev => {
      const newState = {
        ...prev,
        sortiesStock: prev.sortiesStock.filter(s => s.id !== id)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  // Commandes Clients
  const addCommande = useCallback((cmd: Omit<any, 'id'>) => {
    setState(prev => {
      const newState: AppState = {
        ...prev,
        commandes: [...(prev.commandes || []), { ...cmd, id: Date.now().toString() } as any]
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const updateCommande = useCallback((id: string, updates: Partial<any>) => {
    setState(prev => {
      const newState: AppState = {
        ...prev,
        commandes: (prev.commandes || []).map(c => c.id === id ? { ...c, ...updates } : c)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  const deleteCommande = useCallback((id: string) => {
    setState(prev => {
      const newState: AppState = {
        ...prev,
        commandes: (prev.commandes || []).filter(c => c.id !== id)
      };
      saveToFirebase(newState);
      return newState;
    });
  }, [saveToFirebase]);

  // Calculs de stock par catégorie
  const getStockActuel = useCallback((categorie: CategorieStock) => {
    const totalEntrees = state.entreesStock
      .filter(e => e.categorie === categorie)
      .reduce((s, e) => s + e.quantite, 0);
    const totalSorties = state.sortiesStock
      .filter(s => s.categorie === categorie)
      .reduce((s, s2) => s + s2.quantite, 0);
    return { totalEntrees, totalSorties, disponible: totalEntrees - totalSorties };
  }, [state.entreesStock, state.sortiesStock]);

  const stockFarine = getStockActuel('farine');
  const stockSachetsRouleaux = getStockActuel('sachets_rouleaux');
  const stockSachetsGrand = getStockActuel('sachets_grand');
  const stockSachetsPetit = getStockActuel('sachets_petit');

  const totalCoutEntreesStock = state.entreesStock.reduce((s, e) => s + e.cout, 0);
  const totalMontantRecu = state.revenus.reduce((s, r) => s + r.montant, 0);
  const totalDepenses = state.depenses.reduce((s, d) => s + d.montant, 0);
  const montantDisponible = totalMontantRecu - totalDepenses;
  const totalDettesClients = state.clients.reduce((s, c) => s + c.detteActuelle, 0);
  const totalProduction = state.productions.reduce((s, p) => s + p.total, 0);

  // === STOCK DE BALLES ===
  const PRIX_BALLE = 25000;
  const totalBallesProduites = state.productions.reduce((s, p) => s + (p.ballesProduites || 0), 0);
  const commandes = state.commandes || [];
  const totalBallesVendues = commandes
    .filter(c => c.unite === 'balle' && c.statut !== 'annulee')
    .reduce((s, c) => s + c.quantite, 0);
  const totalSachetsVendus = commandes
    .filter(c => c.unite === 'sachet' && c.statut !== 'annulee')
    .reduce((s, c) => s + c.quantite, 0);
  const stockBallesRestant = totalBallesProduites - totalBallesVendues;
  const valeurStockBalles = stockBallesRestant * PRIX_BALLE;
  const chiffreAffairesBalles = totalBallesVendues * PRIX_BALLE;

  return {
    state,
    isCloudConnected,
    cloudError,
    addClient,
    updateClient,
    deleteClient,
    addProduction,
    deleteProduction,
    addRevenu,
    deleteRevenu,
    addDepense,
    deleteDepense,
    addEntreeStock,
    deleteEntreeStock,
    addSortieStock,
    deleteSortieStock,
    addCommande,
    updateCommande,
    deleteCommande,
    getStockActuel,
    stockFarine,
    stockSachetsRouleaux,
    stockSachetsGrand,
    stockSachetsPetit,
    totalCoutEntreesStock,
    totalMontantRecu,
    totalDepenses,
    montantDisponible,
    totalDettesClients,
    totalProduction,
    // Balles
    PRIX_BALLE,
    totalBallesProduites,
    totalBallesVendues,
    totalSachetsVendus,
    stockBallesRestant,
    valeurStockBalles,
    chiffreAffairesBalles,
  };
}
