import { extractTextFromPDF } from './ocr.service';
import { buildPDFTransactionPrompt } from '../utils/promptBuilder';
import { callGeminiAPI } from './gemini.service';
import pool from '../utils/db';

interface ParsedTransaction {
  amount: number;
  description: string;
  transaction_date: string;
  category_id: number;
  subcategory_id: number;
}

export async function processPDFAndExtractTransactions(
  filePath: string,
  userId: string
) {
  // 1. OCR from uploaded PDF
  const ocrText = await extractTextFromPDF(filePath);
  const extractedText = ocrText.text ?? '';
  if (!extractedText || extractedText.trim().length === 0) {
    throw new Error('No text could be extracted from the PDF.');
  }
  // 2. Build prompt for Gemini
  const prompt = buildPDFTransactionPrompt(extractedText);
  
  // 3. Call Gemini
  const responseText = await callGeminiAPI(prompt);

  // 4. Parse response (array of transactions or errors)
  let parsed: any;
  try {
    parsed = JSON.parse(responseText);
  } catch (err) {
    throw new Error('Invalid response from Gemini API.');
  }

  // 5. Insert import record
  const importResult = await pool.query(
    `INSERT INTO imported_statement_pdfs (user_id, file_path) VALUES ($1, $2) RETURNING id`,
    [userId, filePath]
  );
  const importId = importResult.rows[0].id;

  const successfulInserts: ParsedTransaction[] = [];

  // 6. Insert valid transactions
  for (const item of parsed) {
    if (item.error) continue;

    const {
      amount,
      description,
      transaction_date,
      category_id,
      subcategory_id,
    } = item;

    const result = await pool.query(
      `
      INSERT INTO pdf_transactions (
        user_id, 
        amount, 
        description, 
        transaction_date, 
        category_id, 
        subcategory_id, 
        import_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        userId,
        amount,
        description,
        transaction_date,
        category_id,
        subcategory_id,
        importId,
      ]
    );

    successfulInserts.push(result.rows[0]);
  }

  return {
    imported_pdf_id: importId,
    extracted: parsed,
    inserted: successfulInserts,
  };
}
