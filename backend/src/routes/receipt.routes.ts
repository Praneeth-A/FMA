import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { uploadReceipt } from '../middleware/upload.middleware';
import { 
  uploadReceipt as uploadReceiptController, 
  getReceiptDetails, 
  getReceiptAnalytics 
} from '../controllers/receipt.controller';


const router = express.Router();

router.use(authenticateToken);

router.post('/upload', uploadReceipt.single('receipt'), uploadReceiptController);
router.get('/details/:transactionId', getReceiptDetails);
router.get('/analytics', getReceiptAnalytics);

export default router;
