import 'pg';
import 'pg-hstore';

const protocolOf = (value) => {
  if (!value) return 'missing';
  const match = value.match(/^([a-z][a-z0-9+.-]*):\/\//i);
  return match ? match[1].toLowerCase() : 'invalid';
};

const portOf = (value) => {
  if (!value) return 'missing';
  try {
    return new URL(value).port || '(default)';
  } catch {
    return 'invalid';
  }
};

const sanitize = (message) => String(message).replace(/:\/\/[^:\/@]+:[^@/]+@/g, '://***:***@');

const diagnostic = () => ({
  ok: true,
  databaseUrlProtocol: protocolOf(process.env.DATABASE_URL),
  databaseUrlPort: portOf(process.env.DATABASE_URL),
  databaseMigrationUrlProtocol: protocolOf(process.env.DATABASE_MIGRATION_URL),
  databaseMigrationUrlPort: portOf(process.env.DATABASE_MIGRATION_URL),
  dbDialect: process.env.DB_DIALECT || 'unset',
  dbSsl: process.env.DB_SSL || 'unset',
  frontendUrlSet: Boolean(process.env.FRONTEND_URL),
  supabaseUrlSet: Boolean(process.env.SUPABASE_URL),
  supabaseServiceRoleKeySet: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
});

let appPromise;

export default async function handler(req, res) {
  const path = (req.url || '').split('?')[0];

  if (path === '/api/status') {
    return res.status(200).json(diagnostic());
  }

  try {
    if (!appPromise) {
      appPromise = import('../backend/src/app.js');
    }

    const { default: app } = await appPromise;
    return app(req, res);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'API bootstrap failed',
      error: sanitize(error.message),
      diagnostic: diagnostic()
    });
  }
}
