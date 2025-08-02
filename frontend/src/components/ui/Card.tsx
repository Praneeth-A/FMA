import React from 'react';
import { Box } from '@chakra-ui/react';
import { useColorMode, useToken } from '@chakra-ui/system';

interface CardProps {
  children: React.ReactNode;
  p?: number | string;
  shadow?: string;
  [x: string]: any;
}

export const Card: React.FC<CardProps> = ({
  children,
  p = 6,
  shadow = 'sm',
  ...rest
}) => {
  const { colorMode } = useColorMode();
  const [white, gray800, gray200, gray600] = useToken('colors', [
    'white',
    'gray.800',
    'gray.200',
    'gray.600',
  ]);

  const bg = colorMode === 'light' ? white : gray800;
  const borderColor = colorMode === 'light' ? gray200 : gray600;

  return (
    <Box
      bg={bg}
      borderRadius="lg"
      border="1px"
      borderColor={borderColor}
      boxShadow={shadow}
      p={p}
      {...rest}
    >
      {children}
    </Box>
  );
};
