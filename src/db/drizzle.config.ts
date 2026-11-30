import { defineConfig } from "drizzle-kit";
import { buildSqlConnectionUrl, resolvePgSslOption, serverConfig } from "../server/config.ts";

const hasConnectionString = Boolean(serverConfig.databaseUrl);
const sqlHost = serverConfig.sqlHost;
const sqlDbName = serverConfig.sqlDbName;
const user = serverConfig.sqlAdminUser || serverConfig.sqlUser;
const password = serverConfig.sqlAdminPassword || serverConfig.sqlPassword;

if (!hasConnectionString) {
  if (!sqlHost) {
    throw new Error("DATABASE_URL or SQL_HOST must be set in environment variables.");
  }
  if (!sqlDbName) {
    throw new Error("SQL_DB_NAME must be set in environment variables.");
  }
  if (!user) {
    throw new Error("SQL_ADMIN_USER or SQL_USER must be set in environment variables.");
  }
  if (!password) {
    throw new Error("SQL_ADMIN_PASSWORD or SQL_PASSWORD must be set in environment variables.");
  }
}

const drizzleSsl = resolvePgSslOption(serverConfig.databaseUrl) ?? false;

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle", // Output directory for migrations.
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: hasConnectionString
    ? {
        url: buildSqlConnectionUrl(serverConfig.databaseUrl),
      }
    : {
        host: sqlHost,
        port: serverConfig.sqlPort,
        user,
        password,
        database: sqlDbName,
        ssl: drizzleSsl,
      },
  verbose: true, // Enable verbose output.
});
