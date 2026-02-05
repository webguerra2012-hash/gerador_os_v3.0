
import React from 'react';
import { ServiceOrder, CompanySettings } from '../types';
import Icon from './Icon';

interface OSPreviewProps {
  os: ServiceOrder;
  settings: CompanySettings;
  mode?: 'client' | 'driver' | 'helper';
}

const OSPreview: React.FC<OSPreviewProps> = ({ os, settings, mode = 'client' }) => {
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '___/___/_____';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const isClient = mode === 'client';
  const isDriver = mode === 'driver';

  // CSS ultra-rígido para garantir proporção A4 perfeita
  const a4Styles: React.CSSProperties = {
    width: '210mm',
    minHeight: '297mm',
    padding: '12mm',
    backgroundColor: '#ffffff',
    color: '#000000',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    boxSizing: 'border-box',
    fontFamily: "'Inter', sans-serif",
    margin: '0 auto',
    boxShadow: 'none'
  };

  return (
    <div 
      className="bg-white border border-slate-200 overflow-hidden"
      id="os-printable-area"
      style={a4Styles}
    >
      {/* Badge de Via */}
      <div className="flex justify-end mb-4 no-print">
        <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full ${
          isClient ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-slate-900 text-white'
        }`}>
          {isClient ? 'Via Original (Cliente)' : 'Via Operacional (Motorista)'}
        </span>
      </div>

      {/* Cabeçalho de Alto Nível - Logotipo Aumentado em 80% */}
      <div className="relative border-b-2 pb-6 mb-8 flex items-center justify-between" style={{ borderColor: settings.primaryColor }}>
        <div className="flex items-center gap-10">
          {settings.logo ? (
            <div className="w-[250px] h-[250px] flex-shrink-0 flex items-center justify-center bg-white p-2">
              <img 
                src={settings.logo} 
                alt="Logo" 
                className="max-h-full max-w-full object-contain" 
                crossOrigin="anonymous"
              />
            </div>
          ) : (
            <div className="w-[250px] h-[250px] bg-slate-50 border-2 border-slate-100 rounded-2xl flex items-center justify-center text-[10px] font-black text-slate-300 uppercase tracking-widest">Logo</div>
          )}
          
          <div className="flex flex-col justify-center">
            <h1 className="text-[12px] font-black uppercase tracking-[0.3em] leading-none mb-4 opacity-90" style={{ color: settings.primaryColor }}>
              {settings.name}
            </h1>
            <div className="max-w-[320px]">
              <p className="text-[8px] text-slate-400 font-bold leading-relaxed mb-3 uppercase tracking-wider">
                {settings.address}
              </p>
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-black text-slate-800 flex items-center gap-2 uppercase">
                  <Icon name="Phone" size={8} className="text-slate-300" /> {settings.phone}
                </span>
                <span className="text-[8px] font-black text-slate-800 flex items-center gap-2 uppercase lowercase">
                  <Icon name="Mail" size={8} className="text-slate-300" /> {settings.email}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-right flex flex-col items-end gap-3">
          <div className="bg-slate-50 px-8 py-5 rounded-[2.5rem] border border-slate-100 shadow-sm inline-block">
            <span className="text-[7px] font-black text-slate-300 block uppercase tracking-[0.5em] mb-1">PROTOCOLO</span>
            <span className="text-xl font-black text-slate-900 leading-none tracking-tight">
              {os.orderNumber || '0000-000'}
            </span>
          </div>
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em] pr-4">
            Emissão: <span className="text-slate-900">{formatDate(os.date)}</span>
          </p>
        </div>
      </div>

      {/* Rota Logística */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="p-6 rounded-[2.5rem] bg-slate-50/40 border border-slate-100 flex flex-col justify-center min-h-[100px]">
          <h3 className="text-[7px] font-black uppercase text-green-600 mb-3 tracking-[0.3em] flex items-center gap-2">
            <Icon name="CircleDot" size={10} /> Origem (Coleta)
          </h3>
          <p className="text-slate-900 font-bold text-[10px] leading-snug">{os.pickupAddress || 'Endereço não definido'}</p>
        </div>
        <div className="p-6 rounded-[2.5rem] bg-slate-50/40 border border-slate-100 flex flex-col justify-center min-h-[100px]">
          <h3 className="text-[7px] font-black uppercase text-blue-600 mb-3 tracking-[0.3em] flex items-center gap-2">
            <Icon name="MapPin" size={10} /> Destino (Entrega)
          </h3>
          <p className="text-slate-900 font-bold text-[10px] leading-snug">{os.deliveryAddress || 'Endereço não definido'}</p>
        </div>
      </div>

      {/* Blocos de Informação */}
      <div className="grid grid-cols-2 border-y border-slate-100 mb-8 divide-x divide-slate-100">
        <div className="p-8">
           <span className="text-[8px] font-black uppercase text-slate-300 block mb-2 tracking-[0.2em]">Responsável / Contratante</span>
           <p className="text-base font-black text-slate-800 leading-tight">{os.clientName || '---'}</p>
           <p className="text-[10px] text-slate-400 font-bold mt-1">{os.clientPhone || 'Telefone não informado'}</p>
        </div>
        <div className="p-8 pl-12">
           <span className="text-[8px] font-black uppercase text-slate-300 block mb-2 tracking-[0.2em]">Execução Agendada</span>
           <p className="text-base font-black text-slate-800 leading-tight">{formatDate(os.serviceDate)}</p>
           <p className="text-[10px] text-slate-400 font-bold mt-1">
             {os.serviceTime ? `Janela de Início: ${os.serviceTime}` : 'Horário a combinar'}
           </p>
        </div>
      </div>

      {/* Manifesto de Carga */}
      <div className="flex-grow mb-8 overflow-hidden">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-[8px] font-black uppercase text-slate-300 tracking-[0.4em]">Manifesto de Carga / Inventário</h3>
          <span className="text-[7px] font-black text-slate-200 uppercase tracking-widest">Volumes totais: {os.items.length}</span>
        </div>
        <div className="border border-slate-50 rounded-[2rem] overflow-hidden">
          <table className="w-full text-[10px]">
            <thead className="bg-slate-50/20 border-b border-slate-50">
              <tr>
                <th className="px-8 py-4 text-left font-black text-slate-400 uppercase tracking-[0.2em]">Descrição Técnica do Item</th>
                <th className="px-8 py-4 text-center w-24 font-black text-slate-400 uppercase tracking-[0.2em]">Qtd</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50/50">
              {os.items.length > 0 ? os.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-8 py-3 text-slate-700 font-semibold uppercase">{item.description}</td>
                  <td className="px-8 py-3 text-slate-900 text-center font-black">
                    {item.quantity} <span className="text-[7px] text-slate-300 ml-1 uppercase">{item.unit}</span>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={2} className="px-8 py-12 text-center text-slate-200 font-black italic uppercase tracking-[0.2em]">Manifesto vazio</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rodapé e Fechamento */}
      <div className="mt-auto">
        <div className="flex justify-between items-stretch gap-6 mb-10">
          <div className="flex-grow flex flex-col gap-3">
             <div className="bg-slate-50/20 p-6 rounded-[2.5rem] border border-dashed border-slate-100 flex-grow min-h-[80px]">
               <span className="text-[7px] font-black text-slate-300 uppercase tracking-[0.2em] block mb-2">Notas e Instruções do Veículo</span>
               <p className="text-[9px] text-slate-500 font-medium leading-relaxed italic">
                 {os.notes || 'Sem instruções adicionais registradas.'}
               </p>
             </div>
             {os.distanceKm && os.distanceKm > 0 && (
               <div className="flex items-center gap-2 text-[7px] font-black text-slate-300 uppercase tracking-widest px-2">
                 <Icon name="Navigation" size={9} /> Distância estimada: <span className="text-slate-800">{os.distanceKm} km</span>
               </div>
             )}
          </div>
          
          {/* Valor Omitido para Motorista */}
          {isClient ? (
            <div className="bg-slate-900 text-white p-8 rounded-[3rem] text-center min-w-[260px] shadow-sm flex flex-col justify-center" style={{ backgroundColor: settings.primaryColor }}>
              <span className="text-[7px] font-black uppercase tracking-[0.4em] opacity-40 block mb-2">Investimento Total</span>
              <span className="text-3xl font-black mb-1 leading-none tracking-tight">{formatCurrency(os.combinedValue)}</span>
              <div className="text-[8px] font-bold opacity-30 uppercase tracking-[0.5em]">{os.paymentMethod}</div>
            </div>
          ) : (
            <div className="bg-slate-100 p-8 rounded-[3rem] text-center min-w-[260px] border border-slate-200 flex flex-col justify-center">
               <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-400 block mb-2">Via Operacional</span>
               <span className="text-xs font-black text-slate-400 leading-tight">VALORES OMITIDOS NESTA VIA</span>
               <div className="mt-2 text-[8px] font-bold text-slate-300 uppercase tracking-widest">Confirmação de Carga</div>
            </div>
          )}
        </div>

        {/* Assinaturas Elegantes */}
        <div className="grid grid-cols-2 gap-32 pt-14 border-t border-slate-50">
          <div className="text-center">
            <div className="border-t border-slate-200 w-full mb-3"></div>
            <span className="text-[7px] font-black uppercase text-slate-300 tracking-[0.5em]">Assinatura do Cliente</span>
          </div>
          <div className="text-center">
            <div className="border-t border-slate-200 w-full mb-3"></div>
            <span className="text-[7px] font-black uppercase text-slate-300 tracking-[0.5em]">
              {isClient ? 'Empresa / Conferente' : 'Assinatura do Motorista'}
            </span>
          </div>
        </div>

        <div className="mt-10 text-center">
           <p className="text-[6px] font-black text-slate-200 uppercase tracking-[1.5em]">{settings.name} — GESTÃO INTELIGENTE DE TRANSPORTES</p>
        </div>
      </div>
    </div>
  );
};

export default OSPreview;
