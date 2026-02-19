import React, { ReactNode } from 'react';
import { LayoutDashboard, Sparkles, FileText, PieChart, Menu, X, ShieldCheck } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'recommendation', label: 'AI Recommend', icon: <Sparkles size={20} /> },
    { id: 'portfolio', label: 'My Portfolio', icon: <FileText size={20} /> },
    { id: 'statistics', label: 'Statistics', icon: <PieChart size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b p-4 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center space-x-2 text-primary font-bold text-xl">
            <ShieldCheck />
            <span>InsureAI</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 transition duration-200 ease-in-out
        w-64 bg-white border-r border-slate-200 z-10 flex flex-col
      `}>
        <div className="p-6 hidden md:flex items-center space-x-2 text-primary font-bold text-2xl border-b border-slate-100">
            <ShieldCheck size={28} />
            <span>InsureAI</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors font-medium ${
                currentPage === item.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-100 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-slate-800">Need Help?</h4>
            <p className="text-xs text-slate-500 mt-1">Talk to our AI consultant for quick answers.</p>
            <button 
                onClick={() => {
                    onNavigate('recommendation');
                    setIsMobileMenuOpen(false);
                }}
                className="mt-3 w-full bg-white border border-slate-200 text-slate-700 text-xs py-2 rounded-lg font-medium hover:bg-slate-50"
            >
                Start Chat
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
            {children}
        </div>
      </main>
      
      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div 
            className="fixed inset-0 bg-black/20 z-0 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
