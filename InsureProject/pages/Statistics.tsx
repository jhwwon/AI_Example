import React from 'react';
import { Policy, UserProfile } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Props {
  policies: Policy[];
  profile: UserProfile;
}

const StatisticsPage: React.FC<Props> = ({ policies, profile }) => {
  
  // Data Prep
  const totalPremium = policies.reduce((acc, curr) => acc + curr.premium, 0);
  const incomeRatio = (totalPremium / profile.monthlyIncome) * 100;
  
  const typeDistribution = policies.reduce((acc, curr) => {
    const existing = acc.find(i => i.name === curr.type);
    if (existing) {
        existing.value += curr.premium;
    } else {
        acc.push({ name: curr.type, value: curr.premium });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const monthlyData = [
      { name: 'Jan', amount: totalPremium },
      { name: 'Feb', amount: totalPremium },
      { name: 'Mar', amount: totalPremium + (policies.length > 2 ? 50 : 0) }, // Mock fluctuation
      { name: 'Apr', amount: totalPremium },
      { name: 'May', amount: totalPremium },
      { name: 'Jun', amount: totalPremium },
  ];

  const COLORS = ['#2563EB', '#059669', '#8B5CF6', '#F59E0B', '#F43F5E'];

  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics & Insights</h1>
        <p className="text-slate-500">Deep dive into your insurance spending and coverage.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="text-sm font-medium text-slate-500 uppercase">Total Monthly Spend</h3>
              <p className="text-3xl font-bold text-slate-900 mt-2">${totalPremium}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="text-sm font-medium text-slate-500 uppercase">Income Ratio</h3>
              <p className={`text-3xl font-bold mt-2 ${incomeRatio > 10 ? 'text-orange-500' : 'text-emerald-500'}`}>
                  {incomeRatio.toFixed(1)}%
              </p>
              <p className="text-xs text-slate-400 mt-1">Recommended: &lt; 10%</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="text-sm font-medium text-slate-500 uppercase">Total Policies</h3>
              <p className="text-3xl font-bold text-slate-900 mt-2">{policies.length}</p>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Spending by Category</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={typeDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                            label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {typeDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <RechartsTooltip />
                    </PieChart>
                </ResponsiveContainer>
              </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Premium Trend (6 Months)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis axisLine={false} tickLine={false} />
                        <RechartsTooltip cursor={{fill: '#F1F5F9'}} />
                        <Bar dataKey="amount" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
              </div>
          </div>
      </div>

      {/* AI Insight Box */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-indigo-900 mb-2">AI Portfolio Assessment</h3>
          <p className="text-indigo-700 leading-relaxed">
             Based on your current data, you are spending <strong>{incomeRatio.toFixed(1)}%</strong> of your income on insurance. 
             {incomeRatio > 10 
                ? " This is slightly higher than the recommended average. Consider reviewing your Life Insurance premiums for potential savings." 
                : " This is a healthy ratio. You have room to add critical illness coverage if needed."
             }
             <br/><br/>
             You have strong coverage in <strong>{typeDistribution.sort((a,b) => b.value - a.value)[0]?.name || 'None'}</strong>, but may be underinsured in property or disability categories given your profile.
          </p>
      </div>
    </div>
  );
};

export default StatisticsPage;
