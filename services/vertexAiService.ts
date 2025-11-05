import { GoogleGenAI, Type } from "@google/genai";
import { ServiceRequest, ChartDataPoint, HealthConcern } from '../types';

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

/**
 * SIMULATED VERTEX AI MODEL: Dynamic Service Prioritization Engine
 * Takes a list of service requests, calls the Gemini API to simulate a model, and returns them with a priority score.
 */
export const generateDynamicPriorityScores = async (requests: ServiceRequest[]): Promise<ServiceRequest[]> => {
    if (requests.length === 0) {
        return [];
    }
    const prompt = `
        You are an AI for a government service dashboard in Maharashtra, India.
        Your task is to assign a "priorityScore" (from 1 to 100) to each service request based on its summary, department, and district.
        Higher scores mean higher urgency.
        - Critical infrastructure issues (pipeline bursts, power outages) should be > 90.
        - Public safety issues (potholes on highways, sewage lines) should be 75-90.
        - Service disruptions (irregular garbage collection) should be 60-75.
        - Less urgent requests (streetlight repair) should be 40-60.

        Analyze the following service requests and return a JSON object where keys are the request 'id's and values are the calculated 'priorityScore' (as a number).

        Requests:
        ${JSON.stringify(requests.map(r => ({ id: r.id, summary: r.summary, department: r.department, district: r.district })))}

        Return only the JSON object. Example: { "REQ-1001": 95, "REQ-1002": 78 }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
            }
        });
        
        const scores = JSON.parse(response.text.trim());
        return requests.map(req => ({
            ...req,
            priorityScore: scores[req.id] || 50 // Fallback score
        }));
    } catch (error) {
        console.error("AI Prioritization Failed. Returning requests with random scores.", error);
        // Fallback to random scores if the AI fails
        return requests.map(req => ({ ...req, priorityScore: Math.round(Math.random() * 80 + 20) }));
    }
};

/**
 * SIMULATED VERTEX AI MODEL: Water Shortage Risk Forecaster
 * Fetches a 6-month forecast for water shortage risk.
 */
export const generateWaterShortageForecast = async (): Promise<ChartDataPoint[]> => {
    try {
        const prompt = `
            Generate plausible forecast data for "Water Shortage Risk" in Maharashtra for the next 6 months (Jan to Jun).
            The risk score should generally increase towards the hotter months (Apr, May).
            Return a JSON array of objects, each with "name" (3-letter month abbreviation) and a "Risk Score" (a number between 1.0 and 10.0).
            Example format: [{ "name": "Jan", "Risk Score": 3.2 }, ...]
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            "Risk Score": { type: Type.NUMBER }
                        },
                        required: ['name', 'Risk Score']
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("AI Water Forecast Failed. Returning fallback data.", error);
        return [
            { name: 'Jan', 'Risk Score': 3.2 }, { name: 'Feb', 'Risk Score': 3.5 },
            { name: 'Mar', 'Risk Score': 4.8 }, { name: 'Apr', 'Risk Score': 6.1 },
            { name: 'May', 'Risk Score': 7.9 }, { name: 'Jun', 'Risk Score': 5.5 },
        ];
    }
};

/**
 * SIMULATED VERTEX AI MODEL: Public Transport Overcrowding Forecaster
 * Fetches a 7-day forecast for public transport overcrowding.
 */
export const generateTransportOvercrowdingForecast = async (): Promise<ChartDataPoint[]> => {
    try {
        const prompt = `
            Generate a plausible 7-day forecast for "Public Transport Overcrowding %" in a major city like Mumbai, for each day of the week (Mon to Sun).
            Weekdays should have higher overcrowding than weekends.
            Return a JSON array of objects, each with "name" (3-letter day abbreviation) and "Overcrowding %" (a number between 40 and 95).
            Example format: [{ "name": "Mon", "Overcrowding %": 65 }, ...]
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            "Overcrowding %": { type: Type.NUMBER }
                        },
                        required: ['name', 'Overcrowding %']
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("AI Transport Forecast Failed. Returning fallback data.", error);
        return [
            { name: 'Mon', 'Overcrowding %': 65 }, { name: 'Tue', 'Overcrowding %': 70 },
            { name: 'Wed', 'Overcrowding %': 72 }, { name: 'Thu', 'Overcrowding %': 68 },
            { name: 'Fri', 'Overcrowding %': 80 }, { name: 'Sat', 'Overcrowding %': 55 },
            { name: 'Sun', 'Overcrowding %': 45 },
        ];
    }
};

/**
 * SIMULATED VERTEX AI MODEL: Emerging Health Concern Detector
 * Fetches a list of emerging health concerns.
 */
export const generateEmergingHealthConcerns = async (): Promise<HealthConcern[]> => {
    try {
        const prompt = `
            Generate a list of 3 plausible, emerging public health concerns for a region like Maharashtra, India.
            For each concern, provide a title, a riskScore (1-10), a brief description, a list of 2 key indicators, and a color from this list: 'text-red-400', 'text-orange-400', 'text-yellow-400'.
            Return a JSON array of objects matching this structure:
            { "title": string, "riskScore": number, "description": string, "indicators": string[], "color": string }
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            riskScore: { type: Type.NUMBER },
                            description: { type: Type.STRING },
                            indicators: { type: Type.ARRAY, items: { type: Type.STRING } },
                            color: { type: Type.STRING }
                        },
                        required: ['title', 'riskScore', 'description', 'indicators', 'color']
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("AI Health Concern Generation Failed. Returning fallback data.", error);
        return [
            { title: 'Dengue Fever Cluster', riskScore: 8, description: 'Increased cases reported in eastern suburbs.', indicators: ['Stagnant water reports', 'Fever cases'], color: 'text-red-400' },
            { title: 'Air Quality Degradation', riskScore: 6, description: 'Rising PM2.5 levels due to construction activity.', indicators: ['Industrial emissions', 'Traffic congestion'], color: 'text-orange-400' },
            { title: 'Waterborne Pathogens', riskScore: 5, description: 'Contamination risk in old pipeline areas.', indicators: ['Pipeline leak reports', 'Gastrointestinal cases'], color: 'text-yellow-400' },
        ];
    }
};