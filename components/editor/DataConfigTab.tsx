
import React, { useState } from 'react';
import { MetricConfig, SQLParameter } from '../../types';

interface Props {
  config: MetricConfig;
  setConfig: React.Dispatch<React.SetStateAction<MetricConfig>>;
}

const DataConfigTab: React.FC<Props> = ({ config, setConfig }) => {
  const [isRunning, setIsRunning] = useState(false);

  const handleChange = (field: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      dataConfig: { ...prev.dataConfig, [field]: value }
    }));
  };

  const updateParameter = (id: string, updates: Partial<SQLParameter>) => {
    setConfig(prev => ({
      ...prev,
      dataConfig: {
        ...prev.dataConfig,
        parameters: prev.dataConfig.parameters.map(p => p.id === id ? { ...p, ...updates } : p)
      }
    }));
  };

  const removeParameter = (id: string) => {
    setConfig(prev => {
      const pToRemove = prev.dataConfig.parameters.find(p => p.id === id);
      const linkedFilterId = pToRemove?.source === 'filter' ? pToRemove.key : null;
      
      return {
        ...prev,
        linkedFilterIds: linkedFilterId 
          ? prev.linkedFilterIds.filter(fid => fid !== linkedFilterId)
          : prev.linkedFilterIds,
        dataConfig: {
          ...prev.dataConfig,
          parameters: prev.dataConfig.parameters.filter(p => p.id !== id)
        }
      };
    });
  };

  const addParameter = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newParam: SQLParameter = {
      id: newId,
      key: 'new_param',
      source: 'constant',
      value: 'vn'
    };
    setConfig(prev => ({
      ...prev,
      dataConfig: {
        ...prev.dataConfig,
        parameters: [...prev.dataConfig.parameters, newParam]
      }
    }));
  };

  const handleRunData = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      
      // Giả lập logic lấy dữ liệu dựa trên query content
      const isAOV = config.dataConfig.query.toLowerCase().includes('aov') || config.name === 'AOV';
      const shopParam = config.dataConfig.parameters.find(p => p.key === 'filter_shop')?.value || 'ios';
      const methodParam = config.dataConfig.parameters.find(p => p.key === 'filter_method')?.value || 'cc';

      let currentVal = isAOV ? 150000 : 45000000;
      let prevVal = isAOV ? 142000 : 42000000;

      // Biến đổi nhẹ dựa trên filter để thấy sự khác biệt khi Run
      if (shopParam === 'android') { currentVal *= 0.85; prevVal *= 0.82; }
      if (methodParam === 'ew') { currentVal *= 1.2; prevVal *= 1.15; }

      const columns = isAOV ? ['current_aov', 'previous_aov', 'method', 'shop'] : ['current_gmv', 'previous_gmv', 'shop'];
      const row = isAOV ? {
        current_aov: Math.round(currentVal),
        previous_aov: Math.round(prevVal),
        method: methodParam.toUpperCase(),
        shop: shopParam.toUpperCase()
      } : {
        current_gmv: Math.round(currentVal),
        previous_gmv: Math.round(prevVal),
        shop: shopParam.toUpperCase()
      };

      setConfig(prev => ({
        ...prev,
        dataConfig: {
          ...prev.dataConfig,
          lastRunData: {
            columns: columns,
            rows: [row]
          }
        }
      }));
    }, 1200);
  };

  const tableColumns = config.dataConfig.lastRunData?.columns || [];
  const tableRows = config.dataConfig.lastRunData?.rows || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="grid grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Data source <span className="text-red-500">*</span></label>
          <div className="relative">
            <select 
              value={config.dataConfig.dataSource}
              onChange={(e) => handleChange('dataSource', e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white outline-none focus:border-blue-400 appearance-none shadow-sm transition-all"
            >
              <option>ClickHouse CDP</option>
              <option>view_jus_vn_billing_delivery_recharge</option>
            </select>
            <i className="fa-solid fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none"></i>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Key <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            value={config.dataConfig.key}
            onChange={(e) => handleChange('key', e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white outline-none focus:border-blue-400 shadow-sm transition-all"
            placeholder="Input key"
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <label className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">SQL Parameters</label>
          <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full">{config.dataConfig.parameters.length}</span>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {config.dataConfig.parameters.map((param) => (
            <div key={param.id} className="flex items-center bg-white border border-slate-200 rounded-lg py-2 px-3 shadow-sm hover:border-blue-300 transition-all group animate-in zoom-in-95">
              <div className="flex items-center text-[11px] font-medium">
                <span className="text-slate-400 mr-1.5">Key</span>
                <span className="text-blue-600 font-bold underline underline-offset-4 cursor-pointer hover:text-blue-700">{param.key}</span>
              </div>
              <div className="h-4 w-px bg-slate-200 mx-3"></div>
              {param.source === 'filter' ? (
                <div className="flex items-center text-[11px]">
                  <span className="text-slate-400 mr-1.5">Source:</span>
                  <span className="text-slate-800 font-bold">{param.sourceName}</span>
                  <span className="text-blue-600 font-bold ml-1">({param.value})</span>
                </div>
              ) : (
                <div className="flex items-center text-[11px]">
                  <span className="text-slate-400 mr-1.5">Value:</span>
                  <input 
                    type="text"
                    value={param.value}
                    onChange={(e) => updateParameter(param.id, { value: e.target.value })}
                    className="font-bold text-slate-800 bg-transparent outline-none w-16 focus:text-blue-600"
                  />
                </div>
              )}
              <button onClick={() => removeParameter(param.id)} className="ml-3 text-slate-300 hover:text-red-500 transition-colors">
                <i className="fa-solid fa-xmark text-[11px]"></i>
              </button>
            </div>
          ))}
          <button onClick={addParameter} className="flex items-center space-x-2 px-4 py-2 border border-dashed border-blue-400 rounded-lg text-[11px] font-bold text-blue-600 hover:bg-blue-50 transition-all active:scale-95 shadow-sm">
            <i className="fa-solid fa-plus text-[10px]"></i>
            <span>Add param</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-800 uppercase tracking-widest flex items-center">
              Query statement <span className="text-red-500 ml-1">*</span>
            </label>
            <p className="text-[11px] text-slate-400 italic">Viết truy vấn SQL và dùng {'{param_name}'} để lấy tham số động.</p>
          </div>
          <button onClick={handleRunData} disabled={isRunning}
            className={`px-6 py-2 rounded-lg font-bold text-[13px] transition-all flex items-center space-x-2 border shadow-sm ${isRunning ? 'bg-slate-50 border-slate-200 text-slate-300' : 'bg-white border-blue-600 text-blue-600 hover:bg-blue-50 active:scale-95'}`}>
            {isRunning ? <><i className="fa-solid fa-spinner fa-spin mr-2"></i><span>Running</span></> : <span>Run data</span>}
          </button>
        </div>
        <div className="relative rounded-xl overflow-hidden border border-slate-900 shadow-2xl group ring-1 ring-slate-800">
           <textarea spellCheck={false}
             className="w-full h-80 bg-[#0D1117] text-[#C9D1D9] p-8 font-mono text-[14px] rounded-xl custom-scrollbar resize-none outline-none leading-relaxed"
             value={config.dataConfig.query}
             onChange={(e) => handleChange('query', e.target.value)}
           />
        </div>
      </div>

      <div className="space-y-4">
         <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Preview Result</label>
         <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm overflow-x-auto custom-scrollbar">
            <table className="w-full text-left">
              <thead className="bg-[#F1F5F9] border-b border-slate-200">
                <tr>
                  {tableColumns.map(col => (
                    <th key={col} className="px-6 py-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] whitespace-nowrap">{col}</th>
                  ))}
                  {tableColumns.length === 0 && <th className="px-6 py-4 font-bold text-slate-500 text-[10px]">NO DATA LOADED</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tableRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    {tableColumns.map(col => (
                      <td key={col} className={`px-6 py-4 font-mono text-[13px] ${typeof row[col] === 'number' ? 'text-blue-600 font-bold' : 'text-slate-600'}`}>
                        {String(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
         </div>
      </div>

      <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-6">
        <h3 className="text-[12px] font-bold text-slate-800 uppercase tracking-widest flex items-center">
          <i className="fa-solid fa-link mr-2 text-blue-500"></i>
          Data Mapping Configuration
        </h3>
        <div className="grid grid-cols-2 gap-8">
           <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Value Mapping (Main) <span className="text-red-500">*</span></label>
              <div className="relative">
                <select 
                  value={config.dataConfig.valueMapping}
                  onChange={(e) => handleChange('valueMapping', e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white outline-none focus:border-blue-400 appearance-none shadow-sm transition-all"
                >
                  <option value="">Chọn cột giá trị chính</option>
                  {tableColumns.map(col => <option key={col} value={col}>{col}</option>)}
                </select>
                <i className="fa-solid fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400"></i>
              </div>
           </div>
           <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Compare Field <span className="text-red-500">*</span></label>
              <div className="relative">
                <select 
                  value={config.dataConfig.previousValueField}
                  onChange={(e) => handleChange('previousValueField', e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white outline-none focus:border-blue-400 appearance-none shadow-sm transition-all"
                >
                  <option value="">Chọn cột so sánh</option>
                  {tableColumns.map(col => <option key={col} value={col}>{col}</option>)}
                </select>
                <i className="fa-solid fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400"></i>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DataConfigTab;
