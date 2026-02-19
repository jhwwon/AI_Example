import React, { useState } from 'react';
import { Policy, InsuranceType } from '../types';
import { Trash2, Plus, Search, FileText, Download } from 'lucide-react';

interface Props {
  policies: Policy[];
  addPolicy: (p: Policy) => void;
  removePolicy: (id: string) => void;
}

const PortfolioPage: React.FC<Props> = ({ policies, addPolicy, removePolicy }) => {
  const [filter, setFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Policy Form State
  const [newPolicy, setNewPolicy] = useState<Partial<Policy>>({
      type: InsuranceType.HEALTH,
      status: 'Active'
  });

  const filteredPolicies = policies.filter(p => {
      const matchesFilter = filter === 'All' || p.type === filter;
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.provider.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesSearch;
  });

  const handleAdd = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newPolicy.name || !newPolicy.premium) return;

      const policy: Policy = {
          id: Date.now().toString(),
          name: newPolicy.name || '',
          provider: newPolicy.provider || 'Unknown',
          type: newPolicy.type as InsuranceType,
          premium: Number(newPolicy.premium),
          startDate: newPolicy.startDate || '',
          endDate: newPolicy.endDate || '',
          coverage: newPolicy.coverage || '',
          status: (newPolicy.status as any) || 'Active'
      };

      addPolicy(policy);
      setIsModalOpen(false);
      setNewPolicy({ type: InsuranceType.HEALTH, status: 'Active' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Portfolio</h1>
            <p className="text-slate-500">Manage all your insurance policies in one place.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-white px-4 py-2 rounded-lg font-medium flex items-center hover:bg-blue-700 transition"
          >
              <Plus size={18} className="mr-2"/> Add Policy
          </button>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
              {['All', ...Object.values(InsuranceType)].slice(0, 6).map(type => (
                  <button
                    key={type}
                    onClick={() => setFilter(type)}
                    className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition ${
                        filter === type 
                        ? 'bg-slate-900 text-white' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                      {type}
                  </button>
              ))}
          </div>
          <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search policies..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-primary text-sm"
              />
          </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4">
          {filteredPolicies.map(policy => (
              <div key={policy.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide
                            ${policy.type === InsuranceType.LIFE ? 'bg-blue-100 text-blue-700' : 
                              policy.type === InsuranceType.HEALTH ? 'bg-emerald-100 text-emerald-700' :
                              'bg-slate-100 text-slate-700'
                            }
                          `}>
                              {policy.type}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium border
                            ${policy.status === 'Active' ? 'border-green-200 text-green-700 bg-green-50' : 
                              policy.status === 'Expiring' ? 'border-orange-200 text-orange-700 bg-orange-50' :
                              'border-slate-200 text-slate-500'
                            }
                          `}>
                              {policy.status}
                          </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">{policy.name}</h3>
                      <p className="text-slate-500 text-sm mb-4">{policy.provider}</p>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                          <div className="flex flex-col">
                              <span className="text-slate-400 text-xs">Coverage</span>
                              <span className="font-medium">{policy.coverage}</span>
                          </div>
                          <div className="flex flex-col">
                              <span className="text-slate-400 text-xs">Valid Until</span>
                              <span className="font-medium">{policy.endDate}</span>
                          </div>
                      </div>
                  </div>

                  <div className="flex flex-col items-end justify-between border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                      <div className="text-right mb-4">
                          <span className="block text-2xl font-bold text-slate-900">${policy.premium}</span>
                          <span className="text-xs text-slate-400">/ month</span>
                      </div>
                      
                      <div className="flex space-x-2">
                          <button className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition" title="View Document">
                              <FileText size={18} />
                          </button>
                           <button className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition" title="Download">
                              <Download size={18} />
                          </button>
                          <button 
                            onClick={() => removePolicy(policy.id)}
                            className="p-2 text-slate-400 hover:text-danger hover:bg-red-50 rounded-lg transition" 
                            title="Remove"
                          >
                              <Trash2 size={18} />
                          </button>
                      </div>
                  </div>
              </div>
          ))}
          
          {filteredPolicies.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                  <p>No policies found matching your criteria.</p>
              </div>
          )}
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6">
                <h2 className="text-xl font-bold mb-4">Add New Policy</h2>
                <form onSubmit={handleAdd} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Policy Name</label>
                        <input required type="text" className="w-full border rounded p-2" onChange={e => setNewPolicy({...newPolicy, name: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Provider</label>
                             <input required type="text" className="w-full border rounded p-2" onChange={e => setNewPolicy({...newPolicy, provider: e.target.value})} />
                        </div>
                         <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                             <select className="w-full border rounded p-2" onChange={e => setNewPolicy({...newPolicy, type: e.target.value as InsuranceType})}>
                                 {Object.values(InsuranceType).map(t => <option key={t} value={t}>{t}</option>)}
                             </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Premium ($)</label>
                             <input required type="number" className="w-full border rounded p-2" onChange={e => setNewPolicy({...newPolicy, premium: Number(e.target.value)})} />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-1">End Date</label>
                             <input type="date" className="w-full border rounded p-2" onChange={e => setNewPolicy({...newPolicy, endDate: e.target.value})} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Coverage Details</label>
                        <input type="text" className="w-full border rounded p-2" onChange={e => setNewPolicy({...newPolicy, coverage: e.target.value})} />
                    </div>

                    <div className="flex justify-end space-x-3 mt-6">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700">Save Policy</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioPage;
