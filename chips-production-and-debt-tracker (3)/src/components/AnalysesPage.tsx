import { useMemo, useState } from 'react';
import { AppState } from '../types';

interface Props {
  state: AppState;
  totalMontantRecu: number;
  totalDepenses: number;
  montantDisponible: number;
  totalDettesClients: number;
  totalProduction: number;
  totalBallesProduites: number;
  totalBallesVendues: number;
  stockBallesRestant: number;
  valeurStockBalles: number;
  chiffreAffairesBalles: number;
  PRIX_BALLE: number;
  stockFarine: { disponible: number };
  stockSachetsRouleaux: { disponible: number };
  stockSachetsGrand: { disponible: number };
  stockSachetsPetit: { disponible: number };
}

const fmt = (n: number) => n.toLocaleString('fr-FR');

export default function AnalysesPage(props: Props) {
  const [subTab, setSubTab] = useState<'kpi' | 'tendances' | 'clients' | 'alertes' | 'journal'>('kpi');

  const today = new Date().toISOString().split('T')[0];

  // ========== CALCULS KPI ==========
  const kpis = useMemo(() => {
    const { state, totalMontantRecu, totalDepenses, totalDettesClients, totalProduction } = props;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    // Dates helpers
    const getWeekStart = (d: Date) => {
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      return new Date(d.getFullYear(), d.getMonth(), diff).toISOString().split('T')[0];
    };
    const thisWeekStart = getWeekStart(now);
    const lastWeekStart = getWeekStart(new Date(now.getTime() - 7 * 86400000));
    const lastWeekEnd = new Date(new Date(thisWeekStart).getTime() - 86400000).toISOString().split('T')[0];

    const thisMonthStr = todayStr.slice(0, 7);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthStr = lastMonth.toISOString().split('T')[0].slice(0, 7);

    // Revenus par période
    const revenusCetteSemaine = state.revenus
      .filter(r => r.date >= thisWeekStart)
      .reduce((s, r) => s + r.montant, 0);
    const revenusSemaineDerniere = state.revenus
      .filter(r => r.date >= lastWeekStart && r.date <= lastWeekEnd)
      .reduce((s, r) => s + r.montant, 0);
    const revenusCeMois = state.revenus
      .filter(r => r.date.startsWith(thisMonthStr))
      .reduce((s, r) => s + r.montant, 0);
    const revenusMoisDernier = state.revenus
      .filter(r => r.date.startsWith(lastMonthStr))
      .reduce((s, r) => s + r.montant, 0);

    // Dépenses par période
    const depensesCetteSemaine = state.depenses
      .filter(d => d.date >= thisWeekStart)
      .reduce((s, d) => s + d.montant, 0);
    const depensesSemaineDerniere = state.depenses
      .filter(d => d.date >= lastWeekStart && d.date <= lastWeekEnd)
      .reduce((s, d) => s + d.montant, 0);
    const depensesCeMois = state.depenses
      .filter(d => d.date.startsWith(thisMonthStr))
      .reduce((s, d) => s + d.montant, 0);
    const depensesMoisDernier = state.depenses
      .filter(d => d.date.startsWith(lastMonthStr))
      .reduce((s, d) => s + d.montant, 0);

    // Production par période
    const prodCetteSemaine = state.productions
      .filter(p => p.date >= thisWeekStart)
      .reduce((s, p) => s + p.total, 0);
    const prodSemaineDerniere = state.productions
      .filter(p => p.date >= lastWeekStart && p.date <= lastWeekEnd)
      .reduce((s, p) => s + p.total, 0);
    const prodAujourd = state.productions
      .filter(p => p.date === todayStr)
      .reduce((s, p) => s + p.total, 0);

    // Bénéfice
    const beneficeTotal = totalMontantRecu - totalDepenses;
    const beneficeCetteSemaine = revenusCetteSemaine - depensesCetteSemaine;
    const beneficeSemaineDerniere = revenusSemaineDerniere - depensesSemaineDerniere;
    const beneficeCeMois = revenusCeMois - depensesCeMois;

    // Marge bénéficiaire
    const margeBeneficiaire = totalMontantRecu > 0 ? (beneficeTotal / totalMontantRecu * 100) : 0;
    const margeCetteSemaine = revenusCetteSemaine > 0 ? (beneficeCetteSemaine / revenusCetteSemaine * 100) : 0;

    // Taux de recouvrement de dettes
    const totalDettesRecues = state.revenus
      .filter(r => r.type === 'dette_recue')
      .reduce((s, r) => s + r.montant, 0);
    const totalDettesOrigine = totalDettesRecues + totalDettesClients;
    const tauxRecouvrement = totalDettesOrigine > 0 ? (totalDettesRecues / totalDettesOrigine * 100) : 100;

    // Croissance
    const croissanceRevenus = revenusSemaineDerniere > 0
      ? ((revenusCetteSemaine - revenusSemaineDerniere) / revenusSemaineDerniere * 100)
      : (revenusCetteSemaine > 0 ? 100 : 0);
    const croissanceProd = prodSemaineDerniere > 0
      ? ((prodCetteSemaine - prodSemaineDerniere) / prodSemaineDerniere * 100)
      : (prodCetteSemaine > 0 ? 100 : 0);
    const croissanceMois = revenusMoisDernier > 0
      ? ((revenusCeMois - revenusMoisDernier) / revenusMoisDernier * 100)
      : (revenusCeMois > 0 ? 100 : 0);

    // Coût moyen par paquet
    const coutMoyenParPaquet = totalProduction > 0 ? totalDepenses / totalProduction : 0;

    // Chiffre d'affaires par client
    const caParClient = totalMontantRecu / Math.max(state.clients.length, 1);

    // Nombre de jours avec activité
    const joursActifs = new Set([
      ...state.productions.map(p => p.date),
      ...state.revenus.map(r => r.date),
    ]).size;

    // Revenu moyen par jour actif
    const revenuMoyenJour = joursActifs > 0 ? totalMontantRecu / joursActifs : 0;

    // Ratio femmes/hommes
    const totalFemmes = state.productions.reduce((s, p) => s + p.produitFemmes, 0);
    const totalHommes = state.productions.reduce((s, p) => s + p.produitHommes, 0);
    const ratioFH = totalHommes > 0 ? (totalFemmes / totalHommes) : 0;

    return {
      revenusCetteSemaine, revenusSemaineDerniere, revenusCeMois, revenusMoisDernier,
      depensesCetteSemaine, depensesSemaineDerniere, depensesCeMois, depensesMoisDernier,
      prodCetteSemaine, prodSemaineDerniere, prodAujourd,
      beneficeTotal, beneficeCetteSemaine, beneficeSemaineDerniere, beneficeCeMois,
      margeBeneficiaire, margeCetteSemaine,
      totalDettesRecues, tauxRecouvrement,
      croissanceRevenus, croissanceProd, croissanceMois,
      coutMoyenParPaquet, caParClient, joursActifs, revenuMoyenJour,
      totalFemmes, totalHommes, ratioFH,
    };
  }, [props]);

  // ========== TENDANCES 7 JOURS ==========
  const tendances7j = useMemo(() => {
    const days: { date: string; label: string; revenus: number; depenses: number; production: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
      const revenus = props.state.revenus.filter(r => r.date === dateStr).reduce((s, r) => s + r.montant, 0);
      const depenses = props.state.depenses.filter(dep => dep.date === dateStr).reduce((s, dep) => s + dep.montant, 0);
      const production = props.state.productions.filter(p => p.date === dateStr).reduce((s, p) => s + p.total, 0);
      days.push({ date: dateStr, label, revenus, depenses, production });
    }
    const maxRevDep = Math.max(...days.map(d => Math.max(d.revenus, d.depenses)), 1);
    const maxProd = Math.max(...days.map(d => d.production), 1);
    return { days, maxRevDep, maxProd };
  }, [props.state.revenus, props.state.depenses, props.state.productions]);

  // ========== CLASSEMENT CLIENTS ==========
  const classementClients = useMemo(() => {
    const { state } = props;
    const clients = [...state.clients];

    // Top acheteurs (revenus reçus par client)
    const revParClient = new Map<string, number>();
    state.revenus.forEach(r => {
      if (r.clientId) {
        revParClient.set(r.clientId, (revParClient.get(r.clientId) || 0) + r.montant);
      }
    });
    const topAcheteurs = clients
      .map(c => ({ ...c, totalAchats: revParClient.get(c.id) || 0 }))
      .sort((a, b) => b.totalAchats - a.totalAchats)
      .slice(0, 10);

    // Pires débiteurs
    const piresDebiteurs = clients
      .filter(c => c.detteActuelle > 0)
      .sort((a, b) => b.detteActuelle - a.detteActuelle)
      .slice(0, 10);

    // Clients avec commandes en attente
    const commandes = state.commandes || [];
    const cmdParClient = new Map<string, number>();
    commandes.filter(c => c.statut === 'en_attente').forEach(c => {
      cmdParClient.set(c.clientId, (cmdParClient.get(c.clientId) || 0) + 1);
    });
    const clientsAvecCommandes = clients
      .map(c => ({ ...c, nbCommandes: cmdParClient.get(c.id) || 0 }))
      .filter(c => c.nbCommandes > 0)
      .sort((a, b) => b.nbCommandes - a.nbCommandes);

    // Stats globales
    const totalClients = clients.length;
    const clientsAvecDettes = clients.filter(c => c.detteActuelle > 0).length;
    const clientsSoldes = clients.filter(c => c.detteActuelle === 0).length;

    return { topAcheteurs, piresDebiteurs, clientsAvecCommandes, totalClients, clientsAvecDettes, clientsSoldes };
  }, [props.state.clients, props.state.revenus, props.state.commandes]);

  // ========== ALERTES INTELLIGENTES ==========
  const alertes = useMemo(() => {
    const list: { type: 'danger' | 'warning' | 'info' | 'success'; icon: string; titre: string; message: string }[] = [];

    // Stock faible
    if (props.stockFarine.disponible < 50) list.push({ type: 'danger', icon: '🌾', titre: 'Stock Farine Critique', message: `Seulement ${props.stockFarine.disponible} kg restants. Commandez immédiatement !` });
    else if (props.stockFarine.disponible < 100) list.push({ type: 'warning', icon: '🌾', titre: 'Stock Farine Bas', message: `${props.stockFarine.disponible} kg restants. Pensez à réapprovisionner.` });

    if (props.stockSachetsRouleaux.disponible < 20) list.push({ type: 'danger', icon: '🧻', titre: 'Sachets Rouleaux Critiques', message: `Seulement ${props.stockSachetsRouleaux.disponible} restants !` });
    if (props.stockSachetsGrand.disponible < 50) list.push({ type: 'warning', icon: '🛍️', titre: 'Sachets Grand Bas', message: `${props.stockSachetsGrand.disponible} restants.` });
    if (props.stockSachetsPetit.disponible < 50) list.push({ type: 'warning', icon: '📦', titre: 'Sachets Petit Bas', message: `${props.stockSachetsPetit.disponible} restants.` });

    // Stock balles
    if (props.stockBallesRestant <= 0) list.push({ type: 'danger', icon: '📦', titre: 'Aucune Balle en Stock', message: 'Vous n\'avez plus aucune balle disponible à la vente. Production urgente nécessaire !' });
    else if (props.stockBallesRestant <= 3) list.push({ type: 'warning', icon: '📦', titre: 'Stock Balles Faible', message: `Seulement ${props.stockBallesRestant} balle(s). Produisez plus !` });

    // Dettes élevées
    const grossesDettes = props.state.clients.filter(c => c.detteActuelle >= 50000);
    if (grossesDettes.length > 0) list.push({ type: 'warning', icon: '💰', titre: `${grossesDettes.length} Client(s) avec Dette > 50 000F`, message: grossesDettes.map(c => `${c.nom}: ${fmt(c.detteActuelle)}F`).join(', ') });

    // Bénéfice négatif
    if (props.montantDisponible < 0) list.push({ type: 'danger', icon: '🔴', titre: 'Trésorerie Négative', message: `Votre trésorerie est de ${fmt(props.montantDisponible)}F. Les dépenses dépassent les revenus !` });

    // Pas de production aujourd'hui
    const prodAujourd = props.state.productions.filter(p => p.date === today).length;
    if (prodAujourd === 0) list.push({ type: 'info', icon: '🏭', titre: 'Aucune Production Aujourd\'hui', message: 'Aucun enregistrement de production pour aujourd\'hui.' });

    // Commandes en attente
    const cmdAttente = (props.state.commandes || []).filter(c => c.statut === 'en_attente').length;
    if (cmdAttente > 0) list.push({ type: 'info', icon: '🛒', titre: `${cmdAttente} Commande(s) en Attente`, message: 'Des commandes clients attendent d\'être livrées.' });

    // Bonne nouvelle
    if (kpis.croissanceRevenus > 20) list.push({ type: 'success', icon: '🚀', titre: 'Croissance Excellente !', message: `Les revenus ont augmenté de ${kpis.croissanceRevenus.toFixed(0)}% par rapport à la semaine dernière.` });

    if (kpis.tauxRecouvrement > 80 && props.totalDettesClients > 0) list.push({ type: 'success', icon: '✅', titre: 'Bon Recouvrement', message: `Taux de recouvrement de ${kpis.tauxRecouvrement.toFixed(0)}%. Continuez !` });

    if (list.length === 0) list.push({ type: 'success', icon: '👍', titre: 'Tout va bien !', message: 'Aucune alerte critique pour le moment.' });

    return list;
  }, [props, kpis, today]);

  // ========== JOURNAL D'ACTIVITÉ ==========
  const journal = useMemo(() => {
    const entries: { date: string; heure: string; icon: string; type: string; detail: string; montant?: number; color: string }[] = [];

    props.state.revenus.forEach(r => {
      entries.push({
        date: r.date, heure: r.id.slice(-5),
        icon: r.type === 'vente' ? '💵' : r.type === 'dette_recue' ? '💳' : '💰',
        type: r.type === 'vente' ? 'Vente' : r.type === 'dette_recue' ? 'Dette Reçue' : 'Revenu',
        detail: r.description,
        montant: r.montant,
        color: 'text-emerald-600'
      });
    });

    props.state.depenses.forEach(d => {
      entries.push({
        date: d.date, heure: d.id.slice(-5),
        icon: '🧾', type: 'Dépense', detail: `${d.produit} — ${d.description || ''}`,
        montant: -d.montant, color: 'text-red-500'
      });
    });

    props.state.productions.forEach(p => {
      entries.push({
        date: p.date, heure: p.id.slice(-5),
        icon: '🏭', type: 'Production',
        detail: `${p.total} paquets (F:${p.produitFemmes} H:${p.produitHommes})${p.ballesProduites ? ` + ${p.ballesProduites} balles` : ''}`,
        color: 'text-blue-600'
      });
    });

    props.state.entreesStock.forEach(e => {
      entries.push({
        date: e.date, heure: e.id.slice(-5),
        icon: '📥', type: 'Entrée Stock',
        detail: `${e.quantite} ${e.unite} de ${e.categorie} — ${e.description || ''}`,
        montant: -e.cout, color: 'text-orange-500'
      });
    });

    props.state.sortiesStock.forEach(s => {
      entries.push({
        date: s.date, heure: s.id.slice(-5),
        icon: '📤', type: 'Sortie Stock',
        detail: `${s.quantite} ${s.unite} de ${s.categorie} — ${s.description || ''}`,
        color: 'text-purple-500'
      });
    });

    (props.state.commandes || []).forEach(c => {
      const client = props.state.clients.find(cl => cl.id === c.clientId);
      entries.push({
        date: c.date, heure: c.id.slice(-5),
        icon: c.statut === 'livree' ? '✅' : c.statut === 'annulee' ? '❌' : '🛒',
        type: 'Commande',
        detail: `${client?.nom || '?'}: ${c.quantite} ${c.unite}(s) — ${c.statut}`,
        montant: c.prixTotal, color: 'text-teal-600'
      });
    });

    return entries.sort((a, b) => b.date.localeCompare(a.date) || b.heure.localeCompare(a.heure)).slice(0, 100);
  }, [props.state]);

  // ========== DEPENSES PAR CATEGORIE ==========
  const depensesParCategorie = useMemo(() => {
    const map = new Map<string, number>();
    props.state.depenses.forEach(d => {
      map.set(d.produit, (map.get(d.produit) || 0) + d.montant);
    });
    const total = props.totalDepenses || 1;
    return Array.from(map.entries())
      .map(([produit, montant]) => ({ produit, montant, pct: (montant / total * 100) }))
      .sort((a, b) => b.montant - a.montant);
  }, [props.state.depenses, props.totalDepenses]);

  // ========== FLUX TRÉSORERIE MENSUEL ==========
  const fluxMensuel = useMemo(() => {
    const moisMap = new Map<string, { revenus: number; depenses: number }>();
    props.state.revenus.forEach(r => {
      const m = r.date.slice(0, 7);
      const cur = moisMap.get(m) || { revenus: 0, depenses: 0 };
      cur.revenus += r.montant;
      moisMap.set(m, cur);
    });
    props.state.depenses.forEach(d => {
      const m = d.date.slice(0, 7);
      const cur = moisMap.get(m) || { revenus: 0, depenses: 0 };
      cur.depenses += d.montant;
      moisMap.set(m, cur);
    });
    return Array.from(moisMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([mois, data]) => ({
        mois,
        label: new Date(mois + '-01').toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
        ...data,
        benefice: data.revenus - data.depenses
      }));
  }, [props.state.revenus, props.state.depenses]);

  const subTabs = [
    { id: 'kpi' as const, label: '📊 KPIs & Rentabilité', color: 'from-indigo-500 to-blue-600' },
    { id: 'tendances' as const, label: '📈 Tendances', color: 'from-emerald-500 to-teal-600' },
    { id: 'clients' as const, label: '👥 Analyse Clients', color: 'from-amber-500 to-orange-600' },
    { id: 'alertes' as const, label: '🔔 Alertes', color: 'from-rose-500 to-red-600' },
    { id: 'journal' as const, label: '📋 Journal', color: 'from-purple-500 to-violet-600' },
  ];

  const Arrow = ({ value }: { value: number }) => (
    <span className={`inline-flex items-center gap-0.5 text-xs font-bold ${value > 0 ? 'text-emerald-500' : value < 0 ? 'text-red-500' : 'text-slate-400'}`}>
      {value > 0 ? '↑' : value < 0 ? '↓' : '→'} {Math.abs(value).toFixed(1)}%
    </span>
  );

  return (
    <div className="space-y-6 animate-slide-up">
      {/* HEADER */}
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-slate-800">
          📊 Analyses <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">PME</span>
        </h2>
        <p className="text-slate-500 mt-1">Tableau de bord complet pour le patron</p>
      </div>

      {/* SOUS-ONGLETS */}
      <div className="flex overflow-x-auto gap-2 pb-2" style={{ scrollbarWidth: 'none' }}>
        {subTabs.map(tab => (
          <button key={tab.id} onClick={() => setSubTab(tab.id)}
            className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
              subTab === tab.id
                ? `bg-gradient-to-r ${tab.color} text-white shadow-lg scale-105`
                : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========== KPIs & RENTABILITÉ ========== */}
      {subTab === 'kpi' && (
        <div className="space-y-6">
          {/* KPI Cards Row 1 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Chiffre d'affaires */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-lg transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-emerald-100 to-transparent rounded-bl-full opacity-60 group-hover:scale-150 transition-transform duration-500" />
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Chiffre d'Affaires Total</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-2">{fmt(props.totalMontantRecu)} <span className="text-sm">F</span></p>
              <div className="mt-2 flex items-center gap-2">
                <Arrow value={kpis.croissanceMois} />
                <span className="text-[10px] text-slate-400">vs mois dernier</span>
              </div>
            </div>

            {/* Bénéfice */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-lg transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-100 to-transparent rounded-bl-full opacity-60 group-hover:scale-150 transition-transform duration-500" />
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Bénéfice Net</p>
              <p className={`text-2xl font-extrabold mt-2 ${kpis.beneficeTotal >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
                {fmt(kpis.beneficeTotal)} <span className="text-sm">F</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">Marge : <span className={`font-bold ${kpis.margeBeneficiaire >= 20 ? 'text-emerald-500' : kpis.margeBeneficiaire >= 0 ? 'text-amber-500' : 'text-red-500'}`}>
                {kpis.margeBeneficiaire.toFixed(1)}%
              </span></p>
            </div>

            {/* Dépenses Totales */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-lg transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-red-100 to-transparent rounded-bl-full opacity-60 group-hover:scale-150 transition-transform duration-500" />
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Dépenses Totales</p>
              <p className="text-2xl font-extrabold text-red-500 mt-2">{fmt(props.totalDepenses)} <span className="text-sm">F</span></p>
              <p className="text-xs text-slate-400 mt-1">Coût/paquet : <span className="font-bold text-red-400">{fmt(Math.round(kpis.coutMoyenParPaquet))}F</span></p>
            </div>

            {/* Trésorerie */}
            <div className={`rounded-2xl p-5 border shadow-sm hover:shadow-lg transition-all group relative overflow-hidden ${
              props.montantDisponible >= 0 ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-200' : 'bg-gradient-to-br from-red-50 to-white border-red-200'
            }`}>
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/40 rounded-bl-full group-hover:scale-150 transition-transform duration-500" />
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">💰 Trésorerie</p>
              <p className={`text-2xl font-extrabold mt-2 ${props.montantDisponible >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                {fmt(props.montantDisponible)} <span className="text-sm">F</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">{props.montantDisponible >= 0 ? '✅ Saine' : '⚠️ Déficitaire'}</p>
            </div>
          </div>

          {/* KPI Cards Row 2 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Revenus cette semaine */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">📅 Revenus Semaine</p>
              <p className="text-xl font-extrabold text-slate-700 mt-2">{fmt(kpis.revenusCetteSemaine)} F</p>
              <div className="mt-1 flex items-center gap-2">
                <Arrow value={kpis.croissanceRevenus} />
                <span className="text-[10px] text-slate-400">vs sem. passée ({fmt(kpis.revenusSemaineDerniere)}F)</span>
              </div>
            </div>

            {/* Bénéfice semaine */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">📅 Bénéfice Semaine</p>
              <p className={`text-xl font-extrabold mt-2 ${kpis.beneficeCetteSemaine >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {fmt(kpis.beneficeCetteSemaine)} F
              </p>
              <p className="text-xs text-slate-400 mt-1">Sem. passée: <span className="font-semibold">{fmt(kpis.beneficeSemaineDerniere)}F</span></p>
            </div>

            {/* Production semaine */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">🏭 Production Semaine</p>
              <p className="text-xl font-extrabold text-blue-600 mt-2">{fmt(kpis.prodCetteSemaine)} <span className="text-sm">paquets</span></p>
              <div className="mt-1 flex items-center gap-2">
                <Arrow value={kpis.croissanceProd} />
                <span className="text-[10px] text-slate-400">vs sem. passée</span>
              </div>
            </div>

            {/* Recouvrement */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">💳 Recouvrement Dettes</p>
              <p className="text-xl font-extrabold text-amber-600 mt-2">{kpis.tauxRecouvrement.toFixed(0)}%</p>
              <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
                <div className={`h-2 rounded-full transition-all duration-500 ${
                  kpis.tauxRecouvrement >= 70 ? 'bg-emerald-500' : kpis.tauxRecouvrement >= 40 ? 'bg-amber-400' : 'bg-red-400'
                }`} style={{ width: `${Math.min(kpis.tauxRecouvrement, 100)}%` }} />
              </div>
              <p className="text-xs text-slate-400 mt-1">Récupéré: {fmt(kpis.totalDettesRecues)}F / Restant: {fmt(props.totalDettesClients)}F</p>
            </div>
          </div>

          {/* ROW 3 — Ratios & Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Revenu/Jour Actif</p>
              <p className="text-2xl font-extrabold mt-2">{fmt(Math.round(kpis.revenuMoyenJour))} F</p>
              <p className="text-xs opacity-60 mt-1">{kpis.joursActifs} jours d'activité</p>
            </div>
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">CA / Client</p>
              <p className="text-2xl font-extrabold mt-2">{fmt(Math.round(kpis.caParClient))} F</p>
              <p className="text-xs opacity-60 mt-1">{props.state.clients.length} clients</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Production Totale</p>
              <p className="text-2xl font-extrabold mt-2">{fmt(props.totalProduction)}</p>
              <p className="text-xs opacity-60 mt-1">paquets au total</p>
            </div>
            <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">👩 Femmes / 👨 Hommes</p>
              <p className="text-2xl font-extrabold mt-2">{fmt(kpis.totalFemmes)} / {fmt(kpis.totalHommes)}</p>
              <p className="text-xs opacity-60 mt-1">Ratio : {kpis.ratioFH.toFixed(2)}</p>
            </div>
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">📦 Balles Restantes</p>
              <p className="text-2xl font-extrabold mt-2">{props.stockBallesRestant}</p>
              <p className="text-xs opacity-60 mt-1">Valeur: {fmt(props.valeurStockBalles)}F</p>
            </div>
          </div>

          {/* Répartition Dépenses */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-700 text-lg mb-4">💸 Répartition des Dépenses</h3>
            {depensesParCategorie.length === 0 ? (
              <p className="text-center text-slate-400 py-8">Aucune dépense enregistrée</p>
            ) : (
              <div className="space-y-3">
                {depensesParCategorie.map((d, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-600 w-28 truncate">{d.produit}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-6 relative overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-red-500 transition-all duration-700 flex items-center justify-end pr-2"
                        style={{ width: `${Math.max(d.pct, 8)}%` }}>
                        <span className="text-[10px] font-bold text-white">{d.pct.toFixed(1)}%</span>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-700 w-24 text-right">{fmt(d.montant)}F</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Flux Trésorerie Mensuel */}
          {fluxMensuel.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-700 text-lg mb-4">📊 Flux de Trésorerie Mensuel</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-slate-100">
                      <th className="text-left py-2 px-3 text-slate-500 font-semibold">Mois</th>
                      <th className="text-right py-2 px-3 text-emerald-500 font-semibold">Revenus</th>
                      <th className="text-right py-2 px-3 text-red-500 font-semibold">Dépenses</th>
                      <th className="text-right py-2 px-3 text-blue-600 font-semibold">Bénéfice</th>
                      <th className="text-center py-2 px-3 text-slate-500 font-semibold">Marge</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fluxMensuel.map((m, i) => {
                      const marge = m.revenus > 0 ? (m.benefice / m.revenus * 100) : 0;
                      return (
                        <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                          <td className="py-3 px-3 font-semibold text-slate-700 capitalize">{m.label}</td>
                          <td className="py-3 px-3 text-right font-bold text-emerald-600">+{fmt(m.revenus)}F</td>
                          <td className="py-3 px-3 text-right font-bold text-red-500">-{fmt(m.depenses)}F</td>
                          <td className={`py-3 px-3 text-right font-extrabold ${m.benefice >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                            {fmt(m.benefice)}F
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              marge >= 20 ? 'bg-emerald-100 text-emerald-700' : marge >= 0 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                            }`}>{marge.toFixed(0)}%</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========== TENDANCES ========== */}
      {subTab === 'tendances' && (
        <div className="space-y-6">
          {/* Graphique Revenus vs Dépenses 7 jours */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-700 text-lg mb-1">💰 Revenus vs Dépenses — 7 derniers jours</h3>
            <p className="text-xs text-slate-400 mb-6">Barres vertes = Revenus · Barres rouges = Dépenses</p>
            <div className="flex items-end gap-3 h-52">
              {tendances7j.days.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div className="flex gap-0.5 items-end flex-1 w-full">
                    {/* Revenu */}
                    <div className="flex-1 flex flex-col justify-end h-full">
                      <div className="bg-gradient-to-t from-emerald-500 to-emerald-300 rounded-t-md transition-all duration-700 relative group min-h-[2px]"
                        style={{ height: `${(d.revenus / tendances7j.maxRevDep) * 100}%` }}>
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition whitespace-nowrap font-bold">
                          {fmt(d.revenus)}F
                        </div>
                      </div>
                    </div>
                    {/* Dépense */}
                    <div className="flex-1 flex flex-col justify-end h-full">
                      <div className="bg-gradient-to-t from-red-500 to-red-300 rounded-t-md transition-all duration-700 relative group min-h-[2px]"
                        style={{ height: `${(d.depenses / tendances7j.maxRevDep) * 100}%` }}>
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition whitespace-nowrap font-bold">
                          {fmt(d.depenses)}F
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold capitalize truncate w-full text-center">{d.label}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <span className="flex items-center gap-1.5 text-xs text-slate-500"><span className="w-3 h-3 bg-emerald-500 rounded-sm" /> Revenus</span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500"><span className="w-3 h-3 bg-red-500 rounded-sm" /> Dépenses</span>
            </div>
          </div>

          {/* Graphique Production 7 jours */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-700 text-lg mb-1">🏭 Production — 7 derniers jours</h3>
            <p className="text-xs text-slate-400 mb-6">Nombre de paquets produits par jour</p>
            <div className="flex items-end gap-3 h-40">
              {tendances7j.days.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div className="w-full flex flex-col justify-end h-full">
                    <div className="bg-gradient-to-t from-blue-600 to-indigo-400 rounded-t-md transition-all duration-700 relative group mx-1 min-h-[2px]"
                      style={{ height: `${(d.production / tendances7j.maxProd) * 100}%` }}>
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition whitespace-nowrap font-bold">
                        {d.production} paq.
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold capitalize truncate w-full text-center">{d.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Comparaison Semaine */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <h4 className="text-sm font-bold text-slate-500 mb-3">💰 Revenus</h4>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Cette semaine</span><span className="font-bold text-emerald-600">{fmt(kpis.revenusCetteSemaine)}F</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full mt-1">
                    <div className="h-3 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-700"
                      style={{ width: `${Math.min((kpis.revenusCetteSemaine / Math.max(kpis.revenusSemaineDerniere, kpis.revenusCetteSemaine, 1)) * 100, 100)}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Semaine passée</span><span className="font-bold text-slate-600">{fmt(kpis.revenusSemaineDerniere)}F</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full mt-1">
                    <div className="h-3 rounded-full bg-gradient-to-r from-slate-300 to-slate-400 transition-all duration-700"
                      style={{ width: `${Math.min((kpis.revenusSemaineDerniere / Math.max(kpis.revenusSemaineDerniere, kpis.revenusCetteSemaine, 1)) * 100, 100)}%` }} />
                  </div>
                </div>
              </div>
              <div className="mt-3 text-center">
                <Arrow value={kpis.croissanceRevenus} />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <h4 className="text-sm font-bold text-slate-500 mb-3">💸 Dépenses</h4>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Cette semaine</span><span className="font-bold text-red-500">{fmt(kpis.depensesCetteSemaine)}F</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full mt-1">
                    <div className="h-3 rounded-full bg-gradient-to-r from-red-400 to-red-600 transition-all duration-700"
                      style={{ width: `${Math.min((kpis.depensesCetteSemaine / Math.max(kpis.depensesSemaineDerniere, kpis.depensesCetteSemaine, 1)) * 100, 100)}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Semaine passée</span><span className="font-bold text-slate-600">{fmt(kpis.depensesSemaineDerniere)}F</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full mt-1">
                    <div className="h-3 rounded-full bg-gradient-to-r from-slate-300 to-slate-400 transition-all duration-700"
                      style={{ width: `${Math.min((kpis.depensesSemaineDerniere / Math.max(kpis.depensesSemaineDerniere, kpis.depensesCetteSemaine, 1)) * 100, 100)}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <h4 className="text-sm font-bold text-slate-500 mb-3">🏭 Production</h4>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Cette semaine</span><span className="font-bold text-blue-600">{fmt(kpis.prodCetteSemaine)} paq.</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full mt-1">
                    <div className="h-3 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-700"
                      style={{ width: `${Math.min((kpis.prodCetteSemaine / Math.max(kpis.prodSemaineDerniere, kpis.prodCetteSemaine, 1)) * 100, 100)}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Semaine passée</span><span className="font-bold text-slate-600">{fmt(kpis.prodSemaineDerniere)} paq.</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full mt-1">
                    <div className="h-3 rounded-full bg-gradient-to-r from-slate-300 to-slate-400 transition-all duration-700"
                      style={{ width: `${Math.min((kpis.prodSemaineDerniere / Math.max(kpis.prodSemaineDerniere, kpis.prodCetteSemaine, 1)) * 100, 100)}%` }} />
                  </div>
                </div>
              </div>
              <div className="mt-3 text-center">
                <Arrow value={kpis.croissanceProd} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========== ANALYSE CLIENTS ========== */}
      {subTab === 'clients' && (
        <div className="space-y-6">
          {/* Stats globales */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-5 text-white text-center">
              <p className="text-3xl font-extrabold">{classementClients.totalClients}</p>
              <p className="text-xs font-semibold opacity-80 mt-1">Clients Total</p>
            </div>
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white text-center">
              <p className="text-3xl font-extrabold">{classementClients.clientsAvecDettes}</p>
              <p className="text-xs font-semibold opacity-80 mt-1">Avec Dettes</p>
            </div>
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-5 text-white text-center">
              <p className="text-3xl font-extrabold">{classementClients.clientsSoldes}</p>
              <p className="text-xs font-semibold opacity-80 mt-1">Soldés ✅</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Acheteurs */}
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-700 text-lg mb-4">🏆 Top Acheteurs</h3>
              {classementClients.topAcheteurs.length === 0 ? (
                <p className="text-center text-slate-400 py-8">Aucun client enregistré</p>
              ) : (
                <div className="space-y-3">
                  {classementClients.topAcheteurs.map((c, i) => (
                    <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-extrabold flex-shrink-0 ${
                        i === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500' :
                        i === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-400' :
                        i === 2 ? 'bg-gradient-to-br from-orange-400 to-amber-600' :
                        'bg-slate-200 text-slate-500'
                      }`}>
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-700 text-sm truncate">{c.nom}</p>
                        <p className="text-xs text-slate-400">{c.telephone}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-emerald-600 text-sm">{fmt(c.totalAchats)}F</p>
                        <p className="text-[10px] text-slate-400">total payé</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pires Débiteurs */}
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-700 text-lg mb-4">⚠️ Débiteurs à Relancer</h3>
              {classementClients.piresDebiteurs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-4xl mb-2">🎉</p>
                  <p className="text-slate-400 font-semibold">Aucune dette en cours !</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {classementClients.piresDebiteurs.map((c, i) => (
                    <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-red-50/50 transition border-l-4 border-red-400">
                      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-sm font-extrabold flex-shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-700 text-sm truncate">{c.nom}</p>
                        <p className="text-xs text-slate-400">{c.telephone}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-red-600 text-sm">{fmt(c.detteActuelle)}F</p>
                        <p className="text-[10px] text-slate-400">dette restante</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Commandes en Attente */}
          {classementClients.clientsAvecCommandes.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-700 text-lg mb-4">🛒 Clients avec Commandes en Attente</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {classementClients.clientsAvecCommandes.map(c => (
                  <div key={c.id} className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
                    <p className="font-bold text-slate-700 text-sm truncate">{c.nom}</p>
                    <p className="text-2xl font-extrabold text-amber-600 mt-1">{c.nbCommandes}</p>
                    <p className="text-xs text-slate-400">commande(s)</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========== ALERTES INTELLIGENTES ========== */}
      {subTab === 'alertes' && (
        <div className="space-y-4">
          <div className="text-center mb-4">
            <p className="text-lg font-bold text-slate-700">🔔 {alertes.length} Alerte(s) Active(s)</p>
          </div>
          {alertes.map((a, i) => (
            <div key={i} className={`rounded-2xl p-5 border-l-4 shadow-sm transition-all hover:shadow-md ${
              a.type === 'danger' ? 'bg-red-50 border-l-red-500' :
              a.type === 'warning' ? 'bg-amber-50 border-l-amber-500' :
              a.type === 'info' ? 'bg-blue-50 border-l-blue-500' :
              'bg-emerald-50 border-l-emerald-500'
            }`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{a.icon}</span>
                <div className="flex-1">
                  <h4 className={`font-bold text-sm ${
                    a.type === 'danger' ? 'text-red-700' :
                    a.type === 'warning' ? 'text-amber-700' :
                    a.type === 'info' ? 'text-blue-700' :
                    'text-emerald-700'
                  }`}>{a.titre}</h4>
                  <p className="text-slate-600 text-sm mt-1">{a.message}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex-shrink-0 ${
                  a.type === 'danger' ? 'bg-red-200 text-red-800' :
                  a.type === 'warning' ? 'bg-amber-200 text-amber-800' :
                  a.type === 'info' ? 'bg-blue-200 text-blue-800' :
                  'bg-emerald-200 text-emerald-800'
                }`}>
                  {a.type === 'danger' ? 'Urgent' : a.type === 'warning' ? 'Attention' : a.type === 'info' ? 'Info' : 'Bien'}
                </span>
              </div>
            </div>
          ))}

          {/* Résumé rapide stocks */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-700 text-lg mb-4">📦 État Rapide des Stocks</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { label: 'Farine', val: props.stockFarine.disponible, unit: 'kg', max: 500, color: 'amber' },
                { label: 'Sachets Roul.', val: props.stockSachetsRouleaux.disponible, unit: '', max: 200, color: 'blue' },
                { label: 'Emball. Grand', val: props.stockSachetsGrand.disponible, unit: '', max: 500, color: 'purple' },
                { label: 'Emball. Petit', val: props.stockSachetsPetit.disponible, unit: '', max: 500, color: 'teal' },
                { label: 'Balles', val: props.stockBallesRestant, unit: '', max: 20, color: 'emerald' },
              ].map((s, i) => {
                const pct = Math.min((s.val / s.max) * 100, 100);
                const danger = pct < 20;
                return (
                  <div key={i} className={`rounded-xl p-4 text-center border ${danger ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
                    <p className="text-xs font-semibold text-slate-500 mb-1">{s.label}</p>
                    <p className={`text-2xl font-extrabold ${danger ? 'text-red-600 animate-pulse' : 'text-slate-700'}`}>
                      {s.val}{s.unit && ` ${s.unit}`}
                    </p>
                    <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                      <div className={`h-2 rounded-full transition-all duration-500 ${danger ? 'bg-red-500' : `bg-${s.color}-500`}`}
                        style={{ width: `${Math.max(pct, 3)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========== JOURNAL D'ACTIVITÉ ========== */}
      {subTab === 'journal' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-700">📋 Journal d'Activité — 100 dernières opérations</h3>
            </div>
            {journal.length === 0 ? (
              <p className="text-center text-slate-400 py-12">Aucune activité enregistrée</p>
            ) : (
              <div className="divide-y divide-slate-50">
                {journal.map((e, i) => {
                  const isNewDay = i === 0 || journal[i - 1].date !== e.date;
                  return (
                    <div key={i}>
                      {isNewDay && (
                        <div className="px-5 py-2 bg-gradient-to-r from-slate-100 to-white">
                          <p className="text-xs font-bold text-slate-500 uppercase">
                            📅 {new Date(e.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                      )}
                      <div className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50/50 transition">
                        <span className="text-xl flex-shrink-0">{e.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                              e.type === 'Vente' || e.type === 'Dette Reçue' || e.type === 'Revenu' ? 'bg-emerald-100 text-emerald-700' :
                              e.type === 'Dépense' ? 'bg-red-100 text-red-700' :
                              e.type === 'Production' ? 'bg-blue-100 text-blue-700' :
                              e.type === 'Entrée Stock' ? 'bg-orange-100 text-orange-700' :
                              e.type === 'Sortie Stock' ? 'bg-purple-100 text-purple-700' :
                              'bg-teal-100 text-teal-700'
                            }`}>{e.type}</span>
                          </div>
                          <p className="text-sm text-slate-600 mt-0.5 truncate">{e.detail}</p>
                        </div>
                        {e.montant !== undefined && (
                          <p className={`font-extrabold text-sm flex-shrink-0 ${e.montant >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                            {e.montant >= 0 ? '+' : ''}{fmt(e.montant)}F
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
