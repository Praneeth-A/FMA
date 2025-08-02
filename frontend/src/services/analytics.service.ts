import { apiService } from './api';
import { ApiResponse, AnalyticsSummary, ExpensesByCategory } from '../types/api.types';

interface SpendingTrends {
  spending_trends: Array<{
    period: string;
    category_type: string;
    total_amount: number;
    transaction_count: number;
  }>;
}

interface ComprehensiveAnalytics {
  overall_summary: Array<{
    type: string;
    total: number;
    count: number;
    average: number;
  }>;
  top_expenses: Array<{
    subcategory: string;
    color: string;
    total: number;
    count: number;
  }>;
  monthly_comparison: Array<{
    type: string;
    month: string;
    total: number;
  }>;
}

class AnalyticsService {
  async getDashboardSummary(period = '30'): Promise<AnalyticsSummary> {
    const response = await apiService.get<ApiResponse<AnalyticsSummary>>(
      '/analytics/dashboard', 
      { period }
    );
    return response.data.data!;
  }

  async getExpensesByCategory(startDate?: string, endDate?: string): Promise<ExpensesByCategory> {
    const params: any = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    
    const response = await apiService.get<ApiResponse<ExpensesByCategory>>(
      '/analytics/expenses-by-category', 
      params
    );
    return response.data.data!;
  }

  async getIncomeByCategory(startDate?: string, endDate?: string): Promise<any> {
    const params: any = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    
    const response = await apiService.get<ApiResponse<any>>(
      '/analytics/income-by-category', 
      params
    );
    return response.data.data!;
  }

  async getSpendingTrends(period = 'month', limit = '12'): Promise<SpendingTrends> {
    const response = await apiService.get<ApiResponse<SpendingTrends>>(
      '/analytics/spending-trends', 
      { period, limit }
    );
    return response.data.data!;
  }

  async getComprehensiveAnalytics(): Promise<ComprehensiveAnalytics> {
    const response = await apiService.get<ApiResponse<ComprehensiveAnalytics>>(
      '/analytics/comprehensive'
    );
    return response.data.data!;
  }
}

export const analyticsService = new AnalyticsService();
