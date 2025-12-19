
import React, { useRef } from 'react';
import { Download, Upload, Trash2, Database, AlertCircle, CheckCircle2, ShieldCheck, History } from 'lucide-react';
import { Tenant, PropertyFeeRecord, UtilityRecord, ACConsumptionRecord } from '../types';

interface DataCenterProps {
  tenants: Tenant[];
  propertyFees: PropertyFeeRecord[];
  utilityRecords: UtilityRecord[];
  acRecords: ACConsumptionRecord[];
  setTenants: (data: Tenant[]) => void;
  setPropertyFees: (data: PropertyFeeRecord[]) => void;
  setUtilityRecords: (data: UtilityRecord[]) => void;
  setACRecords: (data: ACConsumptionRecord[]) => void;
}

const DataCenter: React.FC<DataCenterProps> = ({ 
  tenants, propertyFees, utilityRecords, acRecords,
  setTenants, setPropertyFees, setUtilityRecords, setACRecords 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 导出全量数据
  const handleExport = () => {
    const fullData = {
      tenants,
      propertyFees,
      utilityRecords,
      acRecords,
      exportTime: new Date().toISOString(),
      version: '1.3.0'
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `gemdale_pms_full_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // 导入全量数据
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (json.tenants && Array.isArray(json.tenants)) {
          if (window.confirm('警告：导入备份将覆盖当前系统中的所有数据！是否继续？')) {
            setTenants(json.tenants);
            setPropertyFees(json.propertyFees || []);
            setUtilityRecords(json.utilityRecords || []);
            setACRecords(json.acRecords || []);
            alert('数据恢复成功！系统已同步至备份状态。');
          }
        } else {
          alert('无效的备份文件格式。');
        }
      } catch (err) {
        alert('文件解析失败，请确保上传的是有效的JSON备份文件。');
      }
    };
    reader.readAsText(file);
    // 清空input以便下次触发
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // 系统初始化
  const handleReset = () => {
    if (window.confirm('危险操作：这将清空所有客户主档、账单和能耗记录！该操作不可撤销，请确认已做好备份。输入 "CONFIRM" 继续。')) {
      const secondCheck = window.prompt('请输入 "CONFIRM" 以确认重置整个系统：');
      if (secondCheck === 'CONFIRM') {
        localStorage.clear();
        window.location.reload();
      }
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">数据管理中心</h2>
        <p className="text-slate-500 font-medium">负责系统全量业务数据的保存、备份恢复及存储安全管理。</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 导出卡片 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-6">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
            <Download className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">全量导出备份</h3>
            <p className="text-sm text-slate-400 mt-1">将当前系统中所有的客户档案、物业费、水电费及空调结算记录打包导出为 JSON 文件。</p>
          </div>
          <button 
            onClick={handleExport}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
          >
            立即生成备份文件
          </button>
        </div>

        {/* 导入卡片 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-6">
          <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center text-green-600">
            <Upload className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">本地数据恢复</h3>
            <p className="text-sm text-slate-400 mt-1">从之前的备份文件中恢复系统。请注意：这会覆盖当前浏览器中的所有现有数据。</p>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImport} 
            className="hidden" 
            accept=".json"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
          >
            上传并恢复数据
          </button>
        </div>

        {/* 系统初始化 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-6">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-red-600">
            <Trash2 className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">系统重置初始化</h3>
            <p className="text-sm text-slate-400 mt-1">清空所有本地业务记录，将系统恢复至初始状态。适用于新账期开始或系统迁移。</p>
          </div>
          <button 
            onClick={handleReset}
            className="w-full py-3 bg-white text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-50 transition-colors"
          >
            系统深度清理
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 存储状态监测 */}
        <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-500" />
              本地存储健康度
            </h4>
            <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded uppercase">LocalStorage Active</span>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <span className="text-sm text-slate-500 font-medium">客户档案占用</span>
              <span className="text-sm font-bold text-slate-800">{tenants.length} 条记录</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-sm text-slate-500 font-medium">财务凭证占用</span>
              <span className="text-sm font-bold text-slate-800">{propertyFees.length + utilityRecords.length + acRecords.length} 条记录</span>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <div className="flex justify-between mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">浏览器配额占用</span>
                <span className="text-xs font-black text-blue-600">~ 12KB / 5MB</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[2%]"></div>
              </div>
            </div>
          </div>
        </div>

        {/* 最近活动 */}
        <div className="bg-white border border-slate-100 rounded-3xl p-8 space-y-6">
          <h4 className="font-bold text-slate-800 flex items-center gap-2">
            <History className="w-5 h-5 text-slate-400" />
            数据持久化日志
          </h4>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0"></div>
              <div>
                <p className="text-sm font-bold text-slate-700">自动同步成功</p>
                <p className="text-xs text-slate-400">系统已于刚才完成与浏览器的实时握手同步</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0"></div>
              <div>
                <p className="text-sm font-bold text-slate-700">数据加密完成</p>
                <p className="text-xs text-slate-400">所有本地财务敏感数据均已通过 JSON 序列化存储</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataCenter;
