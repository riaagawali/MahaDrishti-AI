import React, { useState, useMemo } from 'react';
import { ServiceRequest, Status, SearchFilters } from '../types';
import { Card } from './common/Card';
import { Icon } from './common/Icon';
import { Spinner } from './common/Spinner';
import { Modal } from './common/Modal';

interface ServicePrioritizationProps {
  filters: SearchFilters;
  setFilters: (filters: SearchFilters) => void;
  initialRequests: ServiceRequest[];
  isLoading: boolean;
}

const getStatusColor = (status: Status) => {
  switch (status) {
    case Status.New: return 'bg-blue-500/20 text-blue-400';
    case Status.InProgress: return 'bg-yellow-500/20 text-yellow-400';
    case Status.Resolved: return 'bg-green-500/20 text-green-400';
    case Status.Closed: return 'bg-slate-500/20 text-slate-400';
    default: return 'bg-gray-500/20 text-gray-400';
  }
};

const getPriorityColor = (score: number) => {
  if (score > 90) return 'text-red-500';
  if (score > 75) return 'text-orange-400';
  if (score > 50) return 'text-yellow-400';
  return 'text-green-400';
};

const ServicePrioritization: React.FC<ServicePrioritizationProps> = ({ filters, setFilters, initialRequests, isLoading }) => {
  const [sortConfig, setSortConfig] = useState<{ key: keyof ServiceRequest; direction: 'ascending' | 'descending' } | null>({ key: 'priorityScore', direction: 'descending'});
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  
  const filteredRequests = useMemo(() => {
    let filtered = [...initialRequests];
    
    if (filters.district) {
        filtered = filtered.filter(req => req.district === filters.district);
    }
    if (filters.department) {
        filtered = filtered.filter(req => req.department === filters.department);
    }
    if (filters.status) {
        filtered = filtered.filter(req => req.status === filters.status);
    }
    if (filters.priority) {
        if(filters.priority === 'High') filtered = filtered.filter(req => req.priorityScore > 75);
        if(filters.priority === 'Medium') filtered = filtered.filter(req => req.priorityScore > 50 && req.priorityScore <= 75);
        if(filters.priority === 'Low') filtered = filtered.filter(req => req.priorityScore <= 50);
    }
    return filtered;

  }, [filters, initialRequests]);


  const sortedRequests = useMemo(() => {
    let sortableItems = [...filteredRequests];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredRequests, sortConfig]);

  const requestSort = (key: keyof ServiceRequest) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIcon = (key: keyof ServiceRequest) => {
    if (!sortConfig || sortConfig.key !== key) {
        return <Icon name="list" className="h-4 w-4 opacity-30" />;
    }
    return sortConfig.direction === 'ascending' ? <span className="ml-1 text-text-primary">▲</span> : <span className="ml-1 text-text-primary">▼</span>;
  }

  const removeFilter = (key: keyof SearchFilters) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    setFilters(newFilters);
  };
  
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <>
      <Card>
        <h3 className="text-xl font-semibold text-text-primary mb-2">Service Request Prioritization Queue</h3>
        <p className="text-sm text-text-secondary mb-4">AI-driven prioritization of all active service requests. Use the Smart Search or click table headers to sort.</p>
        
        {hasFilters && (
          <div className="mb-4 p-3 bg-slate-900/50 border border-slate-700 rounded-lg flex items-center flex-wrap gap-2">
            <Icon name="filter" className="h-5 w-5 text-secondary mr-2" />
            <span className="font-semibold text-sm mr-2">Active Filters:</span>
            {Object.entries(filters).filter(([, value]) => !!value).map(([key, value]) => (
              <div key={key} className="flex items-center bg-primary text-white text-xs font-medium px-2 py-1 rounded-full">
                <span>{key.charAt(0).toUpperCase() + key.slice(1)}: {value}</span>
                <button onClick={() => removeFilter(key as keyof SearchFilters)} className="ml-2 text-white hover:bg-white/20 rounded-full p-0.5">
                  <Icon name="close" className="h-3 w-3" />
                </button>
              </div>
            ))}
            <button onClick={() => setFilters({})} className="ml-auto text-sm text-secondary hover:underline">
              Clear All
            </button>
          </div>
        )}

        <div className="overflow-x-auto relative">
          {isLoading && (
              <div className="absolute inset-0 bg-surface/70 flex items-center justify-center z-10">
                  <Spinner />
              </div>
          )}
          <table className="w-full text-left">
            <thead className="bg-slate-700/50 text-xs text-text-secondary uppercase">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">District</th>
                <th className="p-3">Department</th>
                <th className="p-3 min-w-[300px]">Summary</th>
                <th className="p-3 cursor-pointer" onClick={() => requestSort('priorityScore')}>
                  <div className="flex items-center">Priority Score {getSortIcon('priorityScore')}</div>
                </th>
                <th className="p-3 cursor-pointer" onClick={() => requestSort('status')}>
                  <div className="flex items-center">Status {getSortIcon('status')}</div>
                </th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {!isLoading && sortedRequests.map((req) => (
                <tr key={req.id} className="border-b border-slate-700 hover:bg-slate-800/50">
                  <td className="p-3 font-mono text-secondary">{req.id}</td>
                  <td className="p-3 text-text-primary">{req.district}</td>
                  <td className="p-3 text-text-secondary">{req.department}</td>
                  <td className="p-3 text-text-primary">{req.summary}</td>
                  <td className="p-3">
                    <span className={`font-bold text-lg ${getPriorityColor(req.priorityScore)}`}>
                      {req.priorityScore}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(req.status)}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <button onClick={() => setSelectedRequest(req)} className="text-secondary hover:underline">View Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && sortedRequests.length === 0 && (
            <div className="text-center py-12 text-text-secondary">
              <Icon name="list" className="h-12 w-12 mx-auto mb-2" />
              <p>No service requests match the current filters.</p>
            </div>
          )}
        </div>
      </Card>

      {selectedRequest && (
        <Modal isOpen={!!selectedRequest} onClose={() => setSelectedRequest(null)} title={`Details for Request: ${selectedRequest.id}`}>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-text-secondary">Summary</h4>
                <p className="text-text-primary">{selectedRequest.summary}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-text-secondary">District</h4>
                    <p className="text-text-primary">{selectedRequest.district}</p>
                  </div>
                   <div>
                    <h4 className="text-sm font-semibold text-text-secondary">Department</h4>
                    <p className="text-text-primary">{selectedRequest.department}</p>
                  </div>
                   <div>
                    <h4 className="text-sm font-semibold text-text-secondary">Status</h4>
                    <p><span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedRequest.status)}`}>{selectedRequest.status}</span></p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-text-secondary">AI Priority Score</h4>
                    <p className={`font-bold text-xl ${getPriorityColor(selectedRequest.priorityScore)}`}>{selectedRequest.priorityScore}</p>
                  </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-text-secondary">Date Reported</h4>
                <p className="text-text-primary">{new Date(selectedRequest.date).toLocaleString()}</p>
              </div>
              <div className="pt-4 flex justify-end">
                <button onClick={() => setSelectedRequest(null)} className="bg-secondary text-white font-semibold py-2 px-6 rounded-lg hover:bg-opacity-80 transition-all">Close</button>
              </div>
            </div>
        </Modal>
      )}
    </>
  );
};

export default ServicePrioritization;