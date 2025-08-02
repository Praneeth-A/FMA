import React from 'react';
import {
  Box,
  Flex,
  HStack,
  IconButton,
  Button,
 
  Text,
} from '@chakra-ui/react';
import { Avatar } from '@chakra-ui/avatar';
import {
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
} from '@chakra-ui/menu';
import { useColorModeValue } from '@chakra-ui/system';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  onOpen: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpen }) => {
  const { user, logout } = useAuth();
  const bg = useColorModeValue('white', 'gray.800');

  return (
    <Box
      bg={bg}
      px={4}
      shadow="sm"
      position="fixed"
      w="full"
      zIndex="sticky"
      top={0}
    >
      <Flex h={16} alignItems="center" justifyContent="space-between">
        <IconButton
  size="md"
  aria-label="Open menu"
  display={{ md: 'none' }}
  onClick={onOpen}
>
  
</IconButton>


        <Text fontSize="xl" fontWeight="bold" color="blue.500">
          Personal Finance
        </Text>

        <HStack gap={4}>
          <Menu>
            <MenuButton as={Button} variant="ghost" cursor="pointer" minW={0}>
              <HStack>
                <Avatar size="sm" name={user?.name} />
                <Text display={{ base: 'none', md: 'flex' }}>{user?.name}</Text>
              </HStack>
            </MenuButton>
            <MenuList>
              <MenuItem>Profile</MenuItem>
              <MenuItem>Settings</MenuItem>
              <MenuDivider />
              <MenuItem onClick={logout}>Sign out</MenuItem>
            </MenuList>
          </Menu>
        </HStack>
      </Flex>
    </Box>
  );
};
