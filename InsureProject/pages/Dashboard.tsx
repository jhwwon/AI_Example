import React from 'react';
import { UserProfile, Policy } from '../types';
import { AlertCircle, CheckCircle, TrendingUp, DollarSign, ArrowRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardProps {
  profile: UserProfile;
  policies: Policy[];
  onNavigate: (page: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ profile, policies, onNavigate }) => {
  
  // Calculations
  const totalPremium = policies.reduce((acc, curr) => acc + curr.premium, 0);
  const expiringSoon = policies.filter(p => p.status === 'Expiring').length;
  const coverageScore = Math.min(100, policies.length * 20 + 20); // Mock logic

  const chartData = policies.map(p => ({
    name: p.type,
    value: p.premium
  }));

  const COLORS = ['#2563EB', '#059669', '#8B5CF6', '#F59E0B', '#64748B'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {profile.name} 👋</h1>
        <p className="text-slate-500 mt-2">Here's an overview of your insurance portfolio today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-medium text-slate-500">Monthly Premium</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-1">${totalPremium}</h3>
                </div>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <DollarSign size={20} />
                </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
                <span className="text-slate-900 font-medium">{(totalPremium / profile.monthlyIncome * 100).toFixed(1)}%</span>
                <span className="ml-1">of monthly income</span>
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-medium text-slate-500">Active Policies</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-1">{policies.length}</h3>
                </div>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <CheckCircle size={20} />
                </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
                <span className="text-emerald-600 font-medium">+1</span>
                <span className="ml-1">since last year</span>
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-medium text-slate-500">Expiring Soon</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-1">{expiringSoon}</h3>
                </div>
                <div className={`p-2 rounded-lg ${expiringSoon > 0 ? 'bg-orange-50 text-orange-600' : 'bg-slate-50 text-slate-400'}`}>
                    <AlertCircle size={20} />
                </div>
            </div>
            <div className="mt-4 flex items-center text-xs text-slate-500">
                <span>Within next 30 days</span>
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-medium text-slate-500">Coverage Score</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-1">{coverageScore}/100</h3>
                </div>
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                    <TrendingUp size={20} />
                </div>
            </div>
            <div className="mt-4 w-full bg-slate-100 rounded-full h-1.5">
                <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: `${coverageScore}%` }}></div>
            </div>
        </div>
      </div>

      {/* Main Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Quick Actions / AI Call to Action */}
        <div className="lg:col-span-2 bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-8 text-white relative overflow-hidden">
            <div className="relative z-10 max-w-lg">
                <h2 className="text-2xl font-bold mb-3">Optimize your coverage with AI</h2>
                <p className="text-blue-100 mb-6">InsureAI analyzes your profile and finds coverage gaps or cost-saving opportunities in seconds.</p>
                <button 
                    onClick={() => onNavigate('recommendation')}
                    className="bg-white text-primary px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors inline-flex items-center"
                >
                    Start Analysis <ArrowRight size={18} className="ml-2"/>
                </button>
            </div>
            {/* Abstract Background Shapes */}
            <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4">
                <svg width="300" height="300" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#FFFFFF" d="M45.7,-76.3C58.9,-69.3,69.1,-55.9,76.5,-41.8C83.9,-27.7,88.5,-12.8,86.1,1.4C83.7,15.6,74.3,29.1,64.2,40.6C54.1,52.1,43.3,61.7,31.2,68.1C19.1,74.5,5.7,77.8,-6.9,76.4C-19.5,75,-31.2,68.9,-42.6,60.8C-54,52.7,-65,42.5,-73.4,29.9C-81.8,17.3,-87.6,2.3,-84.9,-11.1C-82.2,-24.5,-71,-36.3,-59.5,-44.6C-48,-52.9,-36.2,-57.8,-24.6,-65.8C-13,-73.8,-1.6,-84.9,12.3,-87.3C26.2,-89.7,40.9,-83.4,45.7,-76.3Z" transform="translate(100 100)" />
                </svg>
            </div>
        </div>

        {/* Mini Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Cost Breakdown</h3>
            <div className="flex-1 min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 mt-4 justify-center">
                 {chartData.map((entry, index) => (
                    <div key={index} className="flex items-center text-xs text-slate-500">
                        <span className="w-2 h-2 rounded-full mr-1" style={{backgroundColor: COLORS[index % COLORS.length]}}></span>
                        {entry.name}
                    </div>
                 ))}
            </div>
        </div>

      </div>

      {/* Alerts Table */}
      {expiringSoon > 0 && (
          <div className="bg-orange-50 border border-orange-100 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center">
                  <AlertCircle className="mr-2" size={20}/> Action Needed
              </h3>
              <div className="space-y-3">
                  {policies.filter(p => p.status === 'Expiring').map(p => (
                      <div key={p.id} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
                          <div>
                              <p className="font-semibold text-slate-800">{p.name}</p>
                              <p className="text-sm text-slate-500">Expiring on {p.endDate}</p>
                          </div>
                          <button 
                            onClick={() => onNavigate('portfolio')}
                            className="text-sm font-medium text-orange-600 hover:text-orange-700 px-3 py-1.5 bg-orange-50 rounded-lg"
                          >
                              Renew
                          </button>
                      </div>
                  ))}
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
