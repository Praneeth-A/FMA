import React, { useEffect, useState } from 'react';
import {
  Box, Heading, Grid, GridItem, Stat,
  Tabs, Spinner
} from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';
import { useColorMode, useToken } from '@chakra-ui/system';

import { PieChart, BarChart, LineChart } from '../../components/charts';
import { Layout } from '../../components/common/Layout';
import { analyticsService } from '../../services/analytics.service';
export const AnalyticsPage: React.FC = () => {
  // const { colorMode } = useColorMode();
// const [bgLight, bgDark] = useToken("colors", ["white", "gray.800"]);

  const [loading, setLoading] = useState(true);
  const [comprehensive, setComprehensive] = useState<any>(null);
  const [expenseCategory, setExpenseCategory] = useState<any>(null);
  const [incomeCategory, setIncomeCategory] = useState<any>(null);
  const [spendingTrends, setSpendingTrends] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [com, expCat, incCat, trend] = await Promise.all([
          analyticsService.getComprehensiveAnalytics(),
          analyticsService.getExpensesByCategory(),
          analyticsService.getIncomeByCategory(),
          analyticsService.getSpendingTrends()
        ]);
        setComprehensive(com);
        setExpenseCategory(expCat.expenses_by_category || []);
        setIncomeCategory(incCat.income_by_category || []);
        setSpendingTrends(trend.spending_trends || []);
      } catch (err: any) {
        setError(err.message || 'Analytics loading failed');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return <Layout><Box textAlign="center"><Spinner size="xl" /></Box></Layout>;
  }
  if (error) {
    return <Layout><Alert status="error"><AlertIcon />{error}</Alert></Layout>;
  }

  // Pie chart data for expenses
  const expenseData = (expenseCategory || []).map((cat: any) => ({
    name: cat.subcategory_name,
    value: Number(cat.total_amount),
    color: cat.color,
  }));

  // Pie chart for incomes
  const incomeData = (incomeCategory || []).map((cat: any) => ({
    name: cat.subcategory_name,
    value: Number(cat.total_amount),
    color: cat.color || "#48BB78",
  }));

  // Bar chart for top expenses (from comprehensive/"top_expenses")
  const barData = (comprehensive?.top_expenses || []).map((item: any) => ({
    name: item.subcategory,
    value: item.total,
    color: item.color
  }));

  // Line chart for trends (grouped by period/month)
  const lineData = (spendingTrends || []).reduce((acc: any[], item: any) => {
    const isoMonth = (item.period || item.month).slice(0, 7);
    let rec = acc.find(r => r.name === isoMonth);
    if (!rec) {
      rec = { name: isoMonth };
      acc.push(rec);
    }
    rec[item.category_type] = Number(item.total_amount);
    return acc;
  }, []);

  return (
    <Layout>
      <Heading mb={6}>Analytics & Insights</Heading>
      <Grid templateColumns={{ base: '1fr', md: '2fr 1fr' }} gap={8}>
        <GridItem>
         
<Tabs.Root defaultValue="expenses">
  <Tabs.List>
    <Tabs.Trigger value="expenses">Top Expenses</Tabs.Trigger>
    <Tabs.Trigger value="income">Income Breakdown</Tabs.Trigger>
    <Tabs.Trigger value="trends">Trends</Tabs.Trigger>
  </Tabs.List>

  <Tabs.Content value="expenses">
    <Heading size="md" mb={3}>Top Expense Categories</Heading>
    <PieChart data={expenseData} height={320} />
    <BarChart data={barData} color="#F56565" height={220} />
  </Tabs.Content>

  <Tabs.Content value="income">
    <Heading size="md" mb={3}>Income by Category</Heading>
    <PieChart data={incomeData} height={320} />
  </Tabs.Content>

  <Tabs.Content value="trends">
    <Heading size="md" mb={3}>Spending Trends</Heading>
    <LineChart data={lineData} height={320} />
  </Tabs.Content>
</Tabs.Root>
        </GridItem>
        <GridItem>
          <Box bg='white'
          // bg={colorMode === "light" ? bgLight : bgDark} 
          p={6} borderRadius="lg" shadow="md">
            <Heading size="sm" mb={4}>Summary</Heading>
            {(comprehensive?.overall_summary || []).map((s: any) => (
              <Stat.Root key={s.type} mt={3}>
  <Stat.Label textTransform="capitalize">{s.type}</Stat.Label>
  <Stat.ValueText>
    ${s.total?.toLocaleString()}
  </Stat.ValueText>
</Stat.Root>
            ))}
            <Box mt={5}>
              <Heading size="sm" mb={2}>Top Categories</Heading>
              {(comprehensive?.top_expenses || []).map((t: any) => (
                <Box key={t.subcategory} py={1} color={t.color}>{t.subcategory}: ${t.total}</Box>
              ))}
            </Box>
          </Box>
        </GridItem>
      </Grid>
    </Layout>
  );
};
