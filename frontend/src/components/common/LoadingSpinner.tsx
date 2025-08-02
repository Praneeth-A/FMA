import React from 'react';
import { Box, Spinner } from '@chakra-ui/react';

export const LoadingSpinner: React.FC = () => (
  <Box display="flex" alignItems="center" justifyContent="center" h="80vh">
   <Spinner
  size="xl"
  color="blue.400"
  borderWidth="4px"
/></Box>
);
