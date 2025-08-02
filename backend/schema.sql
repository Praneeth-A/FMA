-- USERS: Authentication and user profile
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(128) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- MAIN CATEGORIES: 'income' or 'expense'
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(16) UNIQUE NOT NULL CHECK (name IN ('income', 'expense'))
);

-- SUBCATEGORIES: Each belongs to main category (income/expense)
CREATE TABLE IF NOT EXISTS subcategories (
    id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name VARCHAR(64) NOT NULL,
    color VARCHAR(7) NOT NULL, -- Hex color code for front-end
    UNIQUE(category_id, name) -- Prevent duplicates within main category
);

-- TRANSACTIONS: Unified for both types, linked to subcategory and user
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    subcategory_id INTEGER NOT NULL REFERENCES subcategories(id) ON DELETE RESTRICT,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    description TEXT,
    transaction_date DATE NOT NULL,
    receipt_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- RECEIPTS: OCR and uploaded files linked to a transaction
CREATE TABLE IF NOT EXISTS receipts (
    id SERIAL PRIMARY KEY,
    transaction_id INTEGER NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    original_filename VARCHAR(255),
    ocr_text TEXT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PDF IMPORT HISTORY (bank/CC statements etc)
CREATE TABLE IF NOT EXISTS imported_statement_pdfs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_filename VARCHAR(255) NOT NULL,
    imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INDIVIDUAL TRANSACTIONS EXTRACTED FROM IMPORTED PDFS (linked to user AND pdf)
CREATE TABLE IF NOT EXISTS pdf_transactions (
    id SERIAL PRIMARY KEY,
    statement_pdf_id INTEGER NOT NULL REFERENCES imported_statement_pdfs(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    subcategory_id INTEGER NOT NULL REFERENCES subcategories(id) ON DELETE RESTRICT,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    description TEXT,
    transaction_date DATE NOT NULL
);

-- PRELOAD STATIC MAIN CATEGORIES (if not exists)
INSERT INTO categories (name) VALUES
    ('income'),
    ('expense')
ON CONFLICT DO NOTHING;

-- PRELOAD SUBCATEGORIES FOR INCOME
INSERT INTO subcategories (category_id, name, color) VALUES
    ((SELECT id FROM categories WHERE name='income'), 'Salary & Wages', '#4257f5'),
    ((SELECT id FROM categories WHERE name='income'), 'Business & Freelance', '#2ecc71'),
    ((SELECT id FROM categories WHERE name='income'), 'Investment Income', '#f4d03f'),
    ((SELECT id FROM categories WHERE name='income'), 'Gifts & Awards', '#e17055'),
    ((SELECT id FROM categories WHERE name='income'), 'Other Income', '#636e72')
ON CONFLICT DO NOTHING;

-- PRELOAD SUBCATEGORIES FOR EXPENSES
INSERT INTO subcategories (category_id, name, color) VALUES
    ((SELECT id FROM categories WHERE name='expense'), 'Food & Dining', '#FF6B6B'),
    ((SELECT id FROM categories WHERE name='expense'), 'Transportation', '#4ECDC4'),
    ((SELECT id FROM categories WHERE name='expense'), 'Utilities & Bills', '#FFD93D'),
    ((SELECT id FROM categories WHERE name='expense'), 'Shopping', '#1A535C'),
    ((SELECT id FROM categories WHERE name='expense'), 'Health & Medical', '#6B47DC')
ON CONFLICT DO NOTHING;
