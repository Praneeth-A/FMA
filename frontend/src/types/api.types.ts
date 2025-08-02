import type { Transaction } from './transaction.types';
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface AnalyticsSummary {
  summary: Array<{
    category_type: string;
    total_amount: number;
    transaction_count: number;
    average_amount: number;
  }>;
  monthly_trends: Array<{
    month: string;
    category_type: string;
    total_amount: number;
    transaction_count: number;
  }>;
  recent_transactions: Transaction[];
}

export interface ExpensesByCategory {
  expenses_by_category: Array<{
    id: number;
    subcategory_name: string;
    color: string;
    category_name: string;
    total_amount: number;
    transaction_count: number;
    average_amount: number;
  }>;
}
