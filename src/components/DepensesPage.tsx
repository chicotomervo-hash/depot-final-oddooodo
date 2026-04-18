import { useState } from 'react';
import { Depense } from '../types';

interface DepensesProps {
  depenses: Depense[];
  onAddDepense: (dep: Omit<Depense, 'id'>) => void;
  onDeleteDepense: (id: string) => void;
}

export default function DepensesPage({ depenses, onAddDepense, onDeleteDepense }: DepensesProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    montant: '',
    produit: '',
    description: '',
  });
  const [motifError, setMotifError] = useState('');

  const produits = [
    'Farine', 'Huile', 'Emballage', 'Sel', 'Assaisonnement',
    'Gaz/Cuisson', 'Transport', "Main d'œuvre", 'Autre',
  ];

  const produitIcons: Record<string, string> = {
    'Farine': '🌾', 'Huile': '🫒', 'Emballage': '📦', 'Sel': '🧂',
    'Assaisonnement': '🌶️', 'Gaz/Cuisson': '🔥', 'Transport': '🚚',
    "Main d'œuvre": '👷', 'Autre': '📎',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation : si "Autre" est sélectionné, le motif est obligatoire
    if (form.produit === 'Autre' && form.description.trim() === '') {
      setMotifError('⚠️ Le motif est obligatoire pour une dépense "Autre"');
      return;
    }
    setMotifError('');

    onAddDepense({
      date: form.date,
      montant: parseFloat(form.montant) || 0,
      produit: form.produit.trim() || 'Autre',
      description: form.description.trim(),
    });
    setForm({ date: new Date().toISOString().split('T')[0], montant: '', produit: '', description: '' });
    setMotifError('');
    setShowForm(false);
  };

  const sortedDepenses = [...depenses].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  const depensesParProduit: Record<string, number> = {};
  sortedDepenses.forEach(d => {
    depensesParProduit[d.produit] = (depensesParProduit[d.produit] || 0) + d.montant;
  });

  const totalDepenses = sortedDepenses.reduce((s, d) => s + d.montant, 0);
  const maxDepense = Math.max(...Object.values(depensesParProduit), 1);

  const depenseColors = [
    'from-red-500 to-rose-600', 'from-orange-500 to-amber-600', 'from-yellow-500 to-orange-500',
    'from-pink-500 to-rose-500', 'from-red-400 to-red-600', 'from-amber-500 to-yellow-600',
    'from-rose-500 to-pink-600', 'from-orange-400 to-red-500', 'from-slate-500 to-slate-700',
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="animate-slide-up stagger-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-500/30">
            💸
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Dépenses</h2>
            <p className="text-sm text-slate-400 font-medium">Suivi des dépenses par produit et catégorie</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`px-5 py-2.5 font-semibold rounded-xl shadow-lg transition-all duration-300 text-sm ${
            showForm
              ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              : 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-red-500/30 hover:shadow-xl hover:scale-[1.02]'
          }`}
        >
          {showForm ? '✕ Fermer' : '+ Nouvelle Dépense'}
        </button>
      </div>

      {/* Résumé par produit avec barres */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-2">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-sm">💸</span>
            Dépenses par Produit
          </h3>
          {Object.keys(depensesParProduit).length > 0 && (
            <span className="text-sm font-extrabold text-red-600">{formatMoney(totalDepenses)} F</span>
          )}
        </div>
        {Object.keys(depensesParProduit).length === 0 ? (
          <div className="text-center py-10">
            <span className="text-4xl block mb-2">💸</span>
            <p className="text-slate-400 text-sm font-medium">Aucune dépense enregistrée</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(depensesParProduit)
              .sort((a, b) => b[1] - a[1])
              .map(([produit, montant], idx) => (
                <div key={produit} className="group">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{produitIcons[produit] || '📎'}</span>
                      <span className="text-sm font-semibold text-slate-700">{produit}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-red-600 text-sm">{formatMoney(montant)} F</span>
                      <span className="text-xs text-slate-400 ml-2">({((montant / totalDepenses) * 100).toFixed(0)}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${depenseColors[idx % depenseColors.length]} transition-all duration-700`}
                      style={{ width: `${(montant / maxDepense) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        )}
        {Object.keys(depensesParProduit).length > 0 && (
          <div className="mt-5 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">📊</span>
              <span className="font-bold text-slate-800">Total Dépenses</span>
            </div>
            <span className="text-2xl font-extrabold text-red-600">{formatMoney(totalDepenses)} F</span>
          </div>
        )}
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-6 animate-scale-in">
          <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
            <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-sm">💸</span>
            Enregistrer une Dépense
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none transition bg-slate-50 focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Produit *</label>
              <select
                value={form.produit}
                onChange={e => { setForm({ ...form, produit: e.target.value }); setMotifError(''); }}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none transition bg-slate-50 focus:bg-white"
                required
              >
                <option value="">Choisir...</option>
                {produits.map(p => (
                  <option key={p} value={p}>{produitIcons[p]} {p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Montant (F) *</label>
              <input
                type="number"
                value={form.montant}
                onChange={e => setForm({ ...form, montant: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none transition bg-slate-50 focus:bg-white font-bold text-red-600"
                placeholder="0"
                min="0"
                required
              />
            </div>
            <div className={form.produit === 'Autre' ? 'sm:col-span-2 lg:col-span-4' : ''}>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                {form.produit === 'Autre' ? (
                  <span className="text-red-500 flex items-center gap-1">📝 Motif obligatoire *</span>
                ) : (
                  <span className="text-slate-500">📝 Description <span className="text-slate-300">(facultatif)</span></span>
                )}
              </label>
              {form.produit === 'Autre' && motifError && (
                <div className="mb-3 px-4 py-2.5 bg-gradient-to-r from-red-50 to-rose-50 border border-red-300 rounded-xl text-red-600 text-sm font-semibold flex items-center gap-2 animate-scale-in">
                  <span className="text-lg">⚠️</span>
                  {motifError}
                </div>
              )}
              <textarea
                value={form.description}
                onChange={e => { setForm({ ...form, description: e.target.value }); if (motifError) setMotifError(''); }}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none transition bg-slate-50 focus:bg-white font-medium resize-none
                  ${form.produit === 'Autre' && motifError
                    ? 'border-red-400 ring-2 ring-red-200 focus:ring-red-400 focus:border-red-400'
                    : 'border-slate-200 focus:ring-red-400 focus:border-red-400'
                  }`}
                placeholder={form.produit === 'Autre' ? 'Veuillez indiquer le motif de cette dépense...' : 'Détails (facultatif)...'}
                required={form.produit === 'Autre'}
                rows={form.produit === 'Autre' ? 3 : 1}
              />
              {form.produit === 'Autre' && (
                <div className="mt-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5 text-sm">⚠️</span>
                  <p className="text-xs text-amber-700 font-medium">
                    Le <strong>motif est obligatoire</strong> pour les dépenses de type "Autre". Veuillez préciser la nature de la dépense.
                  </p>
                </div>
              )}
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex gap-3 mt-2">
              <button
                type="submit"
                className="px-8 py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-bold rounded-xl shadow-lg shadow-red-500/30 transition-all hover:scale-[1.02] text-sm"
              >
                ✅ Enregistrer
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl transition text-sm"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tableau des dépenses */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 overflow-hidden animate-slide-up stagger-4">
        <div className="p-5 sm:p-6 pb-0">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-sm">📋</span>
            Historique des Dépenses
            <span className="text-sm font-normal text-slate-400 ml-1">({sortedDepenses.length})</span>
          </h3>
        </div>
        <div className="overflow-x-auto mt-3">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50">
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Produit</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</th>
                <th className="text-right py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Montant</th>
                <th className="text-center py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider w-16">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedDepenses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16">
                    <span className="text-4xl block mb-3">💸</span>
                    <p className="text-slate-400 font-medium text-sm">Aucune dépense enregistrée</p>
                  </td>
                </tr>
              ) : (
                sortedDepenses.map((dep, i) => (
                  <tr key={dep.id} className={`border-t border-slate-50 transition-colors hover:bg-red-50/30 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                    <td className="py-3.5 px-5 text-slate-600 font-medium text-sm">{formatDate(dep.date)}</td>
                    <td className="py-3.5 px-5">
                      <span className="px-2.5 py-1 bg-red-50 text-red-600 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
                        {produitIcons[dep.produit]} {dep.produit}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-sm">
                      {dep.produit === 'Autre' && dep.description ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 font-medium">
                          <span className="text-xs">📝</span>
                          {dep.description}
                        </span>
                      ) : dep.description ? (
                        <span className="text-slate-500">{dep.description}</span>
                      ) : (
                        <span className="text-slate-300 italic text-xs">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right font-extrabold text-red-600 text-sm">-{formatMoney(dep.montant)} F</td>
                    <td className="py-3.5 px-5 text-center">
                      <button
                        onClick={() => onDeleteDepense(dep.id)}
                        className="w-8 h-8 rounded-lg text-red-300 hover:text-white hover:bg-red-500 flex items-center justify-center mx-auto transition-all"
                        title="Supprimer"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {sortedDepenses.length > 0 && (
          <tfoot className="bg-gradient-to-r from-red-50 to-rose-50 border-t-2 border-red-200">
            <tr>
              <td colSpan={3} className="py-4 px-5 font-extrabold text-slate-800 uppercase text-sm tracking-wider">Total Dépenses</td>
              <td className="py-4 px-5 text-right font-extrabold text-red-600 text-xl">-{formatMoney(totalDepenses)} F</td>
              <td></td>
            </tr>
          </tfoot>
        )}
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
