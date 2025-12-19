
import React, { useState } from 'react';
import { Wind, Info, CreditCard, Calculator, ArrowRightLeft, UserCheck } from 'lucide-react';
import { Tenant } from '../types';

interface ACSettlementProps {
  tenants: Tenant[];
}

const ACSettlement: React.FC<ACSettlementProps> = ({ tenants }) => {
  // 状态管理：公摊总金额录入
  const [publicPool, setPublicPool] = useState<number>(5000);
  
  // 计算楼宇当前总租赁面积 (实时同步自租户管理)
  const totalLeasedArea = tenants.reduce((sum, t) => sum + t.area, 0);

  // 计算本月分摊统计 (现在只考虑公摊池)
  const totalFinalSettlement = publicPool;

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">空调能耗费用结算</h2>
          <p className="text-slate-500">当前按公摊模式进行费用分摊。已同步 <span className="text-blue-600 font-bold">{tenants.length}</span> 家客户面积信息。</p>
        </div>
      </header>

      {/* 结算核心指标面板 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-8 -top-8 opacity-5">
            <Wind className="w-48 h-48" />
          </div>
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 rounded-xl">
                  <ArrowRightLeft className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold">公摊结算概览</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-slate-400 text-xs">实时总面积</p>
                  <p className="text-2xl font-black">{totalLeasedArea.toLocaleString()} <span className="text-sm font-normal opacity-60">m²</span></p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 text-xs">计费客户数</p>
                  <p className="text-2xl font-black">{tenants.length} <span className="text-sm font-normal opacity-60">家</span></p>
                </div>
              </div>
              <div className="pt-4 border-t border-white/10">
                <p className="text-blue-400 text-[10px] uppercase font-bold tracking-widest">待分摊能耗总额</p>
                <p className="text-2xl font-bold">¥{publicPool.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex flex-col justify-center items-center md:items-end text-center md:text-right">
              <p className="text-slate-400 text-sm mb-1 uppercase tracking-widest font-black">分摊后总额合计</p>
              <p className="text-5xl font-black text-blue-500">¥{totalFinalSettlement.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              <div className="mt-6">
                <button className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                  <UserCheck className="w-4 h-4" /> 下发本月空调账单
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 公摊金额录入卡片 */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800">费用池录入</h3>
          </div>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            录入本月全楼中央空调系统产生的能耗总金额。系统将根据客户登记的最新面积自动进行二次分摊。
          </p>
          <div className="space-y-6 flex-1">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600">本月待分摊总额 (元)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">¥</span>
                <input 
                  type="number" 
                  className="w-full pl-8 pr-4 py-4 bg-blue-50 border border-blue-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 font-black text-2xl text-blue-700 transition-all"
                  value={publicPool}
                  onChange={(e) => setPublicPool(Math.max(0, Number(e.target.value)))}
                />
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">当前单位面积分摊</span>
                <span className="text-slate-800 font-bold">{(publicPool / (totalLeasedArea || 1)).toFixed(4)} 元/m²</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-full opacity-30 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 结算明细表格 */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
          <h3 className="font-bold text-slate-800">客户空调费分摊明细</h3>
          <div className="text-xs text-slate-400 font-medium tracking-tight">
            计算逻辑: (客户面积 / 总租赁面积) × 待分摊总额
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">客户信息</th>
                <th className="px-6 py-4 text-center">租赁面积 (m²)</th>
                <th className="px-6 py-4 text-center">面积权重</th>
                <th className="px-6 py-4 text-right">分摊金额 (B)</th>
                <th className="px-6 py-4 text-right text-blue-600">本月应缴总额</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tenants.map((tenant) => {
                // 根据客户面积自动计算公摊费用
                const sharingCost = totalLeasedArea > 0 ? (tenant.area / totalLeasedArea) * publicPool : 0;
                const totalSettlement = sharingCost;

                return (
                  <tr key={tenant.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white border border-slate-100 rounded-lg flex items-center justify-center font-bold text-blue-600 text-xs shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          {tenant.roomNumber}
                        </div>
                        <p className="font-bold text-slate-800 text-sm">{tenant.companyName}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center text-sm font-semibold text-slate-600">{tenant.area}</td>
                    <td className="px-6 py-4 text-center">
                       <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
                         {totalLeasedArea > 0 ? ((tenant.area / totalLeasedArea) * 100).toFixed(2) : 0}%
                       </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                       <p className="text-sm font-bold text-slate-700">¥{sharingCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="text-base font-black text-blue-600">¥{totalSettlement.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {tenants.length === 0 && (
          <div className="p-12 text-center space-y-3">
             <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
               <Info className="w-8 h-8" />
             </div>
             <p className="text-slate-400 text-sm font-medium">请先在“客户管理”中录入企业面积信息</p>
          </div>
        )}
      </div>

      <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 mt-0.5" />
        <div className="text-xs text-amber-800 leading-relaxed">
          <p className="font-bold mb-1">分摊规则提醒：</p>
          当前空调计费已根据要求调整为“纯面积公摊”模式，不再依赖独立空调表计 A。系统将严格按照“客户面积 / 总租赁面积”的比例自动切分录入的总金额。
        </div>
      </div>
    </div>
  );
};

export default ACSettlement;
