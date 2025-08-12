// src/components/StatCard.jsx
import React from 'react';

const StatCard = ({ icon: Icon, label, value, colorClass }) => {
  return (
    <div className="bg-card-background p-4 sm:p-6 rounded-xl shadow-md border border-border transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="text-2xl sm:text-3xl font-bold text-card-foreground">{value}</p>
        </div>
        {Icon && <Icon className={`w-8 h-8 ${colorClass}`} />}
      </div>
    </div>
  );
};

export default StatCard;