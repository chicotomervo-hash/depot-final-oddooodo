import { useState } from 'react';
import { AppState } from '../types';
import { exportAllToExcel, exportPeriodToExcel } from '../utils/exportExcel';

interface ExportPageProps {
  state: AppState;
}

export default function ExportPage({ state }: ExportPageProps) {
  const [dateDebut, setDateDebut] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [dateFin, setDateFin] = useState(() => new Date().toISOString().split('T')[0]);
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExportAll = () => {
    setExporting('all');
    setTimeout(() => {
      exportAllToExcel(state);
      setExporting(null);
    }, 500);
  };

  const handleExportPeriod = () => {
    if (!dateDebut || !dateFin) return;
    setExporting('period');
    setTimeout(() => {
      exportPeriodToExcel(state, dateDebut, dateFin);
      setExporting(null);
    }, 500);
  };

  const stats = {
    clients: state.clients.length,
    productions: state.productions.length,
    revenus: state.revenus.length,
    depenses: state.depenses.length,
    commandes: (state.commandes || []).length,
    entreesStock: state.entreesStock.length,
    sortiesStock: state.sortiesStock.length,
  };

  const totalRecords = Object.values(stats).reduce((s, v) => s + v, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-10 translate-x-10"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-10 -translate-x-10"></div>
        <div className="relative">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <span className="text-4xl">📥</span>
            Télécharger les Données
          </h2>
          <p className="mt-2 text-emerald-100">
            Exportez toutes les données de votre entreprise au format Excel (.xlsx) pour les analyser, les imprimer ou les archiver.
          </p>
          <div className="mt-4 flex items-center gap-2 bg-white/15 rounded-xl px-4 py-2 w-fit">
            <span className="text-2xl">📊</span>
            <span className="font-semibold">{totalRecords} enregistrements</span>
            <span className="text-emerald-200">prêts à exporter</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export Complet */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-5 text-white">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <span className="text-3xl">📁</span>
              Export Complet
            </h3>
            <p className="mt-1 text-blue-100 text-sm">Toutes les données depuis le début</p>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-gray-600">
              Téléchargez un fichier Excel contenant <strong>10 feuilles</strong> avec toutes les informations de votre entreprise :
            </p>

            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: '📋', label: 'Résumé Général', count: '' },
                { icon: '👥', label: 'Clients', count: stats.clients },
                { icon: '🏭', label: 'Production', count: stats.productions },
                { icon: '💰', label: 'Revenus', count: stats.revenus },
                { icon: '💸', label: 'Dépenses', count: stats.depenses },
                { icon: '🛒', label: 'Commandes', count: stats.commandes },
                { icon: '📥', label: 'Entrées Stock', count: stats.entreesStock },
                { icon: '📤', label: 'Sorties Stock', count: stats.sortiesStock },
                { icon: '📊', label: 'Analyse Dettes', count: '' },
                { icon: '📈', label: 'Rentabilité', count: '' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-sm">
                  <span>{item.icon}</span>
                  <span className="text-gray-700">{item.label}</span>
                  {item.count !== '' && (
                    <span className="ml-auto bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">{item.count}</span>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={handleExportAll}
              disabled={exporting === 'all'}
              className="w-full mt-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:from-blue-600 hover:to-indigo-700 transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg"
            >
              {exporting === 'all' ? (
                <>
                  <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Création du fichier Excel...</span>
                </>
              ) : (
                <>
                  <span className="text-2xl">📥</span>
                  <span>Télécharger TOUT en Excel</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Export par Période */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-5 text-white">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <span className="text-3xl">📅</span>
              Export par Période
            </h3>
            <p className="mt-1 text-purple-100 text-sm">Choisissez une plage de dates</p>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-gray-600">
              Sélectionnez une période pour exporter uniquement les données entre deux dates :
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">📅 Date de début</label>
                <input
                  type="date"
                  value={dateDebut}
                  onChange={e => setDateDebut(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all bg-gray-50 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">📅 Date de fin</label>
                <input
                  type="date"
                  value={dateFin}
                  onChange={e => setDateFin(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all bg-gray-50 focus:bg-white"
                />
              </div>
            </div>

            {/* Raccourcis de période */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase">Raccourcis rapides :</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Aujourd'hui", days: 0 },
                  { label: '7 derniers jours', days: 7 },
                  { label: '30 derniers jours', days: 30 },
                  { label: '3 derniers mois', days: 90 },
                  { label: '6 derniers mois', days: 180 },
                  { label: '1 an', days: 365 },
                ].map(p => (
                  <button
                    key={p.days}
                    onClick={() => {
                      const fin = new Date();
                      const debut = new Date();
                      debut.setDate(debut.getDate() - p.days);
                      setDateDebut(debut.toISOString().split('T')[0]);
                      setDateFin(fin.toISOString().split('T')[0]);
                    }}
                    className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-xs font-semibold hover:bg-purple-100 transition-colors border border-purple-200"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Aperçu de la période */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
              <h4 className="font-semibold text-purple-800 text-sm mb-2">📊 Aperçu de la période sélectionnée :</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Productions :</span>
                  <span className="font-bold text-purple-700">
                    {state.productions.filter(p => p.date >= dateDebut && p.date <= dateFin).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Revenus :</span>
                  <span className="font-bold text-purple-700">
                    {state.revenus.filter(r => r.date >= dateDebut && r.date <= dateFin).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Dépenses :</span>
                  <span className="font-bold text-purple-700">
                    {state.depenses.filter(d => d.date >= dateDebut && d.date <= dateFin).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Commandes :</span>
                  <span className="font-bold text-purple-700">
                    {(state.commandes || []).filter(c => c.date >= dateDebut && c.date <= dateFin).length}
                  </span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-purple-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">💰 Revenus période :</span>
                  <span className="font-bold text-green-600">
                    {state.revenus.filter(r => r.date >= dateDebut && r.date <= dateFin).reduce((s, r) => s + r.montant, 0).toLocaleString()} FCFA
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-600">💸 Dépenses période :</span>
                  <span className="font-bold text-red-600">
                    {state.depenses.filter(d => d.date >= dateDebut && d.date <= dateFin).reduce((s, d) => s + d.montant, 0).toLocaleString()} FCFA
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleExportPeriod}
              disabled={exporting === 'period' || !dateDebut || !dateFin}
              className="w-full mt-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-4 rounded-xl font-bold text-lg hover:from-purple-600 hover:to-pink-700 transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg"
            >
              {exporting === 'period' ? (
                <>
                  <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Création du fichier Excel...</span>
                </>
              ) : (
                <>
                  <span className="text-2xl">📅</span>
                  <span>Télécharger la Période</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Informations */}
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl p-6 border border-amber-200">
        <h3 className="text-lg font-bold text-amber-800 flex items-center gap-2">
          <span className="text-2xl">💡</span>
          Conseils d'utilisation
        </h3>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-amber-900">
          <div className="flex items-start gap-2">
            <span className="text-lg mt-0.5">📂</span>
            <div>
              <strong>Ouvrir le fichier :</strong> Double-cliquez sur le fichier téléchargé. Il s'ouvrira dans Excel, Google Sheets ou LibreOffice.
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-lg mt-0.5">📊</span>
            <div>
              <strong>10 feuilles :</strong> Chaque catégorie de données est dans une feuille séparée (onglets en bas du fichier Excel).
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-lg mt-0.5">🔒</span>
            <div>
              <strong>Sécurité :</strong> Le fichier est généré localement sur votre appareil. Aucune donnée n'est envoyée sur internet.
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-lg mt-0.5">💾</span>
            <div>
              <strong>Archivage :</strong> Exportez régulièrement vos données pour garder un historique sûr de votre activité.
            </div>
          </div>
        </div>
      </div>

      {/* Récapitulatif des données */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4">
          <span className="text-2xl">🗃️</span>
          Récapitulatif des données disponibles
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { icon: '👥', label: 'Clients', count: stats.clients, color: 'from-blue-400 to-blue-600' },
            { icon: '🏭', label: 'Productions', count: stats.productions, color: 'from-green-400 to-green-600' },
            { icon: '💰', label: 'Revenus', count: stats.revenus, color: 'from-emerald-400 to-emerald-600' },
            { icon: '💸', label: 'Dépenses', count: stats.depenses, color: 'from-red-400 to-red-600' },
            { icon: '🛒', label: 'Commandes', count: stats.commandes, color: 'from-purple-400 to-purple-600' },
            { icon: '📥', label: 'Entrées', count: stats.entreesStock, color: 'from-teal-400 to-teal-600' },
            { icon: '📤', label: 'Sorties', count: stats.sortiesStock, color: 'from-orange-400 to-orange-600' },
          ].map((item, i) => (
            <div key={i} className="text-center">
              <div className={`bg-gradient-to-br ${item.color} w-14 h-14 rounded-xl flex items-center justify-center mx-auto shadow-lg`}>
                <span className="text-2xl">{item.icon}</span>
              </div>
              <div className="mt-2 text-2xl font-bold text-gray-800">{item.count}</div>
              <div className="text-xs text-gray-500 font-medium">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
