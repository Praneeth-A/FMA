import { apiService } from './api';
import { ApiResponse } from '../types/api.types';

interface PDFUploadResponse {
  statement_pdf_id: number;
  extracted_transactions: any[];
  raw_text_preview: string;
}

interface PDFTransaction {
  id: number;
  user_id: number;
  amount: number;
  description: string;
  transaction_date: string;
  category_id: number;
  subcategory_id: number;
  category_name: string;
  subcategory_name: string;
  subcategory_color: string;
  original_filename: string;
}

interface PDFAnalytics {
  summary: {
    total_pdfs: number;
    total_transactions: number;
    average_amount: number;
    total_amount: number;
  };
  monthly_data: Array<{
    month: string;
    transaction_count: number;
    total_amount: number;
  }>;
  pdf_statements: Array<{
    id: number;
    original_filename: string;
    imported_at: string;
    transaction_count: number;
    total_amount: number;
  }>;
}

class PDFService {
  async uploadPDF(file: File): Promise<PDFUploadResponse> {
    const formData = new FormData();
    formData.append('statement', file);
    
    const response = await apiService.postFormData<ApiResponse<PDFUploadResponse>>(
      '/pdf/upload', 
      formData
    );
    return response.data.data!;
  }

  async getPDFTransactions(statementId?: number): Promise<PDFTransaction[]> {
    const params = statementId ? { statementId } : {};
    const response = await apiService.get<ApiResponse<{ pdf_transactions: PDFTransaction[] }>>(
      '/pdf/transactions', 
      params
    );
    return response.data.data!.pdf_transactions;
  }

  async moveToMainTransactions(pdfTransactionIds: number[]): Promise<void> {
    await apiService.post('/pdf/move-to-main', { pdf_transaction_ids: pdfTransactionIds });
  }

  async getPDFAnalytics(): Promise<PDFAnalytics> {
    const response = await apiService.get<ApiResponse<PDFAnalytics>>('/pdf/analytics');
    return response.data.data!;
  }
}

export const pdfService = new PDFService();
