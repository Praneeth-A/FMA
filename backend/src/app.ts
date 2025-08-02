import express from 'express';
import cors from 'cors';
import path from 'path';

// Import routes
import authRoutes from './routes/auth.routes';
import categoryRoutes from './routes/category.routes';
import transactionRoutes from './routes/transaction.routes';
import receiptRoutes from './routes/receipt.routes';
import pdfRoutes from './routes/pdf.routes';
import analyticsRoutes from './routes/analytics.routes';

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files
try {
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
  console.log('🗂️  Static /uploads route mounted');
} catch (error) {
  console.error('❌ Error mounting /uploads:', error);
}

// API routes
try {
  app.use('/api/auth', authRoutes);
  console.log('✅ /api/auth routes loaded');
} catch (error) {
  console.error('❌ Error in /api/auth routes:', error);
}

try {
  app.use('/api/categories', categoryRoutes);
  console.log('✅ /api/categories routes loaded');
} catch (error) {
  console.error('❌ Error in /api/categories routes:', error);
}

try {
  app.use('/api/transactions', transactionRoutes);
  console.log('✅ /api/transactions routes loaded');
} catch (error) {
  console.error('❌ Error in /api/transactions routes:', error);
}

try {
  app.use('/api/receipts', receiptRoutes);
  console.log('✅ /api/receipts routes loaded');
} catch (error) {
  console.error('❌ Error in /api/receipts routes:', error);
}

try {
  app.use('/api/pdf', pdfRoutes);
  console.log('✅ /api/pdf routes loaded');
} catch (error) {
  console.error('❌ Error in /api/pdf routes:', error);
}

try {
  app.use('/api/analytics', analyticsRoutes);
  console.log('✅ /api/analytics routes loaded');
} catch (error) {
  console.error('❌ Error in /api/analytics routes:', error);
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Personal Finance API is running',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Error handler
app.use((error: any, req: any, res: any, next: any) => {
  console.error('🔥 Global error handler:', error);
  res.status(500).json({ 
    success: false, 
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { error: error.message }),
  });
});

export default app;
