import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Heading,
  Table,
  Badge,
  Text,
  Flex,
  Stack,
  Spinner
} from "@chakra-ui/react";
import { Alert, AlertIcon } from '@chakra-ui/alert';

import { toaster } from '../../components/toaster';
import { pdfService } from "../../services/pdf.service";
import { FileUploadForm } from "../../components/forms/FileUploadForm";
import { Layout } from "../../components/common/Layout";
import { UploadPDFPage } from "./UploadPDFPage";

export const PDFPage: React.FC = () => {
  const [pdfTransactions, setPdfTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);


  useEffect(() => {
    async function fetchPDFTransactions() {
      try {
        setLoading(true);
        setError(null);
        const txs = await pdfService.getPDFTransactions();
        setPdfTransactions(txs);
      } catch (err: any) {
        setError(err.message || "Failed to fetch PDF transactions");
      } finally {
        setLoading(false);
      }
    }
    fetchPDFTransactions();
  }, [refresh]);

  const handleBatchImport = async () => {
    const ids = pdfTransactions.map((t) => t.id);
    if (ids.length === 0) return;
    if (!window.confirm("Move all PDF transactions to main transactions?")) return;
    try {
      await pdfService.moveToMainTransactions(ids);
      toaster.create({
        title: "Batch import successful.",
        status: "success",
        duration: 3000,
      });
      setRefresh((r) => r + 1);
    } catch (err: any) {
      toaster.create({
        title: "Batch import failed.",
        description: err.message,
        status: "error",
        duration: 3000,
      });
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box textAlign="center"><Spinner size="xl" /></Box>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Alert status="error"><AlertIcon />{error}</Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Stack gap={6}>
        <Flex justify="space-between" align="center">
          <Heading size="lg">PDF Statement Transactions</Heading>
          <Button colorScheme="blue" onClick={handleBatchImport} disabled={pdfTransactions.length === 0}>
            Import All to Main Transactions
          </Button>
        </Flex>
        <UploadPDFPage onUploadSuccess={() => setRefresh((r) => r + 1)} />
                <Box bg="white" p={4} rounded="lg" shadow="sm">
          <Table.Root size="sm">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader>Date</Table.ColumnHeader>
                <Table.ColumnHeader>Description</Table.ColumnHeader>
                <Table.ColumnHeader>Category</Table.ColumnHeader>
                <Table.ColumnHeader>Amount</Table.ColumnHeader>
                <Table.ColumnHeader>Source PDF</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {pdfTransactions.map((tx) => (
                <Table.Row key={tx.id}>
                  <Table.Cell>
                    {new Date(tx.transaction_date).toLocaleDateString()}
                  </Table.Cell>
                  <Table.Cell>{tx.description}</Table.Cell>
                  <Table.Cell>
                    <Badge colorScheme={tx.category_name === "income" ? "green" : "red"}>
                      {tx.subcategory_name}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Text color={tx.category_name === "income" ? "green.500" : "red.500"}>
                      {tx.category_name === "income" ? "+" : "-"}${tx.amount}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Text fontSize="xs" color="gray.500">
                      {tx.original_filename}
                    </Text>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </Box>

      </Stack>
    </Layout>
  );
};
