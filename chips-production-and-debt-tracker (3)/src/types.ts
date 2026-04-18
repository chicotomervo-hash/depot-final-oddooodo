export interface Client {
  id: string;
  nom: string;
  telephone: string;
  adresse: string;
  detteInitiale: number;
  detteActuelle: number;
  semaineRef: string;
}

export interface Production {
  id: string;
  date: string;
  produitFemmes: number;
  produitHommes: number;
  total: number;
  ballesProduites: number;
}

export interface Revenu {
  id: string;
  date: string;
  montant: number;
  description: string;
  type: 'vente' | 'dette_recue' | 'autre';
  clientId?: string;
}

export interface Depense {
  id: string;
  date: string;
  montant: number;
  produit: string;
  description: string;
}

export type CategorieStock = 'farine' | 'sachets_rouleaux' | 'sachets_grand' | 'sachets_petit';

export interface EntreeStock {
  id: string;
  date: string;
  categorie: CategorieStock;
  quantite: number;
  unite: string;
  cout: number;
  description: string;
}

export interface SortieStock {
  id: string;
  date: string;
  categorie: CategorieStock;
  quantite: number;
  unite: string;
  description: string;
}

export interface Commande {
  id: string;
  clientId: string;
  date: string;
  produit: string;
  quantite: number;
  unite: 'sachet' | 'balle';
  statut: 'en_attente' | 'livree' | 'annulee';
  prixTotal: number;
  acomptePaye: number;
}

export interface AppState {
  clients: Client[];
  productions: Production[];
  revenus: Revenu[];
  depenses: Depense[];
  entreesStock: EntreeStock[];
  sortiesStock: SortieStock[];
  commandes?: Commande[];
}
