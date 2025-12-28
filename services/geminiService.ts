
import { GoogleGenAI, Type } from "@google/genai";

interface ExtractionResult {
  gaWeeks?: string;
  gaDays?: string;
  fhr?: string;
  fppUs?: string;
  biometry?: {
    dbp: string; dbpPctl: string;
    cc: string; ccPctl: string;
    ca: string; caPctl: string;
    lf: string; lfPctl: string;
    efw: string; efwPctl: string;
  };
}

/**
 * Extrae datos de un reporte de ultrasonido (PDF o Imagen).
 * Se utiliza Gemini 3 Flash para una extracción inmediata.
 */
export const extractBiometryFromDocument = async (base64File: string, mimeType: string): Promise<ExtractionResult | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const model = 'gemini-3-flash-preview';
  
  const prompt = `ACTÚA COMO UN EXPERTO EN OCR MÉDICO MMF.
    Analiza este documento y extrae:
    1. GA (EG): Semanas y días.
    2. FPP/EDD por Ultrasonido (Fecha).
    3. FCF (lpm).
    4. Biometría (DBP, CC, CA, LF, EFW) y sus percentiles correspondientes.
    
    RESPONDE SOLO EN JSON.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{
        parts: [
          { text: prompt },
          { inlineData: { data: base64File.split(',')[1], mimeType } }
        ]
      }],
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            gaWeeks: { type: Type.STRING },
            gaDays: { type: Type.STRING },
            fhr: { type: Type.STRING },
            fppUs: { type: Type.STRING },
            biometry: {
              type: Type.OBJECT,
              properties: {
                dbp: { type: Type.STRING }, dbpPctl: { type: Type.STRING },
                cc: { type: Type.STRING }, ccPctl: { type: Type.STRING },
                ca: { type: Type.STRING }, caPctl: { type: Type.STRING },
                lf: { type: Type.STRING }, lfPctl: { type: Type.STRING },
                efw: { type: Type.STRING }, efwPctl: { type: Type.STRING },
              }
            }
          }
        }
      }
    });

    const text = response.text;
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error("Error en extracción:", error);
    return null;
  }
};
