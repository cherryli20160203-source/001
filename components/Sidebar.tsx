
import React from 'react';
import { LayoutDashboard, Users, CreditCard, Droplets, Wind, FileText, Settings, Database } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: '数据看板', icon: LayoutDashboard },
    { id: 'tenants', label: '客户管理', icon: Users }, // 更名为客户管理
    { id: 'property-fees', label: '物业费收缴', icon: CreditCard },
    { id: 'utilities', label: '水电费管理', icon: Droplets },
    { id: 'ac-settlement', label: '空调能耗结算', icon: Wind },
    { id: 'reports', label: '报表分析', icon: FileText },
    { id: 'data-center', label: '数据中心', icon: Database }, // 新增数据中心模块
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 h-screen sticky top-0 flex flex-col transition-all duration-300">
      <div className="p-6">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          金地商管
        </h1>
      </div>
      
      <nav className="flex-1 px-4 mt-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
        V1.3.0 © 2024 金地商管
      </div>
    </aside>
  );
};

export default Sidebar;
