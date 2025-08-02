import React from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { Box } from '@chakra-ui/react';
import { useColorMode, useToken } from '@chakra-ui/system';

interface PieChartData {
  name: string;
  value: number;
  color: string;
}

interface PieChartProps {
  data: PieChartData[];
  height?: number;
}

export const PieChart: React.FC<PieChartProps> = ({ data, height = 300 }) => {
  const { colorMode } = useColorMode();
  const [lightText, darkText] = useToken('colors', ['gray.700', 'white']);

  const textColor = colorMode === 'light' ? lightText : darkText;

  return (
    <Box height={`${height}px`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
           label={({ name, percent }) =>
  `${name} ${percent && typeof percent === 'number' ? (percent * 100).toFixed(0) : '0'}%`
}

          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
           formatter={(value: unknown) => {
  const num = Number(value);
  return [`$${isNaN(num) ? 0 : num.toFixed(2)}`, 'Amount'];
}}
labelStyle={{ color: textColor }}
            contentStyle={{ backgroundColor: colorMode === 'light' ? '#f9f9f9' : '#2d3748' }}
          />
          <Legend />
        </RechartsPieChart>
      </ResponsiveContainer>
    </Box>
  );
};
