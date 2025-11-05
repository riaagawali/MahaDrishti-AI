import React from 'react';
import { ToastMessage } from '../../types';
import { Icon } from './Icon';

interface ToastProps {
  toast: ToastMessage;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      className="fixed bottom-5 right-5 z-50 animate-fade-in"
      role="alert"
      aria-live="assertive"
    >
      <div className={`flex items-center p-4 rounded-lg shadow-lg border ${
        isSuccess
          ? 'bg-green-500/20 border-green-400/50 text-green-300'
          : 'bg-red-500/20 border-red-400/50 text-red-300'
      }`}>
        <Icon name={isSuccess ? 'success' : 'error'} className="h-6 w-6 mr-3" />
        <span className="font-medium">{toast.message}</span>
      </div>
    </div>
  );
};