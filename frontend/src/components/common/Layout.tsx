import React from 'react';
import { Box, Flex, useDisclosure } from '@chakra-ui/react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
 const { open, onOpen, onClose } = useDisclosure();
  return (
    <Box minH="100vh" bg="gray.50">
      <Sidebar isOpen={open} onClose={onClose} />
      <Header onOpen={onOpen} />
      <Box ml={{ base: 0, md: 60 }} pt="16">
        <Box p={6}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};
