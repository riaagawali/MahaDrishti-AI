import React, { useState, useEffect } from 'react';
import { Card } from './common/Card';
import { Icon } from './common/Icon';
import { Spinner } from './common/Spinner';
import { Chart } from './common/Chart';
import { Modal } from './common/Modal';
import { NewServiceRequestData, PublicDashboardStats, PublicDepartmentStats, PublicDistrictStats } from '../types';
import { getPublicDashboardStats, getPublicDepartmentStats, getPublicDistrictStats, getServiceRequests } from '../services/apiService';
import { generatePublicInsight } from '../services/geminiService';

const districts = ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Satara'];
const departments = ['Water Supply', 'Roads & Transport', 'Public Health', 'Electricity', 'Sanitation'];

interface PublicPortalProps {
  onAddNewRequest: (requestData: NewServiceRequestData) => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const PublicPortal: React.FC<PublicPortalProps> = ({ onAddNewRequest, showToast }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRequest, setNewRequest] = useState<NewServiceRequestData>({ district: districts[0], department: departments[0], summary: ''});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [feedbackText, setFeedbackText] = useState('');

  const [stats, setStats] = useState<PublicDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Deep Dive States
  const [selectedDept, setSelectedDept] = useState<string>(departments[0]);
  const [deptStats, setDeptStats] = useState<PublicDepartmentStats | null>(null);
  const [isLoadingDept, setIsLoadingDept] = useState(false);

  const [selectedDistrict, setSelectedDistrict] = useState<string>(districts[0]);
  const [districtStats, setDistrictStats] = useState<PublicDistrictStats | null>(null);
  const [isLoadingDistrict, setIsLoadingDistrict] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const data = await getPublicDashboardStats();
        setStats(data);
      } catch (e) {
        console.error("Failed to load public stats", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Fetch Department Stats on change
  useEffect(() => {
    const fetchDeptStats = async () => {
      setIsLoadingDept(true);
      try {
        const data = await getPublicDepartmentStats(selectedDept);
        setDeptStats(data);
      } catch(e) { console.error(e); }
      finally { setIsLoadingDept(false); }
    };
    fetchDeptStats();
  }, [selectedDept]);

  // Fetch District Stats on change
  useEffect(() => {
    const fetchDistrictStats = async () => {
      setIsLoadingDistrict(true);
      setDistrictStats(null);
      try {
        const [statsData, requestsForInsight] = await Promise.all([
          getPublicDistrictStats(selectedDistrict),
          getServiceRequests({ district: selectedDistrict })
        ]);
        const insight = await generatePublicInsight(selectedDistrict, requestsForInsight);
        setDistrictStats({ ...statsData, aiInsight: insight });
      } catch(e) { console.error(e); }
      finally { setIsLoadingDistrict(false); }
    };
    fetchDistrictStats();
  }, [selectedDistrict]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setNewRequest(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequest.summary.trim()) return;
    setIsSubmitting(true);
    await onAddNewRequest(newRequest);
    setIsSubmitting(false);
    setIsModalOpen(false);
    setNewRequest({ district: districts[0], department: departments[0], summary: '' });
  };
  
  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) {
      showToast("Please enter feedback before submitting.", "error");
      return;
    }
    console.log("Feedback submitted:", feedbackText);
    showToast("Thank you for your feedback!");
    setFeedbackText(''); // Clear the textarea
  };


  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <div className="text-center">
          <Icon name="public" className="h-16 w-16 mx-auto text-secondary mb-4" />
          <h2 className="text-3xl font-bold text-text-primary">MahaGov Public Portal</h2>
          <p className="mt-2 text-lg text-text-secondary">Transparency and Participation in Governance, Powered by AI.</p>
        </div>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isLoading ? Array.from({length:3}).map((_, i) => <Card key={i} className="h-28 animate-pulse"><div className="h-full bg-slate-700/50 rounded-lg"></div></Card>) : stats && (
          <>
            <Card className="flex items-center">
              <Icon name="feedback" className="h-10 w-10 text-green-400 mr-4" />
              <div>
                <p className="text-3xl font-bold">{stats.overallSatisfaction}%</p>
                <p className="text-text-secondary">Overall Citizen Satisfaction</p>
              </div>
            </Card>
            <Card className="flex items-center">
              <Icon name="list" className="h-10 w-10 text-yellow-400 mr-4" />
              <div>
                <p className="text-3xl font-bold">{stats.avgResolutionTimeDays} Days</p>
                <p className="text-text-secondary">Avg. Resolution Time</p>
              </div>
            </Card>
            <Card className="flex items-center">
              <Icon name="dashboard" className="h-10 w-10 text-blue-400 mr-4" />
              <div>
                <p className="text-3xl font-bold">{stats.totalRequestsResolved.toLocaleString()}</p>
                <p className="text-text-secondary">Total Requests Resolved</p>
              </div>
            </Card>
          </>
        )}
      </div>

      <Card>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Citizen Action Center</h3>
          <div className="space-y-4 text-center">
              <button onClick={() => setIsModalOpen(true)} className="inline-flex items-center justify-center bg-secondary text-white font-semibold py-3 px-8 rounded-lg hover:bg-opacity-80 transition-all text-md">
                  <Icon name="list" className="h-5 w-5 mr-3"/>
                  Submit a New Service Request
              </button>
              <p className="text-sm text-text-secondary">Report an issue or request a new service in your area.</p>
          </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <Card>
            <h3 className="text-lg font-semibold text-text-primary mb-4">Citizen Satisfaction Trend (12 Months)</h3>
            <div className="h-80">
              {isLoading ? <div className="h-full w-full bg-slate-700/50 rounded-lg animate-pulse" /> : <Chart type="line" data={stats?.satisfactionTrend || []} />}
            </div>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card>
            <h3 className="text-lg font-semibold text-text-primary mb-4">Avg. Resolution Time by Dept.</h3>
            <div className="h-80">
              {isLoading ? <div className="h-full w-full bg-slate-700/50 rounded-lg animate-pulse" /> : <Chart type="bar" data={stats?.resolutionByDept || []} />}
            </div>
          </Card>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Department Deep Dive</h3>
          <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-secondary mb-4">
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {isLoadingDept || !deptStats ? <div className="h-64 rounded-lg bg-slate-700/50 animate-pulse" /> : (
            <div className="grid grid-cols-2 gap-4">
                <div className="text-center bg-slate-900/50 p-3 rounded-lg">
                    <p className="text-3xl font-bold">{deptStats.totalRequests}</p>
                    <p className="text-sm text-text-secondary">Total Requests</p>
                </div>
                <div className="text-center bg-slate-900/50 p-3 rounded-lg">
                    <p className="text-3xl font-bold">{deptStats.satisfaction}%</p>
                    <p className="text-sm text-text-secondary">Satisfaction</p>
                </div>
                <div className="col-span-2 h-64">
                    <Chart type="pie" data={deptStats.statusBreakdown} />
                </div>
            </div>
          )}
        </Card>
        <Card>
          <h3 className="text-lg font-semibold text-text-primary mb-4">District Spotlight</h3>
          <select value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-secondary mb-4">
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {isLoadingDistrict || !districtStats ? <div className="h-48 rounded-lg bg-slate-700/50 animate-pulse" /> : (
            <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                     <div className="bg-slate-900/50 p-2 rounded-lg">
                        <p className="text-xl font-bold">{districtStats.totalRequests}</p><p className="text-xs text-text-secondary">Requests</p>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded-lg">
                        <p className="text-xl font-bold">{districtStats.avgResolutionTime} days</p><p className="text-xs text-text-secondary">Avg Time</p>
                    </div>
                     <div className="bg-slate-900/50 p-2 rounded-lg">
                        <p className="text-xl font-bold">{districtStats.satisfaction}%</p><p className="text-xs text-text-secondary">Satisfaction</p>
                    </div>
                </div>
                 <div className="bg-primary/20 p-4 rounded-lg border border-secondary/50">
                    <div className="flex items-start">
                      <Icon name="sparkles" className="h-5 w-5 text-secondary mr-3 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-text-primary">Public Insight</h4>
                        <p className="text-sm text-text-secondary mt-1">{districtStats.aiInsight}</p>
                      </div>
                    </div>
                </div>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Submit Feedback</h3>
        <p className="text-sm text-text-secondary mb-4">Have a general comment or suggestion? Let us know.</p>
        <form onSubmit={handleFeedbackSubmit}>
            <textarea 
              value={feedbackText} 
              onChange={(e) => setFeedbackText(e.target.value)} 
              placeholder="Enter your feedback here..." 
              className="w-full h-24 bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
            />
            <div className="flex justify-end mt-4">
                <button type="submit" className="flex items-center justify-center bg-primary text-white font-semibold py-2 px-6 rounded-lg hover:bg-opacity-80 transition-all">
                    Submit Feedback
                </button>
            </div>
        </form>
      </Card>


      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Submit a New Service Request">
        <form onSubmit={handleSubmitRequest} className="space-y-4">
          <div>
            <label htmlFor="district" className="block text-sm font-medium text-text-secondary mb-1">District</label>
            <select id="district" name="district" value={newRequest.district} onChange={handleFormChange} className="w-full bg-slate-700 border border-slate-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-secondary">
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="department" className="block text-sm font-medium text-text-secondary mb-1">Department</label>
            <select id="department" name="department" value={newRequest.department} onChange={handleFormChange} className="w-full bg-slate-700 border border-slate-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-secondary">
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="summary" className="block text-sm font-medium text-text-secondary mb-1">Summary of Issue</label>
            <textarea id="summary" name="summary" value={newRequest.summary} onChange={handleFormChange} rows={4} required className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-secondary resize-none" placeholder="Please describe the issue clearly..."></textarea>
          </div>
          <div className="flex justify-end pt-4">
            <button type="submit" disabled={isSubmitting} className="flex items-center justify-center bg-secondary text-white font-semibold py-2 px-6 rounded-lg hover:bg-opacity-80 transition-all disabled:bg-slate-600">
              {isSubmitting ? <Spinner /> : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PublicPortal;