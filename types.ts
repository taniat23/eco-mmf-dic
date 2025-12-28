
export type ReportType = 'OBSTETRICO_ESTRUCTURAL' | 'OBSTETRICO_CRECIMIENTO' | 'GINECOLOGICO';

export interface VolumeDims {
  l: string;
  h: string;
  w: string;
  vol: number;
}

export interface SoftMarkers {
  icef: 'Normal' | 'Presente';
  ventriculomegaly: 'Normal' | 'Presente';
  nuchalFoldMm: string;
  echogenicBowel: 'Normal' | 'Presente';
  hydronephrosis: 'Normal' | 'Presente';
  shortHumerus: 'Normal' | 'Hallazgo';
  shortFemur: 'Normal' | 'Hallazgo';
  arsa: 'Normal' | 'Presente';
  nasalBone: 'Presente' | 'Ausente/Hipoplásico';
}

export interface ReportData {
  id: string;
  reportType: ReportType;
  date: string;
  appVersion: string;
  patient: {
    name: string;
    id: string;
    age: string;
    fum: string;
    gaWeeks: string;
    gaDays: string;
    fppLmp: string;
    fppUs: string;
  };
  clinic: {
    name: string;
    doctor: string;
    specialty: string;
    contact: string;
  };
  gine: {
    uterus: VolumeDims & { position: string; endometrium: string; myometrium: string };
    rightOvary: VolumeDims;
    leftOvary: VolumeDims;
    douglas: string;
  };
  ob: {
    fhr: string;
    biometry: { 
      dbp: string; dbpPctl: string;
      cc: string; ccPctl: string;
      ca: string; caPctl: string;
      lf: string; lfPctl: string;
      efw: string; efwPctl: string;
    };
    placenta: { loc: string; grade: string; umbilical: string };
    liquor: string;
    markers: SoftMarkers;
    structural: {
      anatomy: {
        skull: string;
        face: string;
        heart: string;
        abdomen: string;
        spine: string;
        kidneys: string;
        limbs: string;
      };
    };
  };
  images: string[];
  conclusion: string;
  recommendations: string;
}

export const getInitialData = (): ReportData => ({
  id: crypto.randomUUID(),
  reportType: 'OBSTETRICO_ESTRUCTURAL',
  date: new Date().toLocaleDateString('es-ES'),
  appVersion: '7.2.0',
  patient: { name: '', id: '', age: '', fum: '', gaWeeks: '', gaDays: '', fppLmp: '', fppUs: '' },
  clinic: {
    name: 'Consultorios Punta Pacifica',
    doctor: 'Dra. Tania T. Herrera R.',
    specialty: 'Ginecología y Obstetricia - Medicina Materno Fetal',
    contact: '64309337'
  },
  gine: {
    uterus: { l: '', h: '', w: '', vol: 0, position: 'Anteversión', endometrium: '', myometrium: 'Homogéneo' },
    rightOvary: { l: '', h: '', w: '', vol: 0 },
    leftOvary: { l: '', h: '', w: '', vol: 0 },
    douglas: 'Sin líquido libre'
  },
  ob: {
    fhr: '',
    biometry: { 
      dbp: '', dbpPctl: '',
      cc: '', ccPctl: '',
      ca: '', caPctl: '',
      lf: '', lfPctl: '',
      efw: '', efwPctl: ''
    },
    placenta: { loc: 'Normoinserta', grade: 'I', umbilical: '3 vasos' },
    liquor: 'Normal',
    markers: {
      icef: 'Normal',
      ventriculomegaly: 'Normal',
      nuchalFoldMm: '',
      echogenicBowel: 'Normal',
      hydronephrosis: 'Normal',
      shortHumerus: 'Normal',
      shortFemur: 'Normal',
      arsa: 'Normal',
      nasalBone: 'Presente'
    },
    structural: {
      anatomy: {
        skull: '',
        face: '',
        heart: '',
        abdomen: '',
        spine: '',
        kidneys: '',
        limbs: ''
      }
    }
  },
  images: [],
  conclusion: '',
  recommendations: ''
});
