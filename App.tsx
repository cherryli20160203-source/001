
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import PropertyFees from './components/PropertyFees';
import Utilities from './components/Utilities';
import ACSettlement from './components/ACSettlement';
import Reports from './components/Reports';
import Tenants from './components/Tenants';
import { Bell, Search, User } from 'lucide-react';
import { TENANTS as INITIAL_TENANTS } from './constants';
import { Tenant } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [tenants, setTenants] = useState<Tenant[]>(INITIAL_TENANTS);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'property-fees': return <PropertyFees tenants={tenants} />;
      case 'utilities': return <Utilities tenants={tenants} />;
      case 'ac-settlement': return <ACSettlement tenants={tenants} />;
      case 'reports': return <Reports />;
      case 'tenants': return <Tenants tenants={tenants} setTenants={setTenants} />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm shadow-slate-100/50">
          <div className="flex items-center gap-4 text-slate-500">
             <span className="text-sm font-medium">金地商管资产运营平台 v1.1</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="快速定位租户..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500/20 outline-none w-64 transition-all"
              />
            </div>
            
            <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="flex items-center gap-3 pl-6 border-l border-slate-100">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-800">金地主管 01</p>
                <p className="text-[10px] text-slate-400 uppercase font-black">Gemdale Manager</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                <User className="w-6 h-6" />
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <div className="p-8 max-w-7xl mx-auto w-full flex-1 animate-in fade-in duration-500">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
