import { AppState } from '../types';

interface DashboardProps {
  state: AppState;
  totalMontantRecu: number;
  totalDepenses: number;
  montantDisponible: number;
  totalDettesClients: number;
  totalProduction: number;
  stockFarine: { totalEntrees: number; totalSorties: number; disponible: number };
  stockSachetsRouleaux: { totalEntrees: number; totalSorties: number; disponible: number };
  stockSachetsGrand: { totalEntrees: number; totalSorties: number; disponible: number };
  stockSachetsPetit: { totalEntrees: number; totalSorties: number; disponible: number };
  // Balles
  totalBallesProduites: number;
  totalBallesVendues: number;
  stockBallesRestant: number;
  valeurStockBalles: number;
  chiffreAffairesBalles: number;
  PRIX_BALLE: number;
}

export default function Dashboard({
  state,
  totalMontantRecu,
  totalDepenses,
  montantDisponible,
  totalDettesClients,
  totalProduction,
  stockFarine,
  stockSachetsRouleaux,
  stockSachetsGrand,
  stockSachetsPetit,
  totalBallesProduites,
  totalBallesVendues,
  stockBallesRestant,
  valeurStockBalles,
  chiffreAffairesBalles,
  PRIX_BALLE,
}: DashboardProps) {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const todayProduction = state.productions.filter(p => p.date === todayStr);
  const todayProdFemmes = todayProduction.reduce((s, p) => s + p.produitFemmes, 0);
  const todayProdHommes = todayProduction.reduce((s, p) => s + p.produitHommes, 0);
  const todayProdTotal = todayProdFemmes + todayProdHommes;
  const todayRevenus = state.revenus.filter(r => r.date === todayStr).reduce((s, r) => s + r.montant, 0);
  const todayDepenses = state.depenses.filter(d => d.date === todayStr).reduce((s, d) => s + d.montant, 0);
  const todayEntrees = state.entreesStock.filter(e => e.date === todayStr);
  const todaySorties = state.sortiesStock.filter(s => s.date === todayStr);
  const clientsAvecDettes = state.clients.filter(c => c.detteActuelle > 0);
  const recentRevenus = [...state.revenus].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 5);
  const recentDepenses = [...state.depenses].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 5);

  const stockItems = [
    { cat: 'farine' as const, ...stockFarine, icon: '🌾', label: 'Farine / Ingrédients', unite: 'kg', color: 'amber' },
    { cat: 'sachets_rouleaux' as const, ...stockSachetsRouleaux, icon: '🧻', label: 'Sachets Rouleaux', unite: 'u', color: 'blue' },
    { cat: 'sachets_grand' as const, ...stockSachetsGrand, icon: '🛍️', label: 'Emballages Grand', unite: 'u', color: 'purple' },
    { cat: 'sachets_petit' as const, ...stockSachetsPetit, icon: '📦', label: 'Emballages Petit', unite: 'u', color: 'indigo' },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="animate-slide-up stagger-1">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-900 rounded-xl flex items-center justify-center text-white shadow-lg">
            📊
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Tableau de Bord</h2>
            <p className="text-sm text-slate-400 font-medium">Vue d'ensemble de votre activité en temps réel</p>
          </div>
        </div>
      </div>

      {/* Cartes principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Production Aujourd'hui"
          value={`${todayProdTotal} paquets`}
          subtitle={`Femmes: ${todayProdFemmes} • Hommes: ${todayProdHommes}`}
          icon="🏭"
          gradient="from-blue-500 via-blue-600 to-indigo-700"
          delay="stagger-1"
        />
        <StatCard
          title="Montant Total Reçu"
          value={`${formatMoney(totalMontantRecu)} F`}
          subtitle={`Aujourd'hui: ${formatMoney(todayRevenus)} F`}
          icon="💰"
          gradient="from-emerald-500 via-emerald-600 to-teal-700"
          delay="stagger-2"
        />
        <StatCard
          title="Total Dépenses"
          value={`${formatMoney(totalDepenses)} F`}
          subtitle={`Aujourd'hui: ${formatMoney(todayDepenses)} F`}
          icon="💸"
          gradient="from-rose-500 via-red-500 to-red-700"
          delay="stagger-3"
        />
        <StatCard
          title="Disponible Cuisine"
          value={`${formatMoney(montantDisponible)} F`}
          subtitle={montantDisponible >= 0 ? '✓ Solde positif' : '⚠ Solde négatif'}
          icon={montantDisponible >= 0 ? '🏦' : '⚠️'}
          gradient={montantDisponible >= 0 ? 'from-green-500 via-emerald-600 to-teal-700' : 'from-orange-500 via-red-500 to-rose-700'}
          delay="stagger-4"
        />
      </div>

      {/* ===== STOCK DE BALLES ===== */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-3">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center text-sm text-white">📦</span>
            Stock de Balles
          </h3>
          <span className="text-xs font-bold text-purple-500 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
            1 balle = {PRIX_BALLE.toLocaleString('fr-FR')} F
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Balles produites */}
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4 hover:scale-[1.02] transition-all">
            <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />
            <div className="text-2xl mb-1">🏭</div>
            <p className="text-xs font-semibold text-blue-600">Produites</p>
            <p className="text-2xl font-extrabold text-blue-700 mt-1">{totalBallesProduites.toLocaleString('fr-FR')}</p>
            <p className="text-[10px] text-blue-400 font-medium">{(totalBallesProduites * PRIX_BALLE).toLocaleString('fr-FR')} F</p>
          </div>

          {/* Balles vendues */}
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-xl p-4 hover:scale-[1.02] transition-all">
            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500" />
            <div className="text-2xl mb-1">🛒</div>
            <p className="text-xs font-semibold text-emerald-600">Vendues</p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">{totalBallesVendues.toLocaleString('fr-FR')}</p>
            <p className="text-[10px] text-emerald-400 font-medium">{chiffreAffairesBalles.toLocaleString('fr-FR')} F</p>
          </div>

          {/* Balles restantes */}
          <div className={`relative overflow-hidden border-2 rounded-xl p-4 hover:scale-[1.02] transition-all ${
            stockBallesRestant <= 0 
              ? 'bg-gradient-to-br from-red-50 to-rose-50 border-red-300' 
              : stockBallesRestant <= 5 
                ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-300'
                : 'bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200'
          }`}>
            <div className={`absolute top-0 left-0 w-full h-1 ${
              stockBallesRestant <= 0 ? 'bg-red-500' : stockBallesRestant <= 5 ? 'bg-amber-500' : 'bg-purple-500'
            }`} />
            <div className="text-2xl mb-1">{stockBallesRestant <= 0 ? '⚠️' : '📦'}</div>
            <p className={`text-xs font-semibold ${
              stockBallesRestant <= 0 ? 'text-red-600' : stockBallesRestant <= 5 ? 'text-amber-600' : 'text-purple-600'
            }`}>Restantes</p>
            <p className={`text-3xl font-extrabold mt-1 ${
              stockBallesRestant <= 0 ? 'text-red-700 animate-pulse' : stockBallesRestant <= 5 ? 'text-amber-700' : 'text-purple-700'
            }`}>{stockBallesRestant.toLocaleString('fr-FR')}</p>
            <p className={`text-[10px] font-medium ${
              stockBallesRestant <= 0 ? 'text-red-400' : 'text-purple-400'
            }`}>en stock</p>
          </div>

          {/* Valeur du stock */}
          <div className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl p-4 hover:scale-[1.02] transition-all">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 to-yellow-500" />
            <div className="text-2xl mb-1">💰</div>
            <p className="text-xs font-semibold text-amber-600">Valeur Stock</p>
            <p className="text-xl font-extrabold text-amber-700 mt-1">{valeurStockBalles.toLocaleString('fr-FR')}</p>
            <p className="text-[10px] text-amber-400 font-bold">FCFA</p>
          </div>
        </div>

        {/* Barre de progression du stock */}
        {totalBallesProduites > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-slate-500">Stock utilisé</span>
              <span className="text-purple-600">{totalBallesVendues} / {totalBallesProduites} balles vendues ({totalBallesProduites > 0 ? Math.round((totalBallesVendues / totalBallesProduites) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
              <div className="flex h-full rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-700"
                  style={{ width: `${totalBallesProduites > 0 ? (totalBallesVendues / totalBallesProduites) * 100 : 0}%` }}
                />
                <div
                  className="bg-gradient-to-r from-purple-300 to-purple-400 transition-all duration-700"
                  style={{ width: `${totalBallesProduites > 0 ? (stockBallesRestant / totalBallesProduites) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-4 mt-2 text-[10px] font-semibold">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" /> Vendues</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-purple-400" /> En stock</span>
            </div>
          </div>
        )}

        {/* Alerte stock bas */}
        {stockBallesRestant <= 3 && (
          <div className={`mt-4 p-3 rounded-xl flex items-center gap-3 ${
            stockBallesRestant <= 0 
              ? 'bg-red-50 border border-red-200' 
              : 'bg-amber-50 border border-amber-200'
          }`}>
            <span className="text-xl animate-pulse">{stockBallesRestant <= 0 ? '🚨' : '⚠️'}</span>
            <div>
              <p className={`text-sm font-bold ${stockBallesRestant <= 0 ? 'text-red-700' : 'text-amber-700'}`}>
                {stockBallesRestant <= 0 ? 'Stock de balles épuisé !' : 'Stock de balles faible !'}
              </p>
              <p className={`text-xs ${stockBallesRestant <= 0 ? 'text-red-500' : 'text-amber-500'}`}>
                {stockBallesRestant <= 0 
                  ? 'Aucune balle disponible à la vente. Augmentez la production.'
                  : `Il ne reste que ${stockBallesRestant} balle(s) en stock (${valeurStockBalles.toLocaleString('fr-FR')} F).`
                }
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Stock Actuel */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-4">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center text-sm">📦</span>
            État du Stock
          </h3>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Matières premières</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stockItems.map(item => {
            const isLow = (item.disponible <= 10 && item.unite === 'u') || (item.disponible <= 5 && item.unite === 'kg');
            const isEmpty = item.disponible <= 0;
            return (
              <div
                key={item.cat}
                className={`relative overflow-hidden rounded-xl p-4 transition-all duration-300 hover:scale-[1.02] ${
                  isEmpty ? 'bg-red-50 border-2 border-red-200' : isLow ? 'bg-amber-50 border-2 border-amber-200' : 'bg-slate-50 border-2 border-slate-100'
                }`}
              >
                <div className={`absolute top-0 left-0 w-full h-1 ${
                  isEmpty ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'
                }`} />
                <div className="text-2xl mb-2">{item.icon}</div>
                <p className="text-xs font-semibold text-slate-500 truncate">{item.label}</p>
                <p className={`text-2xl font-extrabold mt-1 ${
                  isEmpty ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-slate-800'
                }`}>
                  {item.disponible.toLocaleString('fr-FR')}
                </p>
                <p className="text-[10px] text-slate-400 font-medium uppercase">{item.unite}</p>
                <div className="flex justify-between mt-2 text-[10px] font-semibold">
                  <span className="text-blue-500">+{item.totalEntrees.toLocaleString('fr-FR')}</span>
                  <span className="text-red-400">-{item.totalSorties.toLocaleString('fr-FR')}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alertes stock bas */}
      {stockItems.filter(s => s.disponible <= 10).length > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 animate-slide-up">
          <span className="text-2xl flex-shrink-0 animate-pulse">⚠️</span>
          <div>
            <p className="font-bold text-amber-800">Stock faible détecté !</p>
            <p className="text-sm text-amber-700 mt-0.5">
              {stockItems.filter(s => s.disponible <= 10).map(s => `${s.icon} ${s.label} (${s.disponible} ${s.unite})`).join(' • ')}
            </p>
          </div>
        </div>
      )}

      {/* Dettes et Production Totale */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          title="Total Dettes Clients"
          value={`${formatMoney(totalDettesClients)} F`}
          subtitle={`${clientsAvecDettes.length} client(s) avec dette(s)`}
          icon="📋"
          gradient="from-purple-500 via-violet-600 to-purple-800"
          delay="stagger-5"
        />
        <StatCard
          title="Production Totale"
          value={`${totalProduction} paquets`}
          subtitle={`${state.clients.length} client(s) enregistré(s)`}
          icon="🏭"
          gradient="from-indigo-500 via-blue-600 to-blue-800"
          delay="stagger-6"
        />
      </div>

      {/* Activité du jour */}
      {(todayEntrees.length > 0 || todaySorties.length > 0) && (
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-5">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-sm">📋</span>
            Activité Stock du Jour
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {todayEntrees.length > 0 && (
              <div className="bg-blue-50/50 rounded-xl p-4">
                <h4 className="text-sm font-bold text-blue-700 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-200 rounded-md flex items-center justify-center text-xs">📥</span>
                  Entrées ({todayEntrees.length})
                </h4>
                <div className="space-y-2">
                  {todayEntrees.map(e => (
                    <div key={e.id} className="flex items-center justify-between py-1.5 border-b border-blue-100 last:border-0">
                      <span className="text-sm text-slate-600">{e.description}</span>
                      <span className="font-bold text-blue-600 text-sm">+{e.quantite} {e.unite}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {todaySorties.length > 0 && (
              <div className="bg-red-50/50 rounded-xl p-4">
                <h4 className="text-sm font-bold text-red-700 mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 bg-red-200 rounded-md flex items-center justify-center text-xs">📤</span>
                  Sorties ({todaySorties.length})
                </h4>
                <div className="space-y-2">
                  {todaySorties.map(s => (
                    <div key={s.id} className="flex items-center justify-between py-1.5 border-b border-red-100 last:border-0">
                      <span className="text-sm text-slate-600">{s.description}</span>
                      <span className="font-bold text-red-600 text-sm">-{s.quantite} {s.unite}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Productions Récentes */}
      {state.productions.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 overflow-hidden animate-slide-up stagger-5">
          <div className="p-5 sm:p-6 pb-0">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-sm">🏭</span>
              Productions Récentes
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm mt-3">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="text-right py-3 px-5 text-xs font-semibold text-pink-400 uppercase tracking-wider">👩 Femmes</th>
                  <th className="text-right py-3 px-5 text-xs font-semibold text-blue-400 uppercase tracking-wider">👨 Hommes</th>
                  <th className="text-right py-3 px-5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody>
                {[...state.productions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((prod, i) => (
                  <tr key={prod.id} className={`border-b border-slate-50 transition-colors hover:bg-slate-50/80 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                    <td className="py-3 px-5 text-slate-600 font-medium">{formatDate(prod.date)}</td>
                    <td className="py-3 px-5 text-right text-pink-600 font-bold">{prod.produitFemmes}</td>
                    <td className="py-3 px-5 text-right text-blue-600 font-bold">{prod.produitHommes}</td>
                    <td className="py-3 px-5 text-right font-extrabold text-slate-800 text-base">{prod.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Revenus & Dépenses récents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-5">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">💰</span>
            Derniers Revenus
          </h3>
          {recentRevenus.length === 0 ? (
            <div className="text-center py-10">
              <span className="text-4xl block mb-2">💰</span>
              <p className="text-slate-400 text-sm font-medium">Aucun revenu enregistré</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentRevenus.map(rev => (
                <div key={rev.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{rev.description}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{formatDate(rev.date)}</p>
                  </div>
                  <span className="font-bold text-emerald-600 text-sm">+{formatMoney(rev.montant)} F</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-sm">💸</span>
            Dernières Dépenses
          </h3>
          {recentDepenses.length === 0 ? (
            <div className="text-center py-10">
              <span className="text-4xl block mb-2">💸</span>
              <p className="text-slate-400 text-sm font-medium">Aucune dépense enregistrée</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentDepenses.map(dep => (
                <div key={dep.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{dep.description}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{dep.produit} • {formatDate(dep.date)}</p>
                  </div>
                  <span className="font-bold text-red-600 text-sm">-{formatMoney(dep.montant)} F</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clients avec dettes */}
      {clientsAvecDettes.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-sm">⚠️</span>
            Clients avec Dettes ({clientsAvecDettes.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {clientsAvecDettes.sort((a, b) => b.detteActuelle - a.detteActuelle).map(client => (
              <div key={client.id} className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 hover:shadow-md transition-all duration-300">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-800">{client.nom}</p>
                  <span className="text-lg">👤</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xs text-amber-600 font-semibold uppercase tracking-wider">Dette</span>
                  <p className="text-lg font-extrabold text-amber-700">{formatMoney(client.detteActuelle)} F</p>
                </div>
                {client.detteInitiale > 0 && (
                  <p className="text-xs text-slate-400 mt-1">Initiale: {formatMoney(client.detteInitiale)} F</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, gradient, delay }: {
  title: string; value: string; subtitle: string; icon: string; gradient: string; delay: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${gradient} rounded-2xl p-5 text-white shadow-lg animate-slide-up ${delay} group hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}>
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
      <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full translate-y-4 -translate-x-4" />
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">{title}</p>
            <p className="text-xl sm:text-2xl font-extrabold mt-2 tracking-tight">{value}</p>
          </div>
          <span className="text-3xl opacity-80 group-hover:scale-110 transition-transform duration-300">{icon}</span>
        </div>
        <p className="text-white/60 text-xs mt-3 font-medium">{subtitle}</p>
      </div>
    </div>
  );
}

function formatMoney(amount: number): string {
  return amount.toLocaleString('fr-FR');
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}
