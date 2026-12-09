import { axiosInstance } from '../api/client';
import type {
  PortfolioCreationFormData,
  NewPortfolioPosition,
  PortfolioDetailData,
  PortfolioPageData,
  PortfolioSummary,
} from '../types/portfolios';

const getPortfolioNameStorageKey = (id: string | number) => `risklens.portfolioName.${id}`;

export const portfolioService = {
  getName(id: string | number): string | null {
    return localStorage.getItem(getPortfolioNameStorageKey(id));
  },

  saveName(id: string | number, name: string): void {
    localStorage.setItem(getPortfolioNameStorageKey(id), name);
  },

  removeName(id: string | number): void {
    localStorage.removeItem(getPortfolioNameStorageKey(id));
  },

  async getPortfolios(page = 0, size = 5): Promise<PortfolioPageData> {
    const { data } = await axiosInstance.get<PortfolioPageData>('/api/portfolios', {
      params: { page, size },
    });
    return data;
  },

  async getPortfolioById(id: string): Promise<PortfolioDetailData> {
    const { data } = await axiosInstance.get<PortfolioDetailData>(`/api/portfolios/${id}`);
    return data;
  },

  async createPortfolio(input: PortfolioCreationFormData): Promise<PortfolioSummary> {
    const { data } = await axiosInstance.post<PortfolioSummary>('/api/portfolios', input);
    return data;
  },

  async deletePortfolio(id: string | number): Promise<void> {
    await axiosInstance.delete(`/api/portfolios/${id}`);
  },

  async addPosition(id: string, position: NewPortfolioPosition): Promise<PortfolioDetailData> {
    const response = await axiosInstance.post<PortfolioDetailData>(
      `/api/portfolios/${id}/positions`,
      position,
    );
    return response.data;
  },

  async updatePosition(
    portfolioId: string,
    positionId: string,
    position: NewPortfolioPosition,
  ): Promise<PortfolioDetailData> {
    const { data } = await axiosInstance.put<PortfolioDetailData>(
      `/api/portfolios/${portfolioId}/positions/${positionId}`,
      position,
    );
    return data;
  },

  async deletePosition(portfolioId: string, positionId: string): Promise<PortfolioDetailData> {
    const { data } = await axiosInstance.delete<PortfolioDetailData>(
      `/api/portfolios/${portfolioId}/positions/${positionId}`,
    );
    return data;
  },
};
