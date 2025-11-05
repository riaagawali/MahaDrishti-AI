import React, { useState } from 'react';
import { Icon } from './common/Icon';
import { InterpretedSearchResult } from '../types';
import { interpretSearchQuery } from '../services/geminiService';
import { Spinner } from './common/Spinner';

interface HeaderProps {
  title: string;
  onSearch: (result: InterpretedSearchResult) => void;
}

const Header: React.FC<HeaderProps> = ({ title, onSearch }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setError(null);
    try {
      const result = await interpretSearchQuery(query);
      onSearch(result);
      setQuery('');
    } catch (err) {
      setError('AI search failed. Please try a simpler query.');
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <header className="h-20 flex items-center justify-between px-4 md:px-6 bg-surface border-b border-slate-700 flex-shrink-0">
      <div className="flex-1 min-w-0">
        <h2 className="text-xl md:text-2xl font-semibold text-text-primary truncate">{title}</h2>
      </div>
      <div className="flex items-center space-x-4 flex-shrink-0 ml-4">
        <form onSubmit={handleSearchSubmit} className="relative w-64 md:w-96">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isSearching}
            placeholder="Smart Search: e.g., 'critical issues in Pune'"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-secondary disabled:opacity-50"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {isSearching ? <Spinner /> : <Icon name="search" className="h-5 w-5 text-text-secondary" />}
          </div>
        </form>
        <button className="p-2 rounded-full text-text-secondary hover:bg-slate-700 hover:text-text-primary">
          <Icon name="notification" className="h-6 w-6" />
        </button>
        <div className="flex items-center space-x-3">
            <img 
                src="https://picsum.photos/seed/govofficer/40/40" 
                alt="User Avatar"
                className="h-10 w-10 rounded-full object-cover border-2 border-secondary"
            />
            <div className="hidden md:block">
                <p className="font-semibold text-text-primary text-sm">A. Deshmukh</p>
                <p className="text-xs text-text-secondary">District Officer</p>
            </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
