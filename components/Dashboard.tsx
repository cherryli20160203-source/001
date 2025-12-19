
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { TrendingUp, Users, DollarSign, Clock } from 'lucide-react';
import { PaymentStatus, Tenant, PropertyFeeRecord } from '../types';

interface DashboardProps {
  tenants: Tenant[];
  propertyFees: PropertyFeeRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ tenants, propertyFees }) => {
  const totalRevenue = propertyFees.reduce((sum, f) => f.status === PaymentStatus.PAID ? sum + f.amount : sum, 0);
  const pendingRevenue = propertyFees.reduce((sum, f) => f.status !== PaymentStatus.PAID ? sum + f.amount : sum, 0);
  const collectionRate = Math.round((totalRevenue / (totalRevenue + pendingRevenue || 1)) * 100);

  const chartData = [
    { name: '已缴费', value: totalRevenue, color: '#10b981' },
    { name: '待缴纳', value: pendingRevenue, color: '#f59e0b' },
  ];

  const monthlyTrend = [
    { month: '8月', amount: 48000 },
    { month: '9月', amount: 52000 },
    { month: '10月', amount: 49000 },
    { month: '11月', amount: totalRevenue },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">运营实况看板</h2>
        <p className="text-slate-500">楼宇资产实时运营数据分析。所有数据均已安全存储于本地系统。</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: '本月实收总额', value: `¥${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'bg-green-100 text-green-600', trend: '实时' },
          { label: '综合收缴率', value: `${collectionRate}%`, icon: TrendingUp, color: 'bg-blue-100 text-blue-600', trend: '实时' },
          { label: '在册企业数', value: tenants.length, icon: Users, color: 'bg-purple-100 text-purple-600', trend: '同步' },
          { label: '待处理账单', value: propertyFees.filter(f => f.status !== PaymentStatus.PAID).length, icon: Clock, color: 'bg-orange-100 text-orange-600', trend: '同步' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-2 py-1 rounded-full uppercase tracking-tighter">{stat.trend}</span>
            </div>
            <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">收入趋势分析</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">资金入账结构</h3>
          <div className="h-72 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 flex flex-wrap gap-4 text-xs justify-center">
              {chartData.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-slate-600 font-bold">{item.name}: ¥{item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
