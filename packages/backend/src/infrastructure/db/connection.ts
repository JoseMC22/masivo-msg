import sql from 'mssql';

let pool: sql.ConnectionPool | null = null;

function getConfig(): sql.config {
  return {
    server: process.env.DB_SERVER || 'localhost',
    port: parseInt(process.env.DB_PORT || '1433', 10),
    database: process.env.DB_DATABASE || 'masivo_msg',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: true,
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  };
}

/**
 * Returns a cached singleton ConnectionPool for SQL Server.
 * Creates the pool on first call and reuses it thereafter.
 */
export async function getPool(): Promise<sql.ConnectionPool> {
  if (pool) {
    return pool;
  }

  pool = await sql.connect(getConfig());
  return pool;
}

/**
 * Closes the connection pool (useful for graceful shutdown).
 */
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.close();
    pool = null;
  }
}
