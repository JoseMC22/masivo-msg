/**
 * Run the PrintJob migration against the Municipalidad database.
 * Usage: node run-migration.js
 */
require('dotenv').config({ path: require('path').join(__dirname, 'packages/backend/.env') });
const sql = require('mssql');

const config = {
  server: process.env.DB_SERVER,
  port: parseInt(process.env.DB_PORT || '1433', 10),
  database: process.env.DB_DATABASE,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: true,
  },
};

const migration = `
-- Migration 001: Create PrintJob and PrintJobItem tables
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PrintJob]') AND type in (N'U'))
BEGIN
  CREATE TABLE PrintJob (
    Id INT IDENTITY PRIMARY KEY,
    UserId INT NOT NULL,
    TipoImpuesto VARCHAR(20) NOT NULL,
    Desde INT NOT NULL,
    Hasta INT NOT NULL,
    Cantidad INT NOT NULL DEFAULT 0,
    Errores INT NOT NULL DEFAULT 0,
    Estado VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    CompletedAt DATETIME2 NULL
  );

  CREATE TABLE PrintJobItem (
    Id INT IDENTITY PRIMARY KEY,
    PrintJobId INT NOT NULL FOREIGN KEY REFERENCES PrintJob(Id),
    CodigoContribuyente INT NOT NULL,
    Estado VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    PrintedAt DATETIME2 NULL,
    ErrorMessage NVARCHAR(500) NULL
  );

  CREATE INDEX IX_PrintJob_UserId ON PrintJob(UserId);
  CREATE INDEX IX_PrintJob_TipoImpuesto ON PrintJob(TipoImpuesto);
  CREATE INDEX IX_PrintJobItem_PrintJobId ON PrintJobItem(PrintJobId);

  PRINT 'Migration 001 applied successfully.';
END
ELSE
BEGIN
  PRINT 'Tables already exist — skipping migration.';
END
`;

async function run() {
  try {
    console.log(`Connecting to ${config.server}/${config.database}...`);
    const pool = await sql.connect(config);
    console.log('Connected. Running migration...');
    await pool.request().query(migration);
    console.log('Migration completed.');
    await pool.close();
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

run();
