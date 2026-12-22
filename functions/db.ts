import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export default sql;

export async function initDatabase() {
  await sql`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      project_type VARCHAR(100) NOT NULL,
      message TEXT NOT NULL,
      ip_address VARCHAR(45),
      user_agent TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'read', 'archived'))
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_contact_created_at
    ON contact_submissions (created_at DESC)
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_contact_status
    ON contact_submissions (status)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      price VARCHAR(100) NOT NULL,
      badge VARCHAR(50),
      colors TEXT[],
      image TEXT,
      images TEXT[],
      sizes TEXT[],
      rating NUMERIC(2,1) DEFAULT 5.0,
      reviews INT DEFAULT 0,
      description TEXT,
      in_stock BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `;

  await sql`
    ALTER TABLE products ADD COLUMN IF NOT EXISTS images TEXT[]
  `;

  await sql`
    ALTER TABLE products ADD COLUMN IF NOT EXISTS sizes TEXT[]
  `;

  await sql`
    ALTER TABLE products ADD COLUMN IF NOT EXISTS price_on_whatsapp BOOLEAN DEFAULT FALSE
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_products_category
    ON products (category)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS company (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      tagline VARCHAR(255),
      logo_url TEXT,
      phone VARCHAR(100),
      email VARCHAR(255),
      address TEXT,
      description TEXT,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'user',
      full_name VARCHAR(255),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      is_verified BOOLEAN DEFAULT FALSE
    )
  `;

  await sql`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE
  `;

  // Google Sign-In users have no password, so relax the NOT NULL constraint.
  await sql`
    ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL
  `;

  await sql`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255)
  `;

  await sql`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS sessions (
      id SERIAL PRIMARY KEY,
      token VARCHAR(255) UNIQUE NOT NULL,
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      expires_at TIMESTAMP WITH TIME ZONE NOT NULL
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_sessions_token
    ON sessions (token)
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_sessions_expires
    ON sessions (expires_at)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS email_otps (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      otp_code VARCHAR(255) NOT NULL,
      attempts INT DEFAULT 0,
      expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `;

  await sql`
    ALTER TABLE email_otps ADD COLUMN IF NOT EXISTS attempts INT DEFAULT 0
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_email_otps_email
    ON email_otps (LOWER(email))
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_email_otps_expires
    ON email_otps (expires_at)
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_users_username
    ON users (LOWER(username))
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_users_email
    ON users (LOWER(email))
  `;
}
