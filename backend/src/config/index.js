import dotenv from 'dotenv';
dotenv.config();

const defaultDialect = process.env.DATABASE_URL?.startsWith('postgres') ? 'postgres' : 'mysql';

export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'househunting',
  url: process.env.DATABASE_URL || '',
  migrationUrl: process.env.DATABASE_MIGRATION_URL || process.env.DATABASE_URL || '',
  dialect: process.env.USE_SQLITE === 'true'
    ? 'sqlite'
    : process.env.DB_DIALECT || defaultDialect,
  ssl: process.env.DB_SSL === 'true' || Boolean(process.env.DATABASE_URL?.includes('sslmode=require')),
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
};

export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d'
};

export const supabaseConfig = {
  url: process.env.SUPABASE_URL || '',
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  bucket: process.env.SUPABASE_STORAGE_BUCKET || 'property-images'
};

export const appConfig = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  whatsappNumber: process.env.WHATSAPP_NUMBER || '254717063522'
};