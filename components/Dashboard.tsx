import React, { useState } from 'react';
import { BillData } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { Zap, Euro, TrendingUp, CheckCircle2, Tv, ArrowUpRight, ArrowDownRight, Minus, FileText, Calculator, Activity, Printer } from 'lucide-react';

interface DashboardProps {
  results: BillData[];
  onReset: () => void;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const Dashboard: React.FC<DashboardProps> = ({ results, onReset }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const data = results[selectedIndex];

  // Aggregation Logic
  const totalKwh = results.reduce((acc, curr) => acc + curr.consumptionKwh, 0);
  const totalEnergyCost = results.reduce((acc, curr) => acc + curr.energyTotalAmount, 0);
  const weightedAvgCost = totalKwh > 0 ? totalEnergyCost / totalKwh : 0;

  // Format currency
  const formatEUR = (val: number) => 
    new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(val);

  // Format date
  const formatDate = (dateStr: string | Date | null) => {
    if (!dateStr) return 'N/D';
    try {
      return new Date(dateStr).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return String(dateStr);
    }
  };

  const getMonthName = (dateStr: string) => {
     try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
     } catch {
         return dateStr;
     }
  }

  const handlePrint = () => {
    // Garantisce che la finestra abbia il focus e attende il ciclo successivo del browser
    // per avviare la stampa, risolvendo problemi di blocco in ambienti iframe o asincroni.
    window.focus();
    setTimeout(() => {
      window.print();
    }, 150);
  };

  // Logic for comparison
  const renderComparison = () => {
    const prevKwh = data.previousPeriodKwh;
    
    if (!prevKwh || prevKwh === 0) {
        return (
            <div className="mt-4 p-3 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-center print:bg-white print:border-slate-300">
                <p className="text-xs text-slate-400">Nessun dato storico di confronto trovato.</p>
            </div>
        )
    }

    const diff = data.consumptionKwh - prevKwh;
    const percentage = prevKwh > 0 ? ((diff / prevKwh) * 100).toFixed(1) : "0";
    const isIncrease = diff > 0;
    const isDecrease = diff < 0;

    const chartData = [
        { name: 'Prec.', val: prevKwh },
        { name: 'Attuale', val: data.consumptionKwh }
    ];

    return (
      <div className="mt-4 space-y-3">
          <div className={`p-3 rounded-lg border flex items-center gap-3 text-sm ${
            isIncrease ? 'bg-red-50 border-red-100 text-red-700' : 
            isDecrease ? 'bg-green-50 border-green-100 text-green-700' :
            'bg-slate-50 border-slate-100 text-slate-600'
          } print:bg-white print:border-slate-300`}>
             <div className={`p-1.5 rounded-full shrink-0 ${isIncrease ? 'bg-red-100' : isDecrease ? 'bg-green-100' : 'bg-slate-200'}`}>
                {isIncrease ? <ArrowUpRight size={16} /> : isDecrease ? <ArrowDownRight size={16} /> : <Minus size={16} />}
             </div>
             <div className="flex-1 min-w-0">
                <div className="font-bold flex flex-wrap items-baseline gap-1">
                   {diff > 0 ? '+' : ''}{diff} kWh 
                   <span className="opacity-80 font-normal text-xs ml-1">({diff > 0 ? '+' : ''}{percentage}%)</span>
                </div>
                <div className="text-xs opacity-80 mt-0.5 truncate">
                   {data.comparisonLabel || "Rispetto al periodo precedente"}
                </div>
             </div>
          </div>
          
          <div className="h-16 w-full mt-2 print:hidden">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{top:0, left:0, right:30, bottom:0}}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="name" width={50} tick={{fontSize: 10}} interval={0} />
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{fontSize: '12px'}} />
                    <Bar dataKey="val" barSize={12} radius={[0, 4, 4, 0]}>
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 1 ? (isIncrease ? '#ef4444' : '#10b981') : '#94a3b8'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
          </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fade-in pb-20 print:p-0 print:pb-0 print:space-y-4">
      
      {/* Print Specific Styles */}
      <style>{`
        @media print {
          @page { margin: 1.5cm; size: auto; }
          .no-print { display: none !important; }
          body { background: white !important; }
          .bg-slate-800 { background-color: #1e293b !important; color: white !important; -webkit-print-color-adjust: exact; }
          .print-card { border: 1px solid #e2e8f0 !important; box-shadow: none !important; }
          .bg-blue-600 { background-color: #2563eb !important; color: white !important; -webkit-print-color-adjust: exact; }
          .text-white { color: white !important; }
          canvas { max-width: 100% !important; height: auto !important; }
          .animate-fade-in { animation: none !important; }
        }
      `}</style>

      {/* 1. Aggregate Summary Section */}
      {results.length > 1 && (
        <div className="bg-slate-800 text-white rounded-2xl p-6 md:p-8 shadow-lg relative overflow-hidden animate-fade-in print:rounded-lg print:p-4 print:shadow-none">
             <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none no-print">
                <Zap size={120} />
             </div>

             <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6 print:flex-row print:gap-4">
                 <div className="flex items-center gap-4 w-full md:w-auto print:flex-1">
                    <div className="p-3 bg-white/10 rounded-xl shrink-0 no-print">
                       <Euro size={24} className="text-blue-400" />
                    </div>
                    <div>
                       <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1 print:text-slate-300">Costo Totale Luce</p>
                       <p className="text-3xl font-bold print:text-2xl">{formatEUR(totalEnergyCost)}</p>
                       <p className="text-xs text-slate-500 mt-1 print:text-slate-400">Escluso Canone TV</p>
                    </div>
                 </div>

                 <div className="hidden md:block w-px h-16 bg-white/10 print:block"></div>
                 <div className="block md:hidden w-full h-px bg-white/10 print:hidden"></div>

                 <div className="flex items-center gap-4 w-full md:w-auto print:flex-1">
                    <div className="p-3 bg-white/10 rounded-xl shrink-0 no-print">
                       <Activity size={24} className="text-yellow-400" />
                    </div>
                    <div>
                       <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1 print:text-slate-300">Consumo Totale</p>
                       <p className="text-3xl font-bold print:text-2xl">{totalKwh.toLocaleString('it-IT')} <span className="text-lg text-slate-400 font-normal">kWh</span></p>
                       <p className="text-xs text-slate-500 mt-1 print:text-slate-400">Su {results.length} bollette</p>
                    </div>
                 </div>

                 <div className="hidden md:block w-px h-16 bg-white/10 print:block"></div>
                 <div className="block md:hidden w-full h-px bg-white/10 print:hidden"></div>

                 <div className="flex items-center gap-4 w-full md:w-auto print:flex-1">
                    <div className="p-3 bg-white/10 rounded-xl shrink-0 no-print">
                       <Calculator size={24} className="text-emerald-400" />
                    </div>
                    <div>
                       <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1 print:text-slate-300">Costo Medio</p>
                       <p className="text-3xl font-bold print:text-2xl">{formatEUR(weightedAvgCost)} <span className="text-lg text-slate-400 font-normal">/kWh</span></p>
                       <p className="text-xs text-slate-500 mt-1 print:text-slate-400">Ponderato</p>
                    </div>
                 </div>
             </div>
        </div>
      )}

      {/* 2. Monthly History Chart */}
      {data.monthlyHistory && data.monthlyHistory.length > 0 && (
        <div key={`history-${selectedIndex}`} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-fade-in print:rounded-lg print:p-4 print:border-slate-200 print:shadow-none">
            <div className="flex items-center gap-2 mb-6 print:mb-4">
                <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600 no-print">
                    <TrendingUp size={20} />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-slate-800 print:text-base">Storico Consumi (Ultimi 12 Mesi)</h3>
                    <p className="text-sm text-slate-500 print:text-xs">Estratto dal documento analizzato: <b>{formatDate(data.periodStart)}</b></p>
                </div>
            </div>
            
            <div className="h-64 w-full print:h-48">
                <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data.monthlyHistory}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                        dataKey="month" 
                        tick={{fontSize: 12, fill: '#64748b'}} 
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis 
                        tick={{fontSize: 12, fill: '#64748b'}} 
                        axisLine={false}
                        tickLine={false}
                        unit=" kWh"
                    />
                    <Tooltip 
                        cursor={{fill: '#f8fafc'}}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        wrapperClassName="no-print"
                    />
                    <Bar 
                        dataKey="kwh" 
                        fill="#6366f1" 
                        radius={[4, 4, 0, 0]} 
                        barSize={40}
                        name="Consumo (kWh)"
                    />
                </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      )}
      
      {/* 3. Header Info & Navigation (Risultati Analisi) */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 print:rounded-lg print:p-4 print:border-slate-200 print:shadow-none">
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 print:mb-2">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 print:text-xl">Risultati Analisi</h2>
              <p className="text-slate-500 text-sm mt-1 no-print">
                Visualizzazione dettaglio bolletta {selectedIndex + 1} di {results.length}
              </p>
              <p className="hidden print:block text-slate-500 text-sm mt-1">
                Bolletta Fornitore: <b>{data.provider}</b> | Periodo: <b>{formatDate(data.periodStart)} - {formatDate(data.periodEnd)}</b>
              </p>
            </div>
            <div className="flex items-center gap-2 no-print">
                <button 
                    type="button"
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-100"
                >
                    <Printer size={16} /> Stampa / PDF
                </button>
                <button 
                    type="button"
                    onClick={onReset}
                    className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200"
                >
                    Nuova Analisi
                </button>
            </div>
         </div>

         {/* Bill Selector Pills */}
         {results.length > 1 && (
             <div className="flex flex-wrap gap-2 pb-2 no-print">
                 {results.map((res, idx) => (
                     <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedIndex(idx)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                            selectedIndex === idx 
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                     >
                        <FileText size={14} />
                        <span>{getMonthName(res.periodStart)}</span>
                        {selectedIndex === idx && <CheckCircle2 size={14} />}
                     </button>
                 ))}
             </div>
         )}
      </div>

      {/* 4. Main Content for Selected Bill Details */}
      <div className="animate-fade-in" key={selectedIndex}>
        
        <div className="flex items-center gap-2 mb-4 mt-2 print:mb-2 print:mt-0">
             <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider print:border print:border-blue-200">
                {data.provider || "GENERICO"}
             </div>
             <span className="text-slate-500 text-sm">
                Dettaglio periodo: <b>{formatDate(data.periodStart)}</b> - <b>{formatDate(data.periodEnd)}</b>
             </span>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 print:grid-cols-3 print:gap-4 print:mb-4">
            
            {/* Total Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden print:rounded-lg print:p-4 print:border-slate-200 print:shadow-none">
            <div className="absolute top-0 right-0 p-4 opacity-10 no-print">
                <Euro size={100} />
            </div>
            <p className="text-slate-500 font-medium mb-2 flex items-center gap-2 print:text-xs">
                <Euro size={18} className="text-blue-500 no-print" /> Totale Luce
            </p>
            <div className="text-4xl font-bold text-slate-800 tracking-tight print:text-2xl">
                {formatEUR(data.energyTotalAmount)}
            </div>
            
            {data.canoneTv > 0 ? (
                <div className="mt-3 text-sm bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-start gap-2 print:bg-white print:border-slate-200">
                    <Tv size={14} className="mt-0.5 text-slate-400 no-print" />
                    <div className="flex-1">
                        <span className="text-slate-500 block print:text-xs">Escluso Canone TV:</span>
                        <span className="font-semibold text-slate-700">{formatEUR(data.canoneTv)}</span>
                    </div>
                </div>
            ) : (
                <p className="text-sm text-slate-400 mt-2 flex items-center gap-1 print:text-xs">
                    <CheckCircle2 size={12} /> Nessun canone TV
                </p>
            )}
            
            <p className="text-xs text-slate-400 mt-3 border-t border-slate-100 pt-2 print:mt-2 print:text-[10px]">
                Scadenza: {formatDate(data.dueDate)}
            </p>
            </div>

            {/* Consumo e Confronto */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden flex flex-col justify-between print:rounded-lg print:p-4 print:border-slate-200 print:shadow-none">
            <div className="absolute top-0 right-0 p-4 opacity-10 no-print">
                <Zap size={100} />
            </div>
            
            <div>
                <p className="text-slate-500 font-medium mb-2 flex items-center gap-2 print:text-xs">
                    <Zap size={18} className="text-amber-500 no-print" /> Consumo Rilevato
                </p>
                <div className="text-4xl font-bold text-slate-800 tracking-tight print:text-2xl">
                    {data.consumptionKwh} <span className="text-xl font-normal text-slate-500 print:text-lg">kWh</span>
                </div>
                <p className="text-sm text-slate-400 mt-1 print:text-[10px]">
                    Costo unitario medio: <span className="text-slate-600 font-medium">
                    {data.consumptionKwh > 0 
                        ? formatEUR(data.energyTotalAmount / data.consumptionKwh) + "/kWh" 
                        : "N/D"}
                    </span>
                </p>
            </div>

            {renderComparison()}
            </div>

            {/* Insights */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-sm text-white relative overflow-hidden print:bg-indigo-600 print:from-indigo-600 print:to-indigo-600 print:rounded-lg print:p-4 print:shadow-none">
            <div className="absolute top-0 right-0 p-4 opacity-20 no-print">
                <TrendingUp size={100} />
            </div>
            <p className="font-medium mb-2 opacity-90 flex items-center gap-2 print:text-xs">
                <CheckCircle2 size={18} className="no-print" /> Consigli dell'AI
            </p>
            <div className="space-y-2 mt-4 text-sm opacity-95 print:mt-2 print:text-[10px]">
                {data.insights && data.insights.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1">
                        {data.insights.slice(0, 3).map((insight, idx) => (
                            <li key={idx} className="leading-snug">{insight}</li>
                        ))}
                    </ul>
                ) : (
                    <p>Analisi completata con successo.</p>
                )}
            </div>
            </div>
        </div>

        {/* Charts Section: Breakdown and Pie */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:grid-cols-2 print:gap-4">
            {/* Cost Breakdown Bar Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 print:rounded-lg print:p-4 print:border-slate-200 print:shadow-none">
            <h3 className="text-lg font-semibold text-slate-800 mb-6 print:mb-4 print:text-sm">Dettaglio Costi</h3>
            <div className="h-72 w-full print:h-56">
                <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data.costBreakdown}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis type="number" hide />
                    <YAxis 
                    dataKey="category" 
                    type="category" 
                    width={100} 
                    tick={{fontSize: 10, fill: '#64748b'}} 
                    />
                    <Tooltip 
                    formatter={(value: number) => formatEUR(value)}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    wrapperClassName="no-print"
                    />
                    <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={24}>
                    {data.costBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    </Bar>
                </BarChart>
                </ResponsiveContainer>
            </div>
            </div>

            {/* Cost Distribution Pie Chart */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 print:rounded-lg print:p-4 print:border-slate-200 print:shadow-none">
            <h3 className="text-lg font-semibold text-slate-800 mb-6 print:mb-4 print:text-sm">Ripartizione</h3>
            <div className="h-72 w-full flex items-center justify-center print:h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={data.costBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="amount"
                    >
                        {data.costBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip 
                        formatter={(value: number) => formatEUR(value)}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        wrapperClassName="no-print"
                    />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-3 justify-center mt-4 print:mt-2">
                {data.costBreakdown.map((item, index) => (
                    <div key={index} className="flex items-center gap-1.5 text-[10px] text-slate-600">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        {item.category}
                    </div>
                ))}
            </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;