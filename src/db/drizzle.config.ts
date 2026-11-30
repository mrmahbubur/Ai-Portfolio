import { defineConfig } from "drizzle-kit";
import { serverConfig } from "../server/config.ts";
import { resolveDrizzleDbCredentials } from "./connectionConfig.ts";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle", // Output directory for migrations.
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: resolveDrizzleDbCredentials(serverConfig),
  verbose: true, // Enable verbose output.
});
