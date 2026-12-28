import pg from "pg";

export function postgresConfig(connectionString: string): pg.PoolConfig {
  const needsSsl =
    /render\.com/i.test(connectionString) || /sslmode=require/i.test(connectionString);
  return {
    connectionString,
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    max: 5,
  };
}
