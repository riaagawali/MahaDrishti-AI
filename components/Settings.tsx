import React, { useState } from 'react';
import { Card } from './common/Card';
import { Icon } from './common/Icon';
import { ToggleSwitch } from './common/ToggleSwitch';

interface SettingsProps {
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const Settings: React.FC<SettingsProps> = ({ showToast }) => {
  const [notificationPrefs, setNotificationPrefs] = useState({
    email: true,
    inApp: true,
    criticalAlertsOnly: false,
  });
  const [darkMode, setDarkMode] = useState(true);

  const handleSave = () => {
    // In a real app, you would send this data to a server
    console.log("Saving settings:", { darkMode, notificationPrefs });
    showToast('Settings saved successfully!');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card>
        <h3 className="text-xl font-semibold text-text-primary mb-4 flex items-center">
          <Icon name="settings" className="h-6 w-6 mr-3 text-secondary" />
          Profile Information
        </h3>
        <div className="flex items-center space-x-6">
          <img 
            src="https://picsum.photos/seed/govofficer/80/80" 
            alt="User Avatar"
            className="h-20 w-20 rounded-full object-cover border-2 border-secondary"
          />
          <div>
            <p className="text-2xl font-bold text-text-primary">A. Deshmukh</p>
            <p className="text-md text-text-secondary">District Officer, Pune</p>
            <p className="text-sm text-text-secondary mt-1">ID: <span className="font-mono">DO-PN-78451</span></p>
          </div>
        </div>
        <button className="mt-6 bg-slate-700 hover:bg-slate-600 text-text-primary font-medium py-2 px-4 rounded-lg transition-colors">
            Edit Profile
        </button>
      </Card>
      
      <Card>
        <h3 className="text-xl font-semibold text-text-primary mb-6 flex items-center">
          <Icon name="dashboard" className="h-6 w-6 mr-3 text-secondary" />
          Preferences
        </h3>
        <div className="space-y-4">
           <ToggleSwitch 
             label="Enable Dark Mode"
             enabled={darkMode}
             onChange={setDarkMode}
           />
           <div className="flex justify-between items-center">
                <span className="text-text-primary">Default View on Login</span>
                <select className="bg-slate-700 border border-slate-600 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-secondary">
                    <option>Dashboard</option>
                    <option>Prioritization</option>
                    <option>Analytics</option>
                </select>
            </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-semibold text-text-primary mb-6 flex items-center">
          <Icon name="notification" className="h-6 w-6 mr-3 text-secondary" />
          Notification Settings
        </h3>
        <div className="space-y-4">
          <ToggleSwitch 
            label="Email Notifications"
            enabled={notificationPrefs.email}
            onChange={(val) => setNotificationPrefs(p => ({ ...p, email: val }))}
          />
          <ToggleSwitch 
            label="In-App Notifications"
            enabled={notificationPrefs.inApp}
            onChange={(val) => setNotificationPrefs(p => ({ ...p, inApp: val }))}
          />
          <ToggleSwitch 
            label="Critical Alerts Only"
            enabled={notificationPrefs.criticalAlertsOnly}
            onChange={(val) => setNotificationPrefs(p => ({ ...p, criticalAlertsOnly: val }))}
          />
        </div>
        <p className="text-xs text-text-secondary mt-4">
            You will only receive notifications for service requests with 'Critical' or 'High' priority.
        </p>
      </Card>
       <div className="flex justify-end space-x-4">
            <button onClick={() => console.log("Cancel changes")} className="bg-slate-700 hover:bg-slate-600 text-text-primary font-bold py-2 px-6 rounded-lg transition-colors">
                Cancel
            </button>
            <button onClick={handleSave} className="bg-secondary hover:bg-opacity-80 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                Save Changes
            </button>
        </div>
    </div>
  );
};

export default Settings;