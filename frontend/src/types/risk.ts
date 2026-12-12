export type RiskLevel = 'High' | 'Medium' | 'Low';
export type ImpactType = 'danger' | 'warning' | 'success';
export type RiskMethod = 'SCORING' | 'HISTORICAL_VAR';

export interface RiskAssessment {
  id: string;
  portfolioId: string;
  calculatedAt: string;
  method?: RiskMethod;
  volatility: number;
  var95: number;
  maxDrawdown: number;
  sharpeRatio: number;
  riskScore: number;
}

export interface RiskAssessmentPage {
  items: RiskAssessment[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface HeatmapStat {
  level: RiskLevel;
  percentage: number;
  count: number;
}

export interface RiskMetricsData {
  overallScore: number;
  overallLevel: RiskLevel;
  scoreChange: number;
  varAmount: string;
  varPercentage: string;
  stressCrashPercent: string;
  stressAmount: string;
  stressDrawdown: string;
  stressRecoveryMonths: string;
  /** VaR confidence level in percent, e.g. 95 */
  varConfidence?: number;
  /** VaR horizon in days, e.g. 1 */
  varHorizonDays?: number;
  /** How VaR was estimated, e.g. "Historical simulation · 500 observations" */
  varMethodology?: string;
  /** Stress scenario description, e.g. "Market crash scenario · 2008 / 2020" */
  stressScenario?: string;
  /** Severity note under the stress test, e.g. "Severe · historical stress periods" */
  stressSeverity?: string;
  heatmapAssetsCount: number;
  heatmapStats: HeatmapStat[];
}

export interface RiskHeaderData {
  portfolioName: string;
  lastAnalyzedTime: string;
}

export interface RiskTimelineItem {
  id: string;
  name: string;
  category: string;
  ticker: string;
  badgeLetter: string;
  liquidityScore: number;
  volatility: string;
  scheduleLabel: string;
  scheduleProgressPercent: number;
  riskLevel: RiskLevel;
}

export interface RiskInsightItem {
  id: string;
  number: string;
  title: string;
  impact: string;
  impactType: ImpactType;
  description: string;
}

export interface RiskInsightsData {
  primaryTitle: string;
  primaryDescription: string;
  items: RiskInsightItem[];
  recommendedActions: string[];
}

export interface RiskChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
}

export type ChatMessage = RiskChatMessage;
