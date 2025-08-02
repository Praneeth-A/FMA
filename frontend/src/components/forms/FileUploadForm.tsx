import React, { useRef, useState } from 'react';
import {
  Box,
  Button,
  Text,
  Input,
  VStack,
  Field,
} from '@chakra-ui/react';
import { toaster } from '../toaster';

interface FileUploadFormProps {
  label?: string;
  accept: string;
  maxSizeMB?: number;
  onUpload: (file: File) => Promise<void>;
  uploadButtonText?: string;
}

export const FileUploadForm: React.FC<FileUploadFormProps> = ({
  label,
  accept,
  maxSizeMB = 10,
  onUpload,
  uploadButtonText = 'Upload',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files && event.target.files[0];
    if (selected) {
      if (selected.size > maxSizeMB * 1024 * 1024) {
        toaster.create({
          title: `File too large`,
          description: `File size should be less than ${maxSizeMB}MB`,
          type: 'error',
          duration: 3000,
          closable: true,
        });
        return;
      }
      setFile(selected);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) {
      toaster.create({
        title: 'No file selected',
        description: 'Please select a file to upload.',
        type: 'info',
        duration: 2000,
        closable: true,
      });
      return;
    }
    setLoading(true);
    const toastId = toaster.create({
      title: 'Uploading...',
      type: 'loading',
      closable: true,
    });

    try {
      setProgress(30);
      await onUpload(file);
      setProgress(100);
      toaster.update(toastId, {
        title: 'File uploaded',
        description: 'Your file was uploaded and processed.',
        type: 'success',
      });
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
      setTimeout(() => setProgress(0), 1000);
    } catch (error: any) {
      toaster.update(toastId, {
        title: 'Upload failed',
        description: error?.message || 'Something went wrong.',
        type: 'error',
      });
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box as="form" onSubmit={handleSubmit}>
      <VStack gap={4} align="stretch">
        {label && (
          <Field.Root>
            <Field.Label>{label}</Field.Label>
            <Input
              ref={inputRef}
              type="file"
              accept={accept}
              onChange={handleFileChange}
              disabled={loading}
            />
          </Field.Root>
        )}
        {!label && (
          <Input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={loading}
          />
        )}

        {file && (
          <Text fontSize="sm" color="gray.500">
            File: {file.name}
          </Text>
        )}

        <Button
          type="submit"
          colorScheme="blue"
          loading={loading}
          loadingText="Uploading..."
          disabled={!file}
        >
          {uploadButtonText}
        </Button>

        {progress > 0 && progress < 100 && (
          <Box
            height="4px"
            borderRadius="full"
            background="gray.200"
            position="relative"
            overflow="hidden"
          >
            <Box
              height="100%"
              width={`${progress}%`}
              background="blue.500"
              transition="width 0.3s ease"
            />
          </Box>
        )}
      </VStack>
    </Box>
  );
};
