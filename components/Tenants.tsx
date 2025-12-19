
import React, { useState } from 'react';
import { Search, UserPlus, Calendar, Phone, MapPin, Edit3, Trash2, X, Check, Calculator, Info, AlertTriangle, Download, DatabaseBackup } from 'lucide-react';
import { Tenant } from '../types';
import { RATES } from '../constants';

interface TenantsProps {
  tenants: Tenant[];
  setTenants: React.Dispatch<React.SetStateAction<Tenant[]>>;
}

const Tenants: React.FC<TenantsProps> = ({ tenants, setTenants }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const initialFormState: Partial<Tenant> = {
    roomNumber: '',
    companyName: '',
    area: 0,
    contactName: '',
    phoneNumber: '',
    contractStart: '',
    contractEnd: '',
    unitPrice: RATES.PROPERTY_FEE_PER_SQM,
    monthlyFee: 0,
    memo: ''
  };

  const [formData, setFormData] = useState<Partial<Tenant>>(initialFormState);

  const calculatedMonthlyFee = (formData.area || 0) * (formData.unitPrice || 0);

  const openModal = (tenant?: Tenant) => {
    if (tenant) {
      setIsEditMode(true);
      setEditingId(tenant.id);
      setFormData({ ...tenant });
    } else {
      setIsEditMode(false);
      setEditingId(null);
      setFormData(initialFormState);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditMode && editingId) {
      setTenants(prev => prev.map(t => 
        t.id === editingId ? { ...formData as Tenant, monthlyFee: calculatedMonthlyFee } : t
      ));
    } else {
      const newTenant: Tenant = {
        ...formData as Tenant,
        id: Math.random().toString(36).substr(2, 9),
        monthlyFee: calculatedMonthlyFee,
      };
      setTenants([newTenant, ...tenants]);
    }
    setIsModalOpen(false);
    setFormData(initialFormState);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`【财务安全警告】确定要彻底注销客户 [${name}] 吗？\n该操作将永久删除其所有基础档案。请确保该客户已完成所有财务结算且不涉及未清缴的滞纳金。`)) {
      setTenants(prev => prev.filter(t => t.id !== id));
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
          <h2 className="text-2xl font-bold text-slate-800">客户主档管理</h2>
          <p className="text-slate-500 font-medium italic">当前园区共有 <span className="text-blue-600 font-black tracking-tight">{tenants.length}</span> 家在册客户。系统已启用实时存储。</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => openModal()}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all font-bold"
          >
            <UserPlus className="w-5 h-5" /> 录入新客户
          </button>
        </div>
      </header>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="快速搜索企业、房间号或联系人..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/80 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">楼宇房间</th>
                <th className="px-6 py-4">客户企业档案</th>
                <th className="px-6 py-4">计费合约 (单价/总额)</th>
                <th className="px-6 py-4">核心负责人</th>
                <th className="px-6 py-4 text-right">管理操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTenants.map((tenant) => (
                <tr key={tenant.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="w-12 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center font-bold text-slate-700 text-xs shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                      {tenant.roomNumber}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-800 text-sm group-hover:text-blue-700 transition-colors">{tenant.companyName}</p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <Calendar className="w-3 h-3" />
                        <span>租期: {tenant.contractStart} ~ {tenant.contractEnd}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-600">{tenant.area} m² × ¥{tenant.unitPrice}/m²</p>
                      <div className="inline-block px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[11px] font-black">
                        月缴: ¥{tenant.monthlyFee.toLocaleString()}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <p className="text-sm font-bold text-slate-700">{tenant.contactName}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1"><Phone className="w-3 h-3" /> {tenant.phoneNumber}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openModal(tenant)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="编辑档案"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(tenant.id, tenant.companyName)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="注销客户"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                {isEditMode ? <Edit3 className="w-6 h-6 text-blue-600" /> : <UserPlus className="w-6 h-6 text-blue-600" />}
                {isEditMode ? '修改客户档案' : '新客户入驻录入'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">客户全称</label>
                  <input required type="text" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                    placeholder="例如：泰克诺瓦科技" value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">分配房间号</label>
                  <input required type="text" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                    placeholder="12F-1205" value={formData.roomNumber} onChange={e => setFormData({...formData, roomNumber: e.target.value})} />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">租赁面积 (m²)</label>
                  <input required type="number" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                    value={formData.area} onChange={e => setFormData({...formData, area: Number(e.target.value)})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">计费单价 (元/m²/月)</label>
                  <div className="relative">
                    <input required type="number" step="0.01" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                      value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: Number(e.target.value)})} />
                    <Calculator className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">负责人姓名</label>
                  <input required type="text" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                    value={formData.contactName} onChange={e => setFormData({...formData, contactName: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">联系电话</label>
                  <input required type="text" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                    value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">合同生效日</label>
                  <input required type="date" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                    value={formData.contractStart} onChange={e => setFormData({...formData, contractStart: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-600">合同到期日</label>
                  <input required type="date" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium" 
                    value={formData.contractEnd} onChange={e => setFormData({...formData, contractEnd: e.target.value})} />
                </div>
              </div>

              <div className="bg-slate-900 rounded-2xl p-6 text-white flex justify-between items-center shadow-xl shadow-blue-900/10">
                <div>
                  <div className="flex items-center gap-2 opacity-80 text-[10px] font-black uppercase tracking-widest mb-1 text-blue-400">
                    <Check className="w-3 h-3" /> 物业费预估计算
                  </div>
                  <div className="text-[11px] opacity-70 font-medium">
                    公式：{formData.area || 0} m² × ¥{formData.unitPrice || 0}/m²
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 mb-1">预计月收益</p>
                  <p className="text-3xl font-black text-blue-400">¥{calculatedMonthlyFee.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3.5 text-slate-600 font-bold hover:bg-slate-50 rounded-2xl transition-all">
                  放弃修改
                </button>
                <button type="submit" className="flex-[2] py-3.5 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" /> 
                  {isEditMode ? '保存客户档案' : '确认客户入驻'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tenants;
