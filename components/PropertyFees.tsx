
import React, { useState, useMemo } from 'react';
import { Search, Plus, Download, Calculator, Info, CheckCircle2, AlertCircle, Edit3, Trash2, X, Check, CreditCard, RefreshCw, Zap } from 'lucide-react';
import { RATES } from '../constants';
import { PaymentStatus, Tenant, PropertyFeeRecord } from '../types';

interface PropertyFeesProps {
  tenants: Tenant[];
  localFees: PropertyFeeRecord[];
  setLocalFees: React.Dispatch<React.SetStateAction<PropertyFeeRecord[]>>;
}

const PropertyFees: React.FC<PropertyFeesProps> = ({ tenants, localFees, setLocalFees }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  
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

  // 核心逻辑：获取客户主档中定义的月度物业费
  const getMasterMonthlyFee = (tenantId: string) => {
    const tenant = tenants.find(t => t.id === tenantId);
    if (!tenant) return 0;
    // 优先使用主档计算好的 monthlyFee，兜底使用面积*单价
    return tenant.monthlyFee || (tenant.area * (tenant.unitPrice || RATES.PROPERTY_FEE_PER_SQM));
  };

  const filteredTenants = useMemo(() => {
    return tenants.filter(tenant => 
      tenant.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.roomNumber.includes(searchTerm)
    );
  }, [tenants, searchTerm]);

  const getFeeRecord = (tenantId: string) => {
    return localFees.find(f => f.tenantId === tenantId && f.month === selectedMonth);
  };

  // 批量生成/同步账单逻辑
  const handleBatchSync = () => {
    const confirmMsg = `将根据客户管理中的计费标准，为【${selectedMonth}】账期未生成账单的客户批量创建记录。是否继续？`;
    if (window.confirm(confirmMsg)) {
      const newRecords: PropertyFeeRecord[] = [];
      tenants.forEach(tenant => {
        const existing = getFeeRecord(tenant.id);
        if (!existing) {
          newRecords.push({
            id: Math.random().toString(36).substr(2, 9),
            tenantId: tenant.id,
            month: selectedMonth,
            amount: getMasterMonthlyFee(tenant.id),
            status: PaymentStatus.PENDING,
          });
        }
      });

      if (newRecords.length > 0) {
        setLocalFees(prev => [...newRecords, ...prev]);
        alert(`成功同步并生成了 ${newRecords.length} 笔月度账单。`);
      } else {
        alert('当前账期所有客户账单已存在，无需重复同步。');
      }
    }
  };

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
        amount: getMasterMonthlyFee(initialTenantId),
        status: PaymentStatus.PENDING,
      });
    }
    setIsModalOpen(true);
  };

  const handleTenantChange = (id: string) => {
    setFormData({
      ...formData,
      tenantId: id,
      amount: getMasterMonthlyFee(id)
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
    if (window.confirm('确定要作废这条账单记录吗？作废后相关数据将从本地存储中永久移除。')) {
      setLocalFees(prev => prev.filter(f => f.id !== id));
    }
  };

  const stats = useMemo(() => {
    const totalExpected = tenants.reduce((sum, t) => sum + getMasterMonthlyFee(t.id), 0);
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
          <h2 className="text-2xl font-bold text-slate-800">物业费收缴管理</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-black rounded uppercase tracking-tighter">已关联客户主档计费标准</span>
            <p className="text-slate-500 text-sm italic">当前账期：{selectedMonth}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleBatchSync}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 shadow-lg transition-all font-bold text-sm"
          >
            <Zap className="w-4 h-4 text-yellow-400" /> 同步主档并生成账单
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all font-bold text-sm"
          >
            <Plus className="w-4 h-4" /> 录入单笔实收
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-slate-400 text-xs font-bold uppercase mb-2">本期应收总计 (主档关联)</p>
          <div className="flex items-end gap-2">
            <h3 className="text-3xl font-black text-slate-800">¥{stats.totalExpected.toLocaleString()}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-green-500 text-xs font-bold uppercase mb-2">本期实收已录入</p>
          <div className="flex items-end gap-2">
            <h3 className="text-3xl font-black text-green-600">¥{stats.totalCollected.toLocaleString()}</h3>
          </div>
        </div>
        <div className="bg-blue-600 p-6 rounded-3xl shadow-xl relative overflow-hidden text-white">
          <div className="absolute right-[-10%] top-[-10%] opacity-10">
             <RefreshCw className="w-32 h-32 animate-spin-slow" />
          </div>
          <p className="text-blue-100 text-xs font-bold uppercase mb-2">本期综合收缴率</p>
          <h3 className="text-3xl font-black">{stats.collectionRate}%</h3>
          <div className="w-full bg-white/20 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-white h-full transition-all duration-1000" style={{ width: `${stats.collectionRate}%` }}></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/30">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="搜索企业或房间号..." 
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl outline-none transition-all text-sm focus:ring-4 focus:ring-blue-500/5"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-slate-400 uppercase">选择查询账期</label>
            <input 
              type="month"
              className="border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 outline-none bg-white focus:ring-4 focus:ring-blue-500/5"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">楼宇房间</th>
                <th className="px-6 py-4">客户企业名称</th>
                <th className="px-6 py-4 text-right">账单金额 (关联主档)</th>
                <th className="px-6 py-4 text-center">当前缴费状态</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTenants.map((tenant) => {
                const record = getFeeRecord(tenant.id);
                const status = record?.status || PaymentStatus.PENDING;
                // 显示时，如果已存在记录则用记录金额，否则显示主档金额（作为预览）
                const displayAmount = record ? record.amount : getMasterMonthlyFee(tenant.id);
                const isSyncWithMaster = record && record.amount === getMasterMonthlyFee(tenant.id);
                
                return (
                  <tr key={tenant.id} className="hover:bg-blue-50/20 transition-colors group">
                    <td className="px-6 py-4 text-sm font-bold text-slate-700">{tenant.roomNumber}</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-800">{tenant.companyName}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className={`font-black ${record ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                          ¥{displayAmount.toLocaleString()}
                        </span>
                        {record && !isSyncWithMaster && (
                          <span className="text-[10px] text-amber-500 font-bold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> 非标准单价
                          </span>
                        )}
                        {!record && (
                          <span className="text-[10px] text-blue-500 font-bold">待同步</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1.5 rounded-full text-[10px] font-black border ${
                        status === PaymentStatus.PAID 
                          ? 'bg-green-50 text-green-700 border-green-100' 
                          : record 
                            ? 'bg-amber-50 text-amber-700 border-amber-100' 
                            : 'bg-slate-50 text-slate-400 border-slate-100'
                      }`}>
                        {status === PaymentStatus.PAID ? '已核销入账' : record ? '已生成待付' : '未生成账单'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(record, tenant.id)} 
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title={record ? "编辑账单" : "立即创建账单"}
                        >
                          {record ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </button>
                        {record && (
                          <button 
                            onClick={() => handleDelete(record.id)} 
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="作废记录"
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

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-blue-600" />
                {isEditMode ? '修改物业费账单' : '录入物业费实收'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">关联客户 (主档锁定)</label>
                  <select 
                    disabled={isEditMode}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/5 disabled:bg-slate-50 disabled:text-slate-400"
                    value={formData.tenantId}
                    onChange={(e) => handleTenantChange(e.target.value)}
                  >
                    {tenants.map(t => <option key={t.id} value={t.id}>[{t.roomNumber}] {t.companyName}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-600">所属账期</label>
                    <input type="month" className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/5" value={formData.month} onChange={e => setFormData({...formData, month: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-600">支付状态</label>
                    <select className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/5" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as PaymentStatus})}>
                      <option value={PaymentStatus.PENDING}>待收账单</option>
                      <option value={PaymentStatus.PAID}>确认已收</option>
                      <option value={PaymentStatus.OVERDUE}>已逾期</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-sm font-bold text-slate-600">结算金额 (元)</label>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, amount: getMasterMonthlyFee(formData.tenantId!)})}
                      className="text-[10px] font-black text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded"
                    >
                      <RefreshCw className="w-2.5 h-2.5" /> 恢复为主档金额
                    </button>
                  </div>
                  <div className="relative">
                     <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">¥</span>
                     <input 
                      required 
                      type="number" 
                      className="w-full pl-10 pr-4 py-4 border border-slate-200 rounded-2xl font-black text-3xl text-slate-800 focus:ring-4 focus:ring-blue-500/5 transition-all outline-none" 
                      value={formData.amount} 
                      onChange={e => setFormData({...formData, amount: Number(e.target.value)})} 
                     />
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 rounded-2xl p-4 flex gap-3">
                 <Info className="w-5 h-5 text-amber-500 shrink-0" />
                 <p className="text-xs text-amber-700 leading-relaxed">
                   系统已自动载入该客户在“客户管理”中配置的月物业费标准：<span className="font-bold">¥{getMasterMonthlyFee(formData.tenantId!).toLocaleString()}</span>。如有临时调整可手动修改。
                 </p>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3.5 text-slate-600 font-bold hover:bg-slate-50 rounded-2xl transition-all">取消操作</button>
                <button type="submit" className="flex-[2] py-3.5 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" /> 确认入库存档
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
