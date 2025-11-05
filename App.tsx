import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ServicePrioritization from './components/ServicePrioritization';
import PredictiveAnalytics from './components/PredictiveAnalytics';
import PublicPortal from './components/PublicPortal';
import Settings from './components/Settings';
import { Toast } from './components/common/Toast';
import { View, SearchFilters, InterpretedSearchResult, ServiceRequest, NewServiceRequestData, ToastMessage } from './types';
import { getServiceRequests, addServiceRequest } from './services/apiService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Dashboard);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<ToastMessage>(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        const reqs = await getServiceRequests();
        setServiceRequests(reqs);
      } catch (e) {
        console.error("Failed to load initial service requests", e);
        showToast("Failed to load initial data.", "error");
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const handleSearch = (result: InterpretedSearchResult) => {
    setCurrentView(result.view);
    setFilters(result.filters);
  };

  const handleAddNewRequest = async (newRequestData: NewServiceRequestData) => {
    // Navigate to the prioritization page and show loading state immediately for better UX
    setCurrentView(View.ServicePrioritization);
    setIsLoading(true);
    try {
      // addServiceRequest updates the central data source (cache in this case)
      await addServiceRequest(newRequestData);
      // Refetch the entire list from the now-updated data source
      const updatedRequests = await getServiceRequests();
      setServiceRequests(updatedRequests);
      showToast("Service request submitted successfully!");
    } catch (error) {
      console.error("Failed to add new service request:", error);
      showToast("Failed to submit request.", "error");
      // If adding fails, navigate back to the portal
      setCurrentView(View.PublicPortal);
    } finally {
      // Ensure loading state is turned off after the process completes
      setIsLoading(false);
    }
  };

  const renderView = () => {
    // Pass serviceRequests and loading state to components that need it
    switch (currentView) {
      case View.Dashboard:
        return <Dashboard filters={filters} allRequests={serviceRequests} isLoading={isLoading} />;
      case View.ServicePrioritization:
        return <ServicePrioritization filters={filters} setFilters={setFilters} initialRequests={serviceRequests} isLoading={isLoading} />;
      case View.PredictiveAnalytics:
        return <PredictiveAnalytics />;
      case View.PublicPortal:
        return <PublicPortal onAddNewRequest={handleAddNewRequest} showToast={showToast} />;
      case View.Settings:
        return <Settings showToast={showToast} />;
      default:
        return <Dashboard filters={filters} allRequests={serviceRequests} isLoading={isLoading} />;
    }
  };
  
  const viewTitles: Record<View, string> = {
    [View.Dashboard]: 'AI Governance Dashboard',
    [View.ServicePrioritization]: 'AI-Powered Service Prioritization',
    [View.PredictiveAnalytics]: 'Predictive Analytics Hub',
    [View.PublicPortal]: 'Public GaaS Portal',
    [View.Settings]: 'Settings'
  };

  return (
    <div className="flex h-screen bg-background text-text-primary font-sans">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={viewTitles[currentView]} onSearch={handleSearch} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background p-4 md:p-6">
          {renderView()}
        </main>
      </div>
      <Toast toast={toast} />
    </div>
  );
};

export default App;