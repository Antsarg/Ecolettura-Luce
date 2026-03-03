import { GoogleGenAI, Type } from "@google/genai";
import { BillData } from "../types";

const parseBillWithGemini = async (base64Data: string, mimeType: string): Promise<BillData> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key non trovata. Assicurati che sia impostata.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Schema definition for strictly typed JSON output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      provider: { type: Type.STRING, description: "Nome del fornitore di energia (es. Enel, A2A, Edison)" },
      issueDate: { type: Type.STRING, description: "Data di emissione della bolletta (formato YYYY-MM-DD)" },
      dueDate: { type: Type.STRING, description: "Data di scadenza del pagamento (formato YYYY-MM-DD)" },
      totalAmount: { type: Type.NUMBER, description: "Importo totale da pagare in Euro" },
      energyTotalAmount: { type: Type.NUMBER, description: "Importo relativo solo alla fornitura elettrica (Totale meno Canone TV se presente)" },
      canoneTv: { type: Type.NUMBER, description: "Importo del Canone RAI/TV se presente (altrimenti 0)" },
      consumptionKwh: { type: Type.NUMBER, description: "Totale consumo fatturato in kWh" },
      previousPeriodKwh: { type: Type.NUMBER, description: "Consumo kWh del periodo precedente per confronto (0 se non trovato)" },
      comparisonLabel: { type: Type.STRING, description: "Etichetta confronto (es. 'Rispetto anno scorso', 'Rispetto bimestre prec.')" },
      periodStart: { type: Type.STRING, description: "Inizio del periodo di fatturazione (YYYY-MM-DD)" },
      periodEnd: { type: Type.STRING, description: "Fine del periodo di fatturazione (YYYY-MM-DD)" },
      costBreakdown: {
        type: Type.ARRAY,
        description: "Ripartizione dei costi (es. Spesa materia energia, Trasporto, Oneri di sistema, Imposte, Iva)",
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            amount: { type: Type.NUMBER }
          }
        }
      },
      monthlyHistory: {
        type: Type.ARRAY,
        description: "Dati storici consumi (Mese/Anno e kWh) se presenti in grafico/tabella (ultimi 12 mesi)",
        items: {
          type: Type.OBJECT,
          properties: {
            month: { type: Type.STRING },
            kwh: { type: Type.NUMBER }
          }
        }
      },
      insights: {
        type: Type.ARRAY,
        description: "3 brevi consigli o osservazioni sul consumo basati sui dati estratti (in italiano)",
        items: { type: Type.STRING }
      }
    },
    required: ["provider", "totalAmount", "energyTotalAmount", "canoneTv", "consumptionKwh", "costBreakdown"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: `Analizza questa bolletta elettrica italiana. 
            Estrai i dati chiave relativi ai costi e ai consumi.
            Separa chiaramente il Canone TV dal totale elettrico.
            Cerca grafici o tabelle per estrarre lo storico dei consumi mensili (se disponibile).
            Cerca dati di confronto con il periodo precedente (anno scorso o bimestre precedente).
            Se alcuni dati specifici non sono chiaramente visibili, usa 0 o array vuoti.
            Assicurati di identificare correttamente la ripartizione dei costi.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Nessuna risposta generata dal modello.");
    }

    return JSON.parse(text) as BillData;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export { parseBillWithGemini };