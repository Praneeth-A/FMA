import React from 'react';
import { Layout } from '../../components/common/Layout';
import { TransactionForm } from '../../components/forms/TransactionForm';
import { useNavigate } from 'react-router-dom';
import { categoryService } from '../../services/category.service';
import { CategoryWithSubcategories } from '../../types/category.types';
import { Box, Spinner } from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';

export const AddTransactionPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = React.useState<CategoryWithSubcategories[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchCategories() {
      try {
        setLoading(true);
        const cats = await categoryService.getCategoriesWithSubcategories();
        setCategories(cats);
      } catch (err: any) {
        setError(err.message || 'Failed to load categories');
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, []);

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

  return (
    <Layout>
      <Box maxW="lg" mx="auto">
        <TransactionForm onSubmit={handleFormSubmit} onCancel={() => navigate('/transactions')} categories={categories} />
      </Box>
    </Layout>
  );
};
