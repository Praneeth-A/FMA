import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Badge,
  IconButton,
  HStack,
  Input,
  Flex,
  Text,
  Table,
  NativeSelect,
  useDisclosure,
  
} from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';
import { Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalCloseButton } from '@chakra-ui/modal';
import { Edit, Trash2, Plus } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { Layout } from '../../components/common/Layout';
import { TransactionForm } from '../../components/forms/TransactionForm';
import { transactionService } from '../../services/transaction.service';
import { categoryService } from '../../services/category.service';
import { Transaction, TransactionFilters, PaginatedResponse } from '../../types/transaction.types';
import { CategoryWithSubcategories } from '../../types/category.types';
import { usePagination } from '../../hooks/usePagination';
import { toaster } from '../../components/toaster';
export const TransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<PaginatedResponse<Transaction> | null>(null);
  const [categories, setCategories] = useState<CategoryWithSubcategories[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TransactionFilters>({});
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const { open, onOpen, onClose } = useDisclosure();

  const pagination = usePagination({
    totalItems: transactions?.pagination.total_items || 0,
    itemsPerPage: 10,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [pagination.currentPage, filters]);

  const fetchCategories = async () => {
    try {
      const result = await categoryService.getCategoriesWithSubcategories();
      setCategories(result);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const result = await transactionService.getTransactions(filters, {
        page: pagination.currentPage,
        limit: 10,
      });
      setTransactions(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    onOpen();
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await transactionService.deleteTransaction(id);
        toaster.create({
          title: 'Transaction deleted',
          type: 'success',
          duration: 3000,
        });
        fetchTransactions();
      } catch (err: any) {
        toaster.create({
          title: 'Error deleting transaction',
          description: err.message,
          type: 'error',
          duration: 3000,
          closable: true,
        });
      }
    }
  };

  const handleFormSubmit = async () => {
    onClose();
    setEditingTransaction(null);
    await fetchTransactions();
    toaster.create({
      title: 'Transaction saved',
      type: 'success',
      duration: 3000,
    });
  };

  return (
    <Layout>
      <Box>
        <Flex justifyContent="space-between" alignItems="center" mb={6}>
          <Text fontSize="2xl" fontWeight="bold">Transactions</Text>
          
          
<RouterLink to="/transactions/add">
  <Button colorScheme="blue">
    <Plus style={{ marginRight: '8px' }} />
    Add Transaction
  </Button>
</RouterLink>
        </Flex>

        <Box bg="white" p={4} rounded="lg" shadow="sm" mb={6}>
          <Flex gap={4} wrap="wrap">
            <Input
              placeholder="From date"
              type="date"
              value={filters.from_date || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilters({ ...filters, from_date: e.target.value })}
              maxW="200px"
            />
            <Input
              placeholder="To date"
              type="date"
              value={filters.to_date || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilters({ ...filters, to_date: e.target.value })}
              maxW="200px"
            />

            <NativeSelect.Root size="sm" width="200px">
              <NativeSelect.Field
                value={filters.category_id || ''}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  setFilters({
                    ...filters,
                    category_id: e.target.value ? Number(e.target.value) : undefined,
                    subcategory_id: undefined,
                  })
                }
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>

            <Button onClick={() => setFilters({})}>Clear Filters</Button>
          </Flex>
        </Box>

        {error && (
          <Alert status="error" mb={4}>
            <AlertIcon />
            {error}
          </Alert>
        )}

        <Box bg="white" rounded="lg" shadow="sm">
          <Table.Root size="sm">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader>Date</Table.ColumnHeader>
                <Table.ColumnHeader>Description</Table.ColumnHeader>
                <Table.ColumnHeader>Category</Table.ColumnHeader>
                <Table.ColumnHeader>Amount</Table.ColumnHeader>
                <Table.ColumnHeader>Actions</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {transactions?.data.map((transaction) => (
                <Table.Row key={transaction.id}>
                  <Table.Cell>{new Date(transaction.transaction_date).toLocaleDateString()}</Table.Cell>
                  <Table.Cell>{transaction.description || 'No description'}</Table.Cell>
                  <Table.Cell>
                    <Badge
                      colorScheme={transaction.category_name === 'income' ? 'green' : 'red'}
                      variant="subtle"
                    >
                      {transaction.subcategory_name}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Text
                      color={transaction.category_name === 'income' ? 'green.500' : 'red.500'}
                      fontWeight="medium"
                    >
                      {transaction.category_name === 'income' ? '+' : '-'}${transaction.amount}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    <HStack gap={2}>
                      <IconButton
                        size="sm"
                        aria-label="Edit transaction"
                        onClick={() => handleEdit(transaction)}
                        borderRadius="full"
                      >
                        <Edit size={16} />
                      </IconButton>
                      <IconButton
                        size="sm"
                        variant="ghost"
                        colorScheme="red"
                        aria-label="Delete transaction"
                        onClick={() => handleDelete(transaction.id)}
                        borderRadius="full"
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </HStack>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </Box>

        {/* Pagination */}
        {transactions && (
          <Flex justifyContent="space-between" alignItems="center" mt={4}>
            <Text fontSize="sm" color="gray.600">
              Showing {transactions.data.length} of {transactions.pagination.total_items} transactions
            </Text>
            <HStack>
              <Button size="sm" disabled={!transactions.pagination.has_previous} onClick={pagination.goToPrevious}>
                Previous
              </Button>
              <Text fontSize="sm">
                Page {pagination.currentPage} of {pagination.totalPages}
              </Text>
              <Button size="sm" disabled={!transactions.pagination.has_next} onClick={pagination.goToNext}>
                Next
              </Button>
            </HStack>
          </Flex>
        )}

        {/* Modal */}
        <Modal isOpen={open} onClose={onClose} size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>{editingTransaction ? 'Edit Transaction' : 'Add Transaction'}</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <TransactionForm
                transaction={editingTransaction}
                categories={categories}
                onSubmit={handleFormSubmit}
                onCancel={onClose}
              />
            </ModalBody>
          </ModalContent>
        </Modal>
      </Box>
    </Layout>
  );
};
