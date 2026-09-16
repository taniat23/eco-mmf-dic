
import React from 'react';
import { ReportData } from './types';
import { Instagram, Phone, Download, AlertCircle, Calendar, User } from 'lucide-react';

const WhatsAppIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="inline-block">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export const ReportPreview: React.FC<{ data: ReportData }> = ({ data }) => {
  const isGine = data.reportType === 'GINECOLOGICO';
  
  const getWeightText = (grams: string) => {
    if (!grams) return '---';
    const g = parseFloat(grams);
    if (isNaN(g)) return '---';
    const lbs = Math.floor(g / 453.59);
    const oz = Math.round((g / 453.59 - lbs) * 16);
    return `${g}g (${lbs} lb + ${oz} onzas)`;
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('report-container');
    if (!element) return;
    // @ts-ignore
    const opt = {
      margin: 0,
      filename: `EcoReport_${data.patient.name || 'Estudio'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 3, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    // @ts-ignore
    window.html2pdf().set(opt).from(element).save();
  };

  const Header = () => (
    <header className="text-center mb-6 border-b-2 border-slate-900 pb-4">
      <h1 className="text-xl font-black text-slate-800 uppercase tracking-[0.2em] mb-1">
        {isGine ? 'ECOGRAFÍA GINECOLÓGICA VAGINAL' : (data.reportType === 'OBSTETRICO_ESTRUCTURAL' ? 'ECOGRAFÍA ESTRUCTURAL FETAL' : 'ECOGRAFÍA OBSTÉTRICA DE CRECIMIENTO')}
      </h1>
      <p className="text-[12px] font-black text-slate-700 leading-tight uppercase tracking-widest">{data.clinic.name}</p>
      <p className="text-[12px] font-black text-medical-900 uppercase tracking-tighter">{data.clinic.doctor}</p>
      <p className="text-[9px] text-slate-500 uppercase tracking-[0.2em] italic font-bold">{data.clinic.specialty}</p>
      <div className="flex justify-center items-center gap-4 mt-2 text-[9px] text-slate-600 font-bold uppercase">
        <span className="flex items-center gap-1"><Phone size={10} className="text-medical-600"/> 2048418</span>
        <span className="flex items-center gap-1 text-green-600"><WhatsAppIcon size={10}/> 64309337</span>
        <span className="flex items-center gap-1 text-pink-600"><Instagram size={10}/> @doctorataniaherrera</span>
      </div>
    </header>
  );

  return (
    <div id="report-container" className="bg-slate-200 p-0">
      
      {/* BOTÓN DESCARGA (no-print) */}
      <div className="fixed top-4 left-4 no-print z-[100]">
        <button onClick={handleDownloadPDF} className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-black shadow-2xl active:scale-95 transition-all">
          <Download size={14} /> Descargar Reporte Completo
        </button>
      </div>

      {/* PÁGINA 1: BIOMETRÍA Y DATOS */}
      <div className="report-page bg-white shadow-2xl mx-auto text-black font-report p-[15mm_20mm] mb-4" style={{ width: '210mm', minHeight: '297mm', boxSizing: 'border-box' }}>
        <Header />
        
        <section className="grid grid-cols-2 gap-x-12 text-[12px] mb-6 border-b border-slate-100 pb-3">
          <div className="space-y-1">
            <p className="flex items-center gap-2"><strong>Paciente:</strong> <span className="uppercase font-black text-[13px]">{data.patient.name || '---'}</span></p>
            <p><strong>Cédula:</strong> {data.patient.id || '---'}</p>
            <p><strong>Edad:</strong> {data.patient.age || '---'} años</p>
          </div>
          <div className="space-y-1 text-right">
            <p><strong>Fecha:</strong> {new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
            <p><strong>Médico:</strong> {data.clinic.doctor}</p>
          </div>
        </section>

        {!isGine ? (
          <>
            <section className="mb-6">
              <div className="flex items-center gap-2 mb-3 border-l-4 border-medical-600 pl-3">
                <Calendar size={14} className="text-medical-600"/>
                <h2 className="text-[12px] font-black uppercase tracking-widest">Vitalidad y Crecimiento</h2>
              </div>
              <div className="grid grid-cols-3 gap-4 text-[12px] bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6">
                <div>
                  <p className="text-slate-500 uppercase text-[9px] font-bold">EG Fetometría</p>
                  <p className="font-black text-medical-900 text-[14px]">{data.patient.gaWeeks || '--'}w + {data.patient.gaDays || '0'}d</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase text-[9px] font-bold">Frecuencia Cardíaca</p>
                  <p className="font-black text-[14px]">{data.ob.fhr || '---'} lpm</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase text-[9px] font-bold">Peso Estimado</p>
                  <p className="font-black text-[14px]">{getWeightText(data.ob.weightGrams)}</p>
                </div>
              </div>

              {/* TABLA DE BIOMETRÍA DETALLADA */}
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Auditoría de Medidas (mm)</h3>
              <table className="w-full text-[11px] border-collapse mb-6">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase text-[9px]">
                    <th className="p-2 text-left border border-slate-200">Parámetro</th>
                    <th className="p-2 text-center border border-slate-200">Medida</th>
                    <th className="p-2 text-center border border-slate-200">Percentil</th>
                    <th className="p-2 text-left border border-slate-200">Evaluación</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'DBP (Diám. Biparietal)', val: data.ob.biometry.dbp, pctl: data.ob.biometry.dbpPctl },
                    { label: 'CC (Circ. Cefálica)', val: data.ob.biometry.cc, pctl: data.ob.biometry.ccPctl },
                    { label: 'CA (Circ. Abdominal)', val: data.ob.biometry.ca, pctl: data.ob.biometry.caPctl },
                    { label: 'LF (Longitud Fémur)', val: data.ob.biometry.lf, pctl: data.ob.biometry.lfPctl },
                    { label: 'EFW (Peso Fetal)', val: data.ob.biometry.efw, pctl: data.ob.biometry.efwPctl },
                  ].map((row, i) => (
                    <tr key={i}>
                      <td className="p-2 border border-slate-200 font-bold">{row.label}</td>
                      <td className="p-2 border border-slate-200 text-center">{row.val || '---'} mm</td>
                      <td className="p-2 border border-slate-200 text-center font-black">{row.pctl || '--'}%</td>
                      <td className="p-2 border border-slate-200 text-slate-500 italic">Normal para EG</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="grid grid-cols-2 gap-8 text-[12px]">
                <div className="space-y-2">
                  <p><strong>Placenta:</strong> {data.ob.placenta.loc} / Grado {data.ob.placenta.grade}</p>
                  <p><strong>Cordón:</strong> {data.ob.placenta.umbilical}</p>
                </div>
                <div className="space-y-2">
                  <p><strong>Líquido Amniótico:</strong> {data.ob.liquor}</p>
                  <p><strong>Movimientos Fetales:</strong> Presentes / Normales</p>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="space-y-4 text-[13px]">
             <h2 className="text-sm font-black uppercase text-medical-900 border-b pb-1">Evaluación Uterina y Anexial</h2>
             <p><strong>Útero:</strong> En {data.gine.uterus.position}, de ecoestructura {data.gine.uterus.myometrium || 'homogénea'}.</p>
             <p><strong>Dimensiones:</strong> {data.gine.uterus.l} x {data.gine.uterus.h} x {data.gine.uterus.w} mm. <strong>Volumen:</strong> {data.gine.uterus.vol} cc.</p>
             <p><strong>Endometrio:</strong> {data.gine.uterus.endometrium} mm de espesor.</p>
             <p><strong>Ovarios:</strong> Normales bilateralmente sin evidencia de masas.</p>
             <p><strong>Douglas:</strong> {data.gine.douglas || 'Sin líquido libre'}.</p>
          </section>
        )}
      </div>

      {/* PÁGINA 2: ANATOMÍA, CONCLUSIONES E IMÁGENES */}
      <div className="report-page bg-white shadow-2xl mx-auto text-black font-report p-[15mm_20mm]" style={{ width: '210mm', minHeight: '297mm', boxSizing: 'border-box', breakBefore: 'page' }}>
        <Header />

        {!isGine && (
          <section className="mb-6 space-y-3 text-[12px] leading-relaxed">
            <h2 className="text-sm font-black uppercase border-b-2 border-medical-900 inline-block text-medical-900 mb-2">Anatomía Fetal Detallada</h2>
            {data.ob.structural.anatomy.skull && <p><strong>SNC / Cráneo:</strong> {data.ob.structural.anatomy.skull}</p>}
            {data.ob.structural.anatomy.heart && <p><strong>Corazón / Tórax:</strong> {data.ob.structural.anatomy.heart}</p>}
            {data.ob.structural.anatomy.abdomen && <p><strong>Abdomen / Riñones:</strong> {data.ob.structural.anatomy.abdomen}</p>}
            {data.ob.structural.anatomy.spine && <p><strong>Columna / Extremidades:</strong> {data.ob.structural.anatomy.spine}</p>}
          </section>
        )}

        <section className="mt-8 pt-4 border-t-2 border-slate-100">
          <h3 className="font-black text-sm uppercase mb-2 text-slate-900">Diagnóstico Final y Conclusiones:</h3>
          <div className="p-5 bg-medical-50/20 rounded-xl border border-medical-100 italic text-[14px] whitespace-pre-wrap mb-4 leading-relaxed text-slate-800 min-h-[120px]">
            {data.conclusion || 'Análisis de integridad fetal pendiente...'}
          </div>
          <div className="flex items-start gap-2 bg-slate-50 p-3 rounded-lg">
             <AlertCircle size={14} className="text-medical-600 shrink-0 mt-1"/>
             <p className="text-[12px]"><strong>Recomendación:</strong> <span className="text-medical-700 font-bold">{data.recommendations}</span></p>
          </div>
        </section>

        {/* NOTA MÉDICA */}
        <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-lg">
          <p className="text-[9px] text-slate-500 leading-tight italic text-justify">
            <strong className="text-slate-700">NOTA LEGAL:</strong> La ecografía estructural debe ser realizada por personal entrenado. La sensibilidad para detectar anomalías depende de factores como la posición fetal, IMC materno y ventana sónica. Un estudio normal NO garantiza la ausencia de anomalías genéticas o cromosómicas.
          </p>
        </div>

        <footer className="mt-12 flex flex-col items-center text-center">
          <div className="w-56 border-t border-slate-900 mb-1"></div>
          <p className="text-[13px] font-black uppercase text-medical-900">{data.clinic.doctor}</p>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest italic">{data.clinic.specialty}</p>
        </footer>

        {/* IMÁGENES AL FINAL DE LA SEGUNDA PÁGINA O EN UNA TERCERA SI SON MUCHAS */}
        {data.images.length > 0 && (
          <section className="mt-10 pt-10 border-t border-dashed">
            <h4 className="text-[10px] font-black uppercase text-slate-400 mb-4 tracking-[0.4em] text-center">Evidencia Gráfica del Estudio</h4>
            <div className="grid grid-cols-2 gap-4">
              {data.images.slice(0, 4).map((img, i) => (
                <div key={i} className="border-4 border-slate-50 rounded-xl overflow-hidden shadow-md aspect-[4/3] bg-black">
                  <img src={img} className="w-full h-full object-contain" alt="Eco" />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
