import React, { useState } from 'react';
import { useStore } from '../store';
import { Plus, ShoppingCart, CheckCircle, XCircle, Clock, Trash2 } from 'lucide-react';

export default function CommandesPage() {
  const { state, addCommande, updateCommande, deleteCommande, addRevenu, updateClient } = useStore();
  const [activeTab, setActiveTab] = useState<'liste' | 'ajouter'>('liste');
  
  const [clientId, setClientId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [produit, setProduit] = useState('Chips Nature');
  const [unite, setUnite] = useState<'sachet' | 'balle'>('sachet');
  const [quantite, setQuantite] = useState(1);
  const [prixTotal, setPrixTotal] = useState(25000); // 25000 par défaut pour une balle
  const [acomptePaye, setAcomptePaye] = useState(0);

  // Mettre à jour le prix total automatiquement selon l'unité et la quantité
  React.useEffect(() => {
    if (unite === 'balle') {
      setPrixTotal(25000 * quantite);
    } else {
      setPrixTotal(500 * quantite); // Ex: 500 pour un sachet
    }
  }, [unite, quantite]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) return alert('Veuillez sélectionner un client.');

    addCommande({
      clientId,
      date,
      produit,
      quantite,
      unite,
      statut: 'en_attente',
      prixTotal,
      acomptePaye,
    });

    // S'il y a un acompte payé, l'enregistrer comme revenu et déduire de la dette
    if (acomptePaye > 0) {
      addRevenu({
        date,
        montant: acomptePaye,
        description: `Acompte commande ${produit} (${quantite} ${unite})`,
        type: 'vente',
        clientId
      });
    }

    // Le reste de la commande va dans la dette si pas entièrement payé
    const resteAPayer = prixTotal - acomptePaye;
    if (resteAPayer > 0) {
      const client = state.clients.find(c => c.id === clientId);
      if (client) {
        updateClient(clientId, {
          detteActuelle: client.detteActuelle + resteAPayer
        });
      }
    }

    // Reset
    setClientId('');
    setQuantite(1);
    setPrixTotal(0);
    setAcomptePaye(0);
    setActiveTab('liste');
  };

  const handleLivrer = (cmdId: string) => {
    updateCommande(cmdId, { statut: 'livree' });
  };

  const handleAnnuler = (cmdId: string) => {
    const cmd = state.commandes?.find(c => c.id === cmdId);
    if (cmd && cmd.statut === 'en_attente') {
      // Ajuster la dette si la commande est annulée
      const resteAPayer = cmd.prixTotal - cmd.acomptePaye;
      if (resteAPayer > 0) {
        const client = state.clients.find(c => c.id === cmd.clientId);
        if (client) {
          updateClient(cmd.clientId, {
            detteActuelle: Math.max(0, client.detteActuelle - resteAPayer)
          });
        }
      }
    }
    updateCommande(cmdId, { statut: 'annulee' });
  };

  const commandes = state.commandes || [];

  return (
    <div className="space-y-6">
      {/* Onglets */}
      <div className="flex space-x-2 border-b border-slate-700/50 pb-px">
        <button
          onClick={() => setActiveTab('liste')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
            activeTab === 'liste'
              ? 'bg-indigo-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          📋 Liste des Commandes
        </button>
        <button
          onClick={() => setActiveTab('ajouter')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all flex items-center gap-1 ${
            activeTab === 'ajouter'
              ? 'bg-emerald-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Plus size={16} /> Nouvelle Commande
        </button>
      </div>

      {activeTab === 'liste' ? (
        <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-700/50 p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/50 text-slate-400 text-sm font-medium">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Produit</th>
                  <th className="py-3 px-4">Quantité</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Acompte</th>
                  <th className="py-3 px-4">Reste</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30 text-slate-300">
                {commandes.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500 italic">
                      Aucune commande enregistrée.
                    </td>
                  </tr>
                ) : (
                  commandes.map((cmd) => {
                    const client = state.clients.find(c => c.id === cmd.clientId);
                    return (
                      <tr key={cmd.id} className="hover:bg-slate-700/20 transition-all">
                        <td className="py-3 px-4">{cmd.date}</td>
                        <td className="py-3 px-4 font-semibold text-white">{client?.nom || 'Client inconnu'}</td>
                        <td className="py-3 px-4">{cmd.produit}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-md text-xs font-semibold ${cmd.unite === 'balle' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'}`}>
                            {cmd.quantite} {cmd.unite === 'balle' ? 'Balle(s)' : 'Sachet(s)'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-emerald-400">{cmd.prixTotal.toLocaleString()} F</td>
                        <td className="py-3 px-4 text-emerald-500">{cmd.acomptePaye.toLocaleString()} F</td>
                        <td className="py-3 px-4 text-amber-500 font-semibold">{(cmd.prixTotal - cmd.acomptePaye).toLocaleString()} F</td>
                        <td className="py-3 px-4">
                          {cmd.statut === 'en_attente' && (
                            <span className="flex items-center gap-1 text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full text-xs font-semibold border border-amber-400/20">
                              <Clock size={12} className="animate-pulse" /> En attente
                            </span>
                          )}
                          {cmd.statut === 'livree' && (
                            <span className="flex items-center gap-1 text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full text-xs font-semibold border border-emerald-400/20">
                              <CheckCircle size={12} /> Livrée
                            </span>
                          )}
                          {cmd.statut === 'annulee' && (
                            <span className="flex items-center gap-1 text-rose-400 bg-rose-400/10 px-2.5 py-1 rounded-full text-xs font-semibold border border-rose-400/20">
                              <XCircle size={12} /> Annulée
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end gap-2">
                            {cmd.statut === 'en_attente' && (
                              <>
                                <button
                                  onClick={() => handleLivrer(cmd.id)}
                                  className="p-1.5 hover:bg-emerald-500/20 text-emerald-400 rounded-md transition-all tooltip"
                                  title="Marquer comme Livrée"
                                >
                                  <CheckCircle size={16} />
                                </button>
                                <button
                                  onClick={() => handleAnnuler(cmd.id)}
                                  className="p-1.5 hover:bg-rose-500/20 text-rose-400 rounded-md transition-all tooltip"
                                  title="Annuler la commande"
                                >
                                  <XCircle size={16} />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => deleteCommande(cmd.id)}
                              className="p-1.5 hover:bg-slate-600/30 text-slate-400 hover:text-slate-200 rounded-md transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-slate-800/40 backdrop-blur-md p-6 rounded-2xl border border-slate-700/50 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-slate-300 text-sm font-medium">Sélectionner Client *</label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700/50 text-white rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all outline-none"
              required
            >
              <option value="">-- Choisir un client --</option>
              {state.clients.map(c => (
                <option key={c.id} value={c.id}>{c.nom} ({c.telephone})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-slate-300 text-sm font-medium">Date de Commande</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700/50 text-white rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-slate-300 text-sm font-medium">Produit</label>
            <input
              type="text"
              value={produit}
              onChange={(e) => setProduit(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700/50 text-white rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
              placeholder="Ex: Chips Nature, Chips Épicées..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-slate-300 text-sm font-medium">Unité de Vente</label>
              <select
                value={unite}
                onChange={(e) => setUnite(e.target.value as 'sachet' | 'balle')}
                className="w-full bg-slate-900/80 border border-slate-700/50 text-white rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
              >
                <option value="sachet">Sachet</option>
                <option value="balle">📦 Balle (En Gros)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-slate-300 text-sm font-medium">Quantité</label>
              <input
                type="number"
                min="1"
                value={quantite}
                onChange={(e) => setQuantite(Number(e.target.value))}
                className="w-full bg-slate-900/80 border border-slate-700/50 text-white rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-slate-300 text-sm font-medium">Prix Total (F CFA)</label>
            <input
              type="number"
              min="0"
              value={prixTotal}
              onChange={(e) => setPrixTotal(Number(e.target.value))}
              className="w-full bg-slate-900/80 border border-slate-700/50 text-emerald-400 font-bold rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
              placeholder="Montant total de la commande"
            />
          </div>

          <div className="space-y-2">
            <label className="text-slate-300 text-sm font-medium">Acompte Payé (Selon les moyens)</label>
            <input
              type="number"
              min="0"
              value={acomptePaye}
              onChange={(e) => setAcomptePaye(Number(e.target.value))}
              className="w-full bg-slate-900/80 border border-slate-700/50 text-emerald-500 font-bold rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
              placeholder="Facultatif (ex: 2000, 5000...)"
            />
            <p className="text-xs text-slate-400 italic flex items-center gap-1 mt-1">
              💡 Le reste sera automatiquement ajouté à la dette du client.
            </p>
          </div>

          <div className="md:col-span-2 pt-4">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 text-base"
            >
              <ShoppingCart size={20} /> Valider la Commande Client
            </button>
          </div>
        </form>
      )}
    </div>
  );
}