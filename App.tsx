
import React, { useState, useEffect } from 'react';
import { FormInput, FormSelect } from './components/FormInput';
import { ReportPreview } from './components/ReportPreview';
import { ImageEditor } from './components/ImageEditor';
import { extractBiometryFromDocument } from './services/geminiService';
import { calculateHadlockEFW } from './utils/medicalUtils';
import { ReportData, getInitialData } from './types';
import { 
  Trash2, Camera, FileUp, Loader2, RefreshCw, Calculator, UserPlus, AlertTriangle
} from 'lucide-react';

const DRAFT_KEY = 'ecoreport_mmf_v7_stable_prod';

const App: React.FC = () => {
  const [data, setData] = useState<ReportData>(getInitialData());
  const [isExtracting, setIsExtracting] = useState(false);
  const [editingImg, setEditingImg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'form' | 'biometria' | 'anatomy'>('form');

  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) {
      try { setData(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  }, [data]);

  const handleUpdate = (path: string, value: any) => {
    const keys = path.split('.');
    setData(prev => {
      let next = { ...prev };
      let curr: any = next;
      for (let i = 0; i < keys.length - 1; i++) {
        curr[keys[i]] = { ...curr[keys[i]] };
        curr = curr[keys[i]];
      }
      curr[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const handleReset = () => {
    if (window.confirm("¿CONFIRMA BORRAR TODO EL INFORME? Esta acción limpiará los datos del paciente e imágenes actuales.")) {
      localStorage.removeItem(DRAFT_KEY);
      setData(getInitialData());
      setActiveTab('form');
    }
  };

  const runCalculator = () => {
    const { dbp, cc, ca, lf } = data.ob.biometry;
    const result = calculateHadlockEFW(dbp, cc, ca, lf);
    if (result) {
      handleUpdate('ob.biometry.efw', result);
    } else {
      alert("Por favor ingrese DBP, CC, CA y LF en milímetros para calcular el peso.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const result = await extractBiometryFromDocument(base64, file.type);
        if (result) {
          setData(prev => ({
            ...prev,
            patient: { ...prev.patient, gaWeeks: result.gaWeeks || prev.patient.gaWeeks, gaDays: result.gaDays || prev.patient.gaDays, fppUs: result.fppUs || prev.patient.fppUs },
            ob: { ...prev.ob, fhr: result.fhr || prev.ob.fhr, biometry: { ...prev.ob.biometry, ...(result.biometry || {}) } }
          }));
          setActiveTab('biometria');
        }
      } finally {
        setIsExtracting(false);
        if (e.target) e.target.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const isGine = data.reportType === 'GINECOLOGICO';

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans text-slate-900">
      {editingImg && (
        <ImageEditor 
          imageSrc={editingImg} 
          onSave={(img) => { 
            handleUpdate('images', [...data.images, img]); 
            setEditingImg(null); 
          }} 
          onCancel={() => setEditingImg(null)} 
        />
      )}

      <aside className="w-[420px] bg-white border-r border-slate-200 flex flex-col no-print shadow-xl z-20 overflow-y-auto custom-scroll">
        <div className="p-6 bg-slate-900 text-white flex justify-between items-center sticky top-0 z-30">
          <div>
            <h1 className="text-lg font-black uppercase tracking-tighter">EcoReport MMF</h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em]">Production Build v7.3</p>
          </div>
          <button 
            onClick={handleReset} 
            title="Nuevo Paciente"
            className="p-3 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-2xl transition-all border border-red-500/20 shadow-lg active:scale-90"
          >
            <Trash2 size={20} />
          </button>
        </div>

        <div className="flex border-b bg-slate-50 sticky top-[84px] z-30 shadow-sm">
          <button onClick={() => setActiveTab('form')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'form' ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-400'}`}>Datos</button>
          {!isGine && (
            <>
              <button onClick={() => setActiveTab('biometria')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'biometria' ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-400'}`}>Biometría</button>
              <button onClick={() => setActiveTab('anatomy')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'anatomy' ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-400'}`}>Anatomía</button>
            </>
          )}
        </div>

        <div className="p-6 space-y-8">
          {!isGine && (
            <div className="relative">
              <input type="file" id="ai-upload" hidden onChange={handleFileUpload} accept="application/pdf,image/*" />
              <label htmlFor="ai-upload" className={`flex flex-col items-center justify-center gap-1 w-full py-6 border-2 border-dashed rounded-3xl transition-all cursor-pointer ${isExtracting ? 'bg-blue-50 border-blue-400' : 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-blue-50 shadow-sm group'}`}>
                {isExtracting ? (
                  <><Loader2 className="animate-spin text-blue-500" size={28} /> <span className="text-[10px] font-black text-blue-500 uppercase mt-2">IA en proceso...</span></>
                ) : (
                  <><FileUp size={28} className="text-blue-600 group-hover:scale-110 transition-transform"/> <span className="text-[11px] font-black text-slate-700 uppercase tracking-widest mt-2">Importar del Ecógrafo</span></>
                )}
              </label>
            </div>
          )}

          {activeTab === 'form' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <FormSelect label="Tipo de Estudio" options={['OBSTETRICO_ESTRUCTURAL', 'OBSTETRICO_CRECIMIENTO', 'GINECOLOGICO']} value={data.reportType} onChange={e => handleUpdate('reportType', e.target.value)} />
              <FormInput label="Nombre de la Paciente" value={data.patient.name} onChange={e => handleUpdate('patient.name', e.target.value)} />
              <div className="grid grid-cols-2 gap-4">
                <FormInput label="Identificación" value={data.patient.id} onChange={e => handleUpdate('patient.id', e.target.value)} />
                <FormInput label="Edad" value={data.patient.age} onChange={e => handleUpdate('patient.age', e.target.value)} />
              </div>
              <FormInput label="FPP por Ultrasonido" placeholder="dd/mm/aaaa" value={data.patient.fppUs} onChange={e => handleUpdate('patient.fppUs', e.target.value)} />
            </div>
          )}

          {activeTab === 'biometria' && !isGine && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-2 gap-4 bg-slate-900 p-6 rounded-[2rem] shadow-xl border-4 border-slate-800">
                <FormInput label="Semanas" className="text-white" value={data.patient.gaWeeks} onChange={e => handleUpdate('patient.gaWeeks', e.target.value)} />
                <FormInput label="Días" className="text-white" value={data.patient.gaDays} onChange={e => handleUpdate('patient.gaDays', e.target.value)} />
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Calculator size={14}/> Cálculos Hadlock IV</label>
                  <button onClick={runCalculator} className="text-[10px] font-black text-blue-600 hover:underline px-2 py-1 bg-blue-50 rounded-lg">EJECUTAR WHO</button>
                </div>

                {['dbp', 'cc', 'ca', 'lf'].map(field => (
                  <div key={field} className="flex gap-4 items-center bg-white p-4 border border-slate-200 rounded-2xl shadow-sm hover:border-blue-300 transition-all">
                    <FormInput label={field.toUpperCase()} className="flex-1 mb-0 border-none shadow-none" placeholder="mm" value={(data.ob.biometry as any)[field]} onChange={e => handleUpdate(`ob.biometry.${field}`, e.target.value)} />
                    <FormInput label="PCTL %" className="w-20 mb-0 text-center border-l rounded-none shadow-none" placeholder="%" value={(data.ob.biometry as any)[field+'Pctl']} onChange={e => handleUpdate(`ob.biometry.${field}Pctl`, e.target.value)} />
                  </div>
                ))}
                
                <div className="bg-blue-600 p-6 rounded-[2rem] shadow-xl shadow-blue-200 border-4 border-blue-500 group">
                   <label className="text-[11px] font-black text-white/70 uppercase mb-2 block tracking-widest">Peso Fetal Estimado (EFW)</label>
                   <div className="flex gap-4 items-center">
                     <input type="text" className="flex-1 bg-transparent font-black text-white text-3xl outline-none" value={data.ob.biometry.efw} onChange={e => handleUpdate('ob.biometry.efw', e.target.value)} placeholder="0" />
                     <span className="text-white/50 font-black text-xl uppercase italic">Gramos</span>
                   </div>
                </div>
              </div>

              {/* SECCIÓN KAGAN SOFT MARKERS */}
              <div className="pt-8 border-t-2 border-slate-100 space-y-6">
                <div className="flex items-center gap-2 mb-4">
                   <AlertTriangle size={20} className="text-amber-500" />
                   <h3 className="text-[12px] font-black text-slate-800 uppercase tracking-[0.2em]">Marcadores de Riesgo</h3>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-slate-50 p-5 rounded-2xl border-2 border-slate-200">
                    <FormInput label="Pliegue Nucal (MM)" placeholder="Medida axial" value={data.ob.markers.nuchalFoldMm} onChange={e => handleUpdate('ob.markers.nuchalFoldMm', e.target.value)} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormSelect label="Foco Cardíaco" options={['Normal', 'Presente']} value={data.ob.markers.icef} onChange={e => handleUpdate('ob.markers.icef', e.target.value)} />
                    <FormSelect label="Ventriculomegalia" options={['Normal', 'Presente']} value={data.ob.markers.ventriculomegaly} onChange={e => handleUpdate('ob.markers.ventriculomegaly', e.target.value)} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormSelect label="Hueso Nasal" options={['Presente', 'Ausente/Hipoplásico']} value={data.ob.markers.nasalBone} onChange={e => handleUpdate('ob.markers.nasalBone', e.target.value)} />
                    <FormSelect label="ARSA" options={['Normal', 'Presente']} value={data.ob.markers.arsa} onChange={e => handleUpdate('ob.markers.arsa', e.target.value)} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormSelect label="Intestino" options={['Normal', 'Presente']} value={data.ob.markers.echogenicBowel} onChange={e => handleUpdate('ob.markers.echogenicBowel', e.target.value)} />
                    <FormSelect label="Riñones" options={['Normal', 'Presente']} value={data.ob.markers.hydronephrosis} onChange={e => handleUpdate('ob.markers.hydronephrosis', e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="border-t-2 pt-8 space-y-6">
                <FormInput label="Frecuencia Cardíaca (LPM)" value={data.ob.fhr} onChange={e => handleUpdate('ob.fhr', e.target.value)} />
                <FormInput label="Líquido Amniótico" value={data.ob.liquor} onChange={e => handleUpdate('ob.liquor', e.target.value)} />
                <FormInput label="Localización Placenta" value={data.ob.placenta.loc} onChange={e => handleUpdate('ob.placenta.loc', e.target.value)} />
              </div>
            </div>
          )}

          {activeTab === 'anatomy' && !isGine && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {Object.keys(data.ob.structural.anatomy).map((key) => (
                <div key={key} className="bg-white p-6 rounded-2xl border-2 border-slate-100 shadow-sm">
                  <label className="text-[11px] font-black text-slate-400 uppercase mb-3 block tracking-widest">
                    {key.replace('skull','SNC / Cráneo').replace('face','Rostro').replace('heart','Corazón / Tórax').replace('abdomen','Abdomen').replace('spine','Columna').replace('kidneys','Riñones').replace('limbs','Extremidades')}
                  </label>
                  <textarea 
                    value={(data.ob.structural.anatomy as any)[key]} 
                    onChange={e => handleUpdate(`ob.structural.anatomy.${key}`, e.target.value)} 
                    className="w-full text-sm p-4 bg-slate-50 border border-slate-200 rounded-xl min-h-[80px] outline-none italic transition-all focus:border-blue-400 focus:bg-white"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="pt-10 border-t-2 space-y-6 pb-24">
            <h3 className="text-[12px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2"><Camera size={18} className="text-blue-500"/> Capturas Fotográficas</h3>
            <div className="grid grid-cols-4 gap-3">
              <label className="aspect-square bg-slate-50 border-4 border-dashed border-slate-200 rounded-3xl flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group">
                <input type="file" hidden accept="image/*" multiple onChange={e => {
                  const files = Array.from(e.target.files || []) as File[];
                  files.forEach(file => {
                    const reader = new FileReader();
                    reader.onload = () => setEditingImg(reader.result as string);
                    reader.readAsDataURL(file);
                  });
                }} />
                <Camera size={32} className="text-slate-300 group-hover:scale-110 transition-transform"/>
              </label>
              {data.images.map((img, i) => (
                <div key={i} className="aspect-square rounded-3xl border-2 border-slate-200 overflow-hidden relative group shadow-sm">
                  <img src={img} className="w-full h-full object-cover" />
                  <button onClick={() => handleUpdate('images', data.images.filter((_, idx) => idx !== i))} className="absolute inset-0 bg-red-600/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                    <Trash2 size={24}/>
                  </button>
                </div>
              ))}
            </div>
            
            <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 mt-6">
              <label className="text-[12px] font-black text-slate-800 uppercase mb-3 block tracking-widest">Recomendaciones Finales</label>
              <textarea 
                value={data.recommendations} 
                onChange={e => handleUpdate('recommendations', e.target.value)} 
                className="w-full text-sm p-5 bg-white border border-slate-200 rounded-2xl min-h-[120px] shadow-sm outline-none focus:border-blue-400"
                placeholder="Escriba aquí las sugerencias médicas..."
              />
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-12 overflow-y-auto bg-slate-800 flex justify-center custom-scroll">
        <ReportPreview data={data} />
      </main>
    </div>
  );
};

export default App;
