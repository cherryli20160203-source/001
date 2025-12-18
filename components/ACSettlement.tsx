
import React, { useState } from 'react';
import { Wind, Info, CreditCard, Calculator, ArrowRightLeft, UserCheck } from 'lucide-react';
import { INITIAL_AC_RECORDS, RATES } from '../constants';
import { Tenant } from '../types';

interface ACSettlementProps {
  tenants: Tenant[];
}

const ACSettlement: React.FC<ACSettlementProps> = ({ tenants }) => {
  // 状态管理：公摊总金额录入
  const [publicPool, setPublicPool] = useState<number>(5000);
  
  // 计算楼宇当前总租赁面积 (实时同步自租户管理)
  const totalLeasedArea = tenants.reduce((sum, t) => sum + t.area, 0);

  // 计算本月分摊统计
  const totalUsageCost = INITIAL_AC_RECORDS.reduce((sum, r) => {
    // 确保只计算当前存在的租户
    if (tenants.some(t => t.id === r.tenantId)) {
      return sum + r.totalCost;
    }
    return sum;
  }, 0);
  
  const totalFinalSettlement = totalUsageCost + publicPool;

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">空调能耗费用结算</h2>
          <p className="text-slate-500">已同步 <span className="text-blue-600 font-bold">{tenants.length}</span> 家客户信息。基于面积占比自动计算公摊。</p>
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
                <h3 className="text-lg font-bold">费用结算概览</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-slate-400 text-xs">实时总面积</p>
                  <p className="text-2xl font-black">{totalLeasedArea.toLocaleString()} <span className="text-sm font-normal opacity-60">m²</span></p>
                </div>
                <div className="space-y-1">
                  <p className="text-slate-400 text-xs">计费租户数</p>
                  <p className="text-2xl font-black">{tenants.length} <span className="text-sm font-normal opacity-60">家</span></p>
                </div>
              </div>
              <div className="pt-4 border-t border-white/10 flex gap-6">
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold">分户使用费</p>
                  <p className="text-lg font-bold">¥{totalUsageCost.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-blue-400 text-[10px] uppercase font-bold">本月公摊池</p>
                  <p className="text-lg font-bold">¥{publicPool.toLocaleString()}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-center items-center md:items-end text-center md:text-right">
              <p className="text-slate-400 text-sm mb-1 uppercase tracking-widest font-black">预计结算总计 (全楼)</p>
              <p className="text-5xl font-black text-blue-500">¥{totalFinalSettlement.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              <div className="mt-6 flex gap-2">
                <button className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                  <UserCheck className="w-4 h-4" /> 下发本月账单
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 公摊金额录入卡片 */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800">公摊费用录入</h3>
          </div>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            在此录入本月全楼中央空调系统的公摊能耗总额。系统将根据租户管理中登记的最新面积自动进行二次分配。
          </p>
          <div className="space-y-6 flex-1">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600">待分摊总金额 (元)</label>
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
                <span className="text-slate-500 font-medium">当前分摊系数</span>
                <span className="text-slate-800 font-bold">{(publicPool / (totalLeasedArea || 1)).toFixed(4)} 元/m²</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-full opacity-30 animate-pulse"></div>
              </div>
              <p className="text-[10px] text-slate-400 italic text-center">系统已实时同步租户管理中的租赁面积</p>
            </div>
          </div>
        </div>
      </div>

      {/* 结算明细表格 */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
          <h3 className="font-bold text-slate-800">自动计算：租户结算明细表</h3>
          <div className="text-xs text-slate-400 font-medium">按面积占比: (客户面积 / {totalLeasedArea.toLocaleString()} m²) × ¥{publicPool.toLocaleString()}</div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">客户房间 / 企业名称</th>
                <th className="px-6 py-4 text-center">同步面积 (m²)</th>
                <th className="px-6 py-4 text-center">面积占比</th>
                <th className="px-6 py-4 text-right">分户使用费 (A)</th>
                <th className="px-6 py-4 text-right">计算分摊费 (B)</th>
                <th className="px-6 py-4 text-right text-blue-600">本月结算总计</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tenants.map((tenant) => {
                const record = INITIAL_AC_RECORDS.find(r => r.tenantId === tenant.id);
                const usageCost = record ? record.totalCost : 0;
                
                // 根据客户面积自动计算公摊费用
                const sharingCost = totalLeasedArea > 0 ? (tenant.area / totalLeasedArea) * publicPool : 0;
                const totalSettlement = usageCost + sharingCost;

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
                    <td className="px-6 py-4 text-right text-sm font-medium text-slate-500">¥{usageCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                       <div className="inline-block text-right">
                          <p className="text-sm font-bold text-blue-600">¥{sharingCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                       </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="text-base font-black text-slate-900 group-hover:text-blue-700">¥{totalSettlement.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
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
             <p className="text-slate-400 text-sm">暂无同步的租户信息，请先在“租户管理”中添加客户</p>
          </div>
        )}
      </div>

      <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5" />
        <div className="text-xs text-blue-800 leading-relaxed">
          <p className="font-bold mb-1">自动同步机制说明：</p>
          本模块已通过全局状态管理与“租户管理”模块实时同步。任何在租户管理中新增、修改或删除的租户面积信息，都会立即反映在上述公摊计算中，无需手动干预。
        </div>
      </div>
    </div>
  );
};

export default ACSettlement;
