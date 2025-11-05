import React from 'react';
import { View } from '../types';
import { Icon, IconName } from './common/Icon';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  const navItems: { view: View; icon: IconName; label: string }[] = [
    { view: View.Dashboard, icon: 'dashboard', label: 'Dashboard' },
    { view: View.ServicePrioritization, icon: 'list', label: 'Prioritization' },
    { view: View.PredictiveAnalytics, icon: 'trendingUp', label: 'Analytics' },
  ];

  const publicNavItems: { view: View; icon: IconName; label: string }[] = [
    { view: View.PublicPortal, icon: 'public', label: 'Public Portal' },
  ];

  return (
    <aside className="w-16 md:w-64 bg-surface flex flex-col transition-all duration-300">
      <div className="flex items-center justify-center md:justify-start h-20 border-b border-slate-700 px-4">
         <Icon name="logo" className="h-8 w-8 text-secondary" />
        <h1 className="hidden md:block ml-3 text-xl font-bold text-text-primary whitespace-nowrap">MahaDrishti AI</h1>
      </div>
      <nav className="flex-1 px-2 md:px-4 py-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => setCurrentView(item.view)}
            className={`flex items-center p-3 w-full rounded-lg transition-colors duration-200 ${
              currentView === item.view
                ? 'bg-primary text-white'
                : 'text-text-secondary hover:bg-slate-700 hover:text-text-primary'
            }`}
          >
            <Icon name={item.icon} className="h-6 w-6" />
            <span className="hidden md:block ml-4 font-medium">{item.label}</span>
          </button>
        ))}

        <div className="pt-2">
            <div className="border-t border-slate-700 mx-2 md:mx-4"></div>
        </div>

        {publicNavItems.map((item) => (
            <button
                key={item.view}
                onClick={() => setCurrentView(item.view)}
                className={`flex items-center p-3 w-full rounded-lg transition-colors duration-200 ${
                currentView === item.view
                    ? 'bg-primary text-white'
                    : 'text-text-secondary hover:bg-slate-700 hover:text-text-primary'
                }`}
            >
                <Icon name={item.icon} className="h-6 w-6" />
                <span className="hidden md:block ml-4 font-medium">{item.label}</span>
            </button>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-700">
          <button
            onClick={() => setCurrentView(View.Settings)}
            className={`flex items-center p-3 w-full rounded-lg transition-colors duration-200 ${
              currentView === View.Settings
                ? 'bg-primary text-white'
                : 'text-text-secondary hover:bg-slate-700 hover:text-text-primary'
            }`}
          >
              <Icon name="settings" className="h-6 w-6"/>
              <span className="hidden md:block ml-4 font-medium">Settings</span>
          </button>
      </div>
    </aside>
  );
};

export default Sidebar;