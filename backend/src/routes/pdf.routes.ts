import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { uploadPDF } from '../middleware/upload.middleware';
import { 
  uploadPDFStatement, 
  getPDFTransactions, 
  moveToMainTransactions, 
  getPDFAnalytics 
} from '../controllers/pdf.controller';


const router = express.Router();

router.use(authenticateToken);

router.post('/upload', uploadPDF.single('statement'), uploadPDFStatement);
router.get('/transactions', getPDFTransactions);
router.post('/move-to-main', moveToMainTransactions);
router.get('/analytics', getPDFAnalytics);

export default router;
