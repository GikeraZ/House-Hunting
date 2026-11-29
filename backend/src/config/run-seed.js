process.env.DB_MIGRATION = 'true';

await import('./seed.js');
