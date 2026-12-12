import { http, HttpResponse } from 'msw';
import type {
  NewPortfolioPosition,
  PortfolioCreationFormData,
  PortfolioDetailData,
  PortfolioPageData,
  PortfolioPosition,
  PortfolioSummary,
} from '../types/portfolios';

// Master database for portfolio details ensuring strict typing and 100% synchronization
const portfoliosData: Record<string, PortfolioDetailData> = {
  '1': {
    id: '1',
    code: 'ME',
    name: 'Main Equity Fund',
    description:
      'Core large-cap equities, dividend-yielding stable stocks, and diversified blue chips.',
    totalValue: '$837,272',
    valueChangeToday: '+$14,230 today',
    performanceYtd: '+12.4%',
    performanceComparison: 'vs S&P 500 +8.2%',
    riskScore: 65,
    riskLevel: 'Medium',
    lastAnalyzed: '2 hrs ago',
    costBasis: '$710,000',
    unrealizedProfit: '+$127,272',
    positions: [
      {
        id: '101',
        name: 'Johnson & Johnson',
        status: 'USD - Active',
        ticker: 'JNJ',
        quantity: 150,
        avgPurchasePrice: '$150.00',
        currentMarketValue: '$78,500',
        allocationPercent: 9.4,
        riskRating: 'Low',
        profitLoss: '+$3,500',
        isPositive: true,
      },
      {
        id: '102',
        name: 'Procter & Gamble Co.',
        status: 'USD - Active',
        ticker: 'PG',
        quantity: 140,
        avgPurchasePrice: '$142.50',
        currentMarketValue: '$71,325',
        allocationPercent: 8.5,
        riskRating: 'Low',
        profitLoss: '+$7,192',
        isPositive: true,
      },
      {
        id: '103',
        name: 'JPMorgan Chase & Co.',
        status: 'USD - Active',
        ticker: 'JPM',
        quantity: 200,
        avgPurchasePrice: '$160.00',
        currentMarketValue: '$95,000',
        allocationPercent: 11.3,
        riskRating: 'Medium',
        profitLoss: '+$15,000',
        isPositive: true,
      },
      {
        id: '104',
        name: 'Visa Inc.',
        status: 'USD - Active',
        ticker: 'V',
        quantity: 180,
        avgPurchasePrice: '$240.00',
        currentMarketValue: '$50,447',
        allocationPercent: 6.0,
        riskRating: 'Low',
        profitLoss: '+$7,247',
        isPositive: true,
      },
      {
        id: '105',
        name: 'Mastercard Incorporated',
        status: 'USD - Active',
        ticker: 'MA',
        quantity: 100,
        avgPurchasePrice: '$380.00',
        currentMarketValue: '$45,000',
        allocationPercent: 5.4,
        riskRating: 'Low',
        profitLoss: '+$7,000',
        isPositive: true,
      },
      {
        id: '106',
        name: 'Home Depot Inc.',
        status: 'USD - Active',
        ticker: 'HD',
        quantity: 120,
        avgPurchasePrice: '$320.00',
        currentMarketValue: '$42,000',
        allocationPercent: 5.0,
        riskRating: 'Medium',
        profitLoss: '+$3,600',
        isPositive: true,
      },
      {
        id: '107',
        name: 'Walmart Inc.',
        status: 'USD - Active',
        ticker: 'WMT',
        quantity: 250,
        avgPurchasePrice: '$55.00',
        currentMarketValue: '$55,000',
        allocationPercent: 6.6,
        riskRating: 'Low',
        profitLoss: '+$11,250',
        isPositive: true,
      },
      {
        id: '108',
        name: 'Bank of America Corp.',
        status: 'USD - Active',
        ticker: 'BAC',
        quantity: 600,
        avgPurchasePrice: '$32.00',
        currentMarketValue: '$21,000',
        allocationPercent: 2.5,
        riskRating: 'Medium',
        profitLoss: '+$1,800',
        isPositive: true,
      },
      {
        id: '109',
        name: 'Chevron Corporation',
        status: 'USD - Active',
        ticker: 'CVX',
        quantity: 220,
        avgPurchasePrice: '$145.00',
        currentMarketValue: '$34,000',
        allocationPercent: 4.1,
        riskRating: 'Medium',
        profitLoss: '+$2,100',
        isPositive: true,
      },
      {
        id: '110',
        name: 'Exxon Mobil Corp.',
        status: 'USD - Active',
        ticker: 'XOM',
        quantity: 300,
        avgPurchasePrice: '$105.00',
        currentMarketValue: '$35,000',
        allocationPercent: 4.2,
        riskRating: 'Medium',
        profitLoss: '+$3,500',
        isPositive: true,
      },
      {
        id: '111',
        name: 'UnitedHealth Group',
        status: 'USD - Active',
        ticker: 'UNH',
        quantity: 80,
        avgPurchasePrice: '$480.00',
        currentMarketValue: '$42,000',
        allocationPercent: 5.0,
        riskRating: 'Low',
        profitLoss: '+$3,600',
        isPositive: true,
      },
      {
        id: '112',
        name: 'Berkshire Hathaway',
        status: 'USD - Active',
        ticker: 'BRK.B',
        quantity: 950,
        avgPurchasePrice: '$280.00',
        currentMarketValue: '$267,000',
        allocationPercent: 32.0,
        riskRating: 'Low',
        profitLoss: '+$60,400',
        isPositive: true,
      },
    ],
  },
  '2': {
    id: '2',
    code: 'CH',
    name: 'Crypto HODL Wallet',
    description: 'Decentralized assets, layer-1 tokens, and long-term crypto holdings.',
    totalValue: '$253,765',
    valueChangeToday: '+$8,450 today',
    performanceYtd: '+45.8%',
    performanceComparison: 'vs BTC Benchmark +12.1%',
    riskScore: 82,
    riskLevel: 'High',
    lastAnalyzed: '30 mins ago',
    costBasis: '$180,000',
    unrealizedProfit: '+$73,765',
    positions: [
      {
        id: '201',
        name: 'Bitcoin',
        status: 'USD - Active',
        ticker: 'BTC',
        assetType: 'crypto',
        quantity: 1.8,
        avgPurchasePrice: '$52,000',
        currentMarketValue: '$121,500',
        allocationPercent: 47.9,
        riskRating: 'High',
        profitLoss: '+$27,900',
        isPositive: true,
      },
      {
        id: '202',
        name: 'Solana',
        status: 'USD - Active',
        ticker: 'SOL',
        assetType: 'crypto',
        quantity: 200,
        avgPurchasePrice: '$110.00',
        currentMarketValue: '$48,150',
        allocationPercent: 19.0,
        riskRating: 'High',
        profitLoss: '+$26,150',
        isPositive: true,
      },
      {
        id: '203',
        name: 'Ethereum',
        status: 'USD - Active',
        ticker: 'ETH',
        assetType: 'crypto',
        quantity: 15,
        avgPurchasePrice: '$2,200',
        currentMarketValue: '$45,000',
        allocationPercent: 17.7,
        riskRating: 'High',
        profitLoss: '+$12,000',
        isPositive: true,
      },
      {
        id: '204',
        name: 'Cardano',
        status: 'USD - Active',
        ticker: 'ADA',
        assetType: 'crypto',
        quantity: 5000,
        avgPurchasePrice: '$0.40',
        currentMarketValue: '$12,500',
        allocationPercent: 4.9,
        riskRating: 'High',
        profitLoss: '+$10,500',
        isPositive: true,
      },
      {
        id: '205',
        name: 'Avalanche',
        status: 'USD - Active',
        ticker: 'AVAX',
        assetType: 'crypto',
        quantity: 120,
        avgPurchasePrice: '$25.00',
        currentMarketValue: '$10,000',
        allocationPercent: 3.9,
        riskRating: 'High',
        profitLoss: '+$7,000',
        isPositive: true,
      },
      {
        id: '206',
        name: 'Chainlink',
        status: 'USD - Active',
        ticker: 'LINK',
        assetType: 'crypto',
        quantity: 250,
        avgPurchasePrice: '$14.00',
        currentMarketValue: '$7,500',
        allocationPercent: 3.0,
        riskRating: 'High',
        profitLoss: '+$4,000',
        isPositive: true,
      },
      {
        id: '207',
        name: 'Polkadot',
        status: 'USD - Active',
        ticker: 'DOT',
        assetType: 'crypto',
        quantity: 400,
        avgPurchasePrice: '$6.00',
        currentMarketValue: '$5,115',
        allocationPercent: 2.0,
        riskRating: 'High',
        profitLoss: '+$2,715',
        isPositive: true,
      },
      {
        id: '208',
        name: 'Polygon',
        status: 'USD - Active',
        ticker: 'MATIC',
        assetType: 'crypto',
        quantity: 2000,
        avgPurchasePrice: '$0.50',
        currentMarketValue: '$4,000',
        allocationPercent: 1.6,
        riskRating: 'High',
        profitLoss: '+$3,000',
        isPositive: true,
      },
    ],
  },
  '3': {
    id: '3',
    code: 'TS',
    name: 'Tech Sector Portfolio',
    description:
      'Position-level performance, allocation, and risk controls across leading technology innovators.',
    totalValue: '$412,890',
    valueChangeToday: '+$24,810 today',
    performanceYtd: '+18.1%',
    performanceComparison: 'vs S&P 500 +8.2%',
    riskScore: 71,
    riskLevel: 'High',
    lastAnalyzed: '1 hr ago',
    costBasis: '$306,238',
    unrealizedProfit: '+$106,652',
    positions: [
      {
        id: '301',
        name: 'Apple Inc.',
        status: 'USD - Active',
        ticker: 'AAPL',
        quantity: 250,
        avgPurchasePrice: '$174.22',
        currentMarketValue: '$89,162',
        allocationPercent: 21.6,
        riskRating: 'Low',
        profitLoss: '+$45,607',
        isPositive: true,
      },
      {
        id: '302',
        name: 'Tesla Inc.',
        status: 'USD - Active',
        ticker: 'TSLA',
        quantity: 180,
        avgPurchasePrice: '$198.45',
        currentMarketValue: '$42,786',
        allocationPercent: 10.4,
        riskRating: 'High',
        profitLoss: '+$7,020',
        isPositive: true,
      },
      {
        id: '303',
        name: 'Microsoft Corp.',
        status: 'USD - Active',
        ticker: 'MSFT',
        quantity: 150,
        avgPurchasePrice: '$368.10',
        currentMarketValue: '$63,412',
        allocationPercent: 15.4,
        riskRating: 'Low',
        profitLoss: '+$8,190',
        isPositive: true,
      },
      {
        id: '304',
        name: 'NVIDIA Corp.',
        status: 'USD - Active',
        ticker: 'NVDA',
        quantity: 260,
        avgPurchasePrice: '$98.72',
        currentMarketValue: '$35,810',
        allocationPercent: 8.7,
        riskRating: 'High',
        profitLoss: '+$10,140',
        isPositive: true,
      },
      {
        id: '305',
        name: 'Alphabet Inc.',
        status: 'USD - Active',
        ticker: 'GOOGL',
        quantity: 300,
        avgPurchasePrice: '$140.00',
        currentMarketValue: '$85,500',
        allocationPercent: 20.7,
        riskRating: 'Low',
        profitLoss: '+$43,500',
        isPositive: true,
      },
      {
        id: '306',
        name: 'Amazon.com Inc.',
        status: 'USD - Active',
        ticker: 'AMZN',
        quantity: 200,
        avgPurchasePrice: '$150.00',
        currentMarketValue: '$60,000',
        allocationPercent: 14.5,
        riskRating: 'Low',
        profitLoss: '+$30,000',
        isPositive: true,
      },
      {
        id: '307',
        name: 'Meta Platforms',
        status: 'USD - Active',
        ticker: 'META',
        quantity: 50,
        avgPurchasePrice: '$350.00',
        currentMarketValue: '$36,320',
        allocationPercent: 8.7,
        riskRating: 'Medium',
        profitLoss: '+$18,820',
        isPositive: true,
      },
    ],
  },
  '4': {
    id: '4',
    code: 'EM',
    name: 'Emerging Markets ETF',
    description: 'Global growth opportunities and developing regional funds.',
    totalValue: '$96,423',
    valueChangeToday: '-$1,210 today',
    performanceYtd: '+5.4%',
    performanceComparison: 'vs MSCI Emerging +2.1%',
    riskScore: 54,
    riskLevel: 'Medium',
    lastAnalyzed: '3 hrs ago',
    costBasis: '$89,000',
    unrealizedProfit: '+$7,423',
    positions: [
      {
        id: '401',
        name: 'Vanguard FTSE Emerging Markets',
        status: 'USD - Active',
        ticker: 'VWO',
        quantity: 850,
        avgPurchasePrice: '$41.20',
        currentMarketValue: '$56,100',
        allocationPercent: 58.2,
        riskRating: 'Medium',
        profitLoss: '+$6,120',
        isPositive: true,
      },
      {
        id: '402',
        name: 'iShares MSCI Taiwan ETF',
        status: 'USD - Active',
        ticker: 'EWT',
        quantity: 400,
        avgPurchasePrice: '$95.00',
        currentMarketValue: '$40,323',
        allocationPercent: 41.8,
        riskRating: 'Medium',
        profitLoss: '+$1,303',
        isPositive: true,
      },
      {
        id: '403',
        name: 'iShares MSCI India ETF',
        status: 'USD - Active',
        ticker: 'INDA',
        quantity: 0,
        avgPurchasePrice: '$0.00',
        currentMarketValue: '$0.00',
        allocationPercent: 0.0,
        riskRating: 'Medium',
        profitLoss: '$0.00',
        isPositive: true,
      },
      {
        id: '404',
        name: 'iShares MSCI Brazil ETF',
        status: 'USD - Active',
        ticker: 'EWZ',
        quantity: 0,
        avgPurchasePrice: '$0.00',
        currentMarketValue: '$0.00',
        allocationPercent: 0.0,
        riskRating: 'High',
        profitLoss: '$0.00',
        isPositive: true,
      },
      {
        id: '405',
        name: 'KraneShares CSI China Internet',
        status: 'USD - Active',
        ticker: 'KWEB',
        quantity: 0,
        avgPurchasePrice: '$0.00',
        currentMarketValue: '$0.00',
        allocationPercent: 0.0,
        riskRating: 'High',
        profitLoss: '$0.00',
        isPositive: true,
      },
    ],
  },
};

const PORTFOLIOS_STORAGE_KEY = 'risklens.mock.portfolios';

function isPortfolioDetail(value: unknown): value is PortfolioDetailData {
  if (!value || typeof value !== 'object') return false;
  const portfolio = value as Partial<PortfolioDetailData>;
  return (
    typeof portfolio.id === 'string' &&
    typeof portfolio.name === 'string' &&
    typeof portfolio.code === 'string' &&
    Array.isArray(portfolio.positions)
  );
}

function restorePortfolios(): void {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(PORTFOLIOS_STORAGE_KEY) || 'null');
    if (!Array.isArray(stored) || !stored.every(isPortfolioDetail)) return;

    Object.keys(portfoliosData).forEach((id) => delete portfoliosData[id]);
    stored.forEach((portfolio) => {
      portfoliosData[portfolio.id] = portfolio;
    });
  } catch (error) {
    console.warn('Unable to restore mock portfolios from local storage.', error);
  }
}

function persistPortfolios(): void {
  localStorage.setItem(PORTFOLIOS_STORAGE_KEY, JSON.stringify(Object.values(portfoliosData)));
}

function toPortfolioSummary(portfolio: PortfolioDetailData): PortfolioSummary {
  return {
    id: portfolio.id,
    code: portfolio.code,
    name: portfolio.name,
    baseCurrency: portfolio.baseCurrency || 'USD',
    assetsCount: portfolio.positions.length,
    totalValue: portfolio.totalValue,
    change: portfolio.valueChangeToday,
    riskScore: portfolio.riskScore,
    riskLevel: portfolio.riskLevel,
  };
}

function parseAmount(value: string): number {
  const amount = Number(value.replace(/[^\d.-]/g, ''));
  return Number.isFinite(amount) ? amount : 0;
}

function formatCurrency(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

function recalculatePortfolio(portfolio: PortfolioDetailData): void {
  const currency = 'USD';
  const totalValue = portfolio.positions.reduce(
    (total, position) => total + parseAmount(position.currentMarketValue),
    0,
  );
  const costBasis = portfolio.positions.reduce(
    (total, position) => total + position.quantity * parseAmount(position.avgPurchasePrice),
    0,
  );
  portfolio.positions.forEach((position) => {
    const marketValue = parseAmount(position.currentMarketValue);
    const profitLoss = marketValue - position.quantity * parseAmount(position.avgPurchasePrice);
    position.allocationPercent = totalValue > 0 ? (marketValue / totalValue) * 100 : 0;
    position.profitLoss = formatCurrency(profitLoss, currency);
    position.isPositive = profitLoss >= 0;
  });
  portfolio.baseCurrency = currency;
  portfolio.totalValue = formatCurrency(totalValue, currency);
  portfolio.costBasis = formatCurrency(costBasis, currency);
  portfolio.unrealizedProfit = formatCurrency(totalValue - costBasis, currency);
}

function validatePosition(input: NewPortfolioPosition): string | null {
  if (!input || typeof input !== 'object') return 'Enter a valid position.';
  const ticker = typeof input.ticker === 'string' ? input.ticker.trim().toUpperCase() : '';
  if (!/^[A-Z]{1,5}$/.test(ticker)) return 'Asset symbol must be 1 to 5 uppercase letters.';
  if (!['stock', 'crypto'].includes(input.assetType)) return 'Select a valid asset type.';
  if (!Number.isFinite(input.quantity) || input.quantity < 0.00000001) {
    return 'Quantity must be at least 0.00000001.';
  }
  if (!Number.isFinite(input.price) || input.price < 0.00000001) {
    return 'Purchase price must be at least 0.00000001.';
  }
  return null;
}

function createPosition(input: NewPortfolioPosition, currency = 'USD'): PortfolioPosition {
  const ticker = input.ticker.trim().toUpperCase();
  return {
    id: crypto.randomUUID(),
    name: input.name?.trim() || ticker,
    status: input.assetType === 'crypto' ? `${input.network || 'Crypto'} - Active` : 'USD - Active',
    ticker,
    assetType: input.assetType,
    purchaseDate: input.date,
    quantity: input.quantity,
    avgPurchasePrice: formatCurrency(input.price, currency),
    currentMarketValue: formatCurrency(input.quantity * input.price, currency),
    allocationPercent: 0,
    riskRating: 'Medium',
    profitLoss: formatCurrency(0, currency),
    isPositive: true,
  };
}

restorePortfolios();

export function getMockPortfolioName(id: string): string {
  return portfoliosData[id]?.name ?? 'Portfolio';
}

export const portfolioHandlers = [
  http.get('/api/portfolios', ({ request }) => {
    const url = new URL(request.url);
    const page = Math.max(0, Number(url.searchParams.get('page') || 0));
    const size = Math.min(100, Math.max(1, Number(url.searchParams.get('size') || 5)));
    const items = Object.values(portfoliosData).map(toPortfolioSummary);
    const response: PortfolioPageData = {
      items: items.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: items.length,
      totalPages: Math.ceil(items.length / size),
    };
    return HttpResponse.json(response);
  }),

  http.post('/api/portfolios', async ({ request }) => {
    const input = (await request.json()) as Partial<PortfolioCreationFormData> | null;
    const name = typeof input?.name === 'string' ? input.name.trim() : '';
    const code = typeof input?.code === 'string' ? input.code.trim().toUpperCase() : '';
    const baseCurrency = 'USD';
    if (!name || name.length > 100 || !/^[A-Z]{1,5}$/.test(code)) {
      return HttpResponse.json(
        { message: 'Enter a valid portfolio name and ticker.' },
        { status: 400 },
      );
    }
    const id = crypto.randomUUID();
    const portfolio: PortfolioDetailData = {
      id,
      code,
      name,
      baseCurrency,
      description: 'New portfolio with no positions yet.',
      totalValue: formatCurrency(0, baseCurrency),
      valueChangeToday: '$0.00 today',
      performanceYtd: '0.0%',
      performanceComparison: 'New portfolio',
      lastAnalyzed: 'Not analyzed',
      riskScore: 0,
      riskLevel: 'Low',
      costBasis: formatCurrency(0, baseCurrency),
      unrealizedProfit: formatCurrency(0, baseCurrency),
      positions: [],
    };
    portfoliosData[id] = portfolio;
    persistPortfolios();
    return HttpResponse.json(toPortfolioSummary(portfolio), { status: 201 });
  }),

  http.get('/api/portfolios/:id', ({ params }) => {
    const { id } = params;
    const portfolio = portfoliosData[id as string];

    if (!portfolio) {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json(portfolio);
  }),

  http.delete('/api/portfolios/:id', ({ params }) => {
    const id = String(params.id);
    if (!portfoliosData[id]) return new HttpResponse(null, { status: 404 });

    delete portfoliosData[id];
    persistPortfolios();
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('/api/portfolios/:id/positions', async ({ params, request }) => {
    const portfolio = portfoliosData[String(params.id)];
    if (!portfolio) return HttpResponse.json({ message: 'Portfolio not found.' }, { status: 404 });

    const input = (await request.json()) as NewPortfolioPosition;
    const validationError = validatePosition(input);
    if (validationError) return HttpResponse.json({ message: validationError }, { status: 400 });
    if (portfolio.positions.some((item) => item.ticker === input.ticker.trim().toUpperCase())) {
      return HttpResponse.json(
        { message: 'This asset already exists in the portfolio.' },
        { status: 409 },
      );
    }
    portfolio.positions.push(createPosition(input, portfolio.baseCurrency));
    recalculatePortfolio(portfolio);
    persistPortfolios();
    return HttpResponse.json(portfolio);
  }),

  http.put('/api/portfolios/:id/positions/:positionId', async ({ params, request }) => {
    const portfolio = portfoliosData[String(params.id)];
    if (!portfolio) return HttpResponse.json({ message: 'Portfolio not found.' }, { status: 404 });
    const position = portfolio.positions.find((item) => item.id === String(params.positionId));
    if (!position) return HttpResponse.json({ message: 'Position not found.' }, { status: 404 });
    const input = (await request.json()) as NewPortfolioPosition;
    const validationError = validatePosition(input);
    if (validationError) return HttpResponse.json({ message: validationError }, { status: 400 });
    const ticker = input.ticker.trim().toUpperCase();
    if (portfolio.positions.some((item) => item.id !== position.id && item.ticker === ticker)) {
      return HttpResponse.json(
        { message: 'This asset already exists in the portfolio.' },
        { status: 409 },
      );
    }
    Object.assign(position, createPosition(input, portfolio.baseCurrency), { id: position.id });
    recalculatePortfolio(portfolio);
    persistPortfolios();
    return HttpResponse.json(portfolio);
  }),

  http.delete('/api/portfolios/:id/positions/:positionId', ({ params }) => {
    const portfolio = portfoliosData[String(params.id)];
    if (!portfolio) return HttpResponse.json({ message: 'Portfolio not found.' }, { status: 404 });
    const positionIndex = portfolio.positions.findIndex(
      (item) => item.id === String(params.positionId),
    );
    if (positionIndex < 0)
      return HttpResponse.json({ message: 'Position not found.' }, { status: 404 });
    portfolio.positions.splice(positionIndex, 1);
    recalculatePortfolio(portfolio);
    persistPortfolios();
    return HttpResponse.json(portfolio);
  }),
];
