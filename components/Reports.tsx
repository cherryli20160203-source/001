
import React, { useState } from 'react';
import { BrainCircuit, Loader2, Sparkles, FileBarChart } from 'lucide-react';
import { generateManagementInsight } from '../services/geminiService';
import { INITIAL_PROPERTY_FEES, INITIAL_UTILITIES, INITIAL_AC_RECORDS } from '../constants';

const Reports: React.FC = () => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateInsight = async () => {
    setLoading(true);
    const summaryData = {
      fees: INITIAL_PROPERTY_FEES,
      utilities: INITIAL_UTILITIES,
      ac: INITIAL_AC_RECORDS,
    };
    const result = await generateManagementInsight(summaryData);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">报表分析 & AI 洞察</h2>
        <p className="text-slate-500">基于历史数据和实时收缴情况，提供智能化管理建议。</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Report List */}
        <div className="space-y-4">
          {[
            { name: '11月物业费月度收缴统计表', date: '2023-11-30', type: 'PDF' },
            { name: '第三季度楼宇能耗对比报告', date: '2023-10-05', type: 'Excel' },
            { name: '租户满意度与续租预测', date: '2023-11-15', type: 'AI' },
            { name: '空调设备运行效能评估', date: '2023-11-20', type: 'PDF' },
          ].map((report, i) => (
            <div key={i} className="bg-white p-4 rounded-xl border border-slate-100 flex items-center justify-between hover:border-blue-200 transition-all cursor-pointer group shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-slate-50 rounded-lg group-hover:bg-blue-50 transition-colors">
                  <FileBarChart className="w-5 h-5 text-slate-400 group-hover:text-blue-500" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800">{report.name}</h4>
                  <p className="text-xs text-slate-400">生成日期: {report.date}</p>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase ${
                report.type === 'AI' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}>
                {report.type}
              </span>
            </div>
          ))}
        </div>

        {/* AI Insight Section */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
            <BrainCircuit className="w-48 h-48" />
          </div>
          
          <div className="relative z-10">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
              <Sparkles className="w-6 h-6 text-yellow-400" />
              AI 智能分析引擎
            </h3>
            
            {!insight && !loading && (
              <div className="space-y-4">
                <p className="text-slate-300 text-sm leading-relaxed">
                  点击下方按钮，我们将整合本月物业费收缴状态、能耗数据及租户活跃度，为您生成深度的运营分析报告。
                </p>
                <button 
                  onClick={handleGenerateInsight}
                  className="w-full py-4 bg-white text-slate-900 font-bold rounded-2xl hover:bg-slate-100 transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <BrainCircuit className="w-5 h-5" /> 立即生成管理洞察
                </button>
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="w-12 h-12 text-blue-400 animate-spin" />
                <p className="text-blue-100 animate-pulse font-medium">正在分析多维数据，请稍候...</p>
              </div>
            )}

            {insight && !loading && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 whitespace-pre-wrap text-slate-100 leading-relaxed text-sm">
                  {insight}
                </div>
                <button 
                  onClick={() => setInsight(null)}
                  className="text-white/60 hover:text-white text-xs font-medium flex items-center gap-1 mx-auto"
                >
                  重新生成
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
