import React from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Box } from '@chakra-ui/react';
import { useColorMode, useToken } from '@chakra-ui/system';

interface LineChartData {
  name: string;
  income?: number;
  expense?: number;
}

interface LineChartProps {
  data: LineChartData[];
  height?: number;
}

export const LineChart: React.FC<LineChartProps> = ({ data, height = 300 }) => {
  const { colorMode } = useColorMode();
  const [lightGrid, darkGrid] = useToken('colors', ['gray.200', 'gray.700']); // #e2e8f0, #4a5568
  const [lightText, darkText] = useToken('colors', ['gray.700', 'gray.300']); // #4a5568, #cbd5e0

  const gridColor = colorMode === 'light' ? lightGrid : darkGrid;
  const textColor = colorMode === 'light' ? lightText : darkText;

  return (
    <Box height={`${height}px`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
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
            formatter={(value: unknown, name: string) => {
  const num = Number(value);
  return [`$${isNaN(num) ? 0 : num.toFixed(2)}`, name];
}}
 labelStyle={{ color: textColor }}
            contentStyle={{ backgroundColor: gridColor }}
          />
          <Line
            type="monotone"
            dataKey="income"
            stroke="#48BB78"
            strokeWidth={2}
            name="Income"
          />
          <Line
            type="monotone"
            dataKey="expense"
            stroke="#F56565"
            strokeWidth={2}
            name="Expense"
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </Box>
  );
};
