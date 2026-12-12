import type {
  HistoryLogItem,
  MetricCardData,
  PortfolioAllocationData,
  RiskAlert,
  WatchlistAsset,
} from '../types/dashboard';
import { formatIsoDay, levelTone, signTone, titleCase } from './format';
import type { Report } from './types';

export interface DashboardReportInput {
  metrics: MetricCardData[];
  allocation: PortfolioAllocationData;
  watchlist: { stocks: WatchlistAsset[]; crypto: WatchlistAsset[] };
  alerts: RiskAlert[];
  history: HistoryLogItem[];
}

export function hasDashboardData(input: DashboardReportInput): boolean {
  return (
    input.metrics.length > 0 ||
    input.allocation.items.length > 0 ||
    input.watchlist.stocks.length > 0 ||
    input.watchlist.crypto.length > 0 ||
    input.alerts.length > 0 ||
    input.history.length > 0
  );
}

export function buildDashboardReport(input: DashboardReportInput, now = new Date()): Report {
  const { metrics, allocation, watchlist, alerts, history } = input;
  const watchRow = (type: string) => (asset: WatchlistAsset) => [
    type,
    asset.name,
    asset.price,
    asset.riskScore,
    asset.riskLevel,
    asset.change24h,
  ];
  const highAlerts = alerts.filter((alert) => alert.severity === 'high').length;

  return {
    kind: 'Dashboard report',
    title: 'Portfolio overview',
    subtitle: 'Portfolio health, market exposure and historical risk intelligence.',
    meta: [
      { label: 'Portfolio value', value: allocation.totalValue || '-' },
      { label: 'Watched assets', value: String(watchlist.stocks.length + watchlist.crypto.length) },
      { label: 'Active alerts', value: `${alerts.length} (${highAlerts} high)` },
    ],
    fileBase: `risklens-dashboard-${formatIsoDay(now)}`,
    generatedAt: now,
    sections: [
      {
        title: 'Key metrics',
        kpis: metrics.map((metric) => ({
          label: metric.title,
          value: metric.value,
          change: metric.change,
          note: metric.subtitle,
          badge: metric.timeframe,
          tone: metric.riskLevel
            ? levelTone(metric.riskLevel)
            : metric.change
              ? signTone(metric.change)
              : 'neutral',
        })),
      },
      {
        title: 'Portfolio allocation',
        description: `Total value ${allocation.totalValue || '-'}`,
        columns: [
          { header: 'Asset class', kind: 'strong' },
          { header: 'Share', align: 'right', width: 12 },
          { header: 'Amount', align: 'right', width: 18 },
        ],
        rows: allocation.items.map((item) => [item.label, `${item.percentage}%`, item.amount]),
      },
      {
        title: 'Watchlist',
        description: 'Assets with the highest risk, stocks and crypto.',
        columns: [
          { header: 'Type', width: 10 },
          { header: 'Asset', kind: 'strong' },
          { header: 'Price', align: 'right', width: 16 },
          { header: 'Risk score', align: 'right', width: 12 },
          { header: 'Risk level', kind: 'risk', width: 13 },
          { header: '24h', align: 'right', kind: 'delta', width: 11 },
        ],
        rows: [
          ...watchlist.stocks.map(watchRow('Stock')),
          ...watchlist.crypto.map(watchRow('Crypto')),
        ],
      },
      {
        title: 'Risk alerts',
        columns: [
          { header: 'Severity', kind: 'risk', width: 11 },
          { header: 'Alert', kind: 'strong', width: 28 },
          { header: 'Details' },
          { header: 'Raised', width: 13 },
        ],
        rows: alerts.map((alert) => [
          titleCase(alert.severity),
          alert.title,
          alert.description,
          alert.timeAgo,
        ]),
      },
      {
        title: 'Analysis history',
        description: 'Audit trail of completed portfolio and asset risk analyses.',
        columns: [
          { header: 'Date', width: 14 },
          { header: 'Type', width: 15 },
          { header: 'Assets', width: 16 },
          { header: 'Primary risk factor', kind: 'strong' },
          { header: 'Rating', kind: 'risk', width: 10 },
          { header: 'Score', align: 'right', width: 8 },
          { header: 'Action', width: 20 },
          { header: 'Status', width: 11 },
        ],
        rows: history.map((item) => [
          `${item.date} ${item.utcTime}`,
          item.type,
          item.assetsAnalysed,
          item.primaryRiskFactor,
          item.riskRating,
          item.score,
          item.actionRecommended,
          item.actionStatus,
        ]),
      },
    ],
  };
}
