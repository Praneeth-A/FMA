import React from 'react';
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Box} from '@chakra-ui/react';
import { useColorMode ,useToken } from '@chakra-ui/system';

interface BarChartData {
  name: string;
  value: number;
}

interface BarChartProps {
  data: BarChartData[];
  height?: number;
  color?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  height = 300,
  color = '#3182CE', // You can also pass Chakra tokens like 'blue.500'
}) => {
  const { colorMode } = useColorMode();
  const [lightGrid, darkGrid] = useToken('colors', ['gray.200', 'gray.700']); // '#e2e8f0', '#4a5568'
  const [lightText, darkText] = useToken('colors', ['gray.700', 'gray.300']); // '#4a5568', '#cbd5e0'

  const gridColor = colorMode === 'light' ? lightGrid : darkGrid;
  const textColor = colorMode === 'light' ? lightText : darkText;

  return (
    <Box height={`${height}px`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis
            dataKey="name"
            tick={{ fill: textColor }}
            axisLine={{ stroke: gridColor }}
          />
          <YAxis
            tick={{ fill: textColor }}
            axisLine={{ stroke: gridColor }}
          />
          <Tooltip
            formatter={(value: unknown) => {
  const num = Number(value);
  return [`$${isNaN(num) ? 0 : num.toFixed(2)}`, 'Amount'];
}}
contentStyle={{ backgroundColor: gridColor }}
            labelStyle={{ color: textColor }}
          />
          <Bar dataKey="value" fill={color} />
        </RechartsBarChart>
      </ResponsiveContainer>
    </Box>
  );
};
