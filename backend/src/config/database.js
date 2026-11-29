import { Sequelize } from 'sequelize';
import { dbConfig } from './index.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const migrationMode = process.env.DB_MIGRATION === 'true';
const activeUrl = migrationMode ? dbConfig.migrationUrl : dbConfig.url;

if (dbConfig.dialect === 'postgres' && !activeUrl) {
  throw new Error(
    migrationMode
      ? 'DATABASE_MIGRATION_URL is required when DB_DIALECT=postgres'
      : 'DATABASE_URL is required when DB_DIALECT=postgres'
  );
}

let sequelize;

if (dbConfig.dialect === 'sqlite' || process.env.USE_SQLITE === 'true') {
  const dbPath = path.join(__dirname, '../../database.sqlite');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: dbConfig.logging,
    define: {
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  });
  console.log('Using SQLite database at:', dbPath);
} else if (activeUrl) {
  const dialectOptions = dbConfig.dialect === 'postgres'
    ? {
        ...(dbConfig.ssl ? { ssl: { require: true, rejectUnauthorized: false } } : {}),
        prepare: false
      }
    : {};

  sequelize = new Sequelize(activeUrl, {
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: dbConfig.pool,
    dialectOptions,
    define: {
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    }
  });
  console.log('Using hosted database at:', new URL(activeUrl).host);
} else {
  sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    {
      host: dbConfig.host,
      port: dbConfig.port,
      dialect: dbConfig.dialect,
      logging: dbConfig.logging,
      pool: dbConfig.pool,
      define: {
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
      }
    }
  );
}

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    return sequelize;
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

export default sequelize;
