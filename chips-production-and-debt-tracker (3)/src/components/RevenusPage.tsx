import { useState } from 'react';
import { Revenu, Client } from '../types';

interface RevenusProps {
  revenus: Revenu[];
  clients: Client[];
  onAddRevenu: (rev: Omit<Revenu, 'id'>) => void;
  onDeleteRevenu: (id: string) => void;
}

export default function RevenusPage({ revenus, clients, onAddRevenu, onDeleteRevenu }: RevenusProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    montant: '',
    description: '',
    type: 'vente' as Revenu['type'],
    clientId: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddRevenu({
      date: form.date,
      montant: parseFloat(form.montant) || 0,
      description: form.description.trim() || form.type,
      type: form.type,
      clientId: form.clientId || undefined,
    });
    setForm({
      date: new Date().toISOString().split('T')[0],
      montant: '',
      description: '',
      type: 'vente',
      clientId: '',
    });
    setShowForm(false);
  };

  const sortedRevenus = [...revenus].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const totalVentes = sortedRevenus.filter(r => r.type === 'vente').reduce((s, r) => s + r.montant, 0);
  const totalDettesRecues = sortedRevenus.filter(r => r.type === 'dette_recue').reduce((s, r) => s + r.montant, 0);
  const totalAutres = sortedRevenus.filter(r => r.type === 'autre').reduce((s, r) => s + r.montant, 0);
  const totalGeneral = totalVentes + totalDettesRecues + totalAutres;

  const typeConfig = {
    vente: { color: 'from-teal-500 to-emerald-600', bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-700', badge: 'bg-teal-100 text-teal-700' },
    dette_recue: { color: 'from-cyan-500 to-blue-600', bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-700', badge: 'bg-cyan-100 text-cyan-700' },
    autre: { color: 'from-slate-400 to-slate-600', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', badge: 'bg-slate-100 text-slate-700' },
  };

  const typeLabel = { vente: '🛒 Vente', dette_recue: '📥 Dette', autre: '📝 Autre' };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="animate-slide-up stagger-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
            💰
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Montants Reçus</h2>
            <p className="text-sm text-slate-400 font-medium">Ventes, dettes reçues et autres revenus</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`px-5 py-2.5 font-semibold rounded-xl shadow-lg transition-all duration-300 text-sm ${
            showForm
              ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-emerald-500/30 hover:shadow-xl hover:scale-[1.02]'
          }`}
        >
          {showForm ? '✕ Fermer' : '+ Nouveau Revenu'}
        </button>
      </div>

      {/* Résumé */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up stagger-2">
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">Total Reçu</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(totalGeneral)} F</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">🛒 Ventes</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(totalVentes)} F</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">📥 Dettes Reçues</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(totalDettesRecues)} F</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-500 to-slate-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">📝 Autres</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(totalAutres)} F</p>
        </div>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-6 animate-scale-in">
          <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
            <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">💰</span>
            Enregistrer un Revenu
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none transition bg-slate-50 focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Type *</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value as Revenu['type'] })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none transition bg-slate-50 focus:bg-white"
              >
                <option value="vente">🛒 Vente</option>
                <option value="dette_recue">📥 Dette Reçue</option>
                <option value="autre">📝 Autre</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Montant (F) *</label>
              <input
                type="number"
                value={form.montant}
                onChange={e => setForm({ ...form, montant: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none transition bg-slate-50 focus:bg-white font-bold text-emerald-600"
                placeholder="0"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Client</label>
              <select
                value={form.clientId}
                onChange={e => setForm({ ...form, clientId: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none transition bg-slate-50 focus:bg-white"
              >
                <option value="">Aucun client</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.nom}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none transition bg-slate-50 focus:bg-white"
                placeholder="Détails du revenu..."
              />
            </div>
            <div className="sm:col-span-3 flex gap-3 mt-2">
              <button
                type="submit"
                className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 transition-all hover:scale-[1.02] text-sm"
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

      {/* Tableau des revenus */}
      <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 overflow-hidden animate-slide-up stagger-4">
        <div className="p-5 sm:p-6 pb-0">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">📋</span>
            Historique des Revenus
            <span className="text-sm font-normal text-slate-400 ml-1">({sortedRevenus.length})</span>
          </h3>
        </div>
        <div className="overflow-x-auto mt-3">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50">
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Type</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Description</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Client</th>
                <th className="text-right py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Montant</th>
                <th className="text-center py-3.5 px-5 text-xs font-semibold text-slate-400 uppercase tracking-wider w-16">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedRevenus.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16">
                    <span className="text-4xl block mb-3">💰</span>
                    <p className="text-slate-400 font-medium text-sm">Aucun revenu enregistré</p>
                  </td>
                </tr>
              ) : (
                sortedRevenus.map((rev, i) => {
                  const cfg = typeConfig[rev.type];
                  return (
                    <tr key={rev.id} className={`border-t border-slate-50 transition-colors hover:bg-emerald-50/30 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                      <td className="py-3.5 px-5 text-slate-600 font-medium text-sm">{formatDate(rev.date)}</td>
                      <td className="py-3.5 px-5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.badge}`}>
                          {typeLabel[rev.type]}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-slate-700 text-sm">{rev.description}</td>
                      <td className="py-3.5 px-5 text-slate-500 text-sm">
                        {rev.clientId ? (
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-xs font-semibold">
                            {clients.find(c => c.id === rev.clientId)?.nom || '—'}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="py-3.5 px-5 text-right font-extrabold text-emerald-600 text-sm">+{formatMoney(rev.montant)} F</td>
                      <td className="py-3.5 px-5 text-center">
                        <button
                          onClick={() => onDeleteRevenu(rev.id)}
                          className="w-8 h-8 rounded-lg text-red-300 hover:text-white hover:bg-red-500 flex items-center justify-center mx-auto transition-all"
                          title="Supprimer"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {sortedRevenus.length > 0 && (
          <tfoot className="bg-gradient-to-r from-emerald-50 to-teal-50 border-t-2 border-emerald-200">
            <tr>
              <td colSpan={4} className="py-4 px-5 font-extrabold text-slate-800 uppercase text-sm tracking-wider">Total Général</td>
              <td className="py-4 px-5 text-right font-extrabold text-emerald-600 text-xl">+{formatMoney(totalGeneral)} F</td>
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
