import { apiService } from './api';
import { 
  Transaction, 
  CreateTransactionRequest, 
  TransactionFilters, 
  PaginationParams, 
  PaginatedResponse 
} from '../types/transaction.types';
import { ApiResponse } from '../types/api.types';

class TransactionService {
  async getTransactions(
    filters: TransactionFilters = {}, 
    pagination: PaginationParams = { page: 1, limit: 10 }
  ): Promise<PaginatedResponse<Transaction>> {
    const params = { ...filters, ...pagination };
    const response = await apiService.get<ApiResponse<PaginatedResponse<Transaction>>>(
      '/transactions', 
      params
    );
    return response.data.data!;
  }

  async getTransaction(id: number): Promise<Transaction> {
    const response = await apiService.get<ApiResponse<{ transaction: Transaction }>>(
      `/transactions/${id}`
    );
    return response.data.data!.transaction;
  }

  async createTransaction(data: CreateTransactionRequest): Promise<Transaction> {
    const response = await apiService.post<ApiResponse<{ transaction: Transaction }>>(
      '/transactions', 
      data
    );
    return response.data.data!.transaction;
  }

  async updateTransaction(id: number, data: Partial<CreateTransactionRequest>): Promise<Transaction> {
    const response = await apiService.put<ApiResponse<{ transaction: Transaction }>>(
      `/transactions/${id}`, 
      data
    );
    return response.data.data!.transaction;
  }

  async deleteTransaction(id: number): Promise<void> {
    await apiService.delete(`/transactions/${id}`);
  }
}

export const transactionService = new TransactionService();
