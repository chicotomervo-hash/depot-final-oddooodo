import { useState } from 'react';
import { Production } from '../types';

interface ProductionProps {
  productions: Production[];
  onAddProduction: (prod: Omit<Production, 'id' | 'total'>) => void;
  onDeleteProduction: (id: string) => void;
}

export default function ProductionPage({ productions, onAddProduction, onDeleteProduction }: ProductionProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], produitFemmes: '', produitHommes: '', ballesProduites: '' });
  const [filterWeek, setFilterWeek] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddProduction({
      date: form.date,
      produitFemmes: parseInt(form.produitFemmes) || 0,
      produitHommes: parseInt(form.produitHommes) || 0,
      ballesProduites: parseInt(form.ballesProduites) || 0,
    });
    setForm({ date: new Date().toISOString().split('T')[0], produitFemmes: '', produitHommes: '', ballesProduites: '' });
    setShowForm(false);
  };

  const filteredProductions = filterWeek
    ? productions.filter(p => p.date.startsWith(filterWeek))
    : productions;

  const sortedProductions = [...filteredProductions].sort((a, b) => b.date.localeCompare(a.date));
  const totalFemmes = sortedProductions.reduce((s, p) => s + p.produitFemmes, 0);
  const totalHommes = sortedProductions.reduce((s, p) => s + p.produitHommes, 0);
  const totalGlobal = totalFemmes + totalHommes;

  const thisWeek = getWeekString(new Date());
  const thisWeekProds = productions.filter(p => p.date.startsWith(thisWeek));
  const thisWeekTotal = thisWeekProds.reduce((s, p) => s + p.total, 0);
  const thisWeekFemmes = thisWeekProds.reduce((s, p) => s + p.produitFemmes, 0);
  const thisWeekHommes = thisWeekProds.reduce((s, p) => s + p.produitHommes, 0);
  const thisWeekBalles = thisWeekProds.reduce((s, p) => s + (p.ballesProduites || 0), 0);
  const totalBalles = sortedProductions.reduce((s, p) => s + (p.ballesProduites || 0), 0);

  const total = productions.length;
  const maxProd = total > 0 ? Math.max(...productions.map(p => p.total), 1) : 1;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="animate-slide-up stagger-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            🏭
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Production Quotidienne</h2>
            <p className="text-sm text-slate-400 font-medium">Suivi des paquets de chips produits</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`px-5 py-2.5 font-semibold rounded-xl shadow-lg transition-all duration-300 text-sm ${
            showForm
              ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-blue-500/30 hover:shadow-xl hover:scale-[1.02]'
          }`}
        >
          {showForm ? '✕ Fermer' : '+ Nouvelle Production'}
        </button>
      </div>

      {/* Résumé de la semaine */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up stagger-2">
        <div className="relative overflow-hidden bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">👩 Femmes (semaine)</p>
          <p className="text-3xl font-extrabold mt-2">{thisWeekFemmes.toLocaleString('fr-FR')}</p>
          <p className="text-white/60 text-xs mt-1">paquets</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">👨 Hommes (semaine)</p>
          <p className="text-3xl font-extrabold mt-2">{thisWeekHommes.toLocaleString('fr-FR')}</p>
          <p className="text-white/60 text-xs mt-1">paquets</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-purple-500 to-violet-700 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">📊 Total Semaine</p>
          <p className="text-3xl font-extrabold mt-2">{thisWeekTotal.toLocaleString('fr-FR')}</p>
          <p className="text-white/60 text-xs mt-1">paquets</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">📦 Balles (semaine)</p>
          <p className="text-3xl font-extrabold mt-2">{thisWeekBalles.toLocaleString('fr-FR')}</p>
          <p className="text-white/60 text-xs mt-1">balles × 25 000 F = {(thisWeekBalles * 25000).toLocaleString('fr-FR')} F</p>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-6 animate-scale-in">
          <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-sm">🏭</span>
            Enregistrer la Production
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition bg-slate-50 focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">👩 Paquets Femmes</label>
              <input
                type="number"
                value={form.produitFemmes}
                onChange={e => setForm({ ...form, produitFemmes: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition bg-slate-50 focus:bg-white font-bold text-pink-600"
                placeholder="0"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">👨 Paquets Hommes</label>
              <input
                type="number"
                value={form.produitHommes}
                onChange={e => setForm({ ...form, produitHommes: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition bg-slate-50 focus:bg-white font-bold text-blue-600"
                placeholder="0"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">📦 Balles Produites</label>
              <input
                type="number"
                value={form.ballesProduites}
                onChange={e => setForm({ ...form, ballesProduites: e.target.value })}
                className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none transition bg-purple-50 focus:bg-white font-bold text-purple-700"
                placeholder="0"
                min="0"
              />
              <p className="text-[10px] text-slate-400 mt-1">1 balle = 25 000 FCFA</p>
            </div>
            <div className="flex items-end gap-3">
              <button
                type="submit"
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] text-sm"
              >
                ✅ Enregistrer
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl transition text-sm"
              >
                ✕
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Visualisation par barre */}
      {sortedProductions.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-5 sm:p-6 animate-slide-up stagger-4">
          <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
            <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-sm">📊</span>
            Visualisation de la Production
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
            {sortedProductions.slice(0, 20).map(prod => {
              const pctTotal = (prod.total / maxProd) * 100;
              const pctFemmes = prod.total > 0 ? (prod.produitFemmes / prod.total) * 100 : 0;
              return (
                <div key={prod.id} className="group">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-600 w-28">{formatDate(prod.date)}</span>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-pink-600 font-bold">{prod.produitFemmes}</span>
                      <span className="text-blue-600 font-bold">{prod.produitHommes}</span>
                      <span className="font-extrabold text-slate-800 w-12 text-right">{prod.total}</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div className="flex h-full rounded-full overflow-hidden transition-all duration-700">
                      <div
                        className="bg-gradient-to-r from-pink-400 to-pink-500 transition-all duration-700"
                        style={{ width: `${pctTotal * (pctFemmes / 100)}%` }}
                      />
                      <div
                        className="bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-700"
                        style={{ width: `${pctTotal * ((100 - pctFemmes) / 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-gradient-to-r from-pink-400 to-pink-500" />
              Femmes
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-gradient-to-r from-blue-400 to-blue-600" />
              Hommes
            </span>
          </div>
        </div>
      )}

      {/* Filtre et Tableau */}
      <div className="animate-slide-up stagger-5">
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <label className="text-sm font-semibold text-slate-600">📅 Filtrer par semaine :</label>
          <input
            type="week"
            value={filterWeek}
            onChange={e => setFilterWeek(e.target.value)}
            className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none text-sm bg-white"
          />
          {filterWeek && (
            <button onClick={() => setFilterWeek('')} className="text-sm text-blue-500 hover:underline font-semibold">
              Réinitialiser
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50">
                  <th className="text-left py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="text-right py-3.5 px-5 text-xs font-semibold text-pink-400 uppercase tracking-wider">👩 Femmes</th>
                  <th className="text-right py-3.5 px-5 text-xs font-semibold text-blue-400 uppercase tracking-wider">👨 Hommes</th>
                  <th className="text-right py-3.5 px-5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Paq.</th>
                  <th className="text-right py-3.5 px-5 text-xs font-semibold text-purple-400 uppercase tracking-wider">📦 Balles</th>
                  <th className="text-right py-3.5 px-5 text-xs font-semibold text-amber-400 uppercase tracking-wider">Valeur</th>
                  <th className="text-center py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider w-16">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedProductions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16">
                      <span className="text-4xl block mb-3">🏭</span>
                      <p className="text-slate-400 font-medium text-sm">Aucune production enregistrée</p>
                    </td>
                  </tr>
                ) : (
                  sortedProductions.map((prod, i) => (
                    <tr key={prod.id} className={`border-t border-slate-50 transition-colors hover:bg-blue-50/40 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                      <td className="py-3.5 px-5 font-semibold text-slate-700">{formatDate(prod.date)}</td>
                      <td className="py-3.5 px-5 text-right text-pink-600 font-bold">{prod.produitFemmes}</td>
                      <td className="py-3.5 px-5 text-right text-blue-600 font-bold">{prod.produitHommes}</td>
                      <td className="py-3.5 px-5 text-right font-extrabold text-slate-800 text-base">{prod.total}</td>
                      <td className="py-3.5 px-5 text-right font-bold text-purple-700">{(prod.ballesProduites || 0)}</td>
                      <td className="py-3.5 px-5 text-right font-bold text-amber-600">{((prod.ballesProduites || 0) * 25000).toLocaleString('fr-FR')} F</td>
                      <td className="py-3.5 px-5 text-center">
                        <button
                          onClick={() => onDeleteProduction(prod.id)}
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

          {sortedProductions.length > 0 && (
            <tfoot className="bg-gradient-to-r from-slate-50 to-slate-100/50 border-t-2 border-slate-200">
              <tr>
                <td className="py-4 px-5 font-extrabold text-slate-800 uppercase text-sm tracking-wider">Total</td>
                <td className="py-4 px-5 text-right font-extrabold text-pink-600 text-lg">{totalFemmes.toLocaleString('fr-FR')}</td>
                <td className="py-4 px-5 text-right font-extrabold text-blue-600 text-lg">{totalHommes.toLocaleString('fr-FR')}</td>
                <td className="py-4 px-5 text-right font-extrabold text-slate-800 text-xl">{totalGlobal.toLocaleString('fr-FR')}</td>
                <td className="py-4 px-5 text-right font-extrabold text-purple-700 text-lg">{totalBalles.toLocaleString('fr-FR')}</td>
                <td className="py-4 px-5 text-right font-extrabold text-amber-600 text-lg">{(totalBalles * 25000).toLocaleString('fr-FR')} F</td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </div>
      </div>
    </div>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getWeekString(d: Date): string {
  const start = new Date(d);
  start.setDate(d.getDate() - d.getDay() + 1);
  return start.toISOString().split('T')[0];
}
