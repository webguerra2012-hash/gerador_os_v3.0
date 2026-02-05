
import { GoogleGenAI, Type } from "@google/genai";
import { ServiceOrder, TollInfo, GroundingLink } from "../types";

const osSchema = {
  type: Type.OBJECT,
  properties: {
    orderNumber: { type: Type.STRING },
    date: { type: Type.STRING },
    clientName: { type: Type.STRING },
    clientPhone: { type: Type.STRING, description: "Número de telefone ou WhatsApp extraído do texto, preferencialmente com DDD" },
    pickupAddress: { type: Type.STRING },
    deliveryAddress: { type: Type.STRING },
    serviceDate: { type: Type.STRING, description: "A data programada para o frete no formato YYYY-MM-DD" },
    serviceTime: { type: Type.STRING, description: "A hora programada no formato HH:mm" },
    combinedValue: { type: Type.NUMBER },
    paymentMethod: { type: Type.STRING },
    notes: { type: Type.STRING },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          quantity: { type: Type.NUMBER },
          unit: { type: Type.STRING }
        },
        required: ["description", "quantity", "unit"]
      }
    }
  }
};

const getCleanApiKey = () => {
  const key = process.env.API_KEY;
  if (!key) return null;
  const cleanKey = key.trim();
  if (cleanKey === 'undefined' || cleanKey === 'null' || cleanKey.length < 5) return null;
  return cleanKey;
};

export async function parseTextToOS(text: string): Promise<Partial<ServiceOrder>> {
  const apiKey = getCleanApiKey();
  if (!apiKey) throw new Error("API_KEY_MISSING");

  const ai = new GoogleGenAI({ apiKey });
  const today = new Date().toISOString().split('T')[0];
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analise este pedido de frete e extraia as informações estruturadas: "${text}"`,
      config: {
        systemInstruction: `Você é um especialista em logística de mudanças e transporte.
        HOJE É: ${today}.
        
        REGRAS CRÍTICAS DE EXTRAÇÃO:
        1. TELEFONE (PRIORIDADE MÁXIMA): Vasculhe o texto por sequências numéricas de 8 a 11 dígitos. Identifique DDDs (ex: 21, 11). Extraia como 'clientPhone'. 
           Exemplo: "21988887777", "98888-7777", "(21) 988887777" devem ser todos detectados e limpos (apenas números).
        2. VEÍCULOS: Se encontrar termos como "HR", "VUC", "3/4", "Truck", "Toco", "Baú" ou "Caminhão", adicione como a primeira linha do campo "notes".
        3. DATAS RELATIVAS: Se o texto disser "amanhã", calcule a data baseada em ${today}. Se não houver data clara, deixe "serviceDate" vazio.
        4. VALORES: Se houver preço, retorne apenas o número em "combinedValue".
        5. ITENS: Tente listar os móveis ou volumes na lista de items.
        
        Retorne APENAS o JSON conforme o schema.`,
        responseMimeType: "application/json",
        responseSchema: osSchema,
      }
    });
    
    return JSON.parse(response.text || '{}');
  } catch (error: any) {
    console.error("AI Parser Error:", error);
    throw error;
  }
}

export async function enrichRouteData(
  pickup: string, 
  delivery: string, 
  coords?: { latitude: number, longitude: number }
): Promise<{ distanceKm: number, tolls: TollInfo[], groundingLinks: GroundingLink[] }> {
  const apiKey = getCleanApiKey();
  if (!apiKey) throw new Error("API_KEY_MISSING");

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite-latest',
      contents: `Qual a distância rodoviária exata entre ${pickup} e ${delivery}? Informe o valor em KM.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: coords ? { latitude: coords.latitude, longitude: coords.longitude } : { latitude: -22.9068, longitude: -43.1729 }
          }
        }
      }
    });

    let fullText = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.text) fullText += part.text + " ";
      }
    }

    let distanceKm = 0;
    const match = fullText.match(/([\d.,]+)\s*km/i);
    if (match) distanceKm = parseFloat(match[1].replace(',', '.'));

    const groundingLinks: GroundingLink[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.maps) {
          groundingLinks.push({ title: chunk.maps.title || "Maps", uri: chunk.maps.uri });
        }
      });
    }

    return { distanceKm, tolls: [], groundingLinks };
  } catch (error: any) {
    console.error("Route AI Error:", error);
    throw error;
  }
}
