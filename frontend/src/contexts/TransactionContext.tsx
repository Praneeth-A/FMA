import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Transaction, PaginatedResponse, TransactionFilters } from '../types/transaction.types';
import { transactionService } from '../services/transaction.service';

interface TransactionContextProps {
  transactions: PaginatedResponse<Transaction> | null;
  isLoading: boolean;
  error: string | null;
  fetchTransactions: (filters?: TransactionFilters, page?: number, limit?: number) => Promise<void>;
  refresh: () => void;
}

const TransactionContext = createContext<TransactionContextProps | undefined>(undefined);

export const TransactionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<PaginatedResponse<Transaction> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFilters, setLastFilters] = useState<TransactionFilters | undefined>(undefined);

  const fetchTransactions = async (filters: TransactionFilters = {}, page = 1, limit = 10) => {
    try {
      setIsLoading(true);
      setError(null);
      setLastFilters(filters);
      const data = await transactionService.getTransactions(filters, { page, limit });
      setTransactions(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  };

  const refresh = () => {
    fetchTransactions(lastFilters);
  };

  return (
    <TransactionContext.Provider value={{
      transactions,
      isLoading,
      error,
      fetchTransactions,
      refresh,
    }}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactionContext = () => {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error('useTransactionContext must be used within TransactionProvider');
  return ctx;
};
