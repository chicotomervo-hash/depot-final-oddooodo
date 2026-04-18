import { useState, useRef, useEffect } from 'react';
import { askAI } from '../utils/ai';
import { useStore } from '../store';

interface Message {
  role: 'user' | 'ai';
  text: string;
  timestamp: string;
}

const SUGGESTED_QUESTIONS = [
  "📊 Fais-moi un bilan financier complet",
  "⚠️ Quels clients ont les plus grosses dettes ?",
  "📦 Quel est l'état de mon stock ? Dois-je commander ?",
  "🏭 Comment se passe la production cette semaine ?",
  "💡 Donne-moi des conseils pour améliorer mes bénéfices",
  "📈 Analyse mes dépenses et revenus",
  "🔮 Prévisions pour la semaine prochaine",
  "💰 Combien d'argent est disponible dans la cuisine ?",
];

export default function AIAssistant() {
  const store = useStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      text: "👋 Bonjour ! Je suis votre **Analyste IA**. Je connais toutes vos données en temps réel.\n\n🔍 Je peux analyser :\n• Vos **finances** (revenus, dépenses, bénéfices)\n• Vos **dettes clients** et recommander des relances\n• Votre **stock** et anticiper les ruptures\n• Votre **production** et identifier les tendances\n\nPosez-moi une question ou cliquez sur une suggestion ci-dessous !",
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const buildFullContext = () => {
    const today = new Date().toISOString().split('T')[0];
    
    // Données clients
    const clientsAvecDettes = store.state.clients.filter(c => c.detteActuelle > 0);
    const clientsInfo = store.state.clients.map(c => 
      `- ${c.nom}: dette actuelle ${c.detteActuelle.toLocaleString()} FCFA, dette initiale semaine ${c.detteInitiale.toLocaleString()} FCFA, tel: ${c.telephone}`
    ).join('\n');

    // Production du jour
    const prodJour = store.state.productions.filter(p => p.date === today);
    const totalFemmesJour = prodJour.reduce((s, p) => s + p.produitFemmes, 0);
    const totalHommesJour = prodJour.reduce((s, p) => s + p.produitHommes, 0);

    // Production totale
    const totalFemmes = store.state.productions.reduce((s, p) => s + p.produitFemmes, 0);
    const totalHommes = store.state.productions.reduce((s, p) => s + p.produitHommes, 0);

    // Revenus par type
    const ventesTotal = store.state.revenus.filter(r => r.type === 'vente').reduce((s, r) => s + r.montant, 0);
    const dettesRecues = store.state.revenus.filter(r => r.type === 'dette_recue').reduce((s, r) => s + r.montant, 0);
    const autresRevenus = store.state.revenus.filter(r => r.type === 'autre').reduce((s, r) => s + r.montant, 0);

    // Dépenses par produit
    const depensesParType: Record<string, number> = {};
    store.state.depenses.forEach(d => {
      depensesParType[d.produit] = (depensesParType[d.produit] || 0) + d.montant;
    });
    const depensesDetail = Object.entries(depensesParType)
      .map(([produit, montant]) => `- ${produit}: ${montant.toLocaleString()} FCFA`)
      .join('\n');

    // Commandes
    const commandesEnCours = (store.state.commandes || []).filter((c: any) => c.statut === 'en_cours');
    const commandesInfo = commandesEnCours.map((c: any) => 
      `- Client: ${c.clientNom}, ${c.quantite} paquets, ${c.montantTotal?.toLocaleString()} FCFA`
    ).join('\n');

    return `
=== RÉSUMÉ FINANCIER ===
💰 Total Revenus: ${store.totalMontantRecu.toLocaleString()} FCFA
  - Ventes directes: ${ventesTotal.toLocaleString()} FCFA
  - Dettes reçues (remboursements): ${dettesRecues.toLocaleString()} FCFA
  - Autres revenus: ${autresRevenus.toLocaleString()} FCFA
💸 Total Dépenses: ${store.totalDepenses.toLocaleString()} FCFA
💵 Montant Disponible (cuisine): ${store.montantDisponible.toLocaleString()} FCFA
📊 Bénéfice: ${(store.totalMontantRecu - store.totalDepenses).toLocaleString()} FCFA

=== DÉPENSES PAR PRODUIT ===
${depensesDetail || 'Aucune dépense enregistrée'}

=== CLIENTS (${store.state.clients.length} total) ===
${clientsInfo || 'Aucun client enregistré'}
🔴 Clients avec dettes: ${clientsAvecDettes.length}
💳 Total des dettes: ${store.totalDettesClients.toLocaleString()} FCFA

=== PRODUCTION ===
📅 Production du jour (${today}):
  - Femmes: ${totalFemmesJour} paquets
  - Hommes: ${totalHommesJour} paquets
🏭 Production totale (tout temps):
  - Femmes: ${totalFemmes} paquets
  - Hommes: ${totalHommes} paquets
  - Total: ${store.totalProduction} paquets

=== STOCK ===
🌾 Farine: ${store.stockFarine.disponible} kg (entrées: ${store.stockFarine.totalEntrees} kg, sorties: ${store.stockFarine.totalSorties} kg)
🧻 Sachets Rouleaux: ${store.stockSachetsRouleaux.disponible} unités
🛍️ Sachets Emballage Grand: ${store.stockSachetsGrand.disponible} unités
📦 Sachets Emballage Petit: ${store.stockSachetsPetit.disponible} unités
💲 Coût total matières premières: ${store.totalCoutEntreesStock.toLocaleString()} FCFA

=== COMMANDES EN COURS ===
${commandesInfo || 'Aucune commande en cours'}

=== DATE ACTUELLE ===
${new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
`;
  };

  const handleSend = async (text?: string) => {
    const userMsg = (text || input).trim();
    if (!userMsg || loading) return;

    setInput('');
    setShowSuggestions(false);
    
    const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: now }]);
    setLoading(true);

    try {
      const context = buildFullContext();
      const response = await askAI(userMsg, context);
      const aiTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setMessages(prev => [...prev, { role: 'ai', text: response, timestamp: aiTime }]);
    } catch (err: any) {
      const aiTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: `⚠️ Erreur: ${err.message || 'Impossible de contacter le serveur IA. Vérifiez votre connexion internet.'}`,
        timestamp: aiTime
      }]);
    }
    
    setLoading(false);
  };

  const clearChat = () => {
    setMessages([{
      role: 'ai',
      text: "🔄 Conversation réinitialisée ! Posez-moi vos questions.",
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    }]);
    setShowSuggestions(true);
  };

  const formatAIText = (text: string) => {
    // Convertir le markdown basique en HTML
    return text
      .split('\n')
      .map((line, i) => {
        // Titres
        if (line.startsWith('###')) return <h4 key={i} className="font-bold text-sm mt-2 mb-1">{line.replace(/###\s*/, '')}</h4>;
        if (line.startsWith('##')) return <h3 key={i} className="font-bold text-base mt-2 mb-1">{line.replace(/##\s*/, '')}</h3>;
        // Listes
        if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
          return <p key={i} className="ml-3 text-sm">• {line.replace(/^[-•*]\s*/, '')}</p>;
        }
        // Lignes vides
        if (!line.trim()) return <br key={i} />;
        // Texte normal avec gras
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <p key={i} className="text-sm leading-relaxed">
            {parts.map((part, j) => 
              j % 2 === 1 ? <strong key={j} className="font-semibold">{part}</strong> : part
            )}
          </p>
        );
      });
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-t-2xl p-5 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-2xl">
              🤖
            </div>
            <div>
              <h2 className="text-xl font-bold">Analyste IA</h2>
              <p className="text-purple-200 text-sm">Expert en gestion • Données en temps réel</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs">En ligne</span>
            </div>
            <button 
              onClick={clearChat}
              className="bg-white/10 hover:bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs transition-all"
            >
              🗑️ Vider
            </button>
          </div>
        </div>
      </div>

      {/* Résumé rapide */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-x border-purple-100 px-4 py-3">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white rounded-lg px-3 py-2 shadow-sm border border-purple-100">
            <p className="text-[10px] text-purple-500 font-medium uppercase">Disponible</p>
            <p className="text-sm font-bold text-purple-700">{store.montantDisponible.toLocaleString()} F</p>
          </div>
          <div className="bg-white rounded-lg px-3 py-2 shadow-sm border border-red-100">
            <p className="text-[10px] text-red-500 font-medium uppercase">Dettes</p>
            <p className="text-sm font-bold text-red-600">{store.totalDettesClients.toLocaleString()} F</p>
          </div>
          <div className="bg-white rounded-lg px-3 py-2 shadow-sm border border-green-100">
            <p className="text-[10px] text-green-500 font-medium uppercase">Revenus</p>
            <p className="text-sm font-bold text-green-600">{store.totalMontantRecu.toLocaleString()} F</p>
          </div>
          <div className="bg-white rounded-lg px-3 py-2 shadow-sm border border-amber-100">
            <p className="text-[10px] text-amber-500 font-medium uppercase">Production</p>
            <p className="text-sm font-bold text-amber-600">{store.totalProduction} paquets</p>
          </div>
        </div>
      </div>

      {/* Zone de chat */}
      <div className="bg-white border-x border-slate-200 h-[420px] overflow-y-auto p-4 space-y-4" style={{scrollbarWidth: 'thin'}}>
        {messages.map((m, index) => (
          <div
            key={index}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-[fadeIn_0.3s_ease]`}
          >
            <div className={`max-w-[85%] md:max-w-[70%] ${m.role === 'user' ? '' : ''}`}>
              {/* Avatar + nom */}
              <div className={`flex items-center gap-2 mb-1 ${m.role === 'user' ? 'justify-end' : ''}`}>
                {m.role === 'ai' && <span className="text-lg">🤖</span>}
                <span className="text-[10px] text-slate-400 font-medium">
                  {m.role === 'user' ? 'Vous' : 'Analyste IA'} • {m.timestamp}
                </span>
                {m.role === 'user' && <span className="text-lg">👤</span>}
              </div>
              
              {/* Bulle de message */}
              <div
                className={`p-4 rounded-2xl leading-relaxed shadow-sm ${
                  m.role === 'user'
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-tr-sm'
                    : 'bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800 border border-slate-200 rounded-tl-sm'
                }`}
              >
                {m.role === 'ai' ? formatAIText(m.text) : <p className="text-sm">{m.text}</p>}
              </div>
            </div>
          </div>
        ))}

        {/* Indicateur de chargement */}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-4 rounded-2xl rounded-tl-sm shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                  <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                  <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                </div>
                <span className="text-xs text-slate-500">L'analyste examine vos données...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={chatEndRef} />
      </div>

      {/* Suggestions */}
      {showSuggestions && (
        <div className="bg-gradient-to-r from-slate-50 to-purple-50 border-x border-slate-200 px-4 py-3">
          <p className="text-xs text-slate-500 font-medium mb-2">💡 Questions suggérées :</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="bg-white hover:bg-purple-50 border border-purple-200 hover:border-purple-400 text-purple-700 text-xs px-3 py-1.5 rounded-full transition-all hover:shadow-sm disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Barre de saisie */}
      <div className="bg-white border border-slate-200 rounded-b-2xl p-4 shadow-lg">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Posez votre question sur la production, les finances, le stock..."
              disabled={loading}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 focus:bg-white disabled:opacity-50 transition-all pr-12"
            />
            {!showSuggestions && (
              <button
                onClick={() => setShowSuggestions(true)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-500 transition"
                title="Voir les suggestions"
              >
                💡
              </button>
            )}
          </div>
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-400 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:shadow-none flex items-center gap-2"
          >
            <span className="hidden sm:inline">{loading ? 'Analyse...' : 'Envoyer'}</span>
            <span>{loading ? '⏳' : '📨'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
