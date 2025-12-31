
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardHome from './views/DashboardHome';
import MetricEditor from './views/MetricEditor';
import FilterManagement from './views/FilterManagement';
import { MetricConfig, DEFAULT_CONFIG, FilterConfig, DEFAULT_FILTERS, AOV_CONFIG_TEMPLATE } from './types';

const App: React.FC = () => {
  const [configs, setConfigs] = useState<Record<string, MetricConfig>>({
    'gross-booking': DEFAULT_CONFIG,
    'billing-payment-aov': AOV_CONFIG_TEMPLATE
  });
  const [filters, setFilters] = useState<FilterConfig[]>(DEFAULT_FILTERS);

  return (
    <HashRouter>
      <div className="min-h-screen bg-[#F8FAFC]">
        <Routes>
          <Route 
            path="/" 
            element={
              <DashboardHome 
                configs={configs} 
                filters={filters} 
                setFilters={setFilters} 
                setConfigs={setConfigs} 
              />
            } 
          />
          <Route 
            path="/edit/:id" 
            element={
              <MetricEditor 
                configs={configs} 
                setConfigs={setConfigs} 
                filters={filters} 
              />
            } 
          />
          <Route 
            path="/filters" 
            element={<FilterManagement filters={filters} setFilters={setFilters} />} 
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </HashRouter>
  );
};

export default App;
