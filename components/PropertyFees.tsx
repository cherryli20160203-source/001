
import React, { useState, useMemo } from 'react';
import { Search, Plus, Filter, Download, Calculator, Info, CheckCircle2, AlertCircle, RefreshCw, Edit3, Trash2, X, Check, CreditCard } from 'lucide-react';
import { INITIAL_PROPERTY_FEES, RATES } from '../constants';
import { PaymentStatus, Tenant, PropertyFeeRecord } from '../types';

interface PropertyFeesProps {
  tenants: Tenant[];
}

const PropertyFees: React.FC<PropertyFeesProps> = ({ tenants }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('2023-11');
  const [localFees, setLocalFees] = useState<PropertyFeeRecord[]>(INITIAL_PROPERTY_FEES);
  
  // 弹窗状态
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<PropertyFeeRecord>>({
    tenantId: '',
    month: selectedMonth,
    amount: 0,
    status: PaymentStatus.PENDING,
  });

  // 计算费用的核心逻辑：面积 * 单价
  const calculateDefaultFee = (tenantId: string) => {
    const tenant = tenants.find(t => t.id === tenantId);
    if (!tenant) return 0;
    // 优先使用租户档案中的月物业费，如果没有则使用全局单价计算
    return tenant.monthlyFee || (tenant.area * RATES.PROPERTY_FEE_PER_SQM);
  };

  // 搜索过滤后的租户（显示所有租户，以便查看其账单状态）
  const filteredTenants = useMemo(() => {
    return tenants.filter(tenant => 
      tenant.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.roomNumber.includes(searchTerm)
    );
  }, [tenants, searchTerm]);

  // 获取特定租户在选定月份的账单记录
  const getFeeRecord = (tenantId: string) => {
    return localFees.find(f => f.tenantId === tenantId && f.month === selectedMonth);
  };

  // 打开弹窗：新增或编辑
  const handleOpenModal = (record?: PropertyFeeRecord, tenantId?: string) => {
    if (record) {
      setIsEditMode(true);
      setEditingId(record.id);
      setFormData({ ...record });
    } else {
      setIsEditMode(false);
      setEditingId(null);
      const initialTenantId = tenantId || (tenants.length > 0 ? tenants[0].id : '');
      setFormData({
        tenantId: initialTenantId,
        month: selectedMonth,
        amount: calculateDefaultFee(initialTenantId),
        status: PaymentStatus.PENDING,
      });
    }
    setIsModalOpen(true);
  };

  const handleTenantChange = (id: string) => {
    setFormData({
      ...formData,
      tenantId: id,
      amount: calculateDefaultFee(id)
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditMode && editingId) {
      setLocalFees(prev => prev.map(f => f.id === editingId ? { ...formData as PropertyFeeRecord } : f));
    } else {
      const newRecord: PropertyFeeRecord = {
        ...formData as PropertyFeeRecord,
        id: Math.random().toString(36).substr(2, 9),
      };
      setLocalFees([newRecord, ...localFees]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这条物业费记录吗？删除后将恢复为未出账状态。')) {
      setLocalFees(prev => prev.filter(f => f.id !== id));
    }
  };

  // 统计数据计算
  const stats = useMemo(() => {
    const totalExpected = tenants.reduce((sum, t) => sum + calculateDefaultFee(t.id), 0);
    const totalCollected = localFees
      .filter(f => f.month === selectedMonth && f.status === PaymentStatus.PAID)
      .reduce((sum, f) => sum + f.amount, 0);
    const collectionRate = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;
    
    return { totalExpected, totalCollected, collectionRate };
  }, [tenants, localFees, selectedMonth]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">每月物业费收缴明细</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-black rounded uppercase tracking-tighter">财务核销模式</span>
            <p className="text-slate-500 text-sm italic">当前月份：{selectedMonth}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all font-bold text-sm"
          >
            <Plus className="w-4 h-4" /> 手动出账
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all font-medium text-sm">
            <Download className="w-4 h-4" /> 导出报表
          </button>
        </div>
      </header>

      {/* 实时收缴概览看板 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-slate-400 text-xs font-bold uppercase mb-2">本月预计应收总额</p>
          <div className="flex items-end gap-2">
            <h3 className="text-3xl font-black text-slate-800">¥{stats.totalExpected.toLocaleString()}</h3>
            <span className="text-slate-400 text-sm mb-1">/ {tenants.length} 户</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-green-500 text-xs font-bold uppercase mb-2">已入账实收金额</p>
          <div className="flex items-end gap-2">
            <h3 className="text-3xl font-black text-green-600">¥{stats.totalCollected.toLocaleString()}</h3>
            <div className="flex items-center text-xs font-bold text-green-500 mb-1">
              <CheckCircle2 className="w-3 h-3 mr-1" /> 已核销
            </div>
          </div>
        </div>
        <div className="bg-slate-900 p-6 rounded-3xl shadow-xl shadow-slate-200 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-slate-400 text-xs font-bold uppercase mb-2">当前收缴率</p>
            <h3 className="text-3xl font-black text-white">{stats.collectionRate}%</h3>
            <div className="w-full bg-white/10 h-1.5 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-blue-500 h-full transition-all duration-1000 ease-out"
                style={{ width: `${stats.collectionRate}%` }}
              ></div>
            </div>
          </div>
          <Calculator className="absolute -right-4 -bottom-4 w-24 h-24 text-white/5" />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/30">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="搜索企业名称或房间号..." 
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <select 
              className="border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 outline-none bg-white focus:ring-2 focus:ring-blue-500/10"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="2023-11">2023年11月账期</option>
              <option value="2023-10">2023年10月账期</option>
              <option value="2023-09">2023年09月账期</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">楼层房间</th>
                <th className="px-6 py-4">租户企业信息</th>
                <th className="px-6 py-4">计费参考 (面积/总额)</th>
                <th className="px-6 py-4 text-right">应收金额</th>
                <th className="px-6 py-4 text-center">当前状态</th>
                <th className="px-6 py-4 text-right">账务操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTenants.map((tenant) => {
                const record = getFeeRecord(tenant.id);
                const status = record?.status || PaymentStatus.PENDING;
                const amount = record ? record.amount : calculateDefaultFee(tenant.id);
                
                return (
                  <tr key={tenant.id} className="hover:bg-blue-50/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="w-12 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center font-bold text-slate-700 text-xs shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                        {tenant.roomNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800 text-sm">{tenant.companyName}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                         <span className="text-[10px] text-slate-400 flex items-center gap-1">
                           <Info className="w-3 h-3" /> 签约面积: {tenant.area} m²
                         </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-[11px] text-slate-500">
                        {tenant.area} m² × ¥{tenant.unitPrice || RATES.PROPERTY_FEE_PER_SQM}/m²
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className={`text-base font-black ${record ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                        ¥{amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter border ${
                        status === PaymentStatus.PAID ? 'bg-green-50 text-green-700 border-green-100' :
                        status === PaymentStatus.PENDING ? 'bg-amber-50 text-amber-700 border-amber-100' :
                        'bg-red-50 text-red-700 border-red-100'
                      }`}>
                        {status === PaymentStatus.PAID ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                        {!record ? '未出账' : 
                         status === PaymentStatus.PAID ? '已收' : 
                         status === PaymentStatus.PENDING ? '待收' : '已逾期'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(record, tenant.id)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="修改账单"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {record && (
                          <button 
                            onClick={() => handleDelete(record.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="作废账单"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 修改/新增账单弹窗 */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-blue-600" />
                {isEditMode ? '修改物业费账单' : '手动生成月度账单'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">关联租户</label>
                  <select 
                    disabled={isEditMode}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium bg-white disabled:bg-slate-50 disabled:text-slate-400"
                    value={formData.tenantId}
                    onChange={(e) => handleTenantChange(e.target.value)}
                  >
                    {tenants.map(t => (
                      <option key={t.id} value={t.id}>[{t.roomNumber}] {t.companyName}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-600">对应月份</label>
                    <input 
                      type="month" 
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                      value={formData.month}
                      onChange={e => setFormData({...formData, month: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-600">收缴状态</label>
                    <select 
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium bg-white"
                      value={formData.status}
                      onChange={e => setFormData({...formData, status: e.target.value as PaymentStatus})}
                    >
                      <option value={PaymentStatus.PENDING}>待收 (待财务确认)</option>
                      <option value={PaymentStatus.PAID}>已收 (已入账核销)</option>
                      <option value={PaymentStatus.OVERDUE}>已逾期 (发送催款)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">账单金额 (可手动调整)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">¥</span>
                    <input 
                      required 
                      type="number" 
                      step="0.01"
                      className="w-full pl-8 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-black text-xl text-slate-800"
                      value={formData.amount}
                      onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-1 rounded border">
                      计费参考: {calculateDefaultFee(formData.tenantId || '').toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex gap-3">
                <Info className="w-5 h-5 text-blue-600 shrink-0" />
                <p className="text-xs text-blue-800 leading-relaxed">
                  调整后的金额将作为最终核销依据。如因中途退租或享受租金优惠产生的金额差异，请务必在财务备注中说明。
                </p>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-all">
                  取消操作
                </button>
                <button type="submit" className="flex-[2] py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" /> 确认提交账单
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyFees;
