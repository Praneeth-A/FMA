import { apiService } from './api';
import { ApiResponse } from '../types/api.types';
import { Transaction } from '../types/transaction.types';

interface ReceiptUploadResponse {
  transaction_id: number;
  llm_data: any;
}

interface ReceiptDetails {
  id: number;
  transaction_id: number;
  original_filename: string;
  ocr_text: string;
  uploaded_at: string;
}

interface ReceiptAnalytics {
  summary: {
    total_receipts: number;
    average_amount: number;
    total_amount: number;
  };
  monthly_data: Array<{
    month: string;
    monthly_count: number;
    total_amount: number;
  }>;
}

class ReceiptService {
  async uploadReceipt(file: File): Promise<ReceiptUploadResponse> {
    const formData = new FormData();
    formData.append('receipt', file);
    
    const response = await apiService.postFormData<ApiResponse<ReceiptUploadResponse>>(
      '/receipts/upload', 
      formData
    );
    return response.data.data!;
  }

  async getReceiptDetails(transactionId: number): Promise<ReceiptDetails> {
    const response = await apiService.get<ApiResponse<{ receipt: ReceiptDetails }>>(
      `/receipts/details/${transactionId}`
    );
    return response.data.data!.receipt;
  }

  async getReceiptAnalytics(): Promise<ReceiptAnalytics> {
    const response = await apiService.get<ApiResponse<ReceiptAnalytics>>(
      '/receipts/analytics'
    );
    return response.data.data!;
  }
}

export const receiptService = new ReceiptService();
