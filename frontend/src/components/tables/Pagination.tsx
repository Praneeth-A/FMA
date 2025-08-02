import React from 'react';
import { Button, HStack, Text } from '@chakra-ui/react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  onPageChange: (page: number) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  hasNext,
  hasPrevious,
  onPageChange,
  onNext,
  onPrevious,
}) => {
  return (
    <HStack gap={2} mt={4} justify="center">
      <Button
        size="sm"
        onClick={onPrevious}
        disabled={!hasPrevious}
        variant="outline"
      >
        Previous
      </Button>
      <Text fontSize="sm">
        Page {currentPage} of {totalPages}
      </Text>
      <Button
        size="sm"
        onClick={onNext}
        disabled={!hasNext}
        variant="outline"
      >
        Next
      </Button>
    </HStack>
  );
};
