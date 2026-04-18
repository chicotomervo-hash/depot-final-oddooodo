import { useState } from 'react';
import { EntreeStock, SortieStock, CategorieStock } from '../types';

interface StockPageProps {
  entrees: EntreeStock[];
  sorties: SortieStock[];
  onAddEntree: (entree: Omit<EntreeStock, 'id'>) => void;
  onDeleteEntree: (id: string) => void;
  onAddSortie: (sortie: Omit<SortieStock, 'id'>) => void;
  onDeleteSortie: (id: string) => void;
  stockFarine: { totalEntrees: number; totalSorties: number; disponible: number };
  stockSachetsRouleaux: { totalEntrees: number; totalSorties: number; disponible: number };
  stockSachetsGrand: { totalEntrees: number; totalSorties: number; disponible: number };
  stockSachetsPetit: { totalEntrees: number; totalSorties: number; disponible: number };
}

const CATEGORIES: { value: CategorieStock; label: string; icon: string; unite: string; gradient: string; bg: string; border: string }[] = [
  { value: 'farine', label: 'Farine / Ingrédients', icon: '🌾', unite: 'kg', gradient: 'from-amber-500 to-yellow-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  { value: 'sachets_rouleaux', label: 'Sachets Rouleaux', icon: '🧻', unite: 'unités', gradient: 'from-blue-500 to-cyan-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  { value: 'sachets_grand', label: 'Emballages Grand', icon: '🛍️', unite: 'unités', gradient: 'from-purple-500 to-violet-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  { value: 'sachets_petit', label: 'Emballages Petit', icon: '📦', unite: 'unités', gradient: 'from-indigo-500 to-blue-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
];

function getCategorieInfo(cat: CategorieStock) {
  return CATEGORIES.find(c => c.value === cat) || CATEGORIES[0];
}

export default function StockPage({
  entrees, sorties, onAddEntree, onDeleteEntree, onAddSortie, onDeleteSortie,
  stockFarine, stockSachetsRouleaux, stockSachetsGrand, stockSachetsPetit,
}: StockPageProps) {
  const [activeTab, setActiveTab] = useState<'stock' | 'entrees' | 'sorties'>('stock');
  const [filtreCategorie, setFiltreCategorie] = useState<CategorieStock | 'tout'>('tout');
  const [showEntreeForm, setShowEntreeForm] = useState(false);
  const [showSortieForm, setShowSortieForm] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const [entreeCat, setEntreeCat] = useState<CategorieStock>('farine');
  const [entreeQuantite, setEntreeQuantite] = useState('');
  const [entreeCout, setEntreeCout] = useState('');
  const [entreeDescription, setEntreeDescription] = useState('');
  const [entreeDate, setEntreeDate] = useState(today);

  const [sortieCat, setSortieCat] = useState<CategorieStock>('farine');
  const [sortieQuantite, setSortieQuantite] = useState('');
  const [sortieDescription, setSortieDescription] = useState('');
  const [sortieDate, setSortieDate] = useState(today);

  const getStockForCat = (cat: CategorieStock) => {
    const map = { farine: stockFarine, sachets_rouleaux: stockSachetsRouleaux, sachets_grand: stockSachetsGrand, sachets_petit: stockSachetsPetit };
    return map[cat];
  };

  const handleAddEntree = () => {
    const q = parseFloat(entreeQuantite);
    const c = parseFloat(entreeCout) || 0;
    if (!entreeQuantite || isNaN(q) || q <= 0) return;
    const catInfo = getCategorieInfo(entreeCat);
    onAddEntree({
      date: entreeDate, categorie: entreeCat, quantite: q, unite: catInfo.unite,
      cout: c, description: entreeDescription || `${catInfo.icon} ${catInfo.label}`,
    });
    setEntreeQuantite(''); setEntreeCout(''); setEntreeDescription(''); setEntreeDate(today);
    setShowEntreeForm(false);
  };

  const handleAddSortie = () => {
    const q = parseFloat(sortieQuantite);
    if (!sortieQuantite || isNaN(q) || q <= 0) return;
    const stock = getStockForCat(sortieCat);
    if (q > stock.disponible) {
      alert(`⚠️ Stock insuffisant ! Disponible: ${stock.disponible} ${getCategorieInfo(sortieCat).unite}`);
      return;
    }
    const catInfo = getCategorieInfo(sortieCat);
    onAddSortie({
      date: sortieDate, categorie: sortieCat, quantite: q, unite: catInfo.unite,
      description: sortieDescription || `${catInfo.icon} ${catInfo.label}`,
    });
    setSortieQuantite(''); setSortieDescription(''); setSortieDate(today);
    setShowSortieForm(false);
  };

  const stockData = [
    { cat: 'farine' as CategorieStock, ...stockFarine },
    { cat: 'sachets_rouleaux' as CategorieStock, ...stockSachetsRouleaux },
    { cat: 'sachets_grand' as CategorieStock, ...stockSachetsGrand },
    { cat: 'sachets_petit' as CategorieStock, ...stockSachetsPetit },
  ];

  const filteredEntrees = filtreCategorie === 'tout'
    ? [...entrees].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    : entrees.filter(e => e.categorie === filtreCategorie).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  const filteredSorties = filtreCategorie === 'tout'
    ? [...sorties].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    : sorties.filter(s => s.categorie === filtreCategorie).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="animate-slide-up stagger-1">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
            📦
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Entrées & Sorties</h2>
            <p className="text-sm text-slate-400 font-medium">Contrôle des matières premières et emballages</p>
          </div>
        </div>
      </div>

      {/* Cartes Stock Actuel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 animate-slide-up stagger-2">
        {stockData.map((item, i) => {
          const info = getCategorieInfo(item.cat);
          const isLow = (item.disponible <= 10 && info.unite === 'unités') || (item.disponible <= 5 && info.unite === 'kg');
          const isEmpty = item.disponible <= 0;
          const pct = item.totalEntrees > 0 ? Math.min(100, (item.disponible / item.totalEntrees) * 100) : 0;

          return (
            <div
              key={item.cat}
              className={`relative overflow-hidden bg-white rounded-2xl shadow-sm border-2 p-5 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] group animate-slide-up stagger-${i + 1} ${
                isEmpty ? 'border-red-300 bg-red-50/50' : isLow ? 'border-amber-300 bg-amber-50/50' : 'border-slate-100'
              }`}
            >
              {/* Status indicator */}
              <div className={`absolute top-0 left-0 w-full h-1 ${
                isEmpty ? 'bg-red-500' : isLow ? 'bg-amber-500' : `bg-gradient-to-r ${info.gradient}`
              }`} />

              <div className="flex items-start justify-between mb-3">
                <div className={`w-12 h-12 ${info.bg} rounded-xl flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform`}>
                  {info.icon}
                </div>
                <span className={`px-2.5 py-1 text-xs rounded-full font-bold ${
                  isEmpty ? 'bg-red-500 text-white animate-pulse' : isLow ? 'bg-amber-500 text-white animate-pulse' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {isEmpty ? '✗ Vide' : isLow ? '⚠ Bas' : '✓ OK'}
                </span>
              </div>

              <p className="text-xs font-semibold text-slate-500 truncate">{info.label}</p>
              <div className="flex items-baseline gap-1 mt-1">
                <p className={`text-3xl font-extrabold ${isEmpty ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-slate-800'}`}>
                  {item.disponible.toLocaleString('fr-FR')}
                </p>
                <span className="text-xs text-slate-400 font-medium">{info.unite}</span>
              </div>

              {/* Barre de progression */}
              <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isEmpty ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex justify-between text-xs mt-2 font-semibold">
                <span className="text-blue-500">+{item.totalEntrees.toLocaleString('fr-FR')}</span>
                <span className="text-red-400">-{item.totalSorties.toLocaleString('fr-FR')}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sous-onglets */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-1.5 animate-slide-up stagger-3">
        <div className="flex gap-1">
          {[
            { key: 'stock' as const, label: '📊 État du Stock' },
            { key: 'entrees' as const, label: '📥 Entrées' },
            { key: 'sorties' as const, label: '📤 Sorties' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all duration-300 ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md shadow-orange-500/30'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filtre catégorie */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-4 animate-slide-up stagger-3">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Filtrer:</span>
          <button
            onClick={() => setFiltreCategorie('tout')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              filtreCategorie === 'tout' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tout
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => setFiltreCategorie(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                filtreCategorie === cat.value ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ============ ONGLET: État du Stock ============ */}
      {activeTab === 'stock' && (
        <div className="space-y-4 animate-slide-up stagger-4">
          {/* Résumé tableau */}
          <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center text-sm">📊</span>
                Résumé Complet du Stock
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Produit</th>
                    <th className="text-right py-3 px-5 text-xs font-semibold text-blue-400 uppercase tracking-wider">Total Entrées</th>
                    <th className="text-right py-3 px-5 text-xs font-semibold text-red-400 uppercase tracking-wider">Total Sorties</th>
                    <th className="text-right py-3 px-5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Disponible</th>
                    <th className="text-center py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {stockData.map((item, i) => {
                    const info = getCategorieInfo(item.cat);
                    const isLow = (item.disponible <= 10 && info.unite === 'unités') || (item.disponible <= 5 && info.unite === 'kg');
                    return (
                      <tr key={item.cat} className={`border-t border-slate-50 transition-colors hover:bg-orange-50/30 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-9 h-9 ${info.bg} rounded-lg flex items-center justify-center text-lg`}>{info.icon}</div>
                            <span className="font-semibold text-slate-700">{info.label}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-right text-blue-600 font-bold">{item.totalEntrees.toLocaleString('fr-FR')} {info.unite}</td>
                        <td className="py-3.5 px-5 text-right text-red-500 font-bold">{item.totalSorties.toLocaleString('fr-FR')} {info.unite}</td>
                        <td className="py-3.5 px-5 text-right">
                          <span className={`font-extrabold text-lg ${item.disponible === 0 ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-slate-800'}`}>
                            {item.disponible.toLocaleString('fr-FR')}
                          </span>
                          <span className="text-xs text-slate-400 ml-1">{info.unite}</span>
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            item.disponible === 0 ? 'bg-red-100 text-red-700' : isLow ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {item.disponible === 0 ? '✗ Vide' : isLow ? '⚠ Bas' : '✓ OK'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dernières entrées et sorties */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-sm">📥</span>
                Dernières Entrées
              </h3>
              {entrees.length === 0 ? (
                <div className="text-center py-10">
                  <span className="text-3xl block mb-2">📥</span>
                  <p className="text-slate-400 text-sm font-medium">Aucune entrée</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar">
                  {[...entrees].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 10).map(entree => {
                    const info = getCategorieInfo(entree.categorie);
                    return (
                      <div key={entree.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-blue-50/50 transition-colors">
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{info.icon}</span>
                          <div>
                            <p className="text-sm font-semibold text-slate-700">{info.label}</p>
                            <p className="text-xs text-slate-400">{formatDate(entree.date)}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-blue-600 text-sm">+{entree.quantite} {entree.unite}</span>
                          {entree.cout > 0 && <p className="text-[10px] text-slate-400">{formatMoney(entree.cout)} F</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-sm">📤</span>
                Dernières Sorties
              </h3>
              {sorties.length === 0 ? (
                <div className="text-center py-10">
                  <span className="text-3xl block mb-2">📤</span>
                  <p className="text-slate-400 text-sm font-medium">Aucune sortie</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar">
                  {[...sorties].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 10).map(sortie => {
                    const info = getCategorieInfo(sortie.categorie);
                    return (
                      <div key={sortie.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-red-50/50 transition-colors">
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{info.icon}</span>
                          <div>
                            <p className="text-sm font-semibold text-slate-700">{info.label}</p>
                            <p className="text-xs text-slate-400">{formatDate(sortie.date)}</p>
                          </div>
                        </div>
                        <span className="font-bold text-red-600 text-sm">-{sortie.quantite} {sortie.unite}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============ ONGLET: Entrées ============ */}
      {activeTab === 'entrees' && (
        <div className="space-y-4 animate-slide-up stagger-4">
          <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">📥</span>
                Enregistrer une Entrée
              </h3>
              <button
                onClick={() => setShowEntreeForm(!showEntreeForm)}
                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/30 hover:scale-[1.02] transition-all"
              >
                {showEntreeForm ? '✕ Fermer' : '+ Nouvelle Entrée'}
              </button>
            </div>

            {showEntreeForm && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Date *</label>
                  <input type="date" value={entreeDate} onChange={e => setEntreeDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Produit *</label>
                  <select value={entreeCat} onChange={e => setEntreeCat(e.target.value as CategorieStock)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition bg-white">
                    {CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.icon} {cat.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Quantité ({getCategorieInfo(entreeCat).unite}) *
                  </label>
                  <input type="number" value={entreeQuantite} onChange={e => setEntreeQuantite(e.target.value)}
                    placeholder="Ex: 50" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition bg-white" min="0" step="0.5" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Coût d'achat (F)</label>
                  <input type="number" value={entreeCout} onChange={e => setEntreeCout(e.target.value)}
                    placeholder="Ex: 25000" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition bg-white" min="0" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Description / Fournisseur</label>
                  <input type="text" value={entreeDescription} onChange={e => setEntreeDescription(e.target.value)}
                    placeholder="Ex: Fournisseur Ahmed" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-400 outline-none transition bg-white" />
                </div>
                <div className="flex items-end">
                  <button onClick={handleAddEntree} disabled={!entreeQuantite || parseFloat(entreeQuantite) <= 0}
                    className="w-full px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-sm font-bold hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/30">
                    ✅ Enregistrer l'Entrée
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Historique des entrées */}
          <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 overflow-hidden">
            <div className="p-5 sm:p-6 pb-0">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-sm">📥</span>
                Historique des Entrées
                <span className="text-sm font-normal text-slate-400 ml-1">({filteredEntrees.length})</span>
              </h3>
            </div>
            {filteredEntrees.length === 0 ? (
              <div className="text-center py-16">
                <span className="text-4xl block mb-3">📥</span>
                <p className="text-slate-400 font-medium text-sm">Aucune entrée enregistrée</p>
              </div>
            ) : (
              <div className="overflow-x-auto mt-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Produit</th>
                      <th className="text-right py-3 px-5 text-xs font-semibold text-blue-400 uppercase tracking-wider">Quantité</th>
                      <th className="text-right py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Coût</th>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</th>
                      <th className="text-center py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider w-16">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntrees.map((entree, i) => {
                      const info = getCategorieInfo(entree.categorie);
                      return (
                        <tr key={entree.id} className={`border-t border-slate-50 transition-colors hover:bg-blue-50/30 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                          <td className="py-3 px-5 text-slate-600 font-medium">{formatDate(entree.date)}</td>
                          <td className="py-3 px-5">
                            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                              <span>{info.icon}</span> {info.label}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right font-bold text-blue-600">+{entree.quantite} {entree.unite}</td>
                          <td className="py-3 px-5 text-right text-slate-600">{entree.cout > 0 ? `${formatMoney(entree.cout)} F` : '—'}</td>
                          <td className="py-3 px-5 text-slate-500 text-xs">{entree.description}</td>
                          <td className="py-3 px-5 text-center">
                            <button onClick={() => onDeleteEntree(entree.id)}
                              className="w-8 h-8 rounded-lg text-red-300 hover:text-white hover:bg-red-500 flex items-center justify-center mx-auto transition-all">🗑️</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ ONGLET: Sorties ============ */}
      {activeTab === 'sorties' && (
        <div className="space-y-4 animate-slide-up stagger-5">
          <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-sm">📤</span>
                Enregistrer une Sortie
              </h3>
              <button
                onClick={() => setShowSortieForm(!showSortieForm)}
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-red-500/30 hover:scale-[1.02] transition-all"
              >
                {showSortieForm ? '✕ Fermer' : '+ Nouvelle Sortie'}
              </button>
            </div>

            {showSortieForm && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-gradient-to-br from-red-50 to-rose-50 rounded-xl border border-red-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Date *</label>
                  <input type="date" value={sortieDate} onChange={e => setSortieDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-red-400 outline-none transition bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Produit *</label>
                  <select value={sortieCat} onChange={e => setSortieCat(e.target.value as CategorieStock)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-red-400 outline-none transition bg-white">
                    {CATEGORIES.map(cat => {
                      const stock = getStockForCat(cat.value);
                      return (
                        <option key={cat.value} value={cat.value}>
                          {cat.icon} {cat.label} (Dispo: {stock.disponible} {cat.unite})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Quantité ({getCategorieInfo(sortieCat).unite}) *
                  </label>
                  <input type="number" value={sortieQuantite} onChange={e => setSortieQuantite(e.target.value)}
                    placeholder="Ex: 10" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-red-400 outline-none transition bg-white" min="0" step="0.5" />
                  <p className="text-xs text-slate-400 mt-1 font-medium">
                    Disponible: {getStockForCat(sortieCat).disponible} {getCategorieInfo(sortieCat).unite}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Raison / Description</label>
                  <input type="text" value={sortieDescription} onChange={e => setSortieDescription(e.target.value)}
                    placeholder="Ex: Production du jour - 200 paquets" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-red-400 outline-none transition bg-white" />
                </div>
                <div className="flex items-end">
                  <button onClick={handleAddSortie} disabled={!sortieQuantite || parseFloat(sortieQuantite) <= 0}
                    className="w-full px-4 py-2.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl text-sm font-bold hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-500/30">
                    ✅ Enregistrer la Sortie
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Historique des sorties */}
          <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 overflow-hidden">
            <div className="p-5 sm:p-6 pb-0">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-sm">📤</span>
                Historique des Sorties
                <span className="text-sm font-normal text-slate-400 ml-1">({filteredSorties.length})</span>
              </h3>
            </div>
            {filteredSorties.length === 0 ? (
              <div className="text-center py-16">
                <span className="text-4xl block mb-3">📤</span>
                <p className="text-slate-400 font-medium text-sm">Aucune sortie enregistrée</p>
              </div>
            ) : (
              <div className="overflow-x-auto mt-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Produit</th>
                      <th className="text-right py-3 px-5 text-xs font-semibold text-red-400 uppercase tracking-wider">Quantité</th>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</th>
                      <th className="text-center py-3 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider w-16">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSorties.map((sortie, i) => {
                      const info = getCategorieInfo(sortie.categorie);
                      return (
                        <tr key={sortie.id} className={`border-t border-slate-50 transition-colors hover:bg-red-50/30 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                          <td className="py-3 px-5 text-slate-600 font-medium">{formatDate(sortie.date)}</td>
                          <td className="py-3 px-5">
                            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                              <span>{info.icon}</span> {info.label}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right font-bold text-red-600">-{sortie.quantite} {sortie.unite}</td>
                          <td className="py-3 px-5 text-slate-500 text-xs">{sortie.description}</td>
                          <td className="py-3 px-5 text-center">
                            <button onClick={() => onDeleteSortie(sortie.id)}
                              className="w-8 h-8 rounded-lg text-red-300 hover:text-white hover:bg-red-500 flex items-center justify-center mx-auto transition-all">🗑️</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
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
