process.env.DB_MIGRATION = 'true';

await import('./migrate.js');
