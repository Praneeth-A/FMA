import React, { useState } from "react";
import {
  Box, Text
} from "@chakra-ui/react";
import { Alert, AlertIcon } from '@chakra-ui/alert';

import { FileUploadForm } from "../../components/forms/FileUploadForm";
import { pdfService } from "../../services/pdf.service";

import { toaster } from '../../components/toaster';
interface UploadPDFPageProps {
  onUploadSuccess?: () => void;
}

export const UploadPDFPage: React.FC<UploadPDFPageProps> = ({
  onUploadSuccess,
}) => {
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setError(null);
    try {
      const res = await pdfService.uploadPDF(file);
      toaster.create({
        title: "PDF Uploaded",
        description: `Processed ${res.extracted_transactions.length} transactions.`,
        status: "success",
        duration: 4000,
      });
      onUploadSuccess && onUploadSuccess();
    } catch (err: any) {
      setError(err.message);
      toaster.create({
        title: "PDF upload failed",
        description: err.message,  
        status: "error",
        duration: 4000,
      });
    }
  };

  return (
    <Box mb={4}>
      <Text mb={2} fontWeight="bold">
        Upload Bank Statement (PDF)
      </Text>
      {error && (
        <Alert status="error" mb={2}>
          <AlertIcon />
          {error}
        </Alert>
      )}
      <FileUploadForm
        accept=".pdf,application/pdf"
        maxSizeMB={10}
        uploadButtonText="Upload PDF"
        onUpload={handleUpload}
      />
    </Box>
  );
};
