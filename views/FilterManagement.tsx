
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FilterConfig } from '../types';

interface Props {
  filters: FilterConfig[];
  setFilters: React.Dispatch<React.SetStateAction<FilterConfig[]>>;
}

const FilterManagement: React.FC<Props> = ({ filters, setFilters }) => {
  const navigate = useNavigate();
  const [selectedFilterId, setSelectedFilterId] = useState(filters[0]?.id || '');
  const [isRunning, setIsRunning] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const currentFilter = filters.find(f => f.id === selectedFilterId) || filters[0];

  const updateFilter = useCallback((updates: Partial<FilterConfig>) => {
    setFilters(prev => prev.map(f => f.id === selectedFilterId ? { ...f, ...updates } : f));
  }, [selectedFilterId, setFilters]);

  const updateDataConfig = useCallback((updates: Partial<FilterConfig['dataConfig']>) => {
    setFilters(prev => prev.map(f => {
      if (f.id === selectedFilterId) {
        return {
          ...f,
          dataConfig: { ...f.dataConfig, ...updates }
        };
      }
      return f;
    }));
  }, [selectedFilterId, setFilters]);

  const handleRunData = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      const columns = ['LABEL', 'VALUE', 'CREATED_AT', 'STATUS'];
      const rows = [
        { LABEL: 'Shop IOS', VALUE: 'ios', CREATED_AT: '2025-01-20 10:00:00', STATUS: 'Active' },
        { LABEL: 'Shop Android', VALUE: 'android', CREATED_AT: '2025-01-21 11:30:00', STATUS: 'Active' },
        { LABEL: 'Shop PC', VALUE: 'pc', CREATED_AT: '2025-01-22 09:15:00', STATUS: 'Inactive' },
        { LABEL: 'Web Store', VALUE: 'web', CREATED_AT: '2025-01-23 14:20:00', STATUS: 'Active' }
      ];
      updateDataConfig({ lastRunData: { columns, rows } });
    }, 800);
  };

  const addNewFilter = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newFilter: FilterConfig = {
      id: newId,
      name: 'New Filter',
      type: 'Dropdown',
      linkedFilterIds: [],
      dataConfig: {
        datasetType: 'SQL',
        dataSource: 'ClickHouse CDP',
        key: `filter_${newId}`,
        query: 'SELECT * FROM table_name',
        labelMapping: '',
        valueMapping: '',
      }
    };
    setFilters(prev => [...prev, newFilter]);
    setSelectedFilterId(newId);
  };

  return (
    <div className="h-full flex bg-[#F8FAFC]">
      {/* Sidebar */}
      <div className="w-64 border-r border-slate-200 bg-white flex flex-col shadow-sm z-10">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Filters list</h2>
          <button onClick={() => navigate('/')} className="text-slate-400 hover:text-blue-600 transition-all"><i className="fa-solid fa-house text-sm"></i></button>
        </div>
        <div className="p-4">
           <button 
             onClick={addNewFilter}
             className="w-full flex items-center justify-center space-x-2 py-2.5 border border-dashed border-blue-400 rounded-lg text-blue-600 text-[12px] font-bold hover:bg-blue-50 transition-all active:scale-95"
           >
             <i className="fa-solid fa-plus"></i>
             <span>Add new filter</span>
           </button>
        </div>
        <div className="flex-1 overflow-auto custom-scrollbar">
          {filters.map(f => (
            <div 
              key={f.id}
              onClick={() => setSelectedFilterId(f.id)}
              className={`px-6 py-4 cursor-pointer text-[13px] font-medium transition-all border-l-4 ${selectedFilterId === f.id ? 'bg-blue-50 text-blue-600 border-blue-600 font-bold' : 'text-slate-500 border-transparent hover:bg-slate-50 hover:text-slate-700'}`}
            >
              {f.name}
            </div>
          ))}
        </div>
      </div>

      {/* Configuration Area */}
      <div className="flex-1 overflow-auto custom-scrollbar">
         <div className="max-w-[1100px] mx-auto p-8 space-y-8 pb-24">
           <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                 <h1 className="text-xl font-bold text-slate-800">{currentFilter?.name}</h1>
                 <i className="fa-solid fa-pen text-slate-300 text-xs cursor-pointer hover:text-blue-500 transition-colors"></i>
              </div>
              <div className="flex space-x-3">
                 <button 
                  onClick={() => setShowPreviewModal(true)}
                  className="px-6 py-2 border border-slate-200 rounded-lg text-[13px] font-bold text-slate-600 hover:bg-white shadow-sm transition-all active:scale-95"
                 >
                  Preview
                 </button>
                 <button onClick={() => navigate('/')} className="px-8 py-2 bg-blue-600 text-white rounded-lg text-[13px] font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95">Save changes</button>
              </div>
           </div>

           <div className="bg-white rounded-xl border border-slate-200 p-8 space-y-6 shadow-sm">
              <h3 className="text-[12px] font-bold text-slate-800 uppercase tracking-widest pb-4 border-b border-slate-50">General information</h3>
              <div className="grid grid-cols-2 gap-10">
                 <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Filter type <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <select 
                        value={currentFilter?.type}
                        onChange={(e) => updateFilter({ type: e.target.value as any })}
                        className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white outline-none focus:border-blue-400 appearance-none transition-all shadow-sm"
                      >
                        <option>Dropdown</option>
                        <option>Multi-select</option>
                        <option>Date</option>
                        <option>Date Range</option>
                      </select>
                      <i className="fa-solid fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none"></i>
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-xl border border-slate-200 p-8 space-y-8 shadow-sm">
              <h3 className="text-[12px] font-bold text-slate-800 uppercase tracking-widest pb-4 border-b border-slate-50">Query statement</h3>
              <div className="grid grid-cols-3 gap-6">
                 <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Data source <span className="text-red-500">*</span></label>
                    <select className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white outline-none focus:border-blue-400 transition-all">
                       <option>ClickHouse CDP</option>
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Key <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={currentFilter?.dataConfig.key}
                      onChange={(e) => updateDataConfig({ key: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white outline-none focus:border-blue-400 transition-all shadow-sm"
                    />
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">SQL Editor</label>
                    <button onClick={handleRunData} className={`px-6 py-2 rounded-lg font-bold text-[13px] border ${isRunning ? 'bg-slate-50 text-slate-300' : 'bg-white border-blue-600 text-blue-600 hover:bg-blue-50'}`}>
                      {isRunning ? 'Running...' : 'Run data'}
                    </button>
                 </div>
                 <textarea 
                    className="w-full h-40 bg-[#0D1117] text-[#C9D1D9] p-6 font-mono text-[13px] rounded-xl outline-none"
                    value={currentFilter?.dataConfig.query}
                    onChange={(e) => updateDataConfig({ query: e.target.value })}
                 />
              </div>

              {/* Data Table Preview */}
              <div className="space-y-4">
                 <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Preview Result</label>
                 <div className="border border-slate-100 rounded-xl overflow-hidden overflow-x-auto bg-white shadow-sm">
                    <table className="w-full text-left">
                       <thead className="bg-[#EDF2F7]">
                          <tr>
                             {(currentFilter?.dataConfig.lastRunData?.columns || ['LABEL', 'VALUE']).map(col => (
                               <th key={col} className="px-6 py-3 font-bold text-slate-500 uppercase text-[10px]">{col}</th>
                             ))}
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-100">
                          {currentFilter?.dataConfig.lastRunData?.rows.map((row, idx) => (
                            <tr key={idx}>
                               {currentFilter.dataConfig.lastRunData?.columns.map(col => (
                                 <td key={col} className="px-6 py-3 text-[13px] font-mono">{String(row[col])}</td>
                               ))}
                            </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>

              {/* Mappings */}
              <div className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-100">
                 <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Label Mapping <span className="text-red-500">*</span></label>
                    <select 
                      value={currentFilter?.dataConfig.labelMapping}
                      onChange={(e) => updateDataConfig({ labelMapping: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-400"
                    >
                      <option value="">Select label</option>
                      {currentFilter?.dataConfig.lastRunData?.columns.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Value Mapping <span className="text-red-500">*</span></label>
                    <select 
                      value={currentFilter?.dataConfig.valueMapping}
                      onChange={(e) => updateDataConfig({ valueMapping: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-400"
                    >
                      <option value="">Select value</option>
                      {currentFilter?.dataConfig.lastRunData?.columns.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>
                 </div>
              </div>
           </div>
         </div>
      </div>

      {showPreviewModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden p-8 space-y-6">
              <div className="flex justify-between items-center">
                 <h3 className="text-sm font-bold uppercase tracking-widest">Filter Preview</h3>
                 <button onClick={() => setShowPreviewModal(false)}><i className="fa-solid fa-xmark"></i></button>
              </div>
              <div className="space-y-2">
                 <label className="text-[11px] font-bold text-slate-400 uppercase">{currentFilter.name}</label>
                 <select className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm">
                    {currentFilter.dataConfig.lastRunData?.rows.map((row, idx) => (
                      <option key={idx} value={row[currentFilter.dataConfig.valueMapping]}>
                        {row[currentFilter.dataConfig.labelMapping]}
                      </option>
                    ))}
                 </select>
              </div>
              <button onClick={() => setShowPreviewModal(false)} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold">Close Preview</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default FilterManagement;
