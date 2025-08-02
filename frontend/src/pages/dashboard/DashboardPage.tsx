import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  GridItem,
  Heading,
  Text,
  NativeSelect,
  Spinner
} from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';
import { useColorMode, useToken } from '@chakra-ui/system';

import { StatCard } from '../../components/ui/StatCard';
import { LineChart } from '../../components/charts/LineChart';
import { PieChart } from '../../components/charts/PieChart';
import { Layout } from '../../components/common/Layout';
import { analyticsService } from '../../services/analytics.service';
import { AnalyticsSummary } from '../../types/api.types';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState('30');

const { colorMode } = useColorMode();
// const [white, gray800] = useToken('colors', ['white', 'gray.800']);
// const cardBg = colorMode === 'light' ? white : gray800;
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await analyticsService.getDashboardSummary(period);
        setData(result);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [period]);

  if (loading) {
    return (
      <Layout>
        <Box display="flex" justifyContent="center" alignItems="center" h="50vh">
          <Spinner size="xl" />
        </Box>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Alert status="error">
          <AlertIcon />
          {error}
        </Alert>
      </Layout>
    );
  }

  const income = data?.summary.find(s => s.category_type === 'income');
  const expense = data?.summary.find(s => s.category_type === 'expense');

  // Prepare chart data
  const trendData = data?.monthly_trends.reduce((acc: any[], trend) => {
    const existingMonth = acc.find(item => item.name === trend.month);
    if (existingMonth) {
      existingMonth[trend.category_type] = trend.total_amount;
    } else {
      acc.push({
        name: new Date(trend.month).toLocaleDateString('en-US', { month: 'short' }),
        [trend.category_type]: trend.total_amount,
      });
    }
    return acc;
  }, []) || [];

  return (
    <Layout>
      <Box>
        <Box mb={6} display="flex" justifyContent="space-between" alignItems="center">
          <Heading size="lg">Dashboard</Heading>

<NativeSelect.Root size="sm" width="200px">
  <NativeSelect.Field
    value={period}
    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPeriod(e.target.value)}
  >
    <option value="option1">Option 1</option>
    <option value="option2">Option 2</option>
  </NativeSelect.Field>
  <NativeSelect.Indicator />
</NativeSelect.Root>
        </Box>

        <Grid templateColumns="repeat(auto-fit, minmax(250px, 1fr))" gap={6} mb={8}>
          <StatCard
            label="Total Income"
            value={income?.total_amount || 0}
            color="green.500"
          />
          <StatCard
            label="Total Expenses"
            value={expense?.total_amount || 0}
            color="red.500"
          />
          <StatCard
            label="Net Income"
            value={(income?.total_amount || 0) - (expense?.total_amount || 0)}
            color={(income?.total_amount || 0) - (expense?.total_amount || 0) >= 0 ? 'green.500' : 'red.500'}
          />
          <StatCard
            label="Transactions"
            value={(income?.transaction_count || 0) + (expense?.transaction_count || 0)}
            currency={false}
            color="blue.500"
          />
        </Grid>

        <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap={6}>
          <GridItem>
            <Box  bg='white'
            // bg={cardBg} 
             p={6} rounded="lg" shadow="sm">
              <Heading size="md" mb={4}>Income vs Expenses Trend</Heading>
              <LineChart data={trendData} height={300} />
            </Box>
          </GridItem>
          
          <GridItem>
            <Box bg='white'
            // bg={cardBg} 
            p={6} rounded="lg" shadow="sm">
              <Heading size="md" mb={4}>Recent Transactions</Heading>
              <Box>
                {data?.recent_transactions.slice(0, 5).map((transaction) => (
                  <Box
                    key={transaction.id}
                    p={3}
                    borderBottom="1px"
                    borderColor="gray.200"
                    _last={{ borderBottom: 'none' }}
                  >
                    <Text fontWeight="medium" fontSize="sm">
                      {transaction.description || transaction.subcategory_name}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      {new Date(transaction.transaction_date).toLocaleDateString()}
                    </Text>
                    <Text
                      fontSize="sm"
                      color={transaction.category_name === 'income' ? 'green.500' : 'red.500'}
                      fontWeight="medium"
                    >
                      {transaction.category_name === 'income' ? '+' : '-'}${transaction.amount}
                    </Text>
                  </Box>
                ))}
              </Box>
            </Box>
          </GridItem>
        </Grid>
      </Box>
    </Layout>
  );
};
