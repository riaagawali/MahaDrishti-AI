import React, { useState, useEffect } from 'react';
import { Card } from './common/Card';
import { Chart } from './common/Chart';
import { Modal } from './common/Modal';
import { getWaterShortageRisk, getPublicTransportForecast, getEmergingHealthConcerns } from '../services/apiService';
import { assessRiskScenario } from '../services/geminiService';
import { RiskAssessmentResult, ChartDataPoint, HealthConcern } from '../types';
import { Spinner } from './common/Spinner';
import { Icon } from './common/Icon';


const riskScenarios: Record<string, Record<string, { min: number; max: number; step: number; default: number }>> = {
  'Urban Flood Risk': {
    'Rainfall Intensity (mm/hr)': { min: 10, max: 100, step: 5, default: 40 },
    'Infrastructure Resilience (%)': { min: 20, max: 90, step: 5, default: 60 },
  },
  'Public Unrest Potential': {
    'Economic Stress Index (1-10)': { min: 1, max: 10, step: 1, default: 6 },
    'Social Cohesion Score (1-10)': { min: 1, max: 10, step: 1, default: 4 },
  },
  'Supply Chain Disruption': {
    'Port Congestion Level (%)': { min: 10, max: 100, step: 10, default: 50 },
    'Fuel Price Volatility (%)': { min: 5, max: 50, step: 5, default: 15 },
  },
};

type ScenarioName = keyof typeof riskScenarios;

const PredictiveAnalytics: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<ScenarioName>('Urban Flood Risk');
  const [parameters, setParameters] = useState<Record<string, number>>({
    'Rainfall Intensity (mm/hr)': 40,
    'Infrastructure Resilience (%)': 60,
  });
  const [assessment, setAssessment] = useState<RiskAssessmentResult | null>(null);
  const [isAssessing, setIsAssessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedHealthConcern, setSelectedHealthConcern] = useState<HealthConcern | null>(null);

  // Data states
  const [waterRiskData, setWaterRiskData] = useState<ChartDataPoint[]>([]);
  const [transportData, setTransportData] = useState<ChartDataPoint[]>([]);
  const [healthConcerns, setHealthConcerns] = useState<HealthConcern[]>([]);
  
  // Loading states
  const [isLoadingCharts, setIsLoadingCharts] = useState(true);
  const [isLoadingHealth, setIsLoadingHealth] = useState(true);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      setIsLoadingCharts(true);
      setIsLoadingHealth(true);
      try {
        const [water, transport, health] = await Promise.all([
          getWaterShortageRisk(),
          getPublicTransportForecast(),
          getEmergingHealthConcerns()
        ]);
        setWaterRiskData(water);
        setTransportData(transport);
        setHealthConcerns(health as HealthConcern[]);
      } catch (e) {
        console.error("Failed to fetch analytics data", e);
      } finally {
        setIsLoadingCharts(false);
        setIsLoadingHealth(false);
      }
    };
    fetchAnalyticsData();
  }, []);

  const handleScenarioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newScenario = e.target.value as ScenarioName;
    setSelectedScenario(newScenario);
    const defaultParams = Object.fromEntries(
        Object.entries(riskScenarios[newScenario]).map(([key, value]) => [key, value.default])
    );
    setParameters(defaultParams);
    setAssessment(null);
    setError(null);
  };
  
  const handleParameterChange = (paramName: string, value: string) => {
    setParameters(prev => ({ ...prev, [paramName]: Number(value) }));
  };

  const handleAssessRisk = async () => {
    setIsAssessing(true);
    setError(null);
    setAssessment(null);
    try {
      const result = await assessRiskScenario(selectedScenario, parameters);
      setAssessment(result);
    } catch (e) {
      setError('Failed to get risk assessment from AI. Please try again.');
      console.error(e);
    } finally {
      setIsAssessing(false);
    }
  };

  const getRiskColor = (level: RiskAssessmentResult['riskLevel']) => {
    switch(level) {
      case 'Low': return 'text-green-400';
      case 'Medium': return 'text-yellow-400';
      case 'High': return 'text-orange-400';
      case 'Critical': return 'text-red-500';
      default: return 'text-text-primary';
    }
  };

  const currentScenarioParams = riskScenarios[selectedScenario];

  const DUMMY_ACTION_PLAN = {
    'Dengue Fever Cluster': [
        "Launch targeted fumigation drives in high-risk areas identified by AI.",
        "Initiate public awareness campaigns on stagnant water removal via social media and local news.",
        "Increase larval surveillance and control measures in identified clusters.",
        "Ensure primary health centers are stocked with necessary testing kits and medication."
    ],
    'Air Quality Degradation': [
        "Issue health advisories for vulnerable populations (elderly, children, individuals with respiratory conditions).",
        "Implement temporary halt on non-essential construction activities in affected zones.",
        "Increase deployment of water sprinklers on major roads to suppress dust.",
        "Enforce stricter emission checks for industrial units and commercial vehicles."
    ],
    'Waterborne Pathogens': [
        "Deploy mobile water testing labs to areas with old pipeline infrastructure.",
        "Increase chlorine levels in the water supply as a preventive measure.",
        "Fast-track repair and replacement of identified leaking pipelines.",
        "Distribute water purification tablets and public health notices in affected communities."
    ],
    'Default': [
        "Increase monitoring of key indicators.",
        "Prepare public awareness materials.",
        "Alert relevant departments for resource allocation."
    ]
  };

  return (
    <>
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Water Shortage Risk Forecast (Next 6 Months)</h3>
              <div className="h-80">
                  {isLoadingCharts ? <div className="h-full w-full bg-slate-800/50 rounded-lg animate-pulse" /> : <Chart type="line" data={waterRiskData} />}
              </div>
          </Card>
          <Card>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Public Transport Overcrowding Forecast</h3>
              <div className="h-80">
                  {isLoadingCharts ? <div className="h-full w-full bg-slate-800/50 rounded-lg animate-pulse" /> : <Chart type="bar" data={transportData} />}
              </div>
          </Card>
        </div>
        <Card>
          <h3 className="text-xl font-semibold text-text-primary mb-4">Emerging Public Health Concerns</h3>
          <p className="text-text-secondary mb-6">AI-driven analysis of preliminary health screenings and environmental data highlights potential trends requiring proactive measures.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {isLoadingHealth ? (
                  Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="bg-slate-700/50 p-4 rounded-lg border border-slate-600 animate-pulse">
                          <div className="flex items-center mb-2">
                              <div className="p-2 rounded-lg bg-slate-600 mr-3 h-14 w-14"></div>
                              <div className="space-y-2">
                                  <div className="h-4 bg-slate-600 rounded w-32"></div>
                                  <div className="h-3 bg-slate-600 rounded w-20"></div>
                              </div>
                          </div>
                          <div className="h-3 bg-slate-600 rounded w-full my-4"></div>
                          <div className="h-3 bg-slate-600 rounded w-10/12 my-4"></div>
                          <div className="mt-4 w-full h-10 bg-slate-600 rounded-lg"></div>
                      </div>
                  ))
              ) : healthConcerns.map((concern, index) => (
                  <div key={index} className="bg-slate-700/50 p-4 rounded-lg border border-slate-600 flex flex-col">
                      <div className="flex items-center mb-2">
                          <div className={`p-2 rounded-lg ${concern.color}/20 mr-3`}>
                            <span className={`text-2xl font-bold ${concern.color}`}>{concern.riskScore}/10</span>
                          </div>
                          <div>
                              <h4 className="font-semibold text-text-primary">{concern.title}</h4>
                              <p className="text-sm text-text-secondary">Risk Score</p>
                          </div>
                      </div>
                      <p className="text-sm text-text-secondary my-3 flex-grow">{concern.description}</p>
                      <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-text-primary">Key Indicators:</h5>
                          <ul className="list-disc list-inside text-sm text-text-secondary space-y-1">
                              {concern.indicators.map((indicator, i) => <li key={i}>{indicator}</li>)}
                          </ul>
                      </div>
                      <button onClick={() => setSelectedHealthConcern(concern)} className="mt-4 w-full text-center bg-secondary text-white font-semibold py-2 rounded-lg hover:bg-opacity-80 transition-all">
                          View Action Plan
                      </button>
                  </div>
              ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-semibold text-text-primary mb-4">AI-Powered Risk Scenario Analysis</h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6 bg-slate-900/50 p-4 rounded-lg border border-slate-700">
              <div>
                <label htmlFor="scenario-select" className="block text-sm font-medium text-text-secondary mb-2">
                  Select Risk Scenario
                </label>
                <select
                  id="scenario-select"
                  value={selectedScenario}
                  onChange={handleScenarioChange}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-secondary"
                >
                  {Object.keys(riskScenarios).map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <h4 className="text-md font-semibold text-text-primary mb-3">Configure Parameters</h4>
                <div className="space-y-4">
                  {Object.entries(currentScenarioParams).map(([name, config]) => (
                    <div key={name}>
                      <label htmlFor={name} className="flex justify-between text-sm text-text-secondary mb-1">
                        <span>{name}</span>
                        <span className="font-bold text-text-primary">{parameters[name]}</span>
                      </label>
                      <input
                        type="range"
                        id={name}
                        min={config.min}
                        max={config.max}
                        step={config.step}
                        value={parameters[name]}
                        onChange={(e) => handleParameterChange(name, e.target.value)}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              <button
                onClick={handleAssessRisk}
                disabled={isAssessing}
                className="w-full flex items-center justify-center bg-secondary text-white font-semibold py-2.5 px-6 rounded-lg hover:bg-opacity-80 transition-all disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                {isAssessing ? <Spinner /> : <Icon name="sparkles" className="h-5 w-5 mr-2" />}
                <span>Assess Risk with AI</span>
              </button>
            </div>
            
            <div className="lg:col-span-2 min-h-[300px] bg-slate-900/50 p-6 rounded-lg border border-slate-700 flex items-center justify-center">
              {isAssessing && (
                <div className="flex flex-col items-center justify-center text-text-secondary">
                  <Spinner />
                  <p className="mt-4">AI is analyzing the scenario...</p>
                </div>
              )}
              {error && <p className="text-red-400">{error}</p>}
              {!isAssessing && !assessment && !error && (
                <div className="text-center text-text-secondary">
                  <Icon name="alert" className="h-12 w-12 mx-auto mb-4" />
                  <p>Configure parameters and click "Assess Risk" to see the AI analysis.</p>
                </div>
              )}
              {assessment && (
                <div className="w-full animate-fade-in">
                  <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-700 pb-4 mb-4">
                    <h4 className="text-lg font-semibold text-text-primary">Assessment Result</h4>
                    <div className="text-center sm:text-right mt-2 sm:mt-0">
                      <p className={`text-2xl font-bold ${getRiskColor(assessment.riskLevel)}`}>
                        {assessment.riskLevel}
                      </p>
                      <p className="text-sm text-text-secondary">Risk Score: {assessment.riskScore}/100</p>
                    </div>
                  </div>
                  <div>
                    <h5 className="font-semibold text-secondary mb-2">Summary</h5>
                    <p className="text-sm text-text-secondary mb-4">{assessment.summary}</p>
                    <h5 className="font-semibold text-secondary mb-2">Suggested Mitigation Steps</h5>
                    <ul className="list-disc list-inside space-y-1 text-sm text-text-secondary">
                      {assessment.mitigationSteps.map((step, i) => <li key={i}>{step}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      {selectedHealthConcern && (
          <Modal isOpen={!!selectedHealthConcern} onClose={() => setSelectedHealthConcern(null)} title={`Action Plan: ${selectedHealthConcern.title}`}>
              <div className="space-y-4">
                  <p className="text-text-secondary">{selectedHealthConcern.description}</p>
                  <div>
                      <h4 className="text-md font-semibold text-secondary mb-2">Recommended Actions:</h4>
                      <ul className="list-disc list-inside space-y-2 text-text-primary">
                          {(DUMMY_ACTION_PLAN[selectedHealthConcern.title as keyof typeof DUMMY_ACTION_PLAN] || DUMMY_ACTION_PLAN.Default).map((step, i) => (
                              <li key={i}>{step}</li>
                          ))}
                      </ul>
                  </div>
                  <div className="pt-4 flex justify-end">
                      <button onClick={() => setSelectedHealthConcern(null)} className="bg-secondary text-white font-semibold py-2 px-6 rounded-lg hover:bg-opacity-80 transition-all">Close</button>
                  </div>
              </div>
          </Modal>
      )}
    </>
  );
};

export default PredictiveAnalytics;