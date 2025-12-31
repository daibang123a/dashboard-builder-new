
import React, { useState, useEffect, useMemo } from 'react';
import { MetricConfig } from '../types';

interface MetricCardProps {
  config: MetricConfig;
  activeFilterValues?: Record<string, string>; // Nhận giá trị filter từ Dashboard
}

const MetricCard: React.FC<MetricCardProps> = ({ config, activeFilterValues }) => {
  const { displayConfig, dataConfig, name, linkedFilterIds } = config;
  const [showTooltip, setShowTooltip] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [displayData, setDisplayData] = useState({
    current: Number(dataConfig.lastRunData?.rows?.[0]?.[dataConfig.valueMapping]) || 0,
    previous: Number(dataConfig.lastRunData?.rows?.[0]?.[dataConfig.previousValueField]) || 0
  });

  // Theo dõi các filter liên quan đến card này
  const relevantFiltersString = useMemo(() => {
    if (!activeFilterValues) return '';
    return linkedFilterIds.map(fid => activeFilterValues[fid] || '').join('|');
  }, [activeFilterValues, linkedFilterIds]);

  // Hiệu ứng "Re-run" khi filter thay đổi
  useEffect(() => {
    if (!activeFilterValues || !linkedFilterIds.length) return;

    setIsLoading(true);
    // Giả lập độ trễ truy vấn SQL
    const timer = setTimeout(() => {
      // Logic giả lập thay đổi con số dựa trên filter
      // Trong thực tế, đây sẽ là một hàm fetch API với các params là activeFilterValues
      let multiplier = 1.0;
      
      // Giả lập: Nếu chọn Android thì giảm 20%, nếu chọn E-Wallet thì tăng 15%
      Object.entries(activeFilterValues).forEach(([fid, val]) => {
        if (linkedFilterIds.includes(fid)) {
          if (val === 'android') multiplier *= 0.8;
          if (val === 'pc') multiplier *= 1.25;
          if (val === 'ew') multiplier *= 1.15;
          if (val === 'bt') multiplier *= 0.9;
        }
      });

      const baseCurrent = Number(dataConfig.lastRunData?.rows?.[0]?.[dataConfig.valueMapping]) || 0;
      const basePrev = Number(dataConfig.lastRunData?.rows?.[0]?.[dataConfig.previousValueField]) || 0;

      setDisplayData({
        current: Math.round(baseCurrent * multiplier),
        previous: Math.round(basePrev * multiplier * (0.95 + Math.random() * 0.1)) // Thêm chút biến động cho prev
      });
      setIsLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [relevantFiltersString, dataConfig]);

  const trend = useMemo(() => {
    if (displayData.previous === 0) return 0;
    return ((displayData.current / displayData.previous) - 1) * 100;
  }, [displayData]);

  const formatValue = (val: number) => {
    let formatted = val.toFixed(displayConfig.formatting.decimalPlaces);
    if (displayConfig.formatting.useThousandsSeparator) {
      formatted = parseFloat(formatted).toLocaleString('vi-VN');
    }
    if (displayConfig.formatting.displayFormat === 'Compact') {
      if (val >= 1000000000) return (val / 1000000000).toFixed(1) + 'B';
      if (val >= 1000000) return (val / 1000000).toFixed(1) + 'M';
      if (val >= 1000) return (val / 1000).toFixed(1) + 'K';
    }
    return `${displayConfig.formatting.prefix}${formatted}${displayConfig.formatting.suffix}`;
  };

  const containerStyle: React.CSSProperties = {
    backgroundColor: displayConfig.style.backgroundColor,
    height: `${displayConfig.layout.height}px`,
    padding: `${displayConfig.layout.padding}px`,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: displayConfig.layout.verticalAlignment === 'Top' ? 'flex-start' : 
                     displayConfig.layout.verticalAlignment === 'Middle' ? 'center' : 'flex-end',
    alignItems: displayConfig.layout.horizontalAlignment === 'Left' ? 'flex-start' :
                displayConfig.layout.horizontalAlignment === 'Center' ? 'center' : 'flex-end',
    position: 'relative',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    width: '100%',
    transition: 'all 0.3s ease',
    opacity: isLoading ? 0.7 : 1,
  };

  const titleStyle: React.CSSProperties = {
    fontSize: `${displayConfig.typography.titleSize}px`,
    fontWeight: displayConfig.typography.titleWeight === 'Regular' ? 400 : 
                 displayConfig.typography.titleWeight === 'Medium' ? 500 : 600,
    color: displayConfig.style.titleColor,
    marginBottom: '4px',
    display: 'flex',
    alignItems: 'center',
    textAlign: displayConfig.layout.horizontalAlignment.toLowerCase() as any,
  };

  const valueStyle: React.CSSProperties = {
    fontSize: `${displayConfig.typography.valueSize}px`,
    fontWeight: displayConfig.typography.valueWeight === 'Semi-bold' ? 600 : 700,
    color: displayConfig.style.valueColor,
    lineHeight: '1.1',
    transition: 'all 0.5s ease'
  };

  const trendStyle: React.CSSProperties = {
    fontSize: `${displayConfig.typography.comparisonSize}px`,
    color: trend < 0 ? displayConfig.style.trendDownColor : displayConfig.style.trendUpColor,
    display: 'flex',
    alignItems: 'center',
    marginTop: '6px',
  };

  return (
    <div style={containerStyle} className="group hover:border-blue-400 hover:shadow-xl hover:shadow-blue-50/50 transition-all duration-300">
      <div style={titleStyle} className="opacity-70 group-hover:opacity-100 transition-opacity">
        {name}
        {displayConfig.showTooltip && (
          <div className="relative ml-2 inline-flex items-center">
            <i 
              className="fa-regular fa-circle-question text-slate-300 cursor-help hover:text-blue-500 transition-colors"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
            ></i>
            {showTooltip && (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-[300] w-64 p-3 bg-slate-900 text-white text-[11px] rounded-xl shadow-2xl leading-relaxed whitespace-pre-wrap animate-in fade-in slide-in-from-bottom-1">
                {displayConfig.tooltipInfo}
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-900"></div>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={valueStyle} className={isLoading ? 'blur-[2px] scale-95' : 'blur-0 scale-100'}>
        {formatValue(displayData.current)}
      </div>

      {displayConfig.showComparisonMode && (
        <div style={trendStyle} className={isLoading ? 'opacity-0' : 'opacity-100 transition-opacity duration-500'}>
          <div className={`flex items-center px-1.5 py-0.5 rounded-full ${trend < 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'} mr-2 font-bold text-[10px]`}>
            <i className={`fa-solid fa-caret-${trend < 0 ? 'down' : 'up'} mr-1`}></i>
            <span>{Math.abs(trend).toFixed(1)}%</span>
          </div>
          {displayConfig.showPreviousValue && (
            <span style={{color: displayConfig.style.subTextColor}} className="text-[10px] font-bold opacity-40 uppercase tracking-tighter">
              {formatValue(displayData.previous)}
            </span>
          )}
        </div>
      )}

      {displayConfig.showLatestUpdatedTime && (
        <div className="absolute top-3 right-3 flex items-center space-x-1.5 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">
           <div className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-blue-500 animate-spin' : 'bg-green-500 animate-pulse'} shadow-[0_0_8px_rgba(34,197,94,0.4)]`}></div>
           <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{isLoading ? 'Syncing' : 'Live'}</span>
        </div>
      )}
      
      {isLoading && (
        <div className="absolute inset-0 bg-white/10 backdrop-blur-[1px] rounded-2xl flex items-center justify-center">
           <div className="w-5 h-5 border-2 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
