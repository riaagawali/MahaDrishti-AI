export enum View {
  Dashboard = 'Dashboard',
  ServicePrioritization = 'ServicePrioritization',
  PredictiveAnalytics = 'PredictiveAnalytics',
  PublicPortal = 'PublicPortal',
  Settings = 'Settings',
}

export enum Status {
  New = 'New',
  InProgress = 'In Progress',
  Resolved = 'Resolved',
  Closed = 'Closed',
}

export enum Priority {
    Critical = 'Critical',
    High = 'High',
    Medium = 'Medium',
    Low = 'Low',
}

export interface SearchFilters {
  district?: string;
  department?: string;
  status?: Status;
  priority?: 'High' | 'Medium' | 'Low';
  [key: string]: string | undefined;
}

export interface InterpretedSearchResult {
  view: View;
  filters: SearchFilters;
}

export interface ServiceRequest {
  id: string;
  district: string;
  department: string;
  summary: string;
  status: Status;
  priorityScore: number;
  date: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export type NewServiceRequestData = Omit<ServiceRequest, 'id' | 'status' | 'priorityScore' | 'date' | 'coordinates'>;

export type IconName = 'dashboard' | 'list' | 'trendingUp' | 'feedback' | 'settings' | 'logo' | 'alert' | 'sparkles' | 'close' | 'notification' | 'search' | 'filter' | 'public' | 'success' | 'error';


export interface RecentActivity {
  icon: IconName;
  text: string;
  time: string;
  color: string;
}

export interface ChartDataPoint {
  name: string;
  [key:string]: string | number;
}

export interface RiskAssessmentResult {
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  riskScore: number;
  summary: string;
  mitigationSteps: string[];
}

export interface HealthConcern { 
  title: string; 
  riskScore: number; 
  description: string; 
  indicators: string[]; 
  color: string; 
};

export interface PublicDashboardStats {
    overallSatisfaction: number;
    avgResolutionTimeDays: number;
    totalRequestsResolved: number;
    satisfactionTrend: ChartDataPoint[];
    resolutionByDept: ChartDataPoint[];
}

export interface PublicDepartmentStats {
    totalRequests: number;
    satisfaction: number;
    statusBreakdown: ChartDataPoint[];
}

export interface PublicDistrictStats {
    totalRequests: number;
    avgResolutionTime: number;
    satisfaction: number;
    aiInsight: string;
}

export type ToastMessage = {
  message: string;
  type: 'success' | 'error';
} | null;