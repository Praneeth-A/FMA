import React, { useEffect, useState } from 'react';
import {
  VStack,
  Input,
  Textarea,
  Button,
  HStack,
  Field,
  NativeSelect,
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { transactionService } from '../../services/transaction.service';
import { Transaction, CreateTransactionRequest } from '../../types/transaction.types';
import { CategoryWithSubcategories } from '../../types/category.types';
import { toaster } from '../toaster'; // ✅ correct import

interface TransactionFormProps {
  transaction?: Transaction | null;
  categories: CategoryWithSubcategories[];
  onSubmit: () => void;
  onCancel: () => void;
}

interface FormData {
  category_id: number;
  subcategory_id: number;
  amount: number;
  description: string;
  transaction_date: string;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  transaction,
  categories,
  onSubmit,
  onCancel,
}) => {
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<FormData>({
    defaultValues: {
      category_id: transaction?.category_id || 0,
      subcategory_id: transaction?.subcategory_id || 0,
      amount: transaction?.amount || 0,
      description: transaction?.description || '',
      transaction_date: transaction?.transaction_date || new Date().toISOString().split('T')[0],
    },
  });

  const watchedCategoryId = watch('category_id');

  useEffect(() => {
    if (transaction) {
      reset({
        category_id: transaction.category_id,
        subcategory_id: transaction.subcategory_id,
        amount: transaction.amount,
        description: transaction.description || '',
        transaction_date: transaction.transaction_date,
      });
      setSelectedCategory(transaction.category_id);
    }
  }, [transaction, reset]);

  useEffect(() => {
    setSelectedCategory(Number(watchedCategoryId) || null);
    setValue('subcategory_id', 0); // reset subcategory
  }, [watchedCategoryId, setValue]);

  const selectedCategoryData = categories.find((cat) => cat.id === selectedCategory);

  const handleFormSubmit = async (data: FormData) => {
    try {
      setLoading(true);

      const requestData: CreateTransactionRequest = {
        category_id: Number(data.category_id),
        subcategory_id: Number(data.subcategory_id),
        amount: Number(data.amount),
        description: data.description,
        transaction_date: data.transaction_date,
      };

      if (transaction) {
        await transactionService.updateTransaction(transaction.id, requestData);
      } else {
        await transactionService.createTransaction(requestData);
      }

      onSubmit();
    } catch (error: any) {
      
toaster.toast({
  title: 'Error saving transaction',
  description: error.message || 'Something went wrong',
  type: 'error', // use `type` not `status`
});
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <VStack gap={4} align="stretch">
        <Field.Root isRequired isInvalid={!!errors.category_id}>
          <Field.Label>Category</Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field
              placeholder="Select category"
              {...register('category_id', { required: 'Category is required' })}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          <Field.ErrorText>{errors.category_id?.message}</Field.ErrorText>
        </Field.Root>

        <Field.Root isRequired isInvalid={!!errors.subcategory_id}>
          <Field.Label>Subcategory</Field.Label>
          <NativeSelect.Root>
            <NativeSelect.Field
              placeholder="Select subcategory"
              disabled={!selectedCategoryData}
              {...register('subcategory_id', { required: 'Subcategory is required' })}
            >
              {selectedCategoryData?.subcategories.map((subcategory) => (
                <option key={subcategory.id} value={subcategory.id}>
                  {subcategory.name}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
          <Field.ErrorText>{errors.subcategory_id?.message}</Field.ErrorText>
        </Field.Root>

        <Field.Root isRequired isInvalid={!!errors.amount}>
          <Field.Label>Amount</Field.Label>
          <Input
            type="number"
            step="0.01"
            placeholder="0.00"
            {...register('amount', {
              required: 'Amount is required',
              min: { value: 0.01, message: 'Amount must be greater than 0' },
            })}
          />
          <Field.ErrorText>{errors.amount?.message}</Field.ErrorText>
        </Field.Root>

        <Field.Root>
          <Field.Label>Description</Field.Label>
          <Textarea placeholder="Optional description" {...register('description')} />
        </Field.Root>

        <Field.Root isRequired isInvalid={!!errors.transaction_date}>
          <Field.Label>Date</Field.Label>
          <Input
            type="date"
            {...register('transaction_date', { required: 'Date is required' })}
          />
          <Field.ErrorText>{errors.transaction_date?.message}</Field.ErrorText>
        </Field.Root>

        <HStack gap={4} pt={4}>
          <Button type="submit" colorScheme="blue" loading={loading} flex={1}>
            {transaction ? 'Update' : 'Create'} Transaction
          </Button>
          <Button variant="ghost" onClick={onCancel} flex={1}>
            Cancel
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};
