import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

const OCR_API_KEY = process.env.OCR_API_KEY || 'your_free_ocr_space_key';
const OCR_API_URL = 'https://api.ocr.space/parse/image';

export interface OCRResult {
  success: boolean;
  text: string;
  confidence?: number;
  error?: string;
}


export async function extractTextFromImage(imagePath: string): Promise<OCRResult> {
  try {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(imagePath));
    formData.append('apikey', OCR_API_KEY);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'false');
    formData.append('scale', 'true');
    formData.append('isTable', 'true'); // Better for receipts

    const response = await axios.post(OCR_API_URL, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 30000,
    });

    if (response.data.IsErroredOnProcessing) {
      return {
        success: false,
        text: '',
        error: response.data.ErrorMessage?.[0] || 'OCR processing failed',
      };
    }

    const extractedText = response.data.ParsedResults?.[0]?.ParsedText || '';
    
    return {
      success: true,
      text: extractedText,
      confidence: response.data.ParsedResults?.[0]?.TextOverlay?.HasOverlay ? 90 : 70,
    };
  } catch (error: any) {
    console.error('OCR Error:', error.message);
    return {
      success: false,
      text: '',
      error: error.message || 'Failed to process image',
    };
  }
}

export async function extractTextFromPDF(pdfPath: string): Promise<OCRResult> {
  try {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(pdfPath));
    formData.append('apikey', OCR_API_KEY);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'false');
    formData.append('scale', 'true');
    formData.append('isTable', 'true'); // Better for bank statements

    const response = await axios.post(OCR_API_URL, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 30000,
    });

    if (response.data.IsErroredOnProcessing) {
      return {
        success: false,
        text: '',
        error: response.data.ErrorMessage?.[0] || 'OCR processing failed for PDF',
      };
    }

    const extractedText = response.data.ParsedResults?.[0]?.ParsedText || '';
    
    return {
      success: true,
      text: extractedText,
      confidence: response.data.ParsedResults?.[0]?.TextOverlay?.HasOverlay ? 90 : 70,
    };
  } catch (error: any) {
    console.error('OCR PDF Error:', error.message);
    return {
      success: false,
      text: '',
      error: error.message || 'Failed to process PDF',
    };
  }
}
