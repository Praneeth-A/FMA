import React from 'react';
import {
  Box,
  CloseButton,
  Flex,
  Icon,
  DrawerContent,
  Text,
  BoxProps,
  FlexProps,
} from '@chakra-ui/react';
import {
  FiHome,
  FiTrendingUp,
  FiCompass,
  FiStar,
  FiSettings,
} from 'react-icons/fi';
import { IconType } from 'react-icons';
import { Link as RouterLink, useLocation } from 'react-router-dom';

interface LinkItemProps {
  name: string;
  icon: IconType;
  path: string;
}

const LinkItems: Array<LinkItemProps> = [
  { name: 'Dashboard', icon: FiHome, path: '/dashboard' },
  { name: 'Transactions', icon: FiTrendingUp, path: '/transactions' },
  { name: 'Receipts', icon: FiCompass, path: '/receipts' },
  { name: 'PDF Statements', icon: FiStar, path: '/pdf' },
  { name: 'Analytics', icon: FiSettings, path: '/analytics' },
];

interface SidebarProps extends BoxProps {
  onClose: () => void;
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ onClose, isOpen, ...rest }) => {
  return (
    <>
      <SidebarContent onClose={onClose} display={{ base: 'none', md: 'block' }} {...rest} />
      {isOpen && (
        <Box
          position="fixed"
          left={0}
          top={0}
          w="100vw"
          h="100vh"
          bg="blackAlpha.600"
          zIndex="overlay"
          onClick={onClose}
        >
          <DrawerContent onClick={(e: React.MouseEvent<HTMLDivElement, MouseEvent>) => e.stopPropagation()}>
<SidebarContent onClose={onClose} />
          </DrawerContent>
        </Box>
      )}
    </>
  );
};

interface SidebarContentProps extends BoxProps {
  onClose: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ onClose, ...rest }) => {
  const bg = document.documentElement.classList.contains('chakra-ui-dark')
    ? 'gray.900'
    : 'white';

  const borderColor = document.documentElement.classList.contains('chakra-ui-dark')
    ? 'gray.700'
    : 'gray.200';

  return (
    <Box
      bg={bg}
      borderRight="1px"
      borderRightColor={borderColor}
      w={{ base: 'full', md: 60 }}
      pos="fixed"
      h="full"
      {...rest}
    >
      <Flex h="20" alignItems="center" mx="8" justifyContent="space-between">
        <Text fontSize="2xl" fontFamily="monospace" fontWeight="bold">
          Finance App
        </Text>
        <CloseButton display={{ base: 'flex', md: 'none' }} onClick={onClose} />
      </Flex>
      {LinkItems.map((link) => (
        <NavItem key={link.name} icon={link.icon} path={link.path}>
          {link.name}
        </NavItem>
      ))}
    </Box>
  );
};

interface NavItemProps extends FlexProps {
  icon: IconType;
  children: React.ReactNode;
  path: string;
}

const NavItem: React.FC<NavItemProps> = ({ icon, children, path, ...rest }) => {
  const location = useLocation();
  const isActive = location.pathname === path;

  return (
  <RouterLink to={path} style={{ textDecoration: 'none' }}>
    <Flex
      align="center"
      p="4"
      mx="4"
      borderRadius="lg"
      role="group"
      cursor="pointer"
      bg={isActive ? 'blue.400' : 'transparent'}
      color={isActive ? 'white' : 'inherit'}
      _hover={{
        bg: 'blue.400',
        color: 'white',
      }}
      _focus={{ boxShadow: 'none' }}
      {...rest}
    >
      <Icon
        mr="4"
        fontSize="16"
        as={icon as React.ElementType}
      />
      {children}
    </Flex>
  </RouterLink>
);
};
