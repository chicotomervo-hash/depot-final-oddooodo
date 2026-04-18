import { useState } from 'react';
import { Client, Revenu } from '../types';

interface ClientsProps {
  clients: Client[];
  onAddClient: (client: Omit<Client, 'id'>) => void;
  onUpdateClient: (id: string, updates: Partial<Client>) => void;
  onDeleteClient: (id: string) => void;
  onRevenuDette: (rev: Omit<Revenu, 'id'>) => void;
}

export default function Clients({ clients, onAddClient, onUpdateClient, onDeleteClient, onRevenuDette }: ClientsProps) {
  const [showPayModal, setShowPayModal] = useState<string | null>(null);
  const [showDebtModal, setShowDebtModal] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'liste' | 'ajout'>('liste');
  const [form, setForm] = useState({ nom: '', telephone: '', adresse: '', detteInitiale: '', semaineRef: '' });
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nom.trim()) return;
    onAddClient({
      nom: form.nom.trim(),
      telephone: form.telephone.trim(),
      adresse: form.adresse.trim(),
      detteInitiale: parseFloat(form.detteInitiale) || 0,
      detteActuelle: parseFloat(form.detteInitiale) || 0,
      semaineRef: form.semaineRef || new Date().toISOString().split('T')[0],
    });
    setForm({ nom: '', telephone: '', adresse: '', detteInitiale: '', semaineRef: '' });
    setActiveTab('liste');
  };

  const handleDebtUpdate = (clientId: string, newDebt: number) => {
    onUpdateClient(clientId, { detteActuelle: newDebt });
    setShowDebtModal(null);
  };

  const handleSetInitialDebt = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      onUpdateClient(clientId, {
        detteInitiale: client.detteActuelle,
        detteActuelle: client.detteActuelle,
        semaineRef: new Date().toISOString().split('T')[0],
      });
    }
    setShowDebtModal(null);
  };

  const handlePayDebt = (clientId: string, amount: number) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      const newDebt = Math.max(0, client.detteActuelle - amount);
      onUpdateClient(clientId, { detteActuelle: newDebt });
      onRevenuDette({
        date: new Date().toISOString().split('T')[0],
        montant: amount,
        description: `Paiement dette - ${client.nom}`,
        type: 'dette_recue',
        clientId: clientId,
      });
    }
    setShowPayModal(null);
  };

  const handleSetAllInitialDebts = () => {
    if (!confirm('Marquer la dette actuelle comme dette initiale pour TOUS les clients ?')) return;
    clients.forEach(client => {
      onUpdateClient(client.id, {
        detteInitiale: client.detteActuelle,
        semaineRef: new Date().toISOString().split('T')[0],
      });
    });
  };

  const totalDettes = clients.reduce((s, c) => s + c.detteActuelle, 0);
  const clientsAvecDettes = clients.filter(c => c.detteActuelle > 0);
  const clientsSansDettes = clients.filter(c => c.detteActuelle <= 0);

  const filteredClients = searchTerm
    ? clients.filter(c =>
        c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.telephone && c.telephone.includes(searchTerm))
      )
    : clients;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="animate-slide-up stagger-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
            👥
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Clients & Dettes</h2>
            <p className="text-sm text-slate-400 font-medium">{clients.length} client(s) • {clientsAvecDettes.length} avec dette(s)</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab(activeTab === 'ajout' ? 'liste' : 'ajout')}
            className={`px-5 py-2.5 font-semibold rounded-xl shadow-lg transition-all duration-300 text-sm ${
              activeTab === 'ajout'
                ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/30 hover:shadow-xl hover:scale-[1.02]'
            }`}
          >
            {activeTab === 'ajout' ? '✕ Fermer' : '+ Nouveau Client'}
          </button>
          {clients.length > 0 && (
            <button
              onClick={handleSetAllInitialDebts}
              className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/30 transition-all text-sm hover:scale-[1.02]"
            >
              📅 Dette Semaine
            </button>
          )}
        </div>
      </div>

      {/* Résumé dettes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-slide-up stagger-2">
        <div className="relative overflow-hidden bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">Total Dettes</p>
          <p className="text-2xl font-extrabold mt-2">{formatMoney(totalDettes)} F</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">Avec Dettes</p>
          <p className="text-2xl font-extrabold mt-2">{clientsAvecDettes.length}</p>
        </div>
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6 group-hover:scale-150 transition-transform duration-700" />
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">Clients Soldés</p>
          <p className="text-2xl font-extrabold mt-2">{clientsSansDettes.length}</p>
        </div>
      </div>

      {/* Formulaire ajout client */}
      {activeTab === 'ajout' && (
        <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-6 animate-scale-in">
          <h3 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
            <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-sm">➕</span>
            Nouveau Client
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Nom *</label>
              <input
                type="text"
                value={form.nom}
                onChange={e => setForm({ ...form, nom: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition bg-slate-50 focus:bg-white"
                placeholder="Nom du client"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Téléphone</label>
              <input
                type="tel"
                value={form.telephone}
                onChange={e => setForm({ ...form, telephone: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition bg-slate-50 focus:bg-white"
                placeholder="Numéro de téléphone"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Adresse</label>
              <input
                type="text"
                value={form.adresse}
                onChange={e => setForm({ ...form, adresse: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition bg-slate-50 focus:bg-white"
                placeholder="Adresse du client"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Dette Initiale (F)</label>
              <input
                type="number"
                value={form.detteInitiale}
                onChange={e => setForm({ ...form, detteInitiale: e.target.value })}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition bg-slate-50 focus:bg-white"
                placeholder="0"
                min="0"
              />
            </div>
            <div className="sm:col-span-2 flex gap-3 mt-2">
              <button
                type="submit"
                className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-amber-500/30 transition-all hover:scale-[1.02] text-sm"
              >
                ✅ Enregistrer le Client
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('liste')}
                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl transition text-sm"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Recherche */}
      {activeTab === 'liste' && clients.length > 0 && (
        <div className="animate-slide-up stagger-3 bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-4">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 text-lg">🔍</span>
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition bg-slate-50 focus:bg-white text-sm"
              placeholder="Rechercher par nom ou téléphone..."
            />
          </div>
        </div>
      )}

      {/* Liste des clients */}
      {activeTab === 'liste' && (
        <>
          {filteredClients.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/60 border border-slate-100 p-16 text-center animate-slide-up">
              <span className="text-6xl block mb-4">👥</span>
              <h3 className="text-lg font-bold text-slate-700">Aucun client enregistré</h3>
              <p className="text-slate-400 mt-2 text-sm">Commencez par ajouter vos clients</p>
              <button
                onClick={() => setActiveTab('ajout')}
                className="mt-4 px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition text-sm"
              >
                + Ajouter un Client
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredClients.map((client, i) => (
                <div
                  key={client.id}
                  className={`relative overflow-hidden bg-white rounded-2xl shadow-sm border-2 p-5 transition-all duration-300 hover:shadow-lg hover:scale-[1.01] animate-slide-up stagger-${Math.min(i + 1, 6)} ${
                    client.detteActuelle > 0
                      ? 'border-amber-200 hover:border-amber-400'
                      : 'border-emerald-200 hover:border-emerald-400'
                  }`}
                >
                  {/* Barre de couleur */}
                  <div className={`absolute top-0 left-0 w-full h-1 ${
                    client.detteActuelle > 0 ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gradient-to-r from-emerald-400 to-teal-500'
                  }`} />

                  <div className="flex items-start justify-between mt-1">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-full flex items-center justify-center text-lg shadow-inner ${
                        client.detteActuelle > 0 ? 'bg-amber-100' : 'bg-emerald-100'
                      }`}>
                        {client.detteActuelle > 0 ? '⚠️' : '✅'}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800">{client.nom}</h4>
                        {client.telephone && <p className="text-xs text-slate-400 mt-0.5">📞 {client.telephone}</p>}
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteClient(client.id)}
                      className="text-slate-300 hover:text-red-500 hover:bg-red-50 w-7 h-7 rounded-lg flex items-center justify-center transition"
                      title="Supprimer"
                    >
                      ✕
                    </button>
                  </div>

                  {client.adresse && <p className="text-sm text-slate-500 mt-3">📍 {client.adresse}</p>}

                  <div className={`mt-4 rounded-xl p-3 space-y-2 ${
                    client.detteActuelle > 0 ? 'bg-amber-50/50' : 'bg-emerald-50/50'
                  }`}>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Dette initiale</span>
                      <span className="font-bold text-slate-700">{formatMoney(client.detteInitiale)} F</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Dette actuelle</span>
                      <span className={`font-extrabold text-base ${client.detteActuelle > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {formatMoney(client.detteActuelle)} F
                      </span>
                    </div>
                    {client.semaineRef && (
                      <p className="text-xs text-slate-400">📅 Semaine du {formatDate(client.semaineRef)}</p>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {client.detteActuelle > 0 && (
                      <button
                        onClick={() => setShowPayModal(client.id)}
                        className="flex-1 px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-semibold rounded-lg transition-all shadow-sm hover:shadow-md"
                      >
                        💵 Payer
                      </button>
                    )}
                    <button
                      onClick={() => setShowDebtModal(client.id)}
                      className="flex-1 px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-700 text-sm font-semibold rounded-lg transition"
                    >
                      ✏️ Modifier
                    </button>
                    <button
                      onClick={() => handleSetInitialDebt(client.id)}
                      className="px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 text-sm font-semibold rounded-lg transition"
                      title="Marquer comme dette initiale de la semaine"
                    >
                      📅
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal paiement dette */}
      {showPayModal && (
        <PayDebtModal
          client={clients.find(c => c.id === showPayModal)!}
          onPay={handlePayDebt}
          onClose={() => setShowPayModal(null)}
        />
      )}

      {/* Modal mise à jour dette */}
      {showDebtModal && (
        <DebtUpdateModal
          client={clients.find(c => c.id === showDebtModal)!}
          onDebtUpdate={handleDebtUpdate}
          onSetInitial={handleSetInitialDebt}
          onClose={() => setShowDebtModal(null)}
        />
      )}
    </div>
  );
}

function PayDebtModal({ client, onPay, onClose }: {
  client: Client;
  onPay: (id: string, amount: number) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState(client.detteActuelle.toString());

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-md animate-scale-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">💵</span>
            Paiement de dette
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition">✕</button>
        </div>
        <p className="text-sm text-slate-500 font-medium mb-4">{client.nom}</p>
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-4 border border-red-100">
            <p className="text-xs text-red-500 font-semibold uppercase tracking-wider">Dette actuelle</p>
            <p className="text-3xl font-extrabold text-red-700 mt-1">{formatMoney(client.detteActuelle)} F</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex justify-between">
              <span>Montant du paiement (F)</span>
              <span className="text-emerald-500 italic lowercase font-normal normal-case">Libre / Selon capacités</span>
            </label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none transition bg-slate-50 focus:bg-white text-lg font-bold text-emerald-600"
              min="0"
              autoFocus
            />
            <p className="text-xs text-slate-400 mt-1.5 italic">
              🤝 Mode flexible : Accepter n'importe quelle tranche de remboursement.
            </p>
          </div>
          {parseFloat(amount) > 0 && (
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-100">
              <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Dette restante après paiement</p>
              <p className="text-2xl font-extrabold text-emerald-700 mt-1">
                {formatMoney(Math.max(0, client.detteActuelle - parseFloat(amount || '0')))} F
              </p>
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={() => onPay(client.id, parseFloat(amount) || 0)}
              disabled={!amount || parseFloat(amount) <= 0}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] text-sm"
            >
              ✅ Confirmer
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl transition text-sm"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DebtUpdateModal({ client, onDebtUpdate, onSetInitial, onClose }: {
  client: Client;
  onDebtUpdate: (id: string, newDebt: number) => void;
  onSetInitial: (id: string) => void;
  onClose: () => void;
}) {
  const [newDebt, setNewDebt] = useState(client.detteActuelle.toString());

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-md animate-scale-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-sm">✏️</span>
            Modifier la dette
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition">✕</button>
        </div>
        <p className="text-sm text-slate-500 font-medium mb-4">{client.nom}</p>
        <div className="space-y-4">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Dette actuelle</p>
            <p className="text-2xl font-extrabold text-slate-800 mt-1">{formatMoney(client.detteActuelle)} F</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Nouvelle dette (F)</label>
            <input
              type="number"
              value={newDebt}
              onChange={e => setNewDebt(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition bg-slate-50 focus:bg-white text-lg font-bold"
              min="0"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => onDebtUpdate(client.id, parseFloat(newDebt) || 0)}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-xl shadow-lg shadow-amber-500/30 transition-all text-sm"
            >
              ✅ Enregistrer
            </button>
            <button
              onClick={onClose}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl transition text-sm"
            >
              Annuler
            </button>
          </div>
          <button
            onClick={() => onSetInitial(client.id)}
            className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all text-sm"
          >
            📅 Marquer comme Dette Initiale de la Semaine
          </button>
        </div>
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
