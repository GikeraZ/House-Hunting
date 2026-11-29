import { connectDB } from './config/database.js';
import { appConfig } from './config/index.js';
import app from './app.js';

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(appConfig.port, '0.0.0.0', () => {
      const address = server.address();
      console.log('Server address:', address);
      console.log(`
╔══════════════════════════════════════════════════════════════╗
║  HouseHunting API Server                                    ║
║  Running on port ${appConfig.port}                                      ║
║  Environment: ${appConfig.nodeEnv}                                   ║
║  Frontend URL: ${appConfig.frontendUrl}                         ║
╚═══════════════════════════════════════════════════════════════╝
      `);
    });

    server.on('error', (err) => {
      console.error('Server error:', err);
    });

    server.on('listening', () => {
      console.log('Server listening event fired');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
