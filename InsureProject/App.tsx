import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import { UserProfile, Policy, InsuranceType } from './types';
import Dashboard from './pages/Dashboard';
import RecommendationPage from './pages/Recommendation';
import PortfolioPage from './pages/Portfolio';
import StatisticsPage from './pages/Statistics';

// Initial Mock Data
const DEFAULT_PROFILE: UserProfile = {
  name: "Alex Kim",
  age: 32,
  gender: "Male",
  job: "Software Engineer",
  monthlyIncome: 5000,
  budget: 300,
  hasExistingConditions: false,
  isSmoker: false,
  hasCar: true,
  interests: ["Running", "Travel"]
};

const DEFAULT_POLICIES: Policy[] = [
  {
    id: "p1",
    name: "Standard Life Protect",
    provider: "Samsung Life",
    type: InsuranceType.LIFE,
    premium: 85,
    startDate: "2023-01-15",
    endDate: "2043-01-15",
    coverage: "Death Benefit: $200,000",
    status: "Active"
  },
  {
    id: "p2",
    name: "Safe Drive Plus",
    provider: "Hyundai Marine",
    type: InsuranceType.AUTO,
    premium: 120,
    startDate: "2024-03-10",
    endDate: "2025-03-10",
    coverage: "Comprehensive",
    status: "Expiring"
  }
];

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  
  // App State
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('insureai_profile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const [policies, setPolicies] = useState<Policy[]>(() => {
    const saved = localStorage.getItem('insureai_policies');
    return saved ? JSON.parse(saved) : DEFAULT_POLICIES;
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('insureai_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('insureai_policies', JSON.stringify(policies));
  }, [policies]);

  const addPolicy = (policy: Policy) => {
    setPolicies([...policies, policy]);
  };

  const removePolicy = (id: string) => {
    setPolicies(policies.filter(p => p.id !== id));
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard 
            profile={userProfile} 
            policies={policies} 
            onNavigate={setCurrentPage}
        />;
      case 'recommendation':
        return <RecommendationPage 
            profile={userProfile} 
            setProfile={setUserProfile}
            addPolicy={addPolicy}
        />;
      case 'portfolio':
        return <PortfolioPage 
            policies={policies} 
            addPolicy={addPolicy}
            removePolicy={removePolicy}
        />;
      case 'statistics':
        return <StatisticsPage 
            policies={policies} 
            profile={userProfile}
        />;
      default:
        return <Dashboard 
            profile={userProfile} 
            policies={policies} 
            onNavigate={setCurrentPage}
        />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}
