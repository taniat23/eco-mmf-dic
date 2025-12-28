
/**
 * Calcula el Peso Fetal Estimado (EFW) usando la fórmula de Hadlock IV (EFW3):
 * log10(BW) = 1.3596 + 0.00061(BPD)(AC) + 0.0424(AC) + 0.0174(FL) + 0.00641(HC) - 0.00338(AC)(FL)
 * BW en gramos, medidas de entrada en milímetros (se convierten a cm internamente).
 */
export const calculateHadlockEFW = (dbpMm: string, ccMm: string, caMm: string, lfMm: string): string => {
  const BPD = parseFloat(dbpMm) / 10;
  const HC = parseFloat(ccMm) / 10;
  const AC = parseFloat(caMm) / 10;
  const FL = parseFloat(lfMm) / 10;

  if (isNaN(BPD) || isNaN(HC) || isNaN(AC) || isNaN(FL) || BPD <= 0 || HC <= 0 || AC <= 0 || FL <= 0) return '';

  try {
    const log10BW = 1.3596 + (0.00061 * BPD * AC) + (0.0424 * AC) + (0.0174 * FL) + (0.00641 * HC) - (0.00338 * AC * FL);
    const weight = Math.pow(10, log10BW);
    return Math.round(weight).toString();
  } catch (e) {
    console.error("Error en cálculo Hadlock:", e);
    return '';
  }
};

/**
 * Convierte gramos a formato familiar de Libras y Onzas
 */
export const gramsToLbsOz = (grams: string) => {
  const g = parseFloat(grams);
  if (isNaN(g)) return '';
  const totalOz = g / 28.3495;
  const lbs = Math.floor(totalOz / 16);
  const oz = Math.round(totalOz % 16);
  return `${lbs} lb ${oz} oz`;
};

/**
 * Datos de referencia para curvas de crecimiento fetal (EFW vs GA)
 * Basado en estándares de la WHO / Hadlock.
 * Semanas: 14 a 40
 */
export const growthData = [
  { week: 14, p10: 75, p50: 95, p90: 120 },
  { week: 16, p10: 125, p50: 160, p90: 200 },
  { week: 18, p10: 200, p50: 250, p90: 310 },
  { week: 20, p10: 300, p50: 360, p90: 450 },
  { week: 22, p10: 430, p50: 510, p90: 620 },
  { week: 24, p10: 590, p50: 710, p90: 850 },
  { week: 26, p10: 800, p50: 960, p90: 1150 },
  { week: 28, p10: 1050, p50: 1260, p90: 1520 },
  { week: 30, p10: 1350, p50: 1620, p90: 1950 },
  { week: 32, p10: 1700, p50: 2040, p90: 2450 },
  { week: 34, p10: 2100, p50: 2520, p90: 3050 },
  { week: 36, p10: 2550, p50: 3050, p90: 3650 },
  { week: 38, p10: 3000, p50: 3580, p90: 4200 },
  { week: 40, p10: 3450, p50: 4100, p90: 4750 }
];
