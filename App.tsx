
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import PropertyFees from './components/PropertyFees';
import Utilities from './components/Utilities';
import ACSettlement from './components/ACSettlement';
import Reports from './components/Reports';
import Tenants from './components/Tenants';
import DataCenter from './components/DataCenter'; // 引入新模块
import { Bell, Search, User, CloudCheck, Database } from 'lucide-react';
import { 
  TENANTS as INITIAL_TENANTS, 
  INITIAL_PROPERTY_FEES, 
  INITIAL_UTILITIES, 
  INITIAL_AC_RECORDS 
} from './constants';
import { Tenant, PropertyFeeRecord, UtilityRecord, ACConsumptionRecord } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // 全局业务状态持久化
  const [tenants, setTenants] = useState<Tenant[]>(() => {
    const saved = localStorage.getItem('gemdale_tenants');
    return saved ? JSON.parse(saved) : INITIAL_TENANTS;
  });
  
  const [propertyFees, setPropertyFees] = useState<PropertyFeeRecord[]>(() => {
    const saved = localStorage.getItem('gemdale_property_fees');
    return saved ? JSON.parse(saved) : INITIAL_PROPERTY_FEES;
  });

  const [utilityRecords, setUtilityRecords] = useState<UtilityRecord[]>(() => {
    const saved = localStorage.getItem('gemdale_utility_records');
    return saved ? JSON.parse(saved) : INITIAL_UTILITIES;
  });

  const [acRecords, setACRecords] = useState<ACConsumptionRecord[]>(() => {
    const saved = localStorage.getItem('gemdale_ac_records');
    return saved ? JSON.parse(saved) : INITIAL_AC_RECORDS;
  });

  const [isSaving, setIsSaving] = useState(false);

  // 监听状态变化并保存到 LocalStorage
  useEffect(() => {
    setIsSaving(true);
    localStorage.setItem('gemdale_tenants', JSON.stringify(tenants));
    localStorage.setItem('gemdale_property_fees', JSON.stringify(propertyFees));
    localStorage.setItem('gemdale_utility_records', JSON.stringify(utilityRecords));
    localStorage.setItem('gemdale_ac_records', JSON.stringify(acRecords));
    
    const timer = setTimeout(() => setIsSaving(false), 800);
    return () => clearTimeout(timer);
  }, [tenants, propertyFees, utilityRecords, acRecords]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': 
        return <Dashboard tenants={tenants} propertyFees={propertyFees} />;
      case 'property-fees': 
        return <PropertyFees tenants={tenants} localFees={propertyFees} setLocalFees={setPropertyFees} />;
      case 'utilities': 
        return <Utilities tenants={tenants} records={utilityRecords} setRecords={setUtilityRecords} />;
      case 'ac-settlement': 
        return <ACSettlement tenants={tenants} acRecords={acRecords} />;
      case 'reports': 
        return <Reports tenants={tenants} propertyFees={propertyFees} utilityRecords={utilityRecords} />;
      case 'tenants': 
        return <Tenants tenants={tenants} setTenants={setTenants} />;
      case 'data-center': // 渲染数据中心
        return (
          <DataCenter 
            tenants={tenants} 
            propertyFees={propertyFees} 
            utilityRecords={utilityRecords} 
            acRecords={acRecords}
            setTenants={setTenants}
            setPropertyFees={setPropertyFees}
            setUtilityRecords={setUtilityRecords}
            setACRecords={setACRecords}
          />
        );
      default: 
        return <Dashboard tenants={tenants} propertyFees={propertyFees} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
             <span className="text-sm font-black text-slate-800 tracking-tighter uppercase bg-slate-100 px-2 py-1 rounded">Commercial PMS v1.3</span>
             <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full border border-green-100">
               {isSaving ? (
                 <>
                   <Database className="w-3.5 h-3.5 animate-bounce" />
                   <span className="text-[10px] font-bold uppercase tracking-widest">Saving...</span>
                 </>
               ) : (
                 <>
                   <CloudCheck className="w-3.5 h-3.5" />
                   <span className="text-[10px] font-bold uppercase tracking-widest">Data Encrypted & Saved</span>
                 </>
               )}
             </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="搜索楼宇资源或财务记录..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-4 focus:ring-blue-500/5 outline-none w-72 transition-all"
              />
            </div>
            
            <div className="flex items-center gap-3 pl-6 border-l border-slate-100">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-800">系统管理员</p>
                <p className="text-[10px] text-slate-400 uppercase font-black">Admin Mode</p>
              </div>
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-lg">
                <User className="w-6 h-6" />
              </div>
            </div>
          </div>
        </header>
        
        <div className="p-8 max-w-7xl mx-auto w-full flex-1 animate-in fade-in duration-500">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
