import { axiosInstance } from '../api/client';
import type {
  RiskHeaderData,
  RiskMetricsData,
  RiskTimelineItem,
  RiskInsightsData,
  ChatMessage,
  RiskAssessment,
  RiskAssessmentPage,
  RiskMethod,
} from '../types/risk';

export const riskService = {
  async getRiskHeader(): Promise<RiskHeaderData> {
    const { data } = await axiosInstance.get<RiskHeaderData>('/api/risks/header');
    return data;
  },

  async getRiskMetrics(): Promise<RiskMetricsData> {
    const { data } = await axiosInstance.get<RiskMetricsData>('/api/risks/metrics');
    return data;
  },

  async getRiskTimelineAssets(): Promise<RiskTimelineItem[]> {
    const { data } = await axiosInstance.get<RiskTimelineItem[]>('/api/risks/timeline');
    return data;
  },

  async getRiskInsights(): Promise<RiskInsightsData> {
    const { data } = await axiosInstance.get<RiskInsightsData>('/api/risks/insights');
    return data;
  },

  async getChatMessages(): Promise<ChatMessage[]> {
    const { data } = await axiosInstance.get<ChatMessage[]>('/api/risks/chat');
    return data;
  },

  async getAssessments(portfolioId: string, page = 0, size = 10): Promise<RiskAssessmentPage> {
    const { data } = await axiosInstance.get<RiskAssessmentPage>('/api/risks/assessments', {
      params: { portfolioId, page, size },
    });
    return data;
  },

  async calculateRisk(portfolioId: string, riskMethod: RiskMethod): Promise<RiskAssessment> {
    const { data } = await axiosInstance.post<RiskAssessment>('/api/risks/assessments', {
      portfolioId,
      riskMethod,
    });
    return data;
  },

  async exportAssessment(assessmentId: string, format: 'pdf' | 'csv'): Promise<Blob> {
    const { data } = await axiosInstance.get<Blob>(
      `/api/risks/assessments/${assessmentId}/export`,
      { params: { format }, responseType: 'blob' },
    );
    return data;
  },
};
