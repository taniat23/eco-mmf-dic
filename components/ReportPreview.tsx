
import React from 'react';
import { ReportData } from '../types';
import { Instagram, Phone, Download, Calendar, CheckCircle, MapPin, AlertCircle, TrendingUp } from 'lucide-react';
import { gramsToLbsOz, growthData } from '../utils/medicalUtils';

const GrowthChart: React.FC<{ gaWeeks: string; efw: string }> = ({ gaWeeks, efw }) => {
  const currentW = parseFloat(gaWeeks);
  const currentEFW = parseFloat(efw);

  if (isNaN(currentW) || isNaN(currentEFW)) return null;

  const width = 450;
  const height = 280;
  const padding = 50;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const minW = 14;
  const maxW = 40;
  const minE = 0;
  const maxE = 5000;

  const getX = (w: number) => padding + ((w - minW) / (maxW - minW)) * chartWidth;
  const getY = (e: number) => height - padding - ((e - minE) / (maxE - minE)) * chartHeight;

  const p10Points = growthData.map(d => `${getX(d.week)},${getY(d.p10)}`).join(' ');
  const p50Points = growthData.map(d => `${getX(d.week)},${getY(d.p50)}`).join(' ');
  const p90Points = growthData.map(d => `${getX(d.week)},${getY(d.p90)}`).join(' ');
  
  const areaPoints = [
    ...growthData.map(d => `${getX(d.week)},${getY(d.p10)}`),
    ...[...growthData].reverse().map(d => `${getX(d.week)},${getY(d.p90)}`)
  ].join(' ');

  const babyX = getX(currentW);
  const babyY = getY(currentEFW);

  return (
    <div className="bg-slate-900 p-6 rounded-[2rem] border-4 border-slate-800 shadow-2xl mt-4">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp size={18} className="text-blue-400" />
          <h4 className="text-[11px] font-black uppercase text-blue-100 tracking-widest">Growth Curve (WHO Standard)</h4>
        </div>
        <span className="text-[9px] font-bold text-slate-400 uppercase">EFW vs GA</span>
      </div>
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          {/* Grid lines */}
          {[1000, 2000, 3000, 4000, 5000].map(e => (
            <line key={e} x1={padding} y1={getY(e)} x2={width - padding} y2={getY(e)} stroke="#1e293b" strokeWidth="1" />
          ))}
          {[14, 20, 26, 32, 40].map(w => (
            <line key={w} x1={getX(w)} y1={padding} x2={getX(w)} y2={height - padding} stroke="#1e293b" strokeWidth="1" />
          ))}

          {/* Labels */}
          <text x={width / 2} y={height - 15} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#64748b">Gestational Age (Weeks)</text>
          
          {[14, 20, 26, 32, 40].map(w => (
            <text key={w} x={getX(w)} y={height - padding + 18} textAnchor="middle" fontSize="9" fill="#94a3b8">{w}</text>
          ))}
          
          {[1000, 3000, 5000].map(e => (
            <text key={e} x={padding - 8} y={getY(e)} textAnchor="end" fontSize="9" fill="#94a3b8" alignmentBaseline="middle">{e}g</text>
          ))}

          {/* Data Layers */}
          <polygon points={areaPoints} fill="rgba(59, 130, 246, 0.15)" />
          <polyline points={p10Points} fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="4,3" />
          <polyline points={p90Points} fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="4,3" />
          <polyline points={p50Points} fill="none" stroke="#3b82f6" strokeWidth="2.5" />

          {/* Current Status Marker */}
          {currentW >= 14 && currentW <= 40 && (
            <>
              <line x1={babyX} y1={padding} x2={babyX} y2={height-padding} stroke="rgba(239, 68, 68, 0.2)" strokeWidth="1" />
              <line x1={padding} y1={babyY} x2={width-padding} y2={babyY} stroke="rgba(239, 68, 68, 0.2)" strokeWidth="1" />
              <circle cx={babyX} cy={babyY} r="6" fill="#ef4444" className="animate-pulse shadow-lg" />
              <text x={babyX + 10} y={babyY - 10} fontSize="11" fontWeight="900" fill="#ef4444" className="drop-shadow-md">Current: {currentEFW}g</text>
            </>
          )}
        </svg>
      </div>
      <div className="mt-4 flex justify-center gap-6 text-[9px] font-black uppercase tracking-tighter text-slate-400 border-t border-slate-800 pt-4">
         <div className="flex items-center gap-1"><span className="w-4 h-1 bg-blue-500 rounded-full"></span> Median (P50)</div>
         <div className="flex items-center gap-1"><span className="w-4 h-0.5 border-t border-dashed border-slate-600"></span> Range (P10-P90)</div>
         <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-500/50"></span> Patient Result</div>
      </div>
    </div>
  );
};

export const ReportPreview: React.FC<{ data: ReportData }> = ({ data }) => {
  const isGine = data.reportType === 'GINECOLOGICO';
  const isEstructural = data.reportType === 'OBSTETRICO_ESTRUCTURAL';
  
  const handleDownloadPDF = () => {
    const element = document.getElementById('report-container-pdf');
    if (!element) return;
    // @ts-ignore
    const opt = {
      margin: 0,
      filename: `Reporte_MMF_${data.patient.name || 'Estudio'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 3, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    };
    // @ts-ignore
    window.html2pdf().set(opt).from(element).save();
  };

  const Header = () => (
    <header className="text-center mb-8 border-b-4 border-slate-900 pb-8 relative">
      <div className="absolute top-0 right-0 opacity-5 font-black text-[50px] tracking-tighter no-print">MMF CLINIC</div>
      <h1 className="text-2xl font-black text-slate-800 uppercase tracking-[0.05em] mb-1">
        {isGine ? 'ECOGRAFÍA GINECOLÓGICA VAGINAL' : (isEstructural ? 'ECOGRAFÍA MORFOLÓGICA / ESTRUCTURAL' : 'ECOGRAFÍA DE CRECIMIENTO')}
      </h1>
      <p className="text-[13px] font-black text-slate-700 uppercase tracking-[0.3em] mb-1">{data.clinic.name}</p>
      <p className="text-[18px] font-black text-medical-900 uppercase mb-1">{data.clinic.doctor}</p>
      <p className="text-[11px] text-slate-500 uppercase italic font-bold tracking-widest">{data.clinic.specialty}</p>
      
      <div className="flex justify-center items-center gap-10 mt-6 text-[11px] text-slate-700 font-black uppercase border-t pt-4 border-slate-100">
        <span className="flex items-center gap-2"><Phone size={14} className="text-medical-600"/> 2048418 / 64309337</span>
        <span className="flex items-center gap-2 text-pink-600"><Instagram size={14}/> @doctorataniaherrera</span>
        <span className="flex items-center gap-2 text-slate-500"><MapPin size={14}/> Panamá</span>
      </div>
    </header>
  );

  return (
    <div className="bg-slate-500 p-0">
      <div className="fixed top-8 left-8 no-print z-[100]">
        <button onClick={handleDownloadPDF} className="bg-slate-900 text-white px-10 py-5 rounded-full text-[13px] font-black uppercase flex items-center gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:bg-black transition-all ring-4 ring-white/20 active:scale-95">
          <Download size={20} /> Generar Reporte Médico Oficial
        </button>
      </div>

      <div id="report-container-pdf">
        {/* PÁGINA 1 */}
        <div className="report-page bg-white mx-auto text-black font-report p-[20mm_20mm] relative shadow-none" style={{ width: '210mm', minHeight: '297mm', boxSizing: 'border-box' }}>
          <Header />
          
          <section className="grid grid-cols-2 gap-x-16 text-[14px] mb-8 border-b-2 pb-6">
            <div className="space-y-3">
              <p><strong>Paciente:</strong> <span className="uppercase font-black text-[18px] text-medical-900">{data.patient.name || '---'}</span></p>
              <p><strong>Identificación:</strong> <span className="font-bold">{data.patient.id || '---'}</span></p>
              <p><strong>Edad Actual:</strong> {data.patient.age || '---'} años</p>
            </div>
            <div className="space-y-3 text-right">
              <p><strong>Fecha de Emisión:</strong> {data.date}</p>
              <p><strong>FPP por Ultrasonido:</strong> <span className="font-black text-medical-900 text-[16px]">{data.patient.fppUs || '---'}</span></p>
            </div>
          </section>

          {!isGine ? (
            <>
              <section className="mb-10">
                <div className="flex items-center gap-3 mb-6 border-l-8 border-medical-600 pl-6">
                  <Calendar size={20} className="text-medical-600"/>
                  <h2 className="text-[16px] font-black uppercase tracking-[0.2em] text-medical-900">Evaluación Biométrica WHO</h2>
                </div>
                
                <div className="grid grid-cols-3 gap-8 bg-slate-50 p-8 rounded-[2rem] border-2 border-slate-100 mb-10 shadow-inner">
                  <div className="text-center border-r-2 border-slate-200">
                    <p className="text-slate-500 uppercase text-[10px] font-black tracking-widest mb-2">Edad Gestacional</p>
                    <p className="font-black text-medical-900 text-[32px] leading-none">{data.patient.gaWeeks || '--'}w + {data.patient.gaDays || '0'}d</p>
                  </div>
                  <div className="text-center border-r-2 border-slate-200">
                    <p className="text-slate-500 uppercase text-[10px] font-black tracking-widest mb-2">Ritmo Cardíaco</p>
                    <p className="font-black text-slate-800 text-[32px] leading-none">{data.ob.fhr || '---'} <span className="text-[14px]">lpm</span></p>
                  </div>
                  <div className="text-center">
                    <p className="text-slate-500 uppercase text-[10px] font-black tracking-widest mb-2">Peso Fetal (EFW)</p>
                    <p className="font-black text-medical-900 text-[32px] leading-none">{data.ob.biometry.efw || '---'} <span className="text-[14px]">g</span></p>
                    <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase italic">{gramsToLbsOz(data.ob.biometry.efw)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                   <div className="space-y-6">
                     <table className="w-full text-[13px] border-collapse">
                        <thead>
                          <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-[0.2em]">
                            <th className="p-4 text-left rounded-tl-2xl">Parámetro</th>
                            <th className="p-4 text-center">MM</th>
                            <th className="p-4 text-center rounded-tr-2xl">Pctl</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {[
                            { label: 'DBP (Diám. Biparietal)', val: data.ob.biometry.dbp, pctl: data.ob.biometry.dbpPctl },
                            { label: 'CC (Circ. Cefálica)', val: data.ob.biometry.cc, pctl: data.ob.biometry.ccPctl },
                            { label: 'CA (Circ. Abdominal)', val: data.ob.biometry.ca, pctl: data.ob.biometry.caPctl },
                            { label: 'LF (Longitud Fémur)', val: data.ob.biometry.lf, pctl: data.ob.biometry.lfPctl },
                          ].map((row, i) => (
                            <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                              <td className="p-4 font-bold text-slate-700">{row.label}</td>
                              <td className="p-4 text-center font-black">{row.val || '---'}</td>
                              <td className="p-4 text-center font-black text-medical-700">{row.pctl || '--'}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="p-6 bg-slate-50 rounded-2xl border-2 border-slate-100 space-y-2 text-[12px]">
                         <p><strong>Placenta:</strong> {data.ob.placenta.loc} (Grado {data.ob.placenta.grade})</p>
                         <p><strong>Líquido Amniótico:</strong> <span className="uppercase font-black text-medical-800">{data.ob.liquor}</span></p>
                         <p><strong>Cordón Umbilical:</strong> {data.ob.placenta.umbilical}</p>
                      </div>
                   </div>

                    {/* GRÁFICO DE CURVA DE CRECIMIENTO REFINADO */}
                    <div className="no-break-inside">
                      <GrowthChart gaWeeks={data.patient.gaWeeks} efw={data.ob.biometry.efw} />
                    </div>
                </div>

                {/* MARCADORES KAGAN */}
                <section className="mt-12 pt-8 border-t-4 border-slate-900">
                  <div className="flex items-center gap-3 mb-6">
                    <AlertCircle size={22} className="text-amber-600"/>
                    <h2 className="text-[16px] font-black uppercase tracking-[0.1em] text-slate-800">Cribado de Marcadores de Aneuploidía (Kagan et al.)</h2>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-x-12 gap-y-6 bg-amber-50/30 p-8 rounded-[2rem] border-2 border-amber-100 text-[13px]">
                    <div className="space-y-4">
                      <p className="flex justify-between border-b border-amber-200/50 pb-2"><strong>Pliegue Nucal:</strong> <span className={parseFloat(data.ob.markers.nuchalFoldMm) >= 6 ? 'font-black text-red-600' : 'font-bold'}>{data.ob.markers.nuchalFoldMm || 'Sin hallazgos'} mm</span></p>
                      <p className="flex justify-between border-b border-amber-200/50 pb-2"><strong>Hueso Nasal:</strong> <span className={data.ob.markers.nasalBone === 'Ausente/Hipoplásico' ? 'font-black text-red-600' : 'font-bold'}>{data.ob.markers.nasalBone}</span></p>
                      <p className="flex justify-between border-b border-amber-200/50 pb-2"><strong>Foco Intracardíaco:</strong> <span className={data.ob.markers.icef === 'Presente' ? 'font-black text-amber-700' : 'font-bold'}>{data.ob.markers.icef}</span></p>
                      <p className="flex justify-between border-b border-amber-200/50 pb-2"><strong>Ventriculomegalia:</strong> <span className={data.ob.markers.ventriculomegaly === 'Presente' ? 'font-black text-red-600' : 'font-bold'}>{data.ob.markers.ventriculomegaly}</span></p>
                    </div>
                    <div className="space-y-4">
                      <p className="flex justify-between border-b border-amber-200/50 pb-2"><strong>Intestino Hiperecogénico:</strong> <span className={data.ob.markers.echogenicBowel === 'Presente' ? 'font-black text-amber-700' : 'font-bold'}>{data.ob.markers.echogenicBowel}</span></p>
                      <p className="flex justify-between border-b border-amber-200/50 pb-2"><strong>Hidronefrosis:</strong> <span className={data.ob.markers.hydronephrosis === 'Presente' ? 'font-black text-amber-700' : 'font-bold'}>{data.ob.markers.hydronephrosis}</span></p>
                      <p className="flex justify-between border-b border-amber-200/50 pb-2"><strong>ARSA (Art. Subclavia):</strong> <span className={data.ob.markers.arsa === 'Presente' ? 'font-black text-red-600' : 'font-bold'}>{data.ob.markers.arsa}</span></p>
                      <p className="flex justify-between italic text-[11px] text-slate-500">Evaluación de Riesgo Cromosómico (Likelihood Ratios)</p>
                    </div>
                  </div>
                </section>
              </section>
            </>
          ) : (
            <section className="space-y-10 text-[16px] leading-relaxed pt-10">
               <h2 className="text-xl font-black uppercase text-medical-900 border-b-4 pb-2 border-medical-900 inline-block">Informe de Evaluación Ginecológica</h2>
               <div className="p-10 bg-slate-50 rounded-[2.5rem] border-2 border-slate-100 space-y-6 shadow-inner">
                 <p><strong>Útero:</strong> Posición en {data.gine.uterus.position}, ecoestructura miometrial {data.gine.uterus.myometrium || 'conservada'}.</p>
                 <p><strong>Cavitación:</strong> Endometrio de {data.gine.uterus.endometrium} mm de espesor, regular.</p>
                 <p><strong>Ovarios:</strong> Morfología bilateral dentro de límites normales.</p>
                 <p><strong>Fondo de Saco:</strong> {data.gine.douglas || 'No se aprecia líquido libre en Douglas'}.</p>
               </div>
            </section>
          )}

          <section className="mt-12 pt-10 border-t-4 border-slate-900">
            <h3 className="font-black text-[16px] uppercase mb-6 text-medical-900 flex items-center gap-3">
              <CheckCircle size={24} className="text-medical-600"/> Sugerencias y Conducta Médica
            </h3>
            <div className="p-10 bg-slate-900 text-white rounded-[2rem] border-2 border-slate-800 italic text-[16px] leading-relaxed shadow-2xl min-h-[120px]">
              {data.recommendations || 'Sin recomendaciones adicionales. Se sugiere control prenatal de rutina.'}
            </div>
          </section>

          <footer className="absolute bottom-[20mm] left-0 right-0 px-[20mm] text-center">
            <div className="w-80 mx-auto border-t-2 border-slate-900 mb-2"></div>
            <p className="text-[18px] font-black uppercase text-medical-900">{data.clinic.doctor}</p>
            <p className="text-[12px] text-slate-500 font-bold uppercase tracking-[0.5em] italic">{data.clinic.specialty}</p>
          </footer>
        </div>

        {/* SALTO DE PÁGINA */}
        <div className="html2pdf__page-break"></div>

        {/* PÁGINA 2 */}
        {!isGine && (
          <div className="report-page bg-white mx-auto text-black font-report p-[20mm_20mm] relative shadow-none" style={{ width: '210mm', minHeight: '297mm', boxSizing: 'border-box' }}>
            <Header />
            <section className="mb-12 space-y-8 text-[14px]">
              <h2 className="text-[16px] font-black uppercase border-b-2 border-medical-900 text-medical-900 mb-8 tracking-[0.2em]">Auditoría Morfológica del Desarrollo</h2>
              <div className="grid grid-cols-1 gap-8">
                 {[
                   { label: 'SNC / Bóveda Craneana / Rostro', val: data.ob.structural.anatomy.skull },
                   { label: 'Corazón / Sistema Cardiovascular / Tórax', val: data.ob.structural.anatomy.heart },
                   { label: 'Abdomen / Tracto GI / Sistema Urinario', val: data.ob.structural.anatomy.abdomen },
                   { label: 'Columna Vertebral / Pelvis', val: data.ob.structural.anatomy.spine },
                   { label: 'Extremidades Superiores e Inferiores', val: data.ob.structural.anatomy.limbs }
                 ].map((item, idx) => (
                   <div key={idx} className="border-l-8 border-slate-100 pl-8 py-4 bg-slate-50/50 rounded-r-2xl">
                     <p className="text-[11px] font-black text-slate-400 uppercase mb-2 tracking-[0.2em]">{item.label}</p>
                     <p className="text-slate-800 italic leading-relaxed font-medium">{item.val || 'Sin alteraciones ecográficas visibles para la edad gestacional.'}</p>
                   </div>
                 ))}
              </div>
            </section>

            {data.images.length > 0 && (
              <section className="mt-16 border-t-2 pt-12">
                <h4 className="text-[13px] font-black uppercase text-slate-400 text-center tracking-[0.8em] mb-12">Anexo Fotográfico de Evidencia Clínica</h4>
                <div className="grid grid-cols-2 gap-x-10 gap-y-16">
                  {data.images.slice(0, 8).map((img, i) => (
                    <div key={i} className="group relative border-4 border-slate-100 rounded-[2.5rem] overflow-hidden shadow-2xl aspect-[4/3] bg-black ring-1 ring-slate-200">
                      <img src={img} className="w-full h-full object-contain" />
                      <div className="absolute bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-md p-4 text-center text-white text-[11px] font-black uppercase tracking-widest">ECOGRÁFICA #{i+1}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            
            <footer className="absolute bottom-[20mm] left-0 right-0 px-[20mm] text-center opacity-40">
               <p className="text-[11px] font-black uppercase tracking-[0.6em] italic">{data.clinic.doctor} - Ecografía Especializada</p>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
};
