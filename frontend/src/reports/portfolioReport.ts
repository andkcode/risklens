import type { PortfolioDetailData } from '../types/portfolios';
import { formatIsoDay, levelTone, signTone, titleCase } from './format';
import type { Report } from './types';

export function buildPortfolioReport(portfolio: PortfolioDetailData, now = new Date()): Report {
  const slug = (portfolio.code || portfolio.id).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    kind: 'Portfolio report',
    title: portfolio.name,
    subtitle: portfolio.description || undefined,
    meta: [
      { label: 'Code', value: portfolio.code },
      { label: 'Currency', value: portfolio.baseCurrency ?? '' },
      { label: 'Positions', value: String(portfolio.positions.length) },
      { label: 'Last analysed', value: portfolio.lastAnalyzed || 'Not analysed' },
    ].filter((item) => item.value),
    fileBase: `risklens-portfolio-${slug}-${formatIsoDay(now)}`,
    generatedAt: now,
    sections: [
      {
        title: 'Summary',
        kpis: [
          {
            label: 'Total value',
            value: portfolio.totalValue,
            change: portfolio.valueChangeToday,
            tone: signTone(portfolio.valueChangeToday),
          },
          {
            label: 'Performance YTD',
            value: portfolio.performanceYtd,
            note: portfolio.performanceComparison,
            tone: signTone(portfolio.performanceYtd),
          },
          {
            label: 'Unrealized profit',
            value: portfolio.unrealizedProfit,
            note: `Cost basis ${portfolio.costBasis}`,
            tone: signTone(portfolio.unrealizedProfit),
          },
          {
            label: 'Risk score',
            value: `${portfolio.riskScore} / 100`,
            note: `${portfolio.riskLevel} risk`,
            tone: levelTone(portfolio.riskLevel),
          },
        ],
      },
      {
        title: 'Positions',
        description: `${portfolio.positions.length} positions, sorted as in the portfolio.`,
        columns: [
          { header: 'Ticker', kind: 'strong', width: 9 },
          { header: 'Name', width: 20 },
          { header: 'Type', width: 8 },
          { header: 'Purchased', width: 12 },
          { header: 'Qty', align: 'right', width: 8 },
          { header: 'Avg price', align: 'right', width: 12 },
          { header: 'Market value', align: 'right', width: 13 },
          { header: 'Weight', align: 'right', width: 10 },
          { header: 'Risk', kind: 'risk', width: 11 },
          { header: 'P/L', align: 'right', kind: 'delta', width: 12 },
        ],
        rows: portfolio.positions.map((position) => [
          position.ticker,
          position.name,
          position.assetType ? titleCase(position.assetType) : '',
          position.purchaseDate || '',
          position.quantity,
          position.avgPurchasePrice,
          position.currentMarketValue,
          `${position.allocationPercent}%`,
          position.riskRating,
          position.profitLoss,
        ]),
      },
    ],
  };
}
