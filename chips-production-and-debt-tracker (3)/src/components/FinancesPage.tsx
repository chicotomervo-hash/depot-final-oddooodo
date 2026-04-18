import { AppState } from '../types';

interface FinancesProps {
  state: AppState;
  totalMontantRecu: number;
  totalDepenses: number;
  montantDisponible: number;
  totalDettesClients: number;
}

export default function Finances({ state, totalMontantRecu, totalDepenses, montantDisponible, totalDettesClients }: FinancesProps) {
  const depensesParProduit: Record<string, number> = {};
  state.depenses.forEach(d => { depensesParProduit[d.produit] = (depensesParProduit[d.produit] || 0) + d.montant; });

  const revenusParType: Record<string, number> = {};
  state.revenus.forEach(r => {
    const type = r.type === 'dette_recue' ? 'Dettes reçues' : r.type === 'vente' ? 'Ventes' : 'Autres';
    revenusParType[type] = (revenusParType[type] || 0) + r.montant;
  });

  const totalCoutEntreesStock = state.entreesStock.reduce((s, e) => s + e.cout, 0);
  const prodFemmes = state.productions.reduce((s, p) => s + p.produitFemmes, 0);
  const prodHommes = state.productions.reduce((s, p) => s + p.produitHommes, 0);
  const prodTotal = prodFemmes + prodHommes;
  const maxDepense = Math.max(...Object.values(depensesParProduit), 1);

  const totalRecettes = totalMontantRecu;
  const totalCharges = totalDepenses + totalCoutEntreesStock;
  const benefice = totalRecettes - totalCharges;

  const depenseColors = [
    'from-red-500 to-rose-600', 'from-orange-500 to-amber-600', 'from-yellow-500 to-orange-500',
    'from-pink-500 to-rose-500', 'from-red-400 to-red-600', 'from-amber-500 to-yellow-600',
    'from-rose-500 to-pink-600', 'from-orange-400 to-red-500', 'from-slate-500 to-slate-700',
  ];

  const produitIcons: Record<string, string> = {
    'Farine': '🌾', 'Huile': '🫒', 'Emballage': '📦', 'Sel': '🧂',
    'Assaisonnement': '🌶️', 'Gaz/Cuisson': '🔥', 'Transport': '🚚',
    "Main d'œuvre": '👷', 'Autre': '📎',
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="animate-slide-up stagger-1">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-violet-500/30">
            📈
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Finances Globales</h2>
            <p className="text-sm text-slate-400 font-medium">Bilan complet et détaillé de la situation financière</p>
          </div>
        </div>
      </div>

      {/* Cartes résumé */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 animate-slide-up stagger-2">
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">Total Revenus</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(totalMontantRecu)} F</p>
          <p className="text-white/60 text-xs mt-2">Ventes + Dettes + Autres</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-red-500 to-rose-700 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">Total Dépenses</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(totalDepenses)} F</p>
          <p className="text-white/60 text-xs mt-2">Dépenses opérationnelles</p>
        </div>
        <div className={`relative overflow-hidden bg-gradient-to-br ${montantDisponible >= 0 ? 'from-green-500 to-teal-700' : 'from-orange-500 to-red-700'} rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group`}>
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">💰 Disponible Cuisine</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(montantDisponible)} F</p>
          <p className="text-white/60 text-xs mt-2">Revenus - Dépenses</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">⚠️ Dettes Clients</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(totalDettesClients)} F</p>
          <p className="text-white/60 text-xs mt-2">À récupérer</p>
        </div>
      </div>

      {/* Bilan financier détaillé */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-3">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <span className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center text-sm">📋</span>
          Bilan Financier Détaillé
        </h3>

        {/* Revenus */}
        <div className="mb-8">
          <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full" />
            Revenus
          </h4>
          {Object.entries(revenusParType).map(([type, montant]) => (
            <div key={type} className="flex items-center justify-between py-3 border-b border-slate-100">
              <span className="text-sm font-semibold text-slate-600">{type}</span>
              <span className="font-bold text-emerald-600 text-sm">+{formatMoney(montant)} F</span>
            </div>
          ))}
          <div className="flex items-center justify-between py-4 mt-3 bg-gradient-to-r from-emerald-50 to-teal-50 px-4 rounded-xl border border-emerald-100">
            <span className="font-extrabold text-slate-800">Total Revenus</span>
            <span className="font-extrabold text-emerald-600 text-xl">+{formatMoney(totalMontantRecu)} F</span>
          </div>
        </div>

        {/* Dépenses par produit avec barres */}
        <div className="mb-8">
          <h4 className="text-xs font-bold text-red-600 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            Dépenses par Produit
          </h4>
          {Object.keys(depensesParProduit).length === 0 ? (
            <div className="text-center py-8">
              <span className="text-3xl block mb-2">💸</span>
              <p className="text-slate-400 text-sm font-medium">Aucune dépense enregistrée</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(depensesParProduit)
                .sort((a, b) => b[1] - a[1])
                .map(([produit, montant], idx) => (
                  <div key={produit}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{produitIcons[produit] || '📎'}</span>
                        <span className="text-sm font-semibold text-slate-700">{produit}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-red-600 text-sm">-{formatMoney(montant)} F</span>
                        <span className="text-xs text-slate-400 ml-2">({((montant / totalDepenses) * 100).toFixed(0)}%)</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${depenseColors[idx % depenseColors.length]} transition-all duration-700`}
                        style={{ width: `${(montant / maxDepense) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
          <div className="flex items-center justify-between py-4 mt-3 bg-gradient-to-r from-red-50 to-rose-50 px-4 rounded-xl border border-red-100">
            <span className="font-extrabold text-slate-800">Total Dépenses</span>
            <span className="font-extrabold text-red-600 text-xl">-{formatMoney(totalDepenses)} F</span>
          </div>
        </div>

        {/* Coût des entrées stock */}
        {totalCoutEntreesStock > 0 && (
          <div className="mb-8">
            <h4 className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-orange-500 rounded-full" />
              Coût des Matières Premières (Stock)
            </h4>
            <div className="flex items-center justify-between py-4 bg-gradient-to-r from-orange-50 to-amber-50 px-4 rounded-xl border border-orange-100">
              <span className="font-extrabold text-slate-800">Total Achats Stock</span>
              <span className="font-extrabold text-orange-600 text-xl">-{formatMoney(totalCoutEntreesStock)} F</span>
            </div>
          </div>
        )}

        {/* Bilan final */}
        <div className={`rounded-2xl p-6 ${
          benefice >= 0
            ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200'
            : 'bg-gradient-to-br from-red-50 to-rose-50 border-2 border-red-200'
        }`}>
          <div className="flex items-center gap-3 mb-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow ${
              benefice >= 0 ? 'bg-emerald-200' : 'bg-red-200'
            }`}>
              {benefice >= 0 ? '✅' : '⚠️'}
            </div>
            <div>
              <h4 className="text-lg font-extrabold text-slate-800">
                {benefice >= 0 ? 'Bilan Positif' : 'Bilan Négatif'}
              </h4>
              <p className="text-xs text-slate-400 font-medium">
                {benefice >= 0 ? 'L\'entreprise dégage un bénéfice' : 'Les charges dépassent les revenus'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 text-center">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Revenus</p>
              <p className="text-lg font-extrabold text-emerald-600 mt-1">{formatMoney(totalRecettes)} F</p>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 text-center">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Charges</p>
              <p className="text-lg font-extrabold text-red-600 mt-1">{formatMoney(totalCharges)} F</p>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 text-center">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bénéfice</p>
              <p className={`text-lg font-extrabold mt-1 ${benefice >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {formatMoney(benefice)} F
              </p>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 text-center">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Disponible</p>
              <p className={`text-lg font-extrabold mt-1 ${montantDisponible >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatMoney(montantDisponible)} F
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Résumé Production */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-4">
        <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
          <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-sm">📦</span>
          Résumé Production
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="relative overflow-hidden bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-4 text-center border border-pink-100">
            <p className="text-xs font-bold text-pink-500">👩 Femmes</p>
            <p className="text-3xl font-extrabold text-pink-700 mt-1">{prodFemmes.toLocaleString('fr-FR')}</p>
            <p className="text-xs text-slate-400 font-medium">paquets</p>
          </div>
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 text-center border border-blue-100">
            <p className="text-xs font-bold text-blue-500">👨 Hommes</p>
            <p className="text-3xl font-extrabold text-blue-700 mt-1">{prodHommes.toLocaleString('fr-FR')}</p>
            <p className="text-xs text-slate-400 font-medium">paquets</p>
          </div>
          <div className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 text-center border border-purple-100">
            <p className="text-xs font-bold text-purple-500">📊 Total</p>
            <p className="text-3xl font-extrabold text-purple-700 mt-1">{prodTotal.toLocaleString('fr-FR')}</p>
            <p className="text-xs text-slate-400 font-medium">paquets</p>
          </div>
        </div>
      </div>

      {/* Résumé Clients */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-5">
        <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
          <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-sm">👥</span>
          Résumé Clients
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total</p>
            <p className="text-3xl font-extrabold text-slate-700 mt-1">{state.clients.length}</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-4 text-center border border-amber-100">
            <p className="text-xs font-bold text-amber-500 uppercase tracking-wider">Avec Dettes</p>
            <p className="text-3xl font-extrabold text-amber-700 mt-1">
              {state.clients.filter(c => c.detteActuelle > 0).length}
            </p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-100">
            <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Soldés</p>
            <p className="text-3xl font-extrabold text-emerald-700 mt-1">
              {state.clients.filter(c => c.detteActuelle <= 0).length}
            </p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center border border-red-100">
            <p className="text-xs font-bold text-red-500 uppercase tracking-wider">Total Dettes</p>
            <p className="text-xl font-extrabold text-red-700 mt-1">{formatMoney(totalDettesClients)} F</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatMoney(amount: number): string {
  return amount.toLocaleString('fr-FR');
}
