
import { GoogleGenAI, Type } from "@google/genai";
import { Product, Sale, Customer } from "../types.ts";

export const getBusinessInsights = async (products: Product[], sales: Sale[], customers: Customer[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analizza i seguenti dati aziendali e fornisci un breve riassunto strategico in Italiano:
    Prodotti: ${JSON.stringify(products.slice(0, 15))}
    Vendite: ${JSON.stringify(sales.slice(0, 15))}
    Clienti: ${JSON.stringify(customers.slice(0, 15))}

    Rispondi in formato JSON con questi campi:
    - analysis: Un paragrafo che riassume l'andamento generale.
    - suggestions: Una lista di 3 consigli pratici per migliorare il business.
    - risks: Eventuali rischi rilevati (es. stock basso).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            risks: { type: Type.STRING }
          },
          required: ["analysis", "suggestions", "risks"]
        }
      }
    });

    const text = response.text;
    return text ? JSON.parse(text) : {};
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      analysis: "Impossibile generare l'analisi AI in questo momento. Verifica la tua connessione e la configurazione della chiave API.",
      suggestions: [
        "Monitora manualmente lo stock degli articoli sotto scorta",
        "Verifica l'andamento delle vendite dell'ultima settimana",
        "Pianifica una revisione dei contatti clienti più attivi"
      ],
      risks: "Analisi dei rischi non disponibile."
    };
  }
};
