import { GoogleGenAI, Type } from "@google/genai";
import { ServiceRequest, RecentActivity, InterpretedSearchResult, RiskAssessmentResult, View, Status } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

/**
 * Interprets a natural language search query into a structured view and filters.
 */
export const interpretSearchQuery = async (query: string): Promise<InterpretedSearchResult> => {
    const prompt = `
        You are an AI assistant for a government dashboard. Your task is to interpret a user's natural language search query and convert it into a structured JSON object.
        The user is searching for information about public services, districts, departments, and issue statuses in Maharashtra, India.

        The JSON object must have two properties:
        1. "view": The most relevant view to display. Possible values are: "${Object.values(View).join('", "')}".
        2. "filters": An object containing key-value pairs to filter the data.

        - If the query mentions a specific district (e.g., 'Pune', 'Mumbai', 'Nagpur'), set the "district" filter.
        - If the query mentions a department (e.g., 'Water', 'Roads', 'Health'), set the "department" filter.
        - If the query mentions a status (e.g., 'new', 'resolved', 'in progress'), set the "status" filter. Possible values: "${Object.values(Status).join('", "')}".
        - If the query mentions urgency or priority (e.g., 'critical', 'high priority'), navigate to the 'ServicePrioritization' view.
        - If the query is general, like 'show me the main dashboard', set the view to 'Dashboard'.
        - If no specific filters are found, return an empty "filters" object.

        Example 1:
        Query: "show me all critical issues in Pune"
        Result: { "view": "ServicePrioritization", "filters": { "district": "Pune", "priority": "High" } }

        Example 2:
        Query: "what's the status of water supply problems in Mumbai"
        Result: { "view": "ServicePrioritization", "filters": { "district": "Mumbai", "department": "Water Supply" } }

        Example 3:
        Query: "dashboard"
        Result: { "view": "Dashboard", "filters": {} }

        Now, interpret the following query:
        Query: "${query}"
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        view: { type: Type.STRING, enum: Object.values(View) },
                        filters: {
                            type: Type.OBJECT,
                            properties: {
                                district: { type: Type.STRING },
                                department: { type: Type.STRING },
                                status: { type: Type.STRING, enum: Object.values(Status) },
                                priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }
                            },
                            additionalProperties: true
                        }
                    },
                    required: ['view', 'filters']
                }
            }
        });
        const result = JSON.parse(response.text);
        // Basic validation
        if (result && result.view && Object.values(View).includes(result.view)) {
            return result;
        }
        throw new Error("Invalid format from AI");
    } catch (error) {
        console.error("AI Search Interpretation Failed:", error);
        // Fallback to a default state
        return { view: View.Dashboard, filters: {} };
    }
};


/**
 * Generates a concise summary briefing for a specific district.
 */
export const generateDistrictBriefing = async (district: string, requests: ServiceRequest[], activities: RecentActivity[]): Promise<string> => {
    const prompt = `
        You are an AI assistant for a government district officer.
        Generate a concise, well-formatted markdown briefing for ${district}.
        
        The briefing should include:
        1. A brief "Situation Overview" of the current service requests.
        2. A "Key Concerns" section highlighting the most urgent issues based on their summaries. List 3-5 bullet points.
        3. A "Recent Activities" summary based on the provided activity log.
        
        Use markdown for formatting:
        - Use '##' for main titles (e.g., '## Situation Overview').
        - Use '###' for subtitles (e.g., '### Key Concerns').
        - Use '*' for bullet points.
        - Use '**' for bolding (e.g., '**Total Requests:**').

        DATA:
        - Total Service Requests: ${requests.length}
        - High Priority Requests (>75 score): ${requests.filter(r => r.priorityScore > 75).length}
        - Sample of High Priority Requests: ${JSON.stringify(requests.filter(r => r.priorityScore > 75).slice(0, 5).map(r => r.summary))}
        - Recent Activities: ${JSON.stringify(activities.slice(0, 5).map(a => a.text))}

        Generate the briefing now.
    `;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
};

/**
 * Generates a single-sentence insight for a district (internal dashboard).
 */
export const generateDistrictInsight = async (district: string, requests: ServiceRequest[]): Promise<string> => {
    if (requests.length < 3) {
        return `Data for ${district} is insufficient for a detailed insight at this time.`;
    }
    const prompt = `
        You are an AI data analyst for a government dashboard.
        Analyze this sample of service request summaries for the district of ${district} and provide a single, concise sentence (max 25 words) identifying the most prominent emerging issue or trend for an internal government officer.
        
        For example: "A notable increase in water pipeline issues suggests potential infrastructure strain." or "Multiple reports of power outages in the northern sector require attention."

        Request Summaries:
        ${requests.slice(0, 10).map(r => `- ${r.summary}`).join('\n')}

        Generate the single-sentence insight now.
    `;
     const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
};


/**
 * Generates a single-sentence insight for a district (public portal).
 */
export const generatePublicInsight = async (district: string, requests: ServiceRequest[]): Promise<string> => {
    if (requests.length < 3) {
        return `We are actively monitoring services in ${district}. More detailed trends will be available soon.`;
    }
    const prompt = `
        You are an AI assistant for a public-facing government transparency portal.
        Analyze this sample of service request topics for the district of ${district} and provide a single, easy-to-understand sentence (max 25 words) summarizing the main focus of recent citizen reports. The tone should be neutral and informative.
        
        For example: "Recently, many reports in this district have focused on improving road conditions and streetlight maintenance." or "The primary area of focus for citizen requests has been ensuring consistent water supply."

        Request Summaries:
        ${requests.slice(0, 10).map(r => `- ${r.summary}`).join('\n')}

        Generate the single, public-friendly sentence now.
    `;
     const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text.trim();
};


/**
 * Assesses the risk of a given scenario based on parameters.
 */
export const assessRiskScenario = async (scenario: string, parameters: Record<string, number>): Promise<RiskAssessmentResult> => {
    const prompt = `
        You are a risk assessment AI for government planning.
        Analyze the following scenario and its parameters to provide a risk assessment.

        Scenario: "${scenario}"
        Parameters: ${JSON.stringify(parameters)}

        Return a JSON object with the following structure:
        - "riskLevel": A string, one of "Low", "Medium", "High", "Critical".
        - "riskScore": A number from 1 to 100.
        - "summary": A concise, one-paragraph summary of the potential impact.
        - "mitigationSteps": An array of 3-4 short, actionable mitigation steps (as strings).

        Analyze the scenario and provide the JSON output.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High", "Critical"] },
                    riskScore: { type: Type.NUMBER },
                    summary: { type: Type.STRING },
                    mitigationSteps: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['riskLevel', 'riskScore', 'summary', 'mitigationSteps']
            }
        }
    });

    return JSON.parse(response.text);
};

/**
 * Summarizes unstructured citizen feedback.
 */
export const summarizeText = async (text: string): Promise<string> => {
    const prompt = `
        You are an AI assistant designed to analyze and summarize unstructured citizen feedback for a government agency in Maharashtra, India.
        The feedback may come from emails, social media, or call transcripts.

        Your task is to:
        1. Identify each distinct piece of feedback.
        2. For each piece, extract the key issue, location (if mentioned), and sentiment (Positive, Negative, Neutral).
        3. Consolidate the findings into a clear, structured summary using markdown.
        4. Create a main "Key Issues Identified" section with a bulleted list of the distinct problems.
        5. Provide a brief "Overall Sentiment" analysis.

        Use this markdown format:
        ## Summary of Citizen Feedback
        ### Key Issues Identified
        * **Issue:** [Description of issue 1]
          * **Location:** [Location, if available]
          * **Sentiment:** [Positive/Negative/Neutral]
        * **Issue:** [Description of issue 2]
          * **Location:** [Location, if available]
          * **Sentiment:** [Positive/Negative/Neutral]
        
        ### Overall Sentiment
        [A brief sentence summarizing the overall tone of the feedback.]

        Analyze the following feedback text:
        ---
        ${text}
        ---
    `;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
};