const API_KEY = "AIzaSyAB3ZaeUKr4CSy8pEOQFpuPSqeM7V0oWqE";

// Modèles Google Gemini disponibles (du plus puissant au plus léger)
const MODELS = [
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-flash-8b",
];

export async function askAI(prompt: string, contextData: string): Promise<string> {
  let lastError = "";

  for (const model of MODELS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;

      const systemPrompt = `Tu es un expert-comptable et analyste financier spécialisé dans la gestion d'entreprise artisanale de production de chips en Afrique.

Tu dois:
- Analyser les données financières, de production, de stock et de dettes des clients
- Donner des conseils pratiques et concrets
- Répondre en français de manière claire et structurée
- Utiliser des emojis pour rendre tes réponses lisibles
- Être bref mais précis (pas plus de 300 mots)
- Toujours baser tes réponses sur les données réelles fournies
- Prix d'une balle de chips = 25 000 FCFA

Voici les données actuelles de l'entreprise:
${contextData}`;

      const response = await fetch(url, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${systemPrompt}\n\n--- Question de l'utilisateur ---\n${prompt}`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
            topP: 0.95,
            topK: 40,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_NONE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_NONE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_NONE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_NONE"
            }
          ]
        })
      });

      clearTimeout(timeout);

      if (response.status === 400) {
        const errorData = await response.json().catch(() => ({}));
        lastError = `Modèle ${model}: ${errorData?.error?.message || 'Requête invalide'}`;
        console.warn(lastError);
        continue;
      }

      if (response.status === 403) {
        lastError = "Clé API Google non autorisée. Vérifiez que l'API Generative Language est activée dans Google Cloud Console.";
        break;
      }

      if (response.status === 429) {
        lastError = `Limite de requêtes atteinte pour ${model}. Attendez un moment.`;
        continue;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        lastError = `Modèle ${model}: ${response.status} - ${errorData?.error?.message || response.statusText}`;
        console.warn(lastError);
        continue;
      }

      const data = await response.json();

      // Extraire le texte de la réponse Gemini
      if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        return data.candidates[0].content.parts[0].text;
      }

      // Vérifier si la réponse a été bloquée
      if (data?.candidates?.[0]?.finishReason === "SAFETY") {
        lastError = `Réponse bloquée par les filtres de sécurité Google pour ${model}.`;
        continue;
      }

      if (data?.promptFeedback?.blockReason) {
        lastError = `Prompt bloqué: ${data.promptFeedback.blockReason}`;
        continue;
      }

      lastError = `Modèle ${model}: Réponse vide ou format inattendu`;
      continue;

    } catch (err: any) {
      if (err.name === 'AbortError') {
        lastError = `Modèle ${model}: Délai d'attente dépassé (30s)`;
      } else {
        lastError = `Modèle ${model}: ${err.message || 'Erreur réseau'}`;
      }
      console.warn(lastError);
      continue;
    }
  }

  // Si aucun modèle n'a fonctionné
  return `⚠️ Impossible d'obtenir une réponse de l'IA.\nDernière erreur: ${lastError}\n\nVérifiez votre connexion internet ou réessayez dans quelques instants.`;
}
