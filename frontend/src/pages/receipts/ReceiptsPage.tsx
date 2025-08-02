import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Table,
  Badge,
  Text,
  Flex,
  Stack,
  Spinner
} from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';
import { toaster } from '../../components/toaster';
import { receiptService } from '../../services/receipt.service';
import { FileUploadForm } from '../../components/forms/FileUploadForm';
import { Layout } from '../../components/common/Layout';

export const ReceiptsPage: React.FC = () => {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    async function fetchReceipts() {
      try {
        setLoading(true);
        setError(null);
        const result = await receiptService.getReceiptAnalytics();
        // You can modify this line based on how you want to show receipts
        setReceipts(result.monthly_data || []); 
      } catch (err: any) {
        setError(err.message || 'Failed to fetch receipts analytics');
      } finally {
        setLoading(false);
      }
    }
    fetchReceipts();
  }, [refresh]);

  const handleUploadSuccess = () => {
    toaster.create({
      title: 'Receipt uploaded successfully.',
      status: 'success',
      duration: 3000,
    });
    setRefresh((r) => r + 1);
  };

  if (loading) {
    return (
      <Layout>
        <Box textAlign="center">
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
      <Stack gap={6}>
        <Box>
          <FileUploadForm
            accept="image/jpeg,image/png,image/jpg,application/pdf"
            maxSizeMB={10}
            uploadButtonText="Upload Receipt (Image or PDF)"
            onUpload={async (file) => {
              setUploading(true);
              try {
                await receiptService.uploadReceipt(file);
                handleUploadSuccess();
              } catch (err: any) {
                toaster.create({
                  title: 'Upload failed.',
                  description: err.message,
                  status: 'error',
                  duration: 3000,
                });
              } finally {
                setUploading(false);
              }
            }}
          />
        </Box>

        <Box bg="white" p={4} rounded="lg" shadow="sm">
          <Text fontWeight="bold" mb={4}>Receipt Analytics (Monthly)</Text>
          {receipts.length === 0 ? (
            <Text>No receipt data available.</Text>
          ) : (
            <Table.Root size="sm">
  <Table.Header>
    <Table.Row>
      <Table.ColumnHeader>Month</Table.ColumnHeader>
      <Table.ColumnHeader>Total Amount</Table.ColumnHeader>
      <Table.ColumnHeader>Receipts Count</Table.ColumnHeader>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    {receipts.map(({ month, total_amount, monthly_count }: any) => (
      <Table.Row key={month}>
        <Table.Cell>
          {new Date(month).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
        </Table.Cell>
       <Table.Cell>
  ${typeof total_amount === 'number' ? total_amount.toFixed(2) : '0.00'}
</Table.Cell>
<Table.Cell>{monthly_count}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table.Root>

          )}
        </Box>
      </Stack>
    </Layout>
  );
};
