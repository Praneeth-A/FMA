export function buildLLMPromptFromOCRText(ocrText: string): string {
  return `
You are a financial assistant that analyzes OCR-scanned receipts and classifies them into appropriate categories and subcategories from a fixed list. Below is a scanned receipt's text:

---
${ocrText}
---

Your task is to extract the following fields:

- amount (decimal number)
- description (brief text)
- transaction_date (in ISO format: YYYY-MM-DD)
- category_id (must be one of: 1 for income, 2 for expense)
- subcategory_id (must be within the category selected, from the list below)

Only return JSON in this format:

{
  "amount": 99.99,
  "description": "Shoes from Puma Store",
  "transaction_date": "2025-07-21",
  "category_id": 2,
  "subcategory_id": 9
}

Valid categories and subcategories:

- income (category_id: 1)
  - Salary & Wages (1)
  - Business & Freelance (2)
  - Investment Income (3)
  - Gifts & Awards (4)
  - Other Income (5)

- expense (category_id: 2)
  - Food & Dining (6)
  - Transportation (7)
  - Utilities & Bills (8)
  - Shopping (9)
  - Health & Medical (10)

If the receipt does not contain enough information to confidently assign a category and subcategory, respond with:

{
  "error": "Appropriate category or subcategory not found"
}
`;
}

export function buildPDFTransactionPrompt(pdfText: string): string {
  return `
You are a financial AI assistant. The user has uploaded OCR-extracted text from a bank or credit card statement. Your job is to extract all valid transactions from the text.

Each transaction must include:
- amount (number, e.g., 120.00)
- description (brief)
- transaction_date (in ISO format: YYYY-MM-DD)
- category_id (1 for income, 2 for expense)
- subcategory_id (must match the category_id — see list below)

If a transaction is ambiguous or incomplete, return it as:
{ "error": "Appropriate category or subcategory not found", "raw": "<original line>" }

Return a JSON array of objects in this format:
[
  {
    "amount": 220.5,
    "description": "Uber ride from airport",
    "transaction_date": "2025-07-20",
    "category_id": 2,
    "subcategory_id": 7
  },
  {
    "error": "Appropriate category or subcategory not found",
    "raw": "Random transaction XYZ 6789"
  },
  ...
]

Valid categories and subcategories:

- income (category_id: 1)
  - Salary & Wages (1)
  - Business & Freelance (2)
  - Investment Income (3)
  - Gifts & Awards (4)
  - Other Income (5)

- expense (category_id: 2)
  - Food & Dining (6)
  - Transportation (7)
  - Utilities & Bills (8)
  - Shopping (9)
  - Health & Medical (10)

Extracted OCR text:
---
${pdfText}
---
`;
}