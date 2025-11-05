import { ServiceRequest, Status, ChartDataPoint, RecentActivity } from '../types';

const districts = ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Satara', 'Thane', 'Solapur', 'Kolhapur', 'Raigad'];
const departments = ['Water Supply', 'Roads & Transport', 'Public Health', 'Electricity', 'Sanitation'];
const summaries = [
    'Major water pipeline burst reported near station road',
    'Frequent power outages in the western suburb',
    'Large pothole causing traffic congestion on main highway',
    'Garbage collection has been irregular for two weeks',
    'Streetlights in sector 5 are not functional',
    'Contaminated water supply in residential area',
    'Broken sewage line causing foul smell',
    'Request for new public bus route to industrial park',
    'Illegal construction blocking drainage system',
    'Fallen tree blocking a minor road after storm',
];

const generateRandomRequests = (count: number): ServiceRequest[] => {
    const requests: ServiceRequest[] = [];
    for (let i = 0; i < count; i++) {
        const district = districts[Math.floor(Math.random() * districts.length)];
        const lat = 18.5204 + (Math.random() - 0.5) * 2; // Pune as center
        const lng = 73.8567 + (Math.random() - 0.5) * 2;
        requests.push({
            id: `REQ-${1000 + i}`,
            district,
            department: departments[Math.floor(Math.random() * departments.length)],
            summary: summaries[Math.floor(Math.random() * summaries.length)],
            status: Object.values(Status)[Math.floor(Math.random() * 4)],
            priorityScore: 0, // Will be set by AI
            date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            coordinates: { lat, lng }
        });
    }
    return requests;
};

export const MOCK_SERVICE_REQUESTS = generateRandomRequests(150);

export const MOCK_TRENDS_DATA: ChartDataPoint[] = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return {
        name: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        'New Requests': Math.floor(Math.random() * 20) + 10,
        'Resolved': Math.floor(Math.random() * 15) + 5,
    };
});

export const MOCK_STATUS_DATA: ChartDataPoint[] = [
    { name: Status.New, value: MOCK_SERVICE_REQUESTS.filter(r => r.status === Status.New).length },
    { name: Status.InProgress, value: MOCK_SERVICE_REQUESTS.filter(r => r.status === Status.InProgress).length },
    { name: Status.Resolved, value: MOCK_SERVICE_REQUESTS.filter(r => r.status === Status.Resolved).length },
    { name: Status.Closed, value: MOCK_SERVICE_REQUESTS.filter(r => r.status === Status.Closed).length },
];

const generateMockActivities = (): RecentActivity[] => {
    const activities: RecentActivity[] = [
        // Pune
        { icon: 'alert', text: 'New critical alert for pipeline burst in Pune.', time: '5 minutes ago', color: 'text-red-400' },
        { icon: 'list', text: 'Request REQ-1089 in Pune marked as "Resolved".', time: '30 minutes ago', color: 'text-green-400' },
        { icon: 'trendingUp', text: 'Spike in "Roads & Transport" requests detected in Pune.', time: '1 hour ago', color: 'text-yellow-400' },
        { icon: 'feedback', text: 'Positive citizen feedback received for new park in Pune.', time: '2 hours ago', color: 'text-blue-400' },
        { icon: 'list', text: 'Request REQ-1102 in Pune assigned to field officer.', time: '3 hours ago', color: 'text-blue-400' },
        { icon: 'alert', text: 'Power outage reported in Kothrud, Pune.', time: '4 hours ago', color: 'text-red-400' },
        // Mumbai
        { icon: 'alert', text: 'Flooding reported on Andheri subway, Mumbai.', time: '15 minutes ago', color: 'text-red-400' },
        { icon: 'list', text: 'Sanitation drive completed in Dharavi, Mumbai.', time: '1 hour ago', color: 'text-green-400' },
        { icon: 'trendingUp', text: 'High traffic congestion reported near Bandra, Mumbai.', time: '2 hours ago', color: 'text-yellow-400' },
        { icon: 'list', text: 'Water supply issue in Chembur, Mumbai resolved.', time: '5 hours ago', color: 'text-green-400' },
        { icon: 'feedback', text: 'Feedback on new bus route in Mumbai received.', time: '6 hours ago', color: 'text-blue-400' },
        // Nagpur
        { icon: 'alert', text: 'Transformer failure in Sitabuldi, Nagpur.', time: '25 minutes ago', color: 'text-red-400' },
        { icon: 'list', text: 'Road repair work started in Ramdaspeth, Nagpur.', time: '2 hours ago', color: 'text-yellow-400' },
        { icon: 'list', text: 'Health camp organized in Nagpur successfully.', time: '8 hours ago', color: 'text-green-400' },
        { icon: 'trendingUp', text: 'Increase in electricity requests from Nagpur.', time: '1 day ago', color: 'text-yellow-400' },
        { icon: 'feedback', text: 'Citizens praise cleanliness drive in Nagpur.', time: '1 day ago', color: 'text-blue-400' },
        // Thane
        { icon: 'list', text: 'New request for streetlight repair in Thane West.', time: '45 minutes ago', color: 'text-blue-400' },
        { icon: 'alert', text: 'Water logging near Thane station reported.', time: '1 hour ago', color: 'text-red-400' },
        { icon: 'list', text: 'Garbage collection complaint from Ghodbunder Road, Thane.', time: '3 hours ago', color: 'text-yellow-400' },
        { icon: 'list', text: 'REQ-1120 in Thane resolved.', time: '9 hours ago', color: 'text-green-400' },
        { icon: 'trendingUp', text: 'Analysis shows rising sanitation issues in Thane.', time: '2 days ago', color: 'text-yellow-400' },
        // Solapur
        { icon: 'list', text: 'Request for new water tanker in Solapur.', time: '55 minutes ago', color: 'text-blue-400' },
        { icon: 'trendingUp', text: 'Spike in Public Health requests from Solapur.', time: '4 hours ago', color: 'text-yellow-400' },
        { icon: 'alert', text: 'Critical road damage on Solapur highway.', time: '10 hours ago', color: 'text-red-400' },
        { icon: 'list', text: 'Electricity supply restored in Solapur industrial area.', time: '1 day ago', color: 'text-green-400' },
        { icon: 'feedback', text: 'Feedback on hospital services in Solapur.', time: '2 days ago', color: 'text-blue-400' },
        // Kolhapur
        { icon: 'list', text: 'Broken sewage line in Kolhapur reported.', time: '1 hour ago', color: 'text-yellow-400' },
        { icon: 'alert', text: 'High-priority request for medical supplies in Kolhapur.', time: '3 hours ago', color: 'text-red-400' },
        { icon: 'list', text: 'Request REQ-1135 (Kolhapur) is now in progress.', time: '6 hours ago', color: 'text-yellow-400' },
        { icon: 'list', text: 'Road widening project update in Kolhapur.', time: '1 day ago', color: 'text-blue-400' },
        { icon: 'feedback', text: 'Appreciation received for quick resolution in Kolhapur.', time: '3 days ago', color: 'text-green-400' },
         // Raigad
        { icon: 'trendingUp', text: 'Increased reports of illegal construction in Raigad.', time: '2 hours ago', color: 'text-yellow-400' },
        { icon: 'alert', text: 'Landslide warning issued for parts of Raigad.', time: '5 hours ago', color: 'text-red-400' },
        { icon: 'list', text: 'New tourism infrastructure request for Raigad.', time: '1 day ago', color: 'text-blue-400' },
        { icon: 'list', text: 'Ferry service disruption reported in Raigad.', time: '2 days ago', color: 'text-yellow-400' },
        { icon: 'list', text: 'REQ-1140 (Raigad) status changed to Resolved.', time: '3 days ago', color: 'text-green-400' },
        // Nashik
        { icon: 'alert', text: 'Low water pressure reported in Nashik CIDCO area.', time: '2 hours ago', color: 'text-red-400' },
        { icon: 'list', text: 'Request for new public garden in Nashik.', time: '7 hours ago', color: 'text-blue-400' },
        { icon: 'trendingUp', text: 'Rise in sanitation complaints from Nashik.', time: '1 day ago', color: 'text-yellow-400' },
        { icon: 'list', text: 'Road maintenance on Nashik-Pune highway updated.', time: '2 days ago', color: 'text-yellow-400' },
        { icon: 'feedback', text: 'Positive feedback on waste management in Nashik.', time: '3 days ago', color: 'text-green-400' },
        // Aurangabad
        { icon: 'list', text: 'Historical site maintenance request in Aurangabad.', time: '3 hours ago', color: 'text-blue-400' },
        { icon: 'alert', text: 'Unscheduled power cut in Aurangabad industrial zone.', time: '4 hours ago', color: 'text-red-400' },
        { icon: 'list', text: 'New bus route from Aurangabad to Ellora Caves proposed.', time: '1 day ago', color: 'text-blue-400' },
        { icon: 'list', text: 'Health department advisory issued in Aurangabad.', time: '2 days ago', color: 'text-green-400' },
        { icon: 'trendingUp', text: 'AI detects trend of water supply issues in old Aurangabad city.', time: '4 days ago', color: 'text-yellow-400' },
    ];
    return activities.sort(() => Math.random() - 0.5); // Randomize for variety
};


export const MOCK_RECENT_ACTIVITIES: RecentActivity[] = generateMockActivities();
