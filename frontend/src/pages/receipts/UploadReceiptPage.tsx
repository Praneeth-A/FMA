import React, { useState } from 'react';
import {
  Box,
  Text
} from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';

import { toaster } from '../../components/toaster';
import { FileUploadForm } from '../../components/forms/FileUploadForm';
import { receiptService } from '../../services/receipt.service';

interface UploadReceiptPageProps {
  onUploadSuccess?: () => void;
}

export const UploadReceiptPage: React.FC<UploadReceiptPageProps> = ({ onUploadSuccess }) => {
  
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setError(null);
    try {
      await receiptService.uploadReceipt(file);
      toaster.create({
        title: 'Receipt Uploaded',
        description: 'Receipt has been processed successfully.',
        status: 'success',
        duration: 4000,
      });
      onUploadSuccess && onUploadSuccess();
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      toaster.create({
        title: 'Upload failed',
        status: 'error',
        duration: 4000,
      });
    }
  };

  return (
    <Box mb={4}>
      <Text mb={2} fontWeight="bold">Upload Receipt (Image or PDF)</Text>
      {error && (
        <Alert status="error" mb={2}>
          <AlertIcon />
          {error}
        </Alert>
      )}
      <FileUploadForm
        accept="image/jpeg,image/png,image/jpg,application/pdf"
        maxSizeMB={10}
        uploadButtonText="Upload Receipt"
        onUpload={handleUpload}
      />
    </Box>
  );
};
