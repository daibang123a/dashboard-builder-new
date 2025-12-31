
export interface SQLParameter {
  id: string;
  key: string;
  source: 'filter' | 'constant';
  sourceName?: string; 
  value: string;
}

export interface FilterConfig {
  id: string;
  name: string;
  type: 'Dropdown' | 'Multi-select' | 'Date' | 'Date Range';
  linkedFilterIds: string[];
  dataConfig: {
    datasetType: string;
    dataSource: string;
    key: string; 
    query: string;
    labelMapping: string;
    valueMapping: string;
    lastRunData?: {
      columns: string[];
      rows: Array<Record<string, any>>;
    };
  };
}

export interface MetricConfig {
  id: string;
  name: string;
  linkedFilterIds: string[];
  dataConfig: DataConfig;
  displayConfig: DisplayConfig;
}

export interface DataConfig {
  datasetType: string;
  dataSource: string;
  key: string; 
  query: string;
  valueMapping: string;
  previousValueField: string;
  parameters: SQLParameter[];
  lastRunData?: {
    columns: string[];
    rows: Array<Record<string, any>>;
  };
}

export interface DisplayConfig {
  showTooltip: boolean;
  tooltipInfo: string;
  showLatestUpdatedTime: boolean;
  showComparisonMode: boolean;
  showPreviousValue: boolean;
  layout: {
    height: number;
    padding: number;
    horizontalAlignment: 'Left' | 'Center' | 'Right';
    verticalAlignment: 'Top' | 'Middle' | 'Bottom';
    contentPadding: number;
  };
  typography: {
    titleSize: number;
    titleWeight: string;
    valueSize: number;
    valueWeight: string;
    comparisonSize: number;
  };
  formatting: {
    dataType: 'Number' | 'Currency' | 'Percentage';
    displayFormat: 'Full' | 'Compact';
    decimalPlaces: number;
    useThousandsSeparator: boolean;
    prefix: string;
    suffix: string;
  };
  style: {
    backgroundColor: string;
    titleColor: string;
    valueColor: string;
    subTextColor: string;
    trendUpColor: string;
    trendDownColor: string;
  };
}

export const DEFAULT_FILTERS: FilterConfig[] = [
  {
    id: 'f1',
    name: 'Shop',
    type: 'Dropdown',
    linkedFilterIds: [],
    dataConfig: {
      datasetType: 'SQL',
      dataSource: 'ClickHouse CDP',
      key: 'filter_shop',
      query: 'SELECT platform_name as label, platform_id as value FROM dim_platforms',
      labelMapping: 'label',
      valueMapping: 'value',
      lastRunData: {
        columns: ['label', 'value'],
        rows: [{ label: 'IOS', value: 'ios' }, { label: 'Android', value: 'android' }, { label: 'PC', value: 'pc' }]
      }
    }
  },
  {
    id: 'f2',
    name: 'Partner',
    type: 'Dropdown',
    linkedFilterIds: [],
    dataConfig: {
      datasetType: 'SQL',
      dataSource: 'ClickHouse CDP',
      key: 'filter_partner',
      query: 'SELECT partner_name, partner_id FROM dim_partners',
      labelMapping: 'partner_name',
      valueMapping: 'partner_id',
      lastRunData: {
        columns: ['partner_name', 'partner_id'],
        rows: [{ partner_name: 'Partner A', partner_id: 'a' }, { partner_name: 'Partner B', partner_id: 'b' }]
      }
    }
  },
  {
    id: 'f3',
    name: 'Method',
    type: 'Dropdown',
    linkedFilterIds: [],
    dataConfig: {
      datasetType: 'SQL',
      dataSource: 'ClickHouse CDP',
      key: 'filter_method',
      query: 'SELECT method_name, method_code FROM dim_payment_methods',
      labelMapping: 'method_name',
      valueMapping: 'method_code',
      lastRunData: {
        columns: ['method_name', 'method_code'],
        rows: [{ method_name: 'Credit Card', method_code: 'cc' }, { method_name: 'E-Wallet', method_code: 'ew' }, { method_name: 'Bank Transfer', method_code: 'bt' }]
      }
    }
  },
  {
    id: 'f4',
    name: 'Payment country',
    type: 'Dropdown',
    linkedFilterIds: [],
    dataConfig: {
      datasetType: 'SQL',
      dataSource: 'ClickHouse CDP',
      key: 'filter_country',
      query: 'SELECT country_name, country_code FROM dim_geography',
      labelMapping: 'country_name',
      valueMapping: 'country_code',
      lastRunData: {
        columns: ['country_name', 'country_code'],
        rows: [{ country_name: 'Vietnam', country_code: 'vn' }, { country_name: 'Thailand', country_code: 'th' }]
      }
    }
  },
  {
    id: 'f5',
    name: 'Server',
    type: 'Dropdown',
    linkedFilterIds: [],
    dataConfig: {
      datasetType: 'SQL',
      dataSource: 'ClickHouse CDP',
      key: 'filter_server',
      query: 'SELECT server_name, server_id FROM dim_servers',
      labelMapping: 'server_name',
      valueMapping: 'server_id',
      lastRunData: {
        columns: ['server_name', 'server_id'],
        rows: [{ server_name: 'Server 01', server_id: '1' }, { server_name: 'Server 02', server_id: '2' }]
      }
    }
  },
  {
    id: 'f6',
    name: 'Product ID',
    type: 'Dropdown',
    linkedFilterIds: [],
    dataConfig: {
      datasetType: 'SQL',
      dataSource: 'ClickHouse CDP',
      key: 'filter_product',
      query: 'SELECT product_name, product_id FROM dim_products',
      labelMapping: 'product_name',
      valueMapping: 'product_id',
      lastRunData: {
        columns: ['product_name', 'product_id'],
        rows: [{ product_name: 'Gold Pack', product_id: 'gp' }, { product_name: 'Starter Kit', product_id: 'sk' }]
      }
    }
  }
];

export const DEFAULT_CONFIG: MetricConfig = {
  id: 'gross-booking',
  name: 'Gross Booking',
  linkedFilterIds: ['f1', 'f3', 'f4'],
  dataConfig: {
    datasetType: 'SQL',
    dataSource: 'ClickHouse CDP',
    key: 'gb_metric_01',
    parameters: [
      { id: 'p1', key: 'filter_shop', source: 'filter', sourceName: 'Shop', value: 'ios' },
      { id: 'p2', key: 'filter_method', source: 'filter', sourceName: 'Method', value: 'cc' },
      { id: 'p3', key: 'filter_country', source: 'filter', sourceName: 'Payment country', value: 'vn' },
      { id: 'p4', key: 'report_date', source: 'constant', value: '2025-12-02' }
    ],
    query: `SELECT 
  sum(case when report_date = '{report_date}' then total_amount else 0 end) as current_gmv,
  sum(case when report_date = date_sub(toDate('{report_date}'), interval 1 day) then total_amount else 0 end) as previous_gmv
FROM billing_transactions
WHERE platform = '{filter_shop}'
  AND payment_method = '{filter_method}'
  AND country = '{filter_country}'`,
    valueMapping: 'current_gmv',
    previousValueField: 'previous_gmv',
    lastRunData: {
      columns: ['current_gmv', 'previous_gmv'],
      rows: [{ current_gmv: 40125600, previous_gmv: 80330000 }]
    }
  },
  displayConfig: {
    showTooltip: true,
    tooltipInfo: "Tổng giá trị giao dịch thành công dựa trên Shop, Method và Quốc gia được chọn.",
    showLatestUpdatedTime: true,
    showComparisonMode: true,
    showPreviousValue: true,
    layout: { height: 118, padding: 12, horizontalAlignment: 'Left', verticalAlignment: 'Middle', contentPadding: 12 },
    typography: { titleSize: 14, titleWeight: 'Regular', valueSize: 24, valueWeight: 'Semi-bold', comparisonSize: 12 },
    formatting: { dataType: 'Number', displayFormat: 'Compact', decimalPlaces: 1, useThousandsSeparator: true, prefix: '', suffix: '' },
    style: { backgroundColor: '#FFFFFF', titleColor: '#1D293D', valueColor: '#1D293D', subTextColor: '#64748B', trendUpColor: '#16A34A', trendDownColor: '#DC2626' }
  }
};

// Cấu hình mẫu cho AOV link với Shop và Method
export const AOV_CONFIG_TEMPLATE: MetricConfig = {
  id: 'billing-payment-aov',
  name: 'AOV',
  linkedFilterIds: ['f1', 'f3'],
  dataConfig: {
    datasetType: 'SQL',
    dataSource: 'ClickHouse CDP',
    key: 'aov_billing_01',
    parameters: [
      { id: 'paov1', key: 'filter_shop', source: 'filter', sourceName: 'Shop', value: 'ios' },
      { id: 'paov2', key: 'filter_method', source: 'filter', sourceName: 'Method', value: 'cc' },
      { id: 'paov3', key: 'report_date', source: 'constant', value: '2025-12-02' }
    ],
    query: `SELECT 
  sum(case when report_date = '{report_date}' then total_amount else 0 end) / 
  nullif(count(case when report_date = '{report_date}' then transaction_id else null end), 0) as current_aov,
  
  sum(case when report_date = date_sub(toDate('{report_date}'), interval 1 day) then total_amount else 0 end) / 
  nullif(count(case when report_date = date_sub(toDate('{report_date}'), interval 1 day) then transaction_id else null end), 0) as previous_aov
FROM billing_transactions
WHERE platform = '{filter_shop}'
  AND payment_method = '{filter_method}'`,
    valueMapping: 'current_aov',
    previousValueField: 'previous_aov',
    lastRunData: {
      columns: ['current_aov', 'previous_aov'],
      rows: [{ current_aov: 152000, previous_aov: 148000 }]
    }
  },
  displayConfig: {
    ...DEFAULT_CONFIG.displayConfig,
    formatting: { ...DEFAULT_CONFIG.displayConfig.formatting, prefix: 'đ', decimalPlaces: 0, displayFormat: 'Full' }
  }
};
