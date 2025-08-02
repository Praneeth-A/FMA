import React from 'react';
import {
  Box,
  Badge,
  Stat,
  FormatNumber,
} from '@chakra-ui/react';
import { useColorMode, useToken } from '@chakra-ui/system';

interface StatCardProps {
  label: string;
  value: string | number;
  change?: number;
  currency?: boolean;
  icon?: React.ReactNode;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  currency = true,
  icon,
  color = 'blue.500',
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
      p={6}
      rounded="lg"
      shadow="sm"
      border="1px"
      borderColor={borderColor}
      position="relative"
    >
      <Stat.Root>
        <Stat.Label color="gray.500" fontSize="sm" fontWeight="medium">
          {label}
        </Stat.Label>
        <Stat.ValueText color={color} fontSize="2xl" fontWeight="bold">
          {currency && typeof value === 'number' ? (
            <FormatNumber value={value} style="currency" currency="USD" />
          ) : (
            value
          )}
        </Stat.ValueText>

        {change !== undefined && (
          <Badge
            colorPalette={change >= 0 ? 'green' : 'red'}
            variant="plain"
            mt={2}
            px="0"
          >
            {change >= 0 ? <Stat.UpIndicator /> : <Stat.DownIndicator />}
            {(typeof change === 'number' ? Math.abs(change).toFixed(1) : '0.0')}%
</Badge>
        )}

        {icon && (
          <Box position="absolute" top={4} right={4} color={color}>
            {icon}
          </Box>
        )}
      </Stat.Root>
    </Box>
  );
};
