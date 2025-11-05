
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-surface border border-slate-700 rounded-xl p-4 md:p-6 shadow-lg ${className}`}>
      {children}
    </div>
  );
};
