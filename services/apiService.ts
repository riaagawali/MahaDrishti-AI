import { MOCK_SERVICE_REQUESTS, MOCK_TRENDS_DATA, MOCK_STATUS_DATA, MOCK_RECENT_ACTIVITIES } from './mockDataService';
import { generateDynamicPriorityScores, generateWaterShortageForecast, generateTransportOvercrowdingForecast, generateEmergingHealthConcerns } from './vertexAiService';
import { ServiceRequest, ChartDataPoint, RecentActivity, SearchFilters, NewServiceRequestData, Status, PublicDashboardStats, PublicDepartmentStats, PublicDistrictStats } from '../types';

let serviceRequestsCache: ServiceRequest[] = [...MOCK_SERVICE_REQUESTS];
let scoredRequestsCache: ServiceRequest[] | null = null;

// Simulate a delay to mimic network latency
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * Adds a new service request, gets its priority score from the AI, and adds the complete
 * object to our in-memory data store.
 */
export const addServiceRequest = async (newRequestData: NewServiceRequestData): Promise<ServiceRequest> => {
    await delay(300);
    // Create a temporary request object with a placeholder score
    const tempRequest: ServiceRequest = {
        id: `REQ-${1000 + serviceRequestsCache.length + 1}`,
        status: Status.New,
        priorityScore: 0, // This will be replaced by the AI score
        date: new Date().toISOString(),
        coordinates: { // Assign random coordinates near the selected district's center
            lat: 18.5204 + (Math.random() - 0.5) * 0.5,
            lng: 73.8567 + (Math.random() - 0.5) * 0.5,
        },
        ...newRequestData,
    };

    // Call the AI service to score ONLY the new request. This is much more efficient.
    const scoredResult = await generateDynamicPriorityScores([tempRequest]);
    const newScoredRequest = scoredResult[0]; // The result is an array with our single, scored request

    // Add the fully scored request to our in-memory data stores
    serviceRequestsCache.unshift(newScoredRequest);
    if (scoredRequestsCache) {
        scoredRequestsCache.unshift(newScoredRequest);
    } else {
        // If the scored cache hasn't been initialized yet, create it.
        scoredRequestsCache = [newScoredRequest];
    }
    
    return newScoredRequest;
}

/**
 * Fetches all service requests and assigns AI-driven priority scores.
 * Caches the result to avoid re-calculating scores on every call.
 */
export const getServiceRequests = async (filters: SearchFilters = {}, forceRefresh: boolean = false): Promise<ServiceRequest[]> => {
    await delay(500);

    if (!scoredRequestsCache || forceRefresh) {
        console.log("Generating priority scores for initial load...");
        scoredRequestsCache = await generateDynamicPriorityScores(serviceRequestsCache);
    }
    
    let filtered = [...scoredRequestsCache];
    
    // Filtering logic remains the same
    if (filters.district) filtered = filtered.filter(req => req.district === filters.district);
    if (filters.department) filtered = filtered.filter(req => req.department === filters.department);
    if (filters.status) filtered = filtered.filter(req => req.status === filters.status);
    if (filters.priority) {
        if(filters.priority === 'High') filtered = filtered.filter(req => req.priorityScore > 75);
        if(filters.priority === 'Medium') filtered = filtered.filter(req => req.priorityScore > 50 && req.priorityScore <= 75);
        if(filters.priority === 'Low') filtered = filtered.filter(req => req.priorityScore <= 50);
    }

    return filtered;
};

/**
 * Fetches service request trend data for the last 30 days.
 */
export const getServiceRequestTrends = async (): Promise<ChartDataPoint[]> => {
    await delay(800);
    return MOCK_TRENDS_DATA;
};

/**
 * Fetches the breakdown of service requests by status.
 */
export const getRequestStatusData = async (): Promise<ChartDataPoint[]> => {
    await delay(600);
    // Dynamically generate status data based on current requests
    return [
        { name: Status.New, value: serviceRequestsCache.filter(r => r.status === Status.New).length },
        { name: Status.InProgress, value: serviceRequestsCache.filter(r => r.status === Status.InProgress).length },
        { name: Status.Resolved, value: serviceRequestsCache.filter(r => r.status === Status.Resolved).length },
        { name: Status.Closed, value: serviceRequestsCache.filter(r => r.status === Status.Closed).length },
    ];
};

/**
 * Fetches recent activity logs.
 */
export const getRecentActivities = async (district?: string | null): Promise<RecentActivity[]> => {
    await delay(400);
    if (district) {
         // Simulate filtering by district and return up to 5
        return MOCK_RECENT_ACTIVITIES.filter(act => act.text.toLowerCase().includes(district.toLowerCase())).slice(0, 5);
    }
    // Return the first 5 for the general view
    return MOCK_RECENT_ACTIVITIES.slice(0, 5);
};


// Predictive Analytics API calls that directly use Vertex AI
export const getWaterShortageRisk = async (): Promise<ChartDataPoint[]> => {
    await delay(1000);
    return generateWaterShortageForecast();
};

export const getPublicTransportForecast = async (): Promise<ChartDataPoint[]> => {
    await delay(1200);
    return generateTransportOvercrowdingForecast();
};

export const getEmergingHealthConcerns = async (): Promise<any[]> => {
    await delay(1500);
    return generateEmergingHealthConcerns();
};

// --- Public Portal Specific API functions ---

export const getPublicDashboardStats = async (): Promise<PublicDashboardStats> => {
    await delay(700);
    const resolvedRequests = serviceRequestsCache.filter(r => r.status === Status.Resolved || r.status === Status.Closed);
    return {
        overallSatisfaction: 82,
        avgResolutionTimeDays: 7,
        totalRequestsResolved: resolvedRequests.length,
        satisfactionTrend: Array.from({ length: 12 }, (_, i) => ({
            name: new Date(2023, i, 1).toLocaleString('default', { month: 'short' }),
            'Satisfaction %': 75 + Math.floor(Math.random() * 10)
        })),
        resolutionByDept: [
            { name: 'Water Supply', 'Avg Days': 5 },
            { name: 'Roads & Transport', 'Avg Days': 9 },
            { name: 'Public Health', 'Avg Days': 6 },
            { name: 'Electricity', 'Avg Days': 4 },
            { name: 'Sanitation', 'Avg Days': 8 },
        ]
    };
};

export const getPublicDepartmentStats = async (department: string): Promise<PublicDepartmentStats> => {
    await delay(500);
    const deptRequests = serviceRequestsCache.filter(d => d.department === department);
    return {
        totalRequests: deptRequests.length,
        satisfaction: 80 + Math.floor(Math.random() * 10), // a mock score
        statusBreakdown: [
            { name: Status.New, value: deptRequests.filter(r => r.status === Status.New).length },
            { name: Status.InProgress, value: deptRequests.filter(r => r.status === Status.InProgress).length },
            { name: Status.Resolved, value: deptRequests.filter(r => r.status === Status.Resolved).length },
        ]
    };
};

export const getPublicDistrictStats = async (district: string): Promise<PublicDistrictStats> => {
    await delay(500);
    const districtRequests = serviceRequestsCache.filter(d => d.district === district);
    return {
        totalRequests: districtRequests.length,
        avgResolutionTime: 6 + Math.floor(Math.random() * 5),
        satisfaction: 78 + Math.floor(Math.random() * 10),
        aiInsight: "Loading..." // This will be fetched from Gemini separately in the component
    };
};