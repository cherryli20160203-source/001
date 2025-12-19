
import React, { useState } from 'react';
import { Droplets, Zap, Edit2, CheckCircle2, Plus, X, Check, Calculator, Search, Info, Clock, Trash2, Edit3, Hash } from 'lucide-react';
import { RATES } from '../constants';
import { UtilityRecord, PaymentStatus, Tenant } from '../types';

interface UtilitiesProps {
  tenants: Tenant[];
  records: UtilityRecord[];
  setRecords: React.Dispatch<React.SetStateAction<UtilityRecord[]>>;
}

const Utilities: React.FC<UtilitiesProps> = ({ tenants, records, setRecords }) => {
  const [activeTab, setActiveTab] = useState<'ELECTRICITY' | 'WATER'>('ELECTRICITY');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // 录入表单状态
  const [formData, setFormData] = useState({
    tenantId: '',
    meterName: '主表-01',
    month: new Date().toISOString().slice(0, 7),
    baseReading: 0,
    currentReading: 0,
    manualRate: 0,
  });

  // 获取默认单价
  const getDefaultRate = () => activeTab === 'ELECTRICITY' ? RATES.ELECTRICITY_PER_KWH : RATES.WATER_PER_TON;

  // 计算当前录入的用量和费用
  const currentUsage = Math.max(0, formData.currentReading - formData.baseReading);
  const currentCost = currentUsage * formData.manualRate;

  // 打开录入弹窗 (新增模式)
  const handleOpenAddModal = (tenantId?: string, base?: number) => {
    const targetTenantId = tenantId || (tenants.length > 0 ? tenants[0].id : '');
    setIsEditMode(false);
    setEditingRecordId(null);
    setFormData({
      tenantId: targetTenantId,
      meterName: '主表-01',
      month: new Date().toISOString().slice(0, 7),
      baseReading: base || 0,
      currentReading: 0,
      manualRate: getDefaultRate()
    });
    setIsModalOpen(true);
  };

  // 打开编辑弹窗 (修改模式)
  const handleOpenEditModal = (record: UtilityRecord) => {
    setIsEditMode(true);
    setEditingRecordId(record.id);
    setFormData({
      tenantId: record.tenantId,
      meterName: record.meterName,
      month: record.month,
      baseReading: record.baseReading,
      currentReading: record.currentReading,
      manualRate: record.rate
    });
    setIsModalOpen(true);
  };

  const handleSelectTenant = (id: string) => {
    // 默认查找该租户最新的记录底度
    const lastRecord = records
      .filter(r => r.tenantId === id && r.type === activeTab)
      .sort((a, b) => b.month.localeCompare(a.month))[0];
    
    setFormData({
      ...formData,
      tenantId: id,
      baseReading: lastRecord ? lastRecord.currentReading : 0
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tenantId) return;

    if (isEditMode && editingRecordId) {
      setRecords(prev => prev.map(r => r.id === editingRecordId ? {
        ...r,
        meterName: formData.meterName,
        month: formData.month,
        baseReading: formData.baseReading,
        currentReading: formData.currentReading,
        rate: formData.manualRate,
        totalCost: currentCost,
      } : r));
    } else {
      const newRecord: UtilityRecord = {
        id: Math.random().toString(36).substr(2, 9),
        tenantId: formData.tenantId,
        meterName: formData.meterName,
        month: formData.month,
        type: activeTab,
        baseReading: formData.baseReading,
        currentReading: formData.currentReading,
        rate: formData.manualRate,
        totalCost: currentCost,
        status: PaymentStatus.PENDING
      };
      setRecords([newRecord, ...records]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteRecord = (id: string) => {
    if (window.confirm('确定要彻底删除这条抄表记录吗？此操作将移除对应的费用数据。')) {
      setRecords(prev => prev.filter(r => r.id !== id));
    }
  };

  const filteredTenants = tenants.filter(t => 
    t.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.roomNumber.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">水电费能耗管理</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-black rounded uppercase tracking-tighter">多表位管理已启用</span>
            <p className="text-slate-500 text-sm italic">支持一个客户关联多个独立仪表进行分别核算。</p>
          </div>
        </div>
        <button 
          onClick={() => handleOpenAddModal()}
          disabled={tenants.length === 0}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" /> 快捷抄表录入
        </button>
      </header>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit shadow-inner">
          <button 
            onClick={() => setActiveTab('ELECTRICITY')}
            className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all ${activeTab === 'ELECTRICITY' ? 'bg-white text-amber-600 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Zap className="w-4 h-4" /> 电费档案
          </button>
          <button 
            onClick={() => setActiveTab('WATER')}
            className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all ${activeTab === 'WATER' ? 'bg-white text-blue-600 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Droplets className="w-4 h-4" /> 水费档案
          </button>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="搜索房间或客户名称..." 
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none text-sm focus:ring-4 focus:ring-blue-500/5 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTenants.map((tenant) => {
          const tenantRecords = records.filter(u => u.tenantId === tenant.id && u.type === activeTab);
          const isElectricity = activeTab === 'ELECTRICITY';
          
          return (
            <div key={tenant.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all overflow-hidden flex flex-col group border-b-4 border-b-transparent hover:border-b-blue-500">
              <div className={`p-5 flex justify-between items-center ${isElectricity ? 'bg-amber-50/40' : 'bg-blue-50/40'}`}>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-9 h-9 shrink-0 rounded-xl bg-white flex items-center justify-center text-[10px] font-black border border-slate-100 shadow-sm text-slate-500">
                      {tenant.roomNumber}
                    </span>
                    <span className="truncate">{tenant.companyName}</span>
                  </h4>
                </div>
              </div>
              
              <div className="p-5 flex-1 space-y-4">
                {tenantRecords.length > 0 ? (
                  tenantRecords.map((record) => (
                    <div key={record.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 relative group/item">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <Hash className="w-3.5 h-3.5 text-blue-500" />
                          <span className="text-xs font-black text-slate-700">{record.meterName}</span>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => handleOpenEditModal(record)} className="p-1.5 hover:bg-white rounded text-slate-400 hover:text-blue-600 transition-colors">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDeleteRecord(record.id)} className="p-1.5 hover:bg-white rounded text-slate-400 hover:text-red-600 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">上月底度</p>
                          <p className="text-sm font-mono font-bold text-slate-400">{record.baseReading.toFixed(1)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">本月读数</p>
                          <p className="text-sm font-mono font-bold text-slate-800">{record.currentReading.toFixed(1)}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-200/60">
                         <div>
                            <p className="text-[10px] text-slate-400 font-bold">用量: {(record.currentReading - record.baseReading).toFixed(1)} {isElectricity ? '度' : '吨'}</p>
                         </div>
                         <p className={`text-lg font-black ${isElectricity ? 'text-amber-600' : 'text-blue-600'}`}>
                           ¥{record.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                         </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-24 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl space-y-1 opacity-60">
                    <Calculator className="w-6 h-6 text-slate-200" />
                    <p className="text-[10px] text-slate-400 font-bold uppercase">本月暂无抄表数据</p>
                  </div>
                )}
                
                <button 
                  onClick={() => handleOpenAddModal(tenant.id, tenantRecords.length > 0 ? tenantRecords[0].currentReading : 0)}
                  className="w-full py-3 bg-slate-50 text-slate-600 rounded-2xl text-sm font-bold hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-blue-500/10"
                >
                  <Plus className="w-4 h-4" /> 添加新表计读数
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className={`p-6 border-b border-slate-100 flex justify-between items-center ${activeTab === 'ELECTRICITY' ? 'bg-amber-50' : 'bg-blue-50'}`}>
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                {activeTab === 'ELECTRICITY' ? <Zap className="w-6 h-6 text-amber-500 fill-amber-500" /> : <Droplets className="w-6 h-6 text-blue-500 fill-blue-500" />}
                {isEditMode ? '修改仪表数据' : '新增仪表抄表'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-600">选择客户</label>
                    <select 
                      required 
                      disabled={isEditMode}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 bg-white font-medium disabled:bg-slate-50 disabled:text-slate-400"
                      value={formData.tenantId}
                      onChange={(e) => handleSelectTenant(e.target.value)}
                    >
                      <option value="">请选择当前客户</option>
                      {tenants.map(t => (
                        <option key={t.id} value={t.id}>[{t.roomNumber}] {t.companyName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-800">仪表名称/编号 <span className="text-blue-500 font-black">*</span></label>
                    <input 
                      required
                      type="text"
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-600 font-bold"
                      placeholder="例如：主表-01 或 5楼分表"
                      value={formData.meterName}
                      onChange={e => setFormData({...formData, meterName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-600">结算周期</label>
                    <input 
                      type="month" 
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 font-medium"
                      value={formData.month}
                      onChange={e => setFormData({...formData, month: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-600">核算单价 (元)</label>
                    <div className="relative">
                      <input 
                        required
                        type="number"
                        step="0.01"
                        className="w-full pl-8 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-600 font-black text-blue-700 bg-blue-50/30"
                        value={formData.manualRate}
                        onChange={e => setFormData({...formData, manualRate: Number(e.target.value)})}
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">¥</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-600 text-slate-400">上次底度</label>
                    <input 
                      required 
                      type="number" 
                      step="0.1"
                      className="w-full px-4 py-3 border border-slate-100 rounded-xl outline-none bg-slate-50 text-slate-400 font-mono"
                      value={formData.baseReading}
                      onChange={e => setFormData({...formData, baseReading: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-800">本次读数</label>
                    <input 
                      required 
                      type="number" 
                      step="0.1"
                      autoFocus
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-600 font-mono font-bold text-lg"
                      value={formData.currentReading || ''}
                      onChange={e => setFormData({...formData, currentReading: Number(e.target.value)})}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 rounded-3xl p-6 text-white space-y-4 shadow-xl">
                <div className="flex justify-between items-center border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                     <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                     <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">该仪表本次消耗</span>
                  </div>
                  <span className="text-2xl font-black text-blue-400">{currentUsage.toFixed(1)} <span className="text-xs font-normal text-white/50">{activeTab === 'ELECTRICITY' ? '度' : '吨'}</span></span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">账单金额</span>
                  <span className="text-3xl font-black text-white">¥{currentCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <div className="flex gap-4 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3.5 text-slate-600 font-bold hover:bg-slate-50 rounded-2xl transition-all">取消</button>
                <button 
                  type="submit" 
                  className="flex-[2] py-3.5 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" /> {isEditMode ? '保存修改' : '确认入账'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Utilities;
