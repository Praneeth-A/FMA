import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure directories exist
const receiptsDir = path.join(process.cwd(), 'uploads', 'receipts');
const pdfsDir = path.join(process.cwd(), 'uploads', 'pdfs');

[receiptsDir, pdfsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Receipt Upload: Accept image or PDF
const receiptFileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image or PDF files are allowed for receipts'));
  }
};

const mixedReceiptStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, receiptsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const prefix = file.mimetype === 'application/pdf' ? 'receipt-pdf' : 'receipt-img';
    cb(null, `${prefix}-${uniqueSuffix}${ext}`);
  },
});

// PDF Statement Upload: Accept only PDFs
const pdfFileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'));
  }
};

const pdfStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, pdfsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `statement-${uniqueSuffix}${ext}`);
  },
});

export const uploadReceipt = multer({
  storage: mixedReceiptStorage,
  fileFilter: receiptFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

export const uploadPDF = multer({
  storage: pdfStorage,
  fileFilter: pdfFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});
