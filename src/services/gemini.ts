import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => {
  const key = process.env.GEMINI_API_KEY;
  return new GoogleGenAI({ apiKey: key || "" });
};

export interface ScannedItem {
  id: string;
  name: string;
  displayedPrice: number;
  actualPrice: number;
  timestamp: number;
}

export async function analyzeItemImage(base64Image: string): Promise<Partial<ScannedItem> | null> {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: `Vous êtes un expert en reconnaissance de produits (FMCG) et lecture de prix pour le marché FRANÇAIS.
            Identifiez la MARQUE et le NOM DU PRODUIT.
            Trouvez le PRIX UNITAIRE.
            Répondez en JSON: { "name": "Marque + Nom", "displayedPrice": 0.00, "actualPrice": 0.00 }`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            displayedPrice: { type: Type.NUMBER },
            actualPrice: { type: Type.NUMBER },
          },
          required: ["name", "displayedPrice", "actualPrice"],
        },
      },
    });

    const text = response.text;
    if (!text) return null;
    const result = JSON.parse(text);
    return {
      ...result,
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now()
    };
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return null;
  }
}
