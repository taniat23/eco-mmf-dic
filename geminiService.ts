
import { GoogleGenAI } from "@google/genai";
import { ReportData } from "./types";

export const generateConclusion = async (data: ReportData): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const isEstructural = data.reportType === 'OBSTETRICO_ESTRUCTURAL';

  const systemInstruction = `ERES UN ESPECIALISTA EN MEDICINA MATERNO FETAL (MMF) DE CLASE MUNDIAL.
       TU MISIÓN ES REALIZAR UNA AUDITORÍA DE LOS HALLAZGOS ANATÓMICOS.
       
       REGLAS CRÍTICAS:
       1. Si detectas anomalías de crecimiento o peso bajo, SIEMPRE indica en recomendaciones: "Referir para Doppler fetal".
       2. La recomendación estándar es "Ecografía a las 35 semanas" si todo es normal.
       3. Valida la integridad de SNC, Corazón, Abdomen y Riñones.
       4. Sé conciso y profesional, lenguaje técnico de Dra. Tania Herrera.
       5. Indica claramente si el estudio es morfológicamente normal para la edad gestacional.`;

  // Fix line 23: Change weightGrams to biometry.efw as defined in types.ts
  // Fix lines 32-33: Remove structural.markers access as it does not exist in the ReportData interface
  const prompt = `
    DATOS DEL ESTUDIO:
    Tipo: ${data.reportType}
    EG: ${data.patient.gaWeeks} semanas + ${data.patient.gaDays} días.
    FCF: ${data.ob.fhr} lpm. Peso: ${data.ob.biometry.efw}g.
    
    HALLAZGOS REGISTRADOS:
    - SNC: ${data.ob.structural.anatomy.skull}
    - Corazón: ${data.ob.structural.anatomy.heart}
    - Abdomen: ${data.ob.structural.anatomy.abdomen}
    - Columna/Extremidades: ${data.ob.structural.anatomy.spine}
    
    MARCADORES:
    - Liquido: ${data.ob.liquor}
    
    Genera una conclusión diagnóstica y verifica si requiere Doppler o control rutinario a las 35 semanas.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.1,
      }
    });

    return response.text || "Estudio evaluado. Sin hallazgos mayores.";
  } catch (error) {
    console.error("MMF Audit Error:", error);
    return "ERROR DE COMUNICACIÓN CON EL SERVIDOR MMF.";
  }
};
