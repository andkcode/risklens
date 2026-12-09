export interface PortfolioSummary {
  id: string;
  code: string;
  name: string;
  baseCurrency: string;
  assetsCount: number;
  totalValue: string;
  change?: string;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface PortfolioPosition {
  id: string;
  name: string;
  status: string;
  ticker: string;
  assetType?: 'stock' | 'crypto';
  purchaseDate?: string;
  quantity: number;
  avgPurchasePrice: string;
  currentMarketValue: string;
  allocationPercent: number;
  riskRating: 'Low' | 'Medium' | 'High';
  profitLoss: string;
  isPositive: boolean;
}

export interface NewPortfolioPosition {
  assetType: 'stock' | 'crypto';
  ticker: string;
  name?: string;
  quantity: number;
  price: number;
  date?: string;
  network?: string;
}

export interface StockFormModel {
  ticker: string;
  name: string;
  quantity: string | number;
  price: string | number;
  date: string;
}

export interface CryptoFormModel {
  search: string;
  name: string;
  quantity: string | number;
  price: string | number;
  network: string;
}

export type PortfolioCreationFormData = Pick<PortfolioSummary, 'name' | 'code'>;

export interface PortfolioPageData {
  items: PortfolioSummary[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PortfolioDetailData {
  id: string;
  code: string;
  name: string;
  baseCurrency?: string;
  description: string;
  totalValue: string;
  valueChangeToday: string;
  performanceYtd: string;
  performanceComparison: string;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  lastAnalyzed: string;
  costBasis: string;
  unrealizedProfit: string;
  positions: PortfolioPosition[];
}
