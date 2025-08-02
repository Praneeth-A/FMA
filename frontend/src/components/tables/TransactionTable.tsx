import React from 'react';
import {
  Table,
  Badge,
  IconButton,
  HStack,
  Text,
} from '@chakra-ui/react';
import { Transaction } from '../../types/transaction.types';
import { Edit, Trash2 } from 'lucide-react';

interface TransactionTableProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transactionId: number) => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  onEdit,
  onDelete,
}) => {
  return (
    <Table.Root size="sm">
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeader>Date</Table.ColumnHeader>
          <Table.ColumnHeader>Description</Table.ColumnHeader>
          <Table.ColumnHeader>Category</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">Amount</Table.ColumnHeader>
          <Table.ColumnHeader>Actions</Table.ColumnHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {transactions.map((transaction) => (
          <Table.Row key={transaction.id}>
            <Table.Cell>
              {new Date(transaction.transaction_date).toLocaleDateString()}
            </Table.Cell>
            <Table.Cell>{transaction.description || 'No description'}</Table.Cell>
            <Table.Cell>
              <Badge
                colorScheme={transaction.category_name === 'income' ? 'green' : 'red'}
                variant="subtle"
              >
                {transaction.subcategory_name}
              </Badge>
            </Table.Cell>
            <Table.Cell textAlign="end">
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
      onClick={() => onEdit(transaction)}
      borderRadius="full"
    >
      <Edit size={16} />
    </IconButton>

    <IconButton
      size="sm"
      variant="ghost"
      colorScheme="red"
      aria-label="Delete transaction"
      onClick={() => onDelete(transaction.id)}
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
  );
};
