import React, { useState, useMemo, useEffect } from 'react';
import { Card } from './common/Card';
import { Icon } from './common/Icon';
import { Chart } from './common/Chart';
import { getServiceRequestTrends, getRequestStatusData, getRecentActivities } from '../services/apiService';
import { MaharashtraMap } from './common/MaharashtraMap';
import { ServiceRequest, SearchFilters, RecentActivity, ChartDataPoint } from '../types';
import { Modal } from './common/Modal';
import { Spinner } from './common/Spinner';
import { generateDistrictBriefing, generateDistrictInsight } from '../services/geminiService';

interface DashboardProps {
  filters: SearchFilters;
  allRequests: ServiceRequest[];
  isLoading: boolean;
}

const MetricCardSkeleton = () => (
    <Card>
        <div className="animate-pulse flex items-center">
            <div className="p-3 bg-slate-700 rounded-lg h-12 w-12"></div>
            <div className="ml-4 space-y-2">
                <div className="h-4 bg-slate-700 rounded w-24"></div>
                <div className="h-6 bg-slate-700 rounded w-16"></div>
            </div>
        </div>
        <div className="h-4 bg-slate-700 rounded mt-3 w-32"></div>
    </Card>
);

const Dashboard: React.FC<DashboardProps> = ({ filters, allRequests, isLoading }) => {
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [briefing, setBriefing] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [districtInsight, setDistrictInsight] = useState<string | null>(null);
  const [isGeneratingInsight, setIsGeneratingInsight] = useState<boolean>(false);
  
  // Data states
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [trendsData, setTrendsData] = useState<ChartDataPoint[]>([]);
  const [statusData, setStatusData] = useState<ChartDataPoint[]>([]);

  // Loading states
  const [isActivitiesLoading, setIsActivitiesLoading] = useState(false);
  const [isChartLoading, setIsChartLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      setIsChartLoading(true);
      try {
        const [acts, trends, status] = await Promise.all([
          getRecentActivities(),
          getServiceRequestTrends(),
          getRequestStatusData(),
        ]);
        setActivities(acts);
        setTrendsData(trends);
        setStatusData(status);
      } catch (e) {
        console.error("Failed to load dashboard chart data", e);
        setError("Could not load dashboard charts. Please refresh.");
      } finally {
        setIsChartLoading(false);
      }
    };
    fetchChartData();
  }, []);

  useEffect(() => {
    // Sync with external filters from Smart Search
    if (filters.district) {
      setSelectedDistrict(filters.district);
    }
  }, [filters.district]);

  const filteredData = useMemo(() => {
    if (!selectedDistrict) {
      return {
        requests: allRequests,
        requestCount: allRequests.length,
        highPriorityCount: allRequests.filter(r => r.priorityScore > 75).length,
      };
    }
    const requests = allRequests.filter(r => r.district === selectedDistrict);
    const highPriorityCount = requests.filter(r => r.priorityScore > 75).length;
    return { requests, requestCount: requests.length, highPriorityCount };
  }, [selectedDistrict, allRequests]);
  
  // Fetch activities when district changes
  useEffect(() => {
    const fetchActivities = async () => {
      setIsActivitiesLoading(true);
      try {
        const acts = await getRecentActivities(selectedDistrict);
        setActivities(acts);
      } catch (e) {
        console.error("Failed to load activities", e);
      } finally {
        setIsActivitiesLoading(false);
      }
    };
    
    // Don't run on initial chart load
    if(!isChartLoading) {
       fetchActivities();
    }
  }, [selectedDistrict]);

  useEffect(() => {
    const fetchInsight = async () => {
      if (selectedDistrict && filteredData.requests.length > 0) {
        setIsGeneratingInsight(true);
        setDistrictInsight(null);
        try {
          const insight = await generateDistrictInsight(selectedDistrict, filteredData.requests);
          setDistrictInsight(insight);
        } catch (e) {
          console.error("Failed to generate district insight:", e);
        } finally {
          setIsGeneratingInsight(false);
        }
      } else {
        setDistrictInsight(null);
      }
    };

    fetchInsight();
  }, [selectedDistrict, filteredData.requests]);

  const handleGenerateBriefing = async () => {
    if (!selectedDistrict) return;
    setIsModalOpen(true);
    setIsGenerating(true);
    setBriefing('');
    setError(null);
    try {
      const result = await generateDistrictBriefing(selectedDistrict, filteredData.requests, activities);
      setBriefing(result);
    } catch (e) {
      setError('Failed to generate AI briefing. Please try again.');
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };
  
  const formattedBriefing = briefing
    .replace(/### (.*)/g, '<h3 class="text-lg font-semibold text-secondary mt-4 mb-2">$1</h3>')
    .replace(/## (.*)/g, '<h2 class="text-xl font-bold text-text-primary mt-6 mb-3">$1</h2>')
    .replace(/\*\* (.*):/g, '<strong class="font-medium text-text-primary">$1:</strong>')
    .replace(/\* (.*)/g, '<li class="ml-5 list-disc">$1</li>')
    .replace(/\n/g, '<br />');

  return (
    <>
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            <>
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
            </>
          ) : (
            <>
              <Card>
                <div className="flex items-center">
                  <div className="p-3 bg-blue-500/20 rounded-lg">
                    <Icon name="list" className="h-6 w-6 text-blue-400" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-text-secondary">Service Requests</p>
                    <p className="text-2xl font-bold text-text-primary">{filteredData.requestCount.toLocaleString()}</p>
                  </div>
                </div>
                <p className="text-sm text-text-secondary mt-2 truncate">{selectedDistrict || 'All Maharashtra'}</p>
              </Card>
              <Card>
                <div className="flex items-center">
                  <div className="p-3 bg-red-500/20 rounded-lg">
                    <Icon name="alert" className="h-6 w-6 text-red-400" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-text-secondary">High Priority Alerts</p>
                    <p className="text-2xl font-bold text-text-primary">{filteredData.highPriorityCount}</p>
                  </div>
                </div>
                 <p className="text-sm text-text-secondary mt-2 truncate">{selectedDistrict || 'All Maharashtra'}</p>
              </Card>
              <Card>
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-500/20 rounded-lg">
                    <Icon name="trendingUp" className="h-6 w-6 text-yellow-400" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-text-secondary">Predicted Risk Index</p>
                    <p className="text-2xl font-bold text-text-primary">7.8/10</p>
                  </div>
                </div>
                <p className="text-sm text-yellow-400 mt-2 flex items-center">Infrastructure: High</p>
              </Card>
              <Card>
                <div className="flex items-center">
                  <div className="p-3 bg-green-500/20 rounded-lg">
                    <Icon name="feedback" className="h-6 w-6 text-green-400" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-text-secondary">Citizen Satisfaction</p>
                    <p className="text-2xl font-bold text-text-primary">82%</p>
                  </div>
                </div>
                <p className="text-sm text-green-400 mt-2 flex items-center">+1.5% from last month</p>
              </Card>
            </>
          )}
        </div>

        {/* Map and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <Card className="h-[520px] flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-text-primary">Geospatial Intelligence Hub</h3>
                  <p className="text-sm text-text-secondary">
                    Selected District: <span className="font-bold text-secondary">{selectedDistrict || 'All Maharashtra'}</span>
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {selectedDistrict && (
                    <>
                      <button 
                        onClick={() => setSelectedDistrict(null)} 
                        className="bg-slate-700 text-text-secondary font-semibold py-2 px-4 rounded-lg hover:bg-slate-600 transition-all flex items-center text-sm"
                        aria-label="Clear district selection"
                      >
                        <Icon name="close" className="h-4 w-4 mr-2" />
                        Clear
                      </button>
                      <button onClick={handleGenerateBriefing} className="bg-secondary text-white font-semibold py-2 px-4 rounded-lg hover:bg-opacity-80 transition-all flex items-center text-sm">
                        <Icon name="sparkles" className="h-4 w-4 mr-2" />
                        Generate AI Briefing
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="flex-grow rounded-lg overflow-hidden relative">
                <MaharashtraMap 
                  requests={allRequests} 
                  selectedDistrict={selectedDistrict} 
                  onSelectDistrict={setSelectedDistrict} 
                />
              </div>
            </Card>
          </div>
          <div className="lg:col-span-2">
            <Card className="h-[520px] flex flex-col">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Activity {selectedDistrict && `in ${selectedDistrict}`}</h3>
              <div className="space-y-4 flex-grow overflow-y-auto pr-2 relative">
                {isActivitiesLoading && <div className="absolute inset-0 bg-surface/50 flex items-center justify-center"><Spinner /></div>}
                {!isActivitiesLoading && activities.length > 0 && activities.map((activity, index) => (
                  <div key={index} className="flex items-start">
                    <div className="flex-shrink-0 mt-1">
                      <div className={`p-2 rounded-full ${activity.color}/20`}>
                        <Icon name={activity.icon} className={`h-5 w-5 ${activity.color}`} />
                      </div>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-text-primary">{activity.text}</p>
                      <p className="text-xs text-text-secondary">{activity.time}</p>
                    </div>
                  </div>
                ))}
                {!isActivitiesLoading && activities.length === 0 && (
                    <div className="text-center text-text-secondary h-full flex flex-col justify-center items-center">
                        <Icon name="list" className="h-10 w-10 mb-2"/>
                        <p>No recent activity {selectedDistrict ? `in ${selectedDistrict}` : 'found'}.</p>
                    </div>
                )}
              </div>
            </Card>
          </div>
        </div>
        
        {/* AI Insight Card */}
        {(isGeneratingInsight || districtInsight) && (
          <div className="mt-6">
            {isGeneratingInsight ? (
              <Card className="animate-pulse bg-slate-800/50 h-24 flex items-center justify-center">
                <div className="flex items-center space-x-3">
                  <Spinner />
                  <p className="text-text-secondary">Generating AI insight for {selectedDistrict}...</p>
                </div>
              </Card>
            ) : districtInsight ? (
              <Card className="bg-primary/20 border-secondary/50 relative animate-fade-in">
                <button 
                  onClick={() => setDistrictInsight(null)} 
                  className="absolute top-3 right-3 p-1 rounded-full text-text-secondary hover:bg-slate-700"
                  aria-label="Dismiss insight"
                >
                  <Icon name="close" className="h-5 w-5" />
                </button>
                <div className="flex items-start">
                  <Icon name="sparkles" className="h-6 w-6 text-secondary mr-4 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="text-md font-semibold text-text-primary">AI Insight: {selectedDistrict}</h4>
                    <p className="text-sm text-text-secondary mt-1">{districtInsight}</p>
                  </div>
                </div>
              </Card>
            ) : null}
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Service Request Trends (Last 30 Days)</h3>
              <div className="h-80">
                {isChartLoading ? <div className="h-full w-full bg-slate-800/50 rounded-lg animate-pulse" /> : <Chart type="line" data={trendsData} />}
              </div>
            </Card>
          </div>
          <div>
            <Card>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Request Status Breakdown</h3>
              <div className="h-80">
                {isChartLoading ? <div className="h-full w-full bg-slate-800/50 rounded-lg animate-pulse" /> : <Chart type="pie" data={statusData} />}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`AI Briefing: ${selectedDistrict}`}>
        <div className="min-h-[300px]">
          {isGenerating && (
            <div className="flex flex-col items-center justify-center h-full text-text-secondary">
              <Spinner />
              <p className="mt-4">Generating district intelligence report...</p>
            </div>
          )}
          {error && <p className="text-red-400">{error}</p>}
          {briefing && !isGenerating && (
            <div className="prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: formattedBriefing }} />
          )}
        </div>
      </Modal>
    </>
  );
};

export default Dashboard;