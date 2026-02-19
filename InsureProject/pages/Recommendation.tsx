import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Recommendation, Policy, InsuranceType, ChatMessage } from '../types';
import { getInsuranceRecommendations, getChatResponse } from '../services/geminiService';
import { Bot, Send, User, Check, AlertCircle, Loader2, Plus, ArrowLeft } from 'lucide-react';

interface Props {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  addPolicy: (p: Policy) => void;
}

const RecommendationPage: React.FC<Props> = ({ profile, setProfile, addPolicy }) => {
  const [step, setStep] = useState<'profile' | 'loading' | 'results'>('profile');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hi! I can help you understand these recommendations or answer general insurance questions. Ask me anything!', timestamp: Date.now() }
  ]);
  const [messageInput, setMessageInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Form State
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setProfile({
        ...profile,
        [name]: type === 'number' ? Number(value) : value
    });
  };
  
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, checked } = e.target;
      setProfile({ ...profile, [name]: checked });
  };

  const generateRecs = async () => {
    setStep('loading');
    try {
        const recs = await getInsuranceRecommendations(profile);
        setRecommendations(recs);
        setStep('results');
    } catch (e) {
        console.error(e);
        alert("Failed to generate recommendations. Please check your API key.");
        setStep('profile');
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim()) return;
    
    const userMsg: ChatMessage = { role: 'user', text: messageInput, timestamp: Date.now() };
    setChatHistory(prev => [...prev, userMsg]);
    setMessageInput('');
    setIsChatLoading(true);

    const aiText = await getChatResponse(chatHistory, userMsg.text, profile);
    
    setChatHistory(prev => [...prev, { role: 'model', text: aiText, timestamp: Date.now() }]);
    setIsChatLoading(false);
  };

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, chatOpen]);

  const handleAccept = (rec: Recommendation) => {
      const newPolicy: Policy = {
          id: Date.now().toString(),
          name: rec.productName,
          provider: "Partner Provider", // Simulated
          type: rec.type,
          premium: rec.estimatedPrice,
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
          coverage: "Standard Coverage based on AI recommendation",
          status: 'Active'
      };
      addPolicy(newPolicy);
      alert(`Added ${rec.productName} to your portfolio!`);
  };

  if (step === 'loading') {
      return (
          <div className="flex flex-col items-center justify-center h-[60vh]">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-slate-200 border-t-primary rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-primary">
                    <Bot size={32} />
                </div>
              </div>
              <h2 className="mt-8 text-2xl font-bold text-slate-800">Analyzing your profile...</h2>
              <p className="text-slate-500 mt-2">Checking 50+ insurance types for the best match.</p>
          </div>
      );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Left Column: Input Form or Results List */}
      <div className="lg:col-span-2 space-y-6">
        
        {step === 'profile' && (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                <h2 className="text-2xl font-bold mb-6 text-slate-900">Update Profile for Best Match</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input type="text" name="name" value={profile.name} onChange={handleInputChange} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-primary" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                        <input type="number" name="age" value={profile.age} onChange={handleInputChange} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-primary" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                        <select name="gender" value={profile.gender} onChange={handleInputChange} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-primary">
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Income ($)</label>
                        <input type="number" name="monthlyIncome" value={profile.monthlyIncome} onChange={handleInputChange} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-primary" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Job Title</label>
                        <input type="text" name="job" value={profile.job} onChange={handleInputChange} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-primary" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Budget ($/mo)</label>
                        <input type="number" name="budget" value={profile.budget} onChange={handleInputChange} className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-primary" />
                    </div>
                </div>
                
                <div className="mt-6 space-y-3">
                    <label className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input type="checkbox" name="hasExistingConditions" checked={profile.hasExistingConditions} onChange={handleCheckboxChange} className="w-4 h-4 text-primary rounded" />
                        <span className="text-slate-700 font-medium">I have existing medical conditions</span>
                    </label>
                    {profile.hasExistingConditions && (
                         <input 
                            type="text" 
                            name="conditionsDetail" 
                            placeholder="Please specify (e.g., Diabetes, Hypertension)"
                            value={profile.conditionsDetail || ''} 
                            onChange={handleInputChange} 
                            className="w-full border rounded-lg p-2.5" 
                         />
                    )}
                    <label className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input type="checkbox" name="isSmoker" checked={profile.isSmoker} onChange={handleCheckboxChange} className="w-4 h-4 text-primary rounded" />
                        <span className="text-slate-700 font-medium">I am a smoker</span>
                    </label>
                    <label className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input type="checkbox" name="hasCar" checked={profile.hasCar} onChange={handleCheckboxChange} className="w-4 h-4 text-primary rounded" />
                        <span className="text-slate-700 font-medium">I own a vehicle</span>
                    </label>
                </div>

                <div className="mt-8">
                    <button 
                        onClick={generateRecs}
                        className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                    >
                        Generate AI Recommendations
                    </button>
                </div>
            </div>
        )}

        {step === 'results' && (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                     <h2 className="text-2xl font-bold text-slate-900">Recommended for You</h2>
                     <button onClick={() => setStep('profile')} className="text-sm text-slate-500 hover:text-primary flex items-center">
                        <ArrowLeft size={16} className="mr-1"/> Edit Profile
                     </button>
                </div>

                {recommendations.map((rec, idx) => (
                    <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <div className="flex items-center space-x-2">
                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600 uppercase">{rec.type}</span>
                                    <span className="text-green-600 text-sm font-bold flex items-center">
                                        <Check size={14} className="mr-1"/> {rec.score}% Match
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mt-2">{rec.productName}</h3>
                            </div>
                            <div className="text-right">
                                <span className="block text-2xl font-bold text-primary">${rec.estimatedPrice}</span>
                                <span className="text-xs text-slate-500">per month</span>
                            </div>
                        </div>

                        <p className="text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg text-sm leading-relaxed border-l-4 border-primary">
                            "{rec.reason}"
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Pros</h4>
                                <ul className="space-y-1">
                                    {rec.pros.map((pro, i) => (
                                        <li key={i} className="flex items-start text-sm text-slate-600">
                                            <Check size={14} className="mt-1 mr-2 text-green-500 shrink-0"/> {pro}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Cons</h4>
                                <ul className="space-y-1">
                                    {rec.cons.map((con, i) => (
                                        <li key={i} className="flex items-start text-sm text-slate-600">
                                            <AlertCircle size={14} className="mt-1 mr-2 text-orange-500 shrink-0"/> {con}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button 
                                onClick={() => handleAccept(rec)}
                                className="flex-1 bg-slate-900 text-white py-2.5 rounded-lg font-medium hover:bg-slate-800 transition flex items-center justify-center"
                            >
                                <Plus size={18} className="mr-2"/> Add to Portfolio
                            </button>
                            <button 
                                onClick={() => {
                                    setChatOpen(true);
                                    setMessageInput(`Tell me more about the ${rec.productName} recommendation.`);
                                }}
                                className="px-4 py-2.5 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50"
                            >
                                Ask AI
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>

      {/* Right Column: Sticky Chatbot */}
      <div className={`lg:col-span-1 bg-white border border-slate-200 rounded-2xl flex flex-col shadow-sm h-[80vh] sticky top-8 transition-all duration-300 ${!chatOpen && 'hidden lg:flex'}`}>
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
            <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-primary text-white rounded-lg">
                    <Bot size={20} />
                </div>
                <h3 className="font-bold text-slate-800">InsureAI Assistant</h3>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatHistory.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`
                        max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed
                        ${msg.role === 'user' 
                            ? 'bg-primary text-white rounded-tr-none' 
                            : 'bg-slate-100 text-slate-800 rounded-tl-none'}
                    `}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {isChatLoading && (
                 <div className="flex justify-start">
                    <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none flex items-center space-x-2">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                    </div>
                </div>
            )}
            <div ref={chatBottomRef} />
        </div>

        <div className="p-4 border-t border-slate-100">
            <div className="flex items-center space-x-2">
                <input 
                    type="text" 
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask about your options..."
                    className="flex-1 border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary text-sm"
                />
                <button 
                    onClick={handleSendMessage}
                    disabled={isChatLoading || !messageInput.trim()}
                    className="p-2.5 bg-primary text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition"
                >
                    {isChatLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationPage;
