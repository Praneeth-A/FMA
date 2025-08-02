import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { 
  getCategories, 
  getSubcategories, 
  getCategoriesWithSubcategories 
} from '../controllers/category.controller';


const router = express.Router();

router.use(authenticateToken);

router.get('/', getCategories);
router.get('/subcategories', getSubcategories);
router.get('/with-subcategories', getCategoriesWithSubcategories);

export default router;
