
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import MetricCard from '../components/MetricCard';
import { FilterConfig, MetricConfig } from '../types';

const topMetricLabels = [
  'Gross Booking', 'Install', 'NRU', 'CVR%', 'DAU',
  'Ingame Revenue', 'PU', 'RR1%', 'NPU', 'CCU', 'Revenue'
];

const categories = [
  { name: 'Billing Payment', icon: 'fa-solid fa-credit-card' },
  { name: 'Acquisition', icon: 'fa-solid fa-user-plus' },
  { name: 'Engagement', icon: 'fa-solid fa-chart-line' },
  { name: 'Ingame Monetization', icon: 'fa-solid fa-coins' }
];

const sectionMetricLabels = ['Gross Booking', 'AOV', 'PU', 'ARPPU'];

interface DashboardHomeProps {
  configs: Record<string, MetricConfig>;
  filters: FilterConfig[];
  setFilters: React.Dispatch<React.SetStateAction<FilterConfig[]>>;
  setConfigs: React.Dispatch<React.SetStateAction<Record<string, MetricConfig>>>;
}

const MetricPlaceholder: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <div 
    onClick={onClick}
    className="h-[118px] bg-white border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center group hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer shadow-sm"
  >
    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all">
      <i className="fa-solid fa-plus text-sm"></i>
    </div>
    <span className="text-[12px] font-medium text-slate-400 mt-2 group-hover:text-blue-500">{label}</span>
  </div>
);

const FilterBadge: React.FC<{ 
  filter: FilterConfig; 
  selectedValue: string; 
  onSelect: (val: string) => void 
}> = ({ filter, selectedValue, onSelect }) => {
  const options = filter.dataConfig.lastRunData?.rows || [];
  const labelKey = filter.dataConfig.labelMapping;
  const valueKey = filter.dataConfig.valueMapping;
  
  const selectedOption = options.find(opt => String(opt[valueKey]) === selectedValue);
  const displayValue = selectedOption ? String(selectedOption[labelKey]) : filter.name;

  return (
    <div className="relative group min-w-[100px]">
      <div className="flex items-center justify-between border border-slate-200 rounded-lg px-4 py-2 bg-white text-[13px] text-slate-600 hover:border-blue-400 cursor-pointer shadow-sm transition-all bg-white hover:bg-slate-50 group-hover:border-blue-400">
        <span className="font-bold whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]">
          {selectedValue ? `${filter.name}: ${displayValue}` : filter.name}
        </span>
        <i className="fa-solid fa-chevron-down text-[10px] text-slate-300 ml-2 group-hover:text-blue-400 transition-colors"></i>
      </div>
      <div className="absolute top-full left-0 w-56 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-[200] hidden group-hover:block overflow-hidden max-h-60 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in-95 duration-200">
        <div className="p-2 border-b border-slate-50 bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select {filter.name}</div>
        {options.map((opt, i) => (
          <div 
            key={i} 
            onClick={() => onSelect(String(opt[valueKey]))}
            className={`px-4 py-2.5 hover:bg-blue-50 text-[13px] cursor-pointer flex justify-between items-center ${String(opt[valueKey]) === selectedValue ? 'text-blue-600 bg-blue-50/50 font-bold' : 'text-slate-600'}`}
          >
            <span>{String(opt[labelKey])}</span>
            {String(opt[valueKey]) === selectedValue && <i className="fa-solid fa-check text-[10px]"></i>}
          </div>
        ))}
      </div>
    </div>
  );
};

const DashboardHome: React.FC<DashboardHomeProps> = ({ configs, filters, setConfigs }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeCategory, setActiveCategory] = useState('Billing Payment');
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [dashboardTitle, setDashboardTitle] = useState('My Real-time Dashboard');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  
  // Quản lý giá trị filter đang được chọn (key là filterId, value là valueMapping)
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    filters.forEach(f => {
      if (f.dataConfig.lastRunData?.rows?.length) {
        initial[f.id] = String(f.dataConfig.lastRunData.rows[0][f.dataConfig.valueMapping]);
      }
    });
    return initial;
  });

  useEffect(() => {
    if (location.state?.saved) {
      setShowSaveToast(true);
      const timer = setTimeout(() => setShowSaveToast(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [location]);

  const handleFilterSelect = (filterId: string, value: string) => {
    setSelectedValues(prev => ({ ...prev, [filterId]: value }));
  };

  const handleClearConfig = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm("Bạn có chắc chắn muốn xóa cấu hình này?")) {
      setConfigs(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const getSlug = (label: string, prefix?: string) => {
    const base = label.toLowerCase().replace(/%/g, 'pct').replace(/\s+/g, '-');
    return prefix ? `${prefix.toLowerCase().replace(/\s+/g, '-')}-${base}` : base;
  };

  return (
    <Layout breadcrumbs={[
      { label: 'Dashboard Setting' },
      { label: 'Kiếm Thế Origin' },
      { label: dashboardTitle }
    ]}>
      <div className="flex flex-col h-full bg-[#F8FAFC] pb-20">
        
        {showSaveToast && (
          <div className="fixed top-20 right-8 z-[300] bg-slate-900 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center space-x-3 animate-in slide-in-from-right-10">
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-[10px]"><i className="fa-solid fa-check"></i></div>
            <p className="text-sm font-bold">Configuration Saved</p>
          </div>
        )}

        <div className="bg-white border-b border-slate-200 px-8 py-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3 group min-w-[400px]">
              {isEditingTitle ? (
                <input 
                  autoFocus
                  className="text-[28px] font-bold text-slate-800 tracking-tight outline-none border-b-2 border-blue-500 w-full"
                  value={dashboardTitle}
                  onChange={(e) => setDashboardTitle(e.target.value)}
                  onBlur={() => setIsEditingTitle(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
                />
              ) : (
                <>
                  <h1 className="text-[28px] font-bold text-slate-800 tracking-tight">{dashboardTitle}</h1>
                  <button onClick={() => setIsEditingTitle(true)} className="p-2 hover:bg-slate-100 rounded-full text-slate-300 hover:text-blue-600 transition-all opacity-0 group-hover:opacity-100">
                    <i className="fa-solid fa-pencil text-lg"></i>
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-6 py-2 border border-slate-200 rounded-lg text-slate-600 text-[13px] font-bold hover:bg-slate-50">Cancel</button>
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg text-[13px] font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">Save & Publish</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-slate-700">GDS Code <span className="text-red-500">*</span></label>
              <input type="text" value="GDS_KTO_01" readOnly className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-slate-50 text-slate-500 outline-none shadow-sm cursor-not-allowed" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-slate-700">Game Tag <span className="text-red-500">*</span></label>
              <div className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-700 bg-white flex justify-between items-center cursor-pointer shadow-sm">
                <span className="font-medium italic text-blue-600">Kiếm Thế Origin, VNG Games</span>
                <i className="fa-solid fa-chevron-down text-[10px] text-slate-300"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border-b border-slate-200 px-8 flex space-x-10 pt-4">
          <button onClick={() => navigate('/filters')} className="flex items-center space-x-2 pb-4 text-[14px] font-bold border-b-2 text-slate-400 border-transparent hover:text-slate-600 transition-all">
            <i className="fa-solid fa-sliders text-xs"></i><span>Filter management</span>
          </button>
          <button className="flex items-center space-x-2 pb-4 text-[14px] font-bold border-b-2 text-blue-600 border-blue-600">
            <i className="fa-solid fa-chart-line text-xs"></i><span>Dashboard configuration</span>
          </button>
        </div>

        <div className="flex-1 overflow-auto custom-scrollbar p-8">
          <div className="max-w-[1600px] mx-auto space-y-12">
            
            {/* Top Grid: 11 Metrics */}
            <div className="grid grid-cols-5 gap-4">
              {topMetricLabels.map((label) => {
                const slug = getSlug(label);
                const config = configs[slug];
                if (config) {
                  return (
                    <div key={slug} className="relative group h-full">
                      <div onClick={() => navigate(`/edit/${slug}`)} className="cursor-pointer h-full">
                        <MetricCard config={config} activeFilterValues={selectedValues} />
                      </div>
                      <button onClick={(e) => handleClearConfig(e, slug)} className="absolute -top-2 -right-2 w-7 h-7 bg-red-600 text-white rounded-full z-[100] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center shadow-lg hover:bg-red-700 pointer-events-auto"><i className="fa-solid fa-xmark text-sm"></i></button>
                    </div>
                  );
                }
                return <MetricPlaceholder key={slug} label={label} onClick={() => navigate(`/edit/${slug}`)} />;
              })}
            </div>

            {/* Section Area */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="flex border-b border-slate-100">
                {categories.map(cat => (
                  <button key={cat.name} onClick={() => setActiveCategory(cat.name)} className={`px-8 py-4 text-[13px] font-bold border-r border-slate-100 transition-all ${activeCategory === cat.name ? 'bg-blue-50 text-blue-600 shadow-inner' : 'text-slate-500 hover:bg-slate-50'}`}>
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="p-10 space-y-8">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-blue-100">
                    <i className={categories.find(c => c.name === activeCategory)?.icon || ''}></i>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{activeCategory}</h2>
                </div>

                <div className="flex items-center space-x-3 flex-wrap gap-y-3 pt-2">
                  <span className="text-[13px] font-bold text-slate-800 mr-2 uppercase tracking-wider opacity-60">Section filters:</span>
                  {filters.map(f => (
                    <FilterBadge 
                      key={f.id} 
                      filter={f} 
                      selectedValue={selectedValues[f.id]} 
                      onSelect={(val) => handleFilterSelect(f.id, val)} 
                    />
                  ))}
                </div>

                <div className="flex space-x-8 pt-4">
                  {/* Section Metric Grid (4 Cards) */}
                  <div className="w-[400px] grid grid-cols-2 gap-4 auto-rows-min">
                    {sectionMetricLabels.map((label) => {
                      const slug = getSlug(label, activeCategory);
                      const config = configs[slug];
                      if (config) {
                        return (
                          <div key={slug} className="relative group col-span-1">
                            <div onClick={() => navigate(`/edit/${slug}`)} className="cursor-pointer h-full">
                               <MetricCard config={config} activeFilterValues={selectedValues} />
                            </div>
                            <button onClick={(e) => handleClearConfig(e, slug)} className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-slate-200 text-red-600 rounded-full shadow-md z-[100] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center hover:bg-red-50 hover:border-red-200 active:scale-95 pointer-events-auto"><i className="fa-solid fa-xmark text-[11px]"></i></button>
                          </div>
                        );
                      }
                      return <MetricPlaceholder key={slug} label={label} onClick={() => navigate(`/edit/${slug}`)} />;
                    })}
                  </div>

                  {/* Visualizer Placeholder */}
                  <div className="flex-1 min-h-[400px] bg-slate-50 border border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center group hover:bg-white hover:border-blue-300 transition-all relative overflow-hidden cursor-pointer">
                    <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-inner">
                      <i className="fa-solid fa-chart-simple text-4xl text-blue-200 group-hover:text-blue-400 transition-colors"></i>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-300 font-bold text-xl mb-2">
                      <i className="fa-solid fa-plus"></i>
                      <span>Accumulated By</span>
                    </div>
                    <p className="text-[12px] text-slate-400 uppercase tracking-widest font-medium">Select dimensions to visualize data</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardHome;
