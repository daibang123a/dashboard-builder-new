
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import MetricCard from '../components/MetricCard';
import DataConfigTab from '../components/editor/DataConfigTab';
import DisplayConfigTab from '../components/editor/DisplayConfigTab';
import { MetricConfig, SQLParameter, FilterConfig, DEFAULT_CONFIG } from '../types';

interface MetricEditorProps {
  configs: Record<string, MetricConfig>;
  setConfigs: React.Dispatch<React.SetStateAction<Record<string, MetricConfig>>>;
  filters: FilterConfig[];
}

const MetricEditor: React.FC<MetricEditorProps> = ({ configs, setConfigs, filters }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [localConfig, setLocalConfig] = useState<MetricConfig>(() => {
    if (id && configs[id]) {
      return JSON.parse(JSON.stringify(configs[id]));
    }
    
    // Logic để lấy tên metric từ slug
    const parts = id ? id.split('-') : ['New', 'Metric'];
    let name = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
    
    // Nếu slug có tiền tố category (vd: billing-payment-gross-booking)
    if (id?.includes('billing-payment-') || id?.includes('acquisition-') || id?.includes('engagement-')) {
      const metricParts = id.split('-').slice(2);
      name = metricParts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
    }

    return {
      ...DEFAULT_CONFIG,
      id: id || 'new-metric',
      name: name,
      linkedFilterIds: [],
      dataConfig: {
        ...DEFAULT_CONFIG.dataConfig,
        key: `metric_${id?.replace(/-/g, '_') || 'new'}`,
        query: '', 
        valueMapping: '', 
        previousValueField: '',
        parameters: [], 
        lastRunData: undefined
      }
    };
  });

  const [activeTab, setActiveTab] = useState<'data' | 'display'>('data');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowFilterDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSave = () => {
    if (id) {
      setConfigs(prev => ({ ...prev, [id]: localConfig }));
    }
    navigate('/', { state: { saved: true } });
  };

  const toggleFilter = (filter: FilterConfig) => {
    const isLinked = localConfig.linkedFilterIds.includes(filter.id);
    if (isLinked) {
      setLocalConfig(prev => ({
        ...prev,
        linkedFilterIds: prev.linkedFilterIds.filter(fid => fid !== filter.id),
        dataConfig: {
          ...prev.dataConfig,
          parameters: prev.dataConfig.parameters.filter(p => p.key !== filter.dataConfig.key)
        }
      }));
    } else {
      const newParam: SQLParameter = {
        id: Math.random().toString(36).substr(2, 9),
        key: filter.dataConfig.key,
        source: 'filter',
        sourceName: filter.name,
        value: filter.dataConfig.lastRunData?.rows[0]?.[filter.dataConfig.valueMapping] || 'N/A'
      };
      setLocalConfig(prev => ({
        ...prev,
        linkedFilterIds: [...prev.linkedFilterIds, filter.id],
        dataConfig: {
          ...prev.dataConfig,
          parameters: [...prev.dataConfig.parameters, newParam]
        }
      }));
    }
  };

  const selectedFilterNames = localConfig.linkedFilterIds
    .map(fid => filters.find(f => f.id === fid)?.name)
    .filter(Boolean)
    .join(', ');

  return (
    <Layout breadcrumbs={[
      { label: 'Dashboard Setting', path: '/' },
      { label: 'Kiếm Thế Origin' },
      { label: 'Dashboard configuration' },
      { label: localConfig.name }
    ]}>
      <div className="h-full flex flex-col bg-[#F8FAFC]">
        <div className="flex justify-between items-center px-8 py-5 bg-white border-b border-slate-200">
          <div className="flex items-center space-x-3 group min-w-[300px]">
            {isEditingName ? (
              <input 
                autoFocus
                className="text-2xl font-bold text-[#1D293D] outline-none border-b-2 border-blue-500 w-full"
                value={localConfig.name}
                onChange={(e) => setLocalConfig({...localConfig, name: e.target.value})}
                onBlur={() => setIsEditingName(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
              />
            ) : (
              <>
                <h1 className="text-2xl font-bold text-[#1D293D]">{localConfig.name}</h1>
                <button onClick={() => setIsEditingName(true)} className="p-1 hover:bg-slate-50 rounded opacity-0 group-hover:opacity-100 transition-all">
                  <i className="fa-solid fa-pen text-slate-300 text-sm"></i>
                </button>
              </>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/')} className="px-6 py-2 border border-slate-200 rounded-lg text-slate-600 font-bold hover:bg-slate-50 text-[13px]">Cancel</button>
            <button onClick={handleSave} className="px-6 py-2 bg-[#1B56F4] text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 text-[13px] transition-all active:scale-95">Save changes</button>
          </div>
        </div>

        <div className="bg-white px-8 py-5 flex items-start space-x-8 border-b border-slate-100 shadow-sm z-20">
           <div className="w-[450px] space-y-2">
             <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Data visualization type *</label>
             <div className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-700 flex justify-between items-center bg-slate-50/50 cursor-not-allowed">
               <span className="flex items-center font-medium opacity-70"><i className="fa-solid fa-chart-simple mr-2.5 text-blue-600"></i>Metric cards</span>
               <i className="fa-solid fa-lock text-[10px] text-slate-300"></i>
             </div>
           </div>
           
           <div className="flex-1 space-y-2 relative" ref={dropdownRef}>
             <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center">Linked filters<i className="fa-solid fa-circle-info ml-1.5 text-slate-300 text-[10px]"></i></label>
             <div onClick={() => setShowFilterDropdown(!showFilterDropdown)} className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white flex justify-between items-center cursor-pointer hover:border-blue-400 transition-all shadow-sm">
               <span className={localConfig.linkedFilterIds.length === 0 ? "text-slate-300 italic" : "text-slate-700 font-medium"}>
                 {localConfig.linkedFilterIds.length === 0 ? "Select filters to link with this metric" : selectedFilterNames}
               </span>
               <i className="fa-solid fa-chevron-down text-[10px] text-slate-400"></i>
             </div>
             {showFilterDropdown && (
               <div className="absolute top-[calc(100%+8px)] left-0 w-full bg-white border border-slate-200 rounded-xl shadow-2xl z-50 p-3 max-h-60 overflow-y-auto custom-scrollbar">
                 {filters.map(f => (
                   <div key={f.id} onClick={() => toggleFilter(f)} className="flex items-center px-4 py-3 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors group">
                     <div className={`w-4 h-4 border rounded flex items-center justify-center mr-4 ${localConfig.linkedFilterIds.includes(f.id) ? 'bg-blue-600 border-blue-600' : 'border-slate-300'}`}>
                        {localConfig.linkedFilterIds.includes(f.id) && <i className="fa-solid fa-check text-white text-[10px]"></i>}
                     </div>
                     <span className={`text-sm ${localConfig.linkedFilterIds.includes(f.id) ? 'text-blue-700 font-bold' : 'text-slate-600 font-medium'}`}>{f.name}</span>
                   </div>
                 ))}
               </div>
             )}
           </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="w-[55%] border-r border-slate-200 bg-white flex flex-col">
            <div className="flex border-b border-slate-100 px-8 pt-4">
              <button onClick={() => setActiveTab('data')} className={`pb-4 px-2 text-[13px] font-bold tracking-tight transition-all border-b-2 mr-10 ${activeTab === 'data' ? 'text-blue-600 border-blue-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>Data Configuration</button>
              <button onClick={() => setActiveTab('display')} className={`pb-4 px-2 text-[13px] font-bold tracking-tight transition-all border-b-2 ${activeTab === 'display' ? 'text-blue-600 border-blue-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>Display Customization</button>
            </div>
            <div className="flex-1 overflow-auto custom-scrollbar p-8">
              {activeTab === 'data' ? 
                <DataConfigTab config={localConfig} setConfig={setLocalConfig as any} /> : 
                <DisplayConfigTab config={localConfig} setConfig={setLocalConfig as any} />
              }
            </div>
          </div>
          <div className="flex-1 bg-slate-100/50 p-12 flex flex-col relative overflow-hidden">
            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-12">Preview Live</h2>
            <div className="flex-1 flex items-start justify-center">
              <div className="w-[360px] transform hover:scale-[1.02] transition-transform duration-500 shadow-2xl rounded-2xl">
                <MetricCard config={localConfig} />
              </div>
            </div>
            <div className="mt-auto bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center space-x-3">
              <i className="fa-solid fa-circle-info text-blue-500"></i>
              <p className="text-[12px] text-blue-800">Changes made here are visible in real-time. Don't forget to save to apply them to your dashboard.</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MetricEditor;
