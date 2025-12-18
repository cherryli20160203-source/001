
import React, { useState } from 'react';
import { Search, UserPlus, Calendar, Phone, MapPin, Edit3, Trash2, X, Check, Calculator, Info, AlertTriangle } from 'lucide-react';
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

  // 自动计算月物业费
  const calculatedMonthlyFee = (formData.area || 0) * (formData.unitPrice || 0);

  // 打开录入/编辑弹窗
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
      // 执行更新逻辑
      setTenants(prev => prev.map(t => 
        t.id === editingId ? { ...formData as Tenant, monthlyFee: calculatedMonthlyFee } : t
      ));
    } else {
      // 执行新增逻辑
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
    if (window.confirm(`确定要彻底删除租户 [${name}] 的所有档案吗？此操作不可撤销，且会影响账单统计。`)) {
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
          <h2 className="text-2xl font-bold text-slate-800">租户管理</h2>
          <p className="text-slate-500 font-medium">当前园区共有 <span className="text-blue-600 font-bold">{tenants.length}</span> 家在册企业。</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all font-bold"
        >
          <UserPlus className="w-5 h-5" /> 录入新客户
        </button>
      </header>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50/50 border-b border-slate-100">
          <div className="relative max-w-md">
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
                <th className="px-6 py-4">企业档案</th>
                <th className="px-6 py-4">计费合约 (单价/总额)</th>
                <th className="px-6 py-4">核心联系人</th>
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
                        title="注销租户"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTenants.length === 0 && (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                <MapPin className="w-8 h-8 text-slate-200" />
              </div>
              <div>
                <p className="text-slate-800 font-bold">暂无相关租户数据</p>
                <p className="text-slate-400 text-sm">点击上方“录入新客户”开始管理您的写字楼资产</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 编辑/新增弹窗 */}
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
                  <label className="text-sm font-bold text-slate-600">企业全称</label>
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
                  <label className="text-sm font-bold text-slate-600">主要联系人</label>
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

              {/* 实时核算预览 */}
              <div className="bg-slate-900 rounded-2xl p-6 text-white flex justify-between items-center shadow-xl shadow-blue-900/10">
                <div>
                  <div className="flex items-center gap-2 opacity-80 text-[10px] font-black uppercase tracking-widest mb-1 text-blue-400">
                    <Check className="w-3 h-3" /> 合约月度物业费自动计算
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
              
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-600">管理备注 (选填)</label>
                <textarea className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all h-20 resize-none text-sm font-medium" 
                  placeholder="记录扩租意向、特殊物业条款、入驻纪念等..."
                  value={formData.memo} onChange={e => setFormData({...formData, memo: e.target.value})}
                ></textarea>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3.5 text-slate-600 font-bold hover:bg-slate-50 rounded-2xl transition-all">
                  放弃{isEditMode ? '修改' : '录入'}
                </button>
                <button type="submit" className="flex-[2] py-3.5 bg-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" /> 
                  {isEditMode ? '保存档案更新' : '确认客户入驻'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 leading-relaxed">
          <p className="font-bold mb-1">数据合规性提示：</p>
          修改租户面积或单价将**实时影响**后续生成的物业费清单和空调公摊计算。如果您正在进行合同变更，请确保已在纸质合同同步签署后再行更新系统档案。
        </div>
      </div>
    </div>
  );
};

export default Tenants;
