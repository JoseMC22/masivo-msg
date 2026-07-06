-- Migration 001: Create PrintJob and PrintJobItem tables
-- Date: 2026-06-30

CREATE TABLE PrintJob (
  Id INT IDENTITY PRIMARY KEY,
  UserId INT NOT NULL,
  TipoImpuesto VARCHAR(20) NOT NULL,  -- 'PREDIAL' | 'ARBITRIOS'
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
