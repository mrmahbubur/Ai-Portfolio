import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';
import { buildSqlConnectionUrl, resolvePgSslOption, serverConfig } from '../server/config.ts';

// Add global connection pool caching to persist across hot-reloads
declare global {
  var _postgresPool: Pool | undefined;
}

// Function to create or retrieve the connection pool.
export const createPool = () => {
  if (!global._postgresPool) {
    const connectionString = serverConfig.databaseUrl
      ? buildSqlConnectionUrl(serverConfig.databaseUrl)
      : '';
    const sslConfig = resolvePgSslOption(connectionString);

    global._postgresPool = connectionString
      ? new Pool({
          connectionString,
          ssl: sslConfig,
          max: 10,
          connectionTimeoutMillis: 15000,
        })
      : new Pool({
          host: serverConfig.sqlHost,
          port: serverConfig.sqlPort,
          user: serverConfig.sqlUser,
          password: serverConfig.sqlPassword,
          database: serverConfig.sqlDbName,
          ssl: sslConfig,
          max: 10,
          connectionTimeoutMillis: 15000,
        });

    // Prevent unhandled pool-level errors from crashing the application
    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

// Create or retrieve the pool instance.
const pool = createPool();

// Initialize Drizzle with the pool and schema.
export const db = drizzle(pool, { schema });
