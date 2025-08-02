export interface Transaction {
  id: number;
  user_id: number;
  category_id: number;
  subcategory_id: number;
  amount: number;
  description?: string;
  transaction_date: string;
  receipt_url?: string;
  created_at: Date;
}


export interface CreateTransactionRequest {
  category_id: number;
  subcategory_id: number;
  amount: number;
  description?: string;
  transaction_date: string;
  receipt_url?: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Subcategory {
  id: number;
  category_id: number;
  name: string;
  color: string;
}
