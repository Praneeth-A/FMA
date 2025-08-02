import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { 
  getDashboardSummary, 
  getExpensesByCategory, 
  getIncomeByCategory, 
  getSpendingTrends, 
  getComprehensiveAnalytics 
} from '../controllers/analytics.controller';


const router = express.Router();

router.use(authenticateToken);

router.get('/dashboard', getDashboardSummary);
router.get('/expenses-by-category', getExpensesByCategory);
router.get('/income-by-category', getIncomeByCategory);
router.get('/spending-trends', getSpendingTrends);
router.get('/comprehensive', getComprehensiveAnalytics);

export default router;
