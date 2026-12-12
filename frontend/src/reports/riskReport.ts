import type {
  RiskAssessment,
  RiskInsightsData,
  RiskMetricsData,
  RiskTimelineItem,
} from '../types/risk';
import { formatDateTimeText, formatIsoDay, levelTone } from './format';
import type { Report } from './types';

export interface RiskReportInput {
  portfolioName: string;
  currency?: string;
  assessment: RiskAssessment;
  history: RiskAssessment[];
  metrics: RiskMetricsData;
  timeline: RiskTimelineItem[];
  insights: RiskInsightsData;
}

const methodLabel = (method?: string) =>
  method === 'HISTORICAL_VAR' ? 'Historical VaR' : 'Scoring';

function scoreLevel(score: number) {
  return score < 30 ? 'Low' : score < 70 ? 'Medium' : 'High';
}

export function buildRiskReport(input: RiskReportInput, now = new Date()): Report {
  const { assessment, metrics, timeline, insights, history } = input;
  const money = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: input.currency || 'USD',
    maximumFractionDigits: 0,
  });
  const level = scoreLevel(assessment.riskScore);

  return {
    kind: 'Risk assessment report',
    title: input.portfolioName,
    subtitle: `Risk score, VaR and exposure, calculated with the ${methodLabel(assessment.method)} method.`,
    meta: [
      { label: 'Assessment', value: assessment.id },
      { label: 'Method', value: methodLabel(assessment.method) },
      { label: 'Calculated', value: formatDateTimeText(assessment.calculatedAt) },
      { label: 'Risk level', value: level },
    ],
    fileBase: `risklens-risk-${assessment.id}-${formatIsoDay(now)}`,
    generatedAt: now,
    sections: [
      {
        title: 'Key figures',
        kpis: [
          {
            label: 'Overall risk score',
            value: `${assessment.riskScore} / 100`,
            change: metrics.scoreChange
              ? `${metrics.scoreChange > 0 ? '+' : ''}${metrics.scoreChange} pts`
              : undefined,
            note: `${level} risk`,
            tone: levelTone(level),
          },
          {
            label: `Value at risk (${metrics.varConfidence ?? 95}%)`,
            value: metrics.varAmount,
            change: metrics.varPercentage,
            note: `${metrics.varHorizonDays ?? 1}-day horizon`,
            tone: 'loss',
          },
          {
            label: 'Stress test',
            value: metrics.stressAmount,
            change: metrics.stressCrashPercent,
            note: 'Market crash scenario',
            tone: 'loss',
          },
          {
            label: 'Volatility',
            value: `${assessment.volatility}%`,
            note: `Sharpe ratio ${assessment.sharpeRatio}`,
            tone: 'neutral',
          },
        ],
      },
      {
        title: 'Assessment details',
        columns: [
          { header: 'Measure', kind: 'strong', width: 24 },
          { header: 'Value', align: 'right', width: 20 },
          { header: 'Comment' },
        ],
        rows: [
          ['Risk score', `${assessment.riskScore} / 100`, `${level} risk level`],
          ['Value at risk (95%)', money.format(assessment.var95), metrics.varMethodology ?? ''],
          ['Annualized volatility', `${assessment.volatility}%`, ''],
          ['Maximum drawdown', money.format(assessment.maxDrawdown), metrics.stressScenario ?? ''],
          ['Sharpe ratio', assessment.sharpeRatio, 'Return per unit of risk'],
          ['Stress drawdown', metrics.stressDrawdown, metrics.stressSeverity ?? ''],
          ['Estimated recovery', `${metrics.stressRecoveryMonths} months`, 'After a stress event'],
        ],
      },
      {
        title: 'Risk distribution',
        description: `${metrics.heatmapAssetsCount} assets grouped by risk level.`,
        columns: [
          { header: 'Risk level', kind: 'risk' },
          { header: 'Assets', align: 'right', width: 12 },
          { header: 'Share of portfolio', align: 'right', width: 20 },
        ],
        rows: metrics.heatmapStats.map((stat) => [stat.level, stat.count, `${stat.percentage}%`]),
      },
      {
        title: 'Asset risk schedule',
        description: 'Volatility, liquidity and lockup of the largest risk contributors.',
        columns: [
          { header: 'Asset', kind: 'strong', width: 16 },
          { header: 'Ticker', width: 8 },
          { header: 'Class', width: 9 },
          { header: 'Volatility', align: 'right', width: 11 },
          { header: 'Liquidity', align: 'right', width: 10 },
          { header: 'Schedule' },
          { header: 'Risk', kind: 'risk', width: 9 },
        ],
        rows: timeline.map((item) => [
          item.name,
          item.ticker,
          item.category,
          item.volatility,
          `${item.liquidityScore} / 100`,
          item.scheduleLabel,
          item.riskLevel,
        ]),
      },
      {
        title: insights.primaryTitle,
        paragraphs: insights.primaryDescription ? [insights.primaryDescription] : [],
        columns: [
          { header: '#', width: 4 },
          { header: 'Risk driver', kind: 'strong', width: 22 },
          { header: 'Impact', width: 12 },
          { header: 'Detail' },
        ],
        rows: insights.items.map((item) => [
          item.number,
          item.title,
          item.impact,
          item.description,
        ]),
      },
      {
        title: 'Recommended actions',
        columns: [
          { header: '#', width: 4 },
          { header: 'Action', kind: 'strong' },
        ],
        rows: insights.recommendedActions.map((action, index) => [index + 1, action]),
      },
      {
        title: 'Assessment history',
        description: 'Saved risk calculations for this portfolio, newest first.',
        columns: [
          { header: 'Calculated', width: 22 },
          { header: 'Method', width: 16 },
          { header: 'Score', align: 'right', width: 9 },
          { header: 'Level', kind: 'risk', width: 10 },
          { header: 'VaR (95%)', align: 'right', width: 14 },
          { header: 'Volatility', align: 'right', width: 11 },
          { header: 'Max drawdown', align: 'right', width: 14 },
          { header: 'Sharpe', align: 'right', width: 9 },
        ],
        rows: history.map((item) => [
          formatDateTimeText(item.calculatedAt),
          methodLabel(item.method),
          item.riskScore,
          scoreLevel(item.riskScore),
          money.format(item.var95),
          `${item.volatility}%`,
          money.format(item.maxDrawdown),
          item.sharpeRatio,
        ]),
      },
    ],
  };
}
