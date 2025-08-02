export interface Transaction {
  id: number;
  user_id: number;
  category_id: number;
  subcategory_id: number;
  amount: number;
  description?: string;
  transaction_date: string;
  receipt_url?: string;
  created_at: string;
  category_name: string;
  subcategory_name: string;
  subcategory_color: string;
}

export interface CreateTransactionRequest {
  category_id: number;
  subcategory_id: number;
  amount: number;
  description?: string;
  transaction_date: string;
}

export interface TransactionFilters {
  from_date?: string;
  to_date?: string;
  category_id?: number;
  subcategory_id?: number;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    items_per_page: number;
    has_next: boolean;
    has_previous: boolean;
  };
}
