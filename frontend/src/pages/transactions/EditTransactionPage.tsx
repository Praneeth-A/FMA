import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/common/Layout';
import { TransactionForm } from '../../components/forms/TransactionForm';
import { useNavigate, useParams } from 'react-router-dom';
import { categoryService } from '../../services/category.service';
import { transactionService } from '../../services/transaction.service';
import { Transaction, PaginatedResponse } from '../../types/transaction.types';
import { CategoryWithSubcategories } from '../../types/category.types';
import { Box, Spinner } from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';

export const EditTransactionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [categories, setCategories] = useState<CategoryWithSubcategories[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const cats = await categoryService.getCategoriesWithSubcategories();
        setCategories(cats);
        if (id) {
          const tx = await transactionService.getTransaction(Number(id));
          setTransaction(tx);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleFormSubmit = () => {
    navigate('/transactions');
  };

  if (loading) {
    return (
      <Layout>
        <Box textAlign="center" py="100px">
          <Spinner size="xl" />
        </Box>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Alert status="error">
          <AlertIcon />
          {error}
        </Alert>
      </Layout>
    );
  }

  if (!transaction) {
    return (
      <Layout>
        <Alert status="warning">
          <AlertIcon />
          Transaction not found
        </Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box maxW="lg" mx="auto">
        <TransactionForm 
          transaction={transaction}
          onSubmit={handleFormSubmit} 
          onCancel={() => navigate('/transactions')}
          categories={categories}
        />
      </Box>
    </Layout>
  );
};
