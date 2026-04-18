import * as XLSX from 'xlsx';
import { AppState } from '../types';

const PRIX_BALLE = 25000;

function formatDate(d: string) {
  if (!d) return '';
  const parts = d.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return d;
}

function formatMontant(n: number) {
  return n;
}

function getCategorieLabel(cat: string) {
  const labels: Record<string, string> = {
    farine: 'Farine (kg)',
    sachets_rouleaux: 'Sachets Rouleaux',
    sachets_grand: 'Sachets Emballage Grand',
    sachets_petit: 'Sachets Emballage Petit',
  };
  return labels[cat] || cat;
}

function getTypeRevenuLabel(type: string) {
  const labels: Record<string, string> = {
    vente: 'Vente',
    dette_recue: 'Dette Reçue',
    autre: 'Autre',
  };
  return labels[type] || type;
}

function getStatutLabel(s: string) {
  const labels: Record<string, string> = {
    en_attente: 'En Attente',
    livree: 'Livrée',
    annulee: 'Annulée',
  };
  return labels[s] || s;
}

export function exportAllToExcel(state: AppState) {
  const wb = XLSX.utils.book_new();

  // ===== 1. TABLEAU DE BORD (Résumé) =====
  const totalRevenus = state.revenus.reduce((s, r) => s + r.montant, 0);
  const totalDepenses = state.depenses.reduce((s, d) => s + d.montant, 0);
  const totalDettes = state.clients.reduce((s, c) => s + c.detteActuelle, 0);
  const totalProduction = state.productions.reduce((s, p) => s + p.total, 0);
  const totalBallesProduites = state.productions.reduce((s, p) => s + (p.ballesProduites || 0), 0);
  const commandes = state.commandes || [];
  const totalBallesVendues = commandes.filter(c => c.unite === 'balle' && c.statut !== 'annulee').reduce((s, c) => s + c.quantite, 0);
  const stockBalles = totalBallesProduites - totalBallesVendues;
  const totalCoutStock = state.entreesStock.reduce((s, e) => s + e.cout, 0);

  const resumeData = [
    ['CHIPS GESTION PRO — RAPPORT COMPLET', '', ''],
    ['Date d\'export', new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), ''],
    ['', '', ''],
    ['=== BILAN FINANCIER ===', '', ''],
    ['Total Revenus', formatMontant(totalRevenus), 'FCFA'],
    ['Total Dépenses', formatMontant(totalDepenses), 'FCFA'],
    ['Coût Matières Premières', formatMontant(totalCoutStock), 'FCFA'],
    ['Bénéfice Net', formatMontant(totalRevenus - totalDepenses - totalCoutStock), 'FCFA'],
    ['Montant Disponible (Caisse)', formatMontant(totalRevenus - totalDepenses), 'FCFA'],
    ['Marge Bénéficiaire', totalRevenus > 0 ? `${((totalRevenus - totalDepenses - totalCoutStock) / totalRevenus * 100).toFixed(1)}%` : '0%', ''],
    ['', '', ''],
    ['=== DETTES ===', '', ''],
    ['Total Dettes Clients', formatMontant(totalDettes), 'FCFA'],
    ['Clients avec Dettes', state.clients.filter(c => c.detteActuelle > 0).length, ''],
    ['Clients Soldés', state.clients.filter(c => c.detteActuelle === 0).length, ''],
    ['', '', ''],
    ['=== PRODUCTION ===', '', ''],
    ['Total Paquets Produits', totalProduction, ''],
    ['Total Balles Produites', totalBallesProduites, ''],
    ['Balles Vendues', totalBallesVendues, ''],
    ['Stock Balles Restant', stockBalles, ''],
    ['Valeur Stock Balles', formatMontant(stockBalles * PRIX_BALLE), 'FCFA'],
    ['Prix Unitaire Balle', formatMontant(PRIX_BALLE), 'FCFA'],
    ['', '', ''],
    ['=== STOCK MATIÈRES ===', '', ''],
  ];

  // Ajouter stocks
  const categories = ['farine', 'sachets_rouleaux', 'sachets_grand', 'sachets_petit'] as const;
  categories.forEach(cat => {
    const entrees = state.entreesStock.filter(e => e.categorie === cat).reduce((s, e) => s + e.quantite, 0);
    const sorties = state.sortiesStock.filter(s => s.categorie === cat).reduce((s2, s) => s2 + s.quantite, 0);
    resumeData.push([getCategorieLabel(cat), entrees - sorties, cat === 'farine' ? 'kg' : 'unités']);
  });

  const wsResume = XLSX.utils.aoa_to_sheet(resumeData);
  wsResume['!cols'] = [{ wch: 35 }, { wch: 20 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, wsResume, 'Résumé');

  // ===== 2. CLIENTS =====
  const clientsHeader = ['Nom', 'Téléphone', 'Adresse', 'Dette Initiale (FCFA)', 'Dette Actuelle (FCFA)', 'Semaine Réf.', 'Statut'];
  const clientsRows = state.clients.map(c => [
    c.nom,
    c.telephone,
    c.adresse,
    formatMontant(c.detteInitiale),
    formatMontant(c.detteActuelle),
    c.semaineRef || '',
    c.detteActuelle > 0 ? 'Débiteur' : 'Soldé',
  ]);
  const wsClients = XLSX.utils.aoa_to_sheet([clientsHeader, ...clientsRows]);
  wsClients['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 25 }, { wch: 20 }, { wch: 20 }, { wch: 15 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsClients, 'Clients');

  // ===== 3. PRODUCTION =====
  const prodHeader = ['Date', 'Paquets Femmes', 'Paquets Hommes', 'Total Paquets', 'Balles Produites'];
  const prodRows = [...state.productions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(p => [
      formatDate(p.date),
      p.produitFemmes,
      p.produitHommes,
      p.total,
      p.ballesProduites || 0,
    ]);
  // Ajouter totaux
  prodRows.push([
    'TOTAL',
    state.productions.reduce((s, p) => s + p.produitFemmes, 0),
    state.productions.reduce((s, p) => s + p.produitHommes, 0),
    totalProduction,
    totalBallesProduites,
  ]);
  const wsProd = XLSX.utils.aoa_to_sheet([prodHeader, ...prodRows]);
  wsProd['!cols'] = [{ wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 15 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsProd, 'Production');

  // ===== 4. REVENUS =====
  const revHeader = ['Date', 'Type', 'Montant (FCFA)', 'Description', 'Client'];
  const revRows = [...state.revenus]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(r => {
      const client = r.clientId ? state.clients.find(c => c.id === r.clientId) : null;
      return [
        formatDate(r.date),
        getTypeRevenuLabel(r.type),
        formatMontant(r.montant),
        r.description,
        client ? client.nom : '',
      ];
    });
  revRows.push(['TOTAL', '', formatMontant(totalRevenus), '', '']);
  const wsRev = XLSX.utils.aoa_to_sheet([revHeader, ...revRows]);
  wsRev['!cols'] = [{ wch: 15 }, { wch: 15 }, { wch: 18 }, { wch: 30 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsRev, 'Revenus');

  // ===== 5. DÉPENSES =====
  const depHeader = ['Date', 'Produit', 'Montant (FCFA)', 'Description / Motif'];
  const depRows = [...state.depenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(d => [
      formatDate(d.date),
      d.produit,
      formatMontant(d.montant),
      d.description || '',
    ]);
  depRows.push(['TOTAL', '', formatMontant(totalDepenses), '']);

  // Résumé par produit
  const depParProduit: Record<string, number> = {};
  state.depenses.forEach(d => {
    depParProduit[d.produit] = (depParProduit[d.produit] || 0) + d.montant;
  });
  depRows.push(['', '', '', '']);
  depRows.push(['=== RÉSUMÉ PAR PRODUIT ===', '', '', '']);
  Object.entries(depParProduit)
    .sort((a, b) => b[1] - a[1])
    .forEach(([produit, montant]) => {
      const pct = totalDepenses > 0 ? ((montant / totalDepenses) * 100).toFixed(1) : '0';
      depRows.push([produit, `${pct}%`, formatMontant(montant), '']);
    });

  const wsDep = XLSX.utils.aoa_to_sheet([depHeader, ...depRows]);
  wsDep['!cols'] = [{ wch: 15 }, { wch: 20 }, { wch: 18 }, { wch: 35 }];
  XLSX.utils.book_append_sheet(wb, wsDep, 'Dépenses');

  // ===== 6. COMMANDES =====
  const cmdHeader = ['Date', 'Client', 'Produit', 'Quantité', 'Unité', 'Prix Total (FCFA)', 'Acompte (FCFA)', 'Reste (FCFA)', 'Statut'];
  const cmdRows = [...commandes]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(c => {
      const client = state.clients.find(cl => cl.id === c.clientId);
      return [
        formatDate(c.date),
        client ? client.nom : 'Client inconnu',
        c.produit,
        c.quantite,
        c.unite === 'balle' ? 'Balle' : 'Sachet',
        formatMontant(c.prixTotal),
        formatMontant(c.acomptePaye),
        formatMontant(c.prixTotal - c.acomptePaye),
        getStatutLabel(c.statut),
      ];
    });
  const totalCmd = commandes.reduce((s, c) => s + c.prixTotal, 0);
  const totalAcompte = commandes.reduce((s, c) => s + c.acomptePaye, 0);
  cmdRows.push(['TOTAL', '', '', '', '', formatMontant(totalCmd), formatMontant(totalAcompte), formatMontant(totalCmd - totalAcompte), '']);
  const wsCmd = XLSX.utils.aoa_to_sheet([cmdHeader, ...cmdRows]);
  wsCmd['!cols'] = [{ wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 10 }, { wch: 10 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsCmd, 'Commandes');

  // ===== 7. ENTRÉES STOCK =====
  const entHeader = ['Date', 'Catégorie', 'Quantité', 'Unité', 'Coût (FCFA)', 'Fournisseur / Description'];
  const entRows = [...state.entreesStock]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(e => [
      formatDate(e.date),
      getCategorieLabel(e.categorie),
      e.quantite,
      e.unite,
      formatMontant(e.cout),
      e.description || '',
    ]);
  entRows.push(['TOTAL', '', '', '', formatMontant(totalCoutStock), '']);
  const wsEnt = XLSX.utils.aoa_to_sheet([entHeader, ...entRows]);
  wsEnt['!cols'] = [{ wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 10 }, { wch: 15 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsEnt, 'Entrées Stock');

  // ===== 8. SORTIES STOCK =====
  const sorHeader = ['Date', 'Catégorie', 'Quantité', 'Unité', 'Raison / Description'];
  const sorRows = [...state.sortiesStock]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(s => [
      formatDate(s.date),
      getCategorieLabel(s.categorie),
      s.quantite,
      s.unite,
      s.description || '',
    ]);
  const wsSor = XLSX.utils.aoa_to_sheet([sorHeader, ...sorRows]);
  wsSor['!cols'] = [{ wch: 15 }, { wch: 25 }, { wch: 12 }, { wch: 10 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsSor, 'Sorties Stock');

  // ===== 9. ANALYSE DETTES =====
  const detteHeader = ['Client', 'Téléphone', 'Dette Initiale (FCFA)', 'Dette Actuelle (FCFA)', 'Remboursé (FCFA)', '% Remboursé', 'Statut'];
  const detteRows = [...state.clients]
    .sort((a, b) => b.detteActuelle - a.detteActuelle)
    .map(c => {
      const rembourse = c.detteInitiale - c.detteActuelle;
      const pct = c.detteInitiale > 0 ? ((rembourse / c.detteInitiale) * 100).toFixed(1) : '100';
      return [
        c.nom,
        c.telephone,
        formatMontant(c.detteInitiale),
        formatMontant(c.detteActuelle),
        formatMontant(rembourse > 0 ? rembourse : 0),
        `${pct}%`,
        c.detteActuelle > 0 ? '⚠ Impayé' : '✓ Soldé',
      ];
    });
  const totalDetteInit = state.clients.reduce((s, c) => s + c.detteInitiale, 0);
  const totalDetteAct = state.clients.reduce((s, c) => s + c.detteActuelle, 0);
  detteRows.push(['TOTAL', '', formatMontant(totalDetteInit), formatMontant(totalDetteAct), formatMontant(totalDetteInit - totalDetteAct), '', '']);
  const wsDette = XLSX.utils.aoa_to_sheet([detteHeader, ...detteRows]);
  wsDette['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 18 }, { wch: 15 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsDette, 'Analyse Dettes');

  // ===== 10. RENTABILITÉ MENSUELLE =====
  const moisData: Record<string, { revenus: number; depenses: number; production: number }> = {};
  state.revenus.forEach(r => {
    const mois = r.date.substring(0, 7);
    if (!moisData[mois]) moisData[mois] = { revenus: 0, depenses: 0, production: 0 };
    moisData[mois].revenus += r.montant;
  });
  state.depenses.forEach(d => {
    const mois = d.date.substring(0, 7);
    if (!moisData[mois]) moisData[mois] = { revenus: 0, depenses: 0, production: 0 };
    moisData[mois].depenses += d.montant;
  });
  state.productions.forEach(p => {
    const mois = p.date.substring(0, 7);
    if (!moisData[mois]) moisData[mois] = { revenus: 0, depenses: 0, production: 0 };
    moisData[mois].production += p.total;
  });

  const rentHeader = ['Mois', 'Revenus (FCFA)', 'Dépenses (FCFA)', 'Bénéfice (FCFA)', 'Marge (%)', 'Production (paquets)'];
  const rentRows = Object.entries(moisData)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([mois, data]) => {
      const benefice = data.revenus - data.depenses;
      const marge = data.revenus > 0 ? ((benefice / data.revenus) * 100).toFixed(1) : '0';
      const [annee, m] = mois.split('-');
      const nomMois = new Date(parseInt(annee), parseInt(m) - 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
      return [
        nomMois,
        formatMontant(data.revenus),
        formatMontant(data.depenses),
        formatMontant(benefice),
        `${marge}%`,
        data.production,
      ];
    });
  const wsRent = XLSX.utils.aoa_to_sheet([rentHeader, ...rentRows]);
  wsRent['!cols'] = [{ wch: 20 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 12 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsRent, 'Rentabilité Mensuelle');

  // Télécharger
  const dateStr = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `Chips_Gestion_Pro_${dateStr}.xlsx`);
}

// Export d'une période spécifique
export function exportPeriodToExcel(state: AppState, dateDebut: string, dateFin: string) {
  const wb = XLSX.utils.book_new();

  const filteredProd = state.productions.filter(p => p.date >= dateDebut && p.date <= dateFin);
  const filteredRev = state.revenus.filter(r => r.date >= dateDebut && r.date <= dateFin);
  const filteredDep = state.depenses.filter(d => d.date >= dateDebut && d.date <= dateFin);
  const filteredEntrees = state.entreesStock.filter(e => e.date >= dateDebut && e.date <= dateFin);
  const filteredSorties = state.sortiesStock.filter(s => s.date >= dateDebut && s.date <= dateFin);
  const filteredCmd = (state.commandes || []).filter(c => c.date >= dateDebut && c.date <= dateFin);

  const totalRev = filteredRev.reduce((s, r) => s + r.montant, 0);
  const totalDep = filteredDep.reduce((s, d) => s + d.montant, 0);
  const totalProd = filteredProd.reduce((s, p) => s + p.total, 0);
  const totalBalles = filteredProd.reduce((s, p) => s + (p.ballesProduites || 0), 0);

  // Résumé de la période
  const resumeData = [
    [`RAPPORT DU ${formatDate(dateDebut)} AU ${formatDate(dateFin)}`, '', ''],
    ['', '', ''],
    ['Revenus de la période', formatMontant(totalRev), 'FCFA'],
    ['Dépenses de la période', formatMontant(totalDep), 'FCFA'],
    ['Bénéfice de la période', formatMontant(totalRev - totalDep), 'FCFA'],
    ['Marge', totalRev > 0 ? `${(((totalRev - totalDep) / totalRev) * 100).toFixed(1)}%` : '0%', ''],
    ['', '', ''],
    ['Production (paquets)', totalProd, ''],
    ['Balles Produites', totalBalles, ''],
    ['Commandes', filteredCmd.length, ''],
    ['Mouvements Stock (Entrées)', filteredEntrees.length, ''],
    ['Mouvements Stock (Sorties)', filteredSorties.length, ''],
  ];
  const wsR = XLSX.utils.aoa_to_sheet(resumeData);
  wsR['!cols'] = [{ wch: 30 }, { wch: 18 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, wsR, 'Résumé Période');

  // Production
  const prodHeader = ['Date', 'Femmes', 'Hommes', 'Total', 'Balles'];
  const prodRows = filteredProd.sort((a, b) => b.date.localeCompare(a.date)).map(p => [
    formatDate(p.date), p.produitFemmes, p.produitHommes, p.total, p.ballesProduites || 0,
  ]);
  prodRows.push(['TOTAL', filteredProd.reduce((s, p) => s + p.produitFemmes, 0), filteredProd.reduce((s, p) => s + p.produitHommes, 0), totalProd, totalBalles]);
  const wsP = XLSX.utils.aoa_to_sheet([prodHeader, ...prodRows]);
  wsP['!cols'] = [{ wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsP, 'Production');

  // Revenus
  const revHeader = ['Date', 'Type', 'Montant (FCFA)', 'Description'];
  const revRows = filteredRev.sort((a, b) => b.date.localeCompare(a.date)).map(r => [
    formatDate(r.date), getTypeRevenuLabel(r.type), formatMontant(r.montant), r.description,
  ]);
  revRows.push(['TOTAL', '', formatMontant(totalRev), '']);
  const wsRev = XLSX.utils.aoa_to_sheet([revHeader, ...revRows]);
  wsRev['!cols'] = [{ wch: 15 }, { wch: 15 }, { wch: 18 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsRev, 'Revenus');

  // Dépenses
  const depHeader = ['Date', 'Produit', 'Montant (FCFA)', 'Description'];
  const depRows = filteredDep.sort((a, b) => b.date.localeCompare(a.date)).map(d => [
    formatDate(d.date), d.produit, formatMontant(d.montant), d.description || '',
  ]);
  depRows.push(['TOTAL', '', formatMontant(totalDep), '']);
  const wsDep = XLSX.utils.aoa_to_sheet([depHeader, ...depRows]);
  wsDep['!cols'] = [{ wch: 15 }, { wch: 20 }, { wch: 18 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsDep, 'Dépenses');

  const d1 = formatDate(dateDebut).replace(/\//g, '-');
  const d2 = formatDate(dateFin).replace(/\//g, '-');
  XLSX.writeFile(wb, `Chips_Gestion_${d1}_au_${d2}.xlsx`);
}
