import express from 'express';
import cors from 'cors';

// Interface types for optional DI injection
import type { IPredialRepository } from '../../domain/repositories/IPredialRepository';
import type { IArbitriosRepository } from '../../domain/repositories/IArbitriosRepository';
import type { IArbitriosPlantillaRepository } from '../../domain/repositories/IArbitriosPlantillaRepository';
import type { IPlantillaPredialRepository } from '../../domain/repositories/IPlantillaPredialRepository';
import type { IPrintJobRepository } from '../../domain/repositories/IPrintJobRepository';
import type { IPdfRenderer } from '../../application/ports/IPdfRenderer';
import type { IPdfStorage } from '../../application/ports/IPdfStorage';

// Infrastructure implementations
import { PredialRepository } from '../../infrastructure/repositories/PredialRepository';
import { ArbitriosRepository } from '../../infrastructure/repositories/ArbitriosRepository';
import { ArbitriosPlantillaRepository } from '../../infrastructure/repositories/ArbitriosPlantillaRepository';
import { PredialPlantillaRepository } from '../../infrastructure/repositories/PredialPlantillaRepository';
import { PrintJobRepository } from '../../infrastructure/repositories/PrintJobRepository';
import { PdfRenderer } from '../../infrastructure/pdf/renderer';
import { registerFonts } from '../../infrastructure/pdf/fonts';
import { InMemoryPdfStorage } from '../../infrastructure/storage/InMemoryPdfStorage';

// Application layer
import { PrintPredialUseCase } from '../../application/use-cases/PrintPredialUseCase';
import { PrintArbitriosUseCase } from '../../application/use-cases/PrintArbitriosUseCase';
import { PrintArbitriosPlantillaUseCase } from '../../application/use-cases/PrintArbitriosPlantillaUseCase';
import { PrintPlantillaPredialUseCase } from '../../application/use-cases/PrintPlantillaPredialUseCase';
import { ProgressEventBus } from '../../application/sse/ProgressEventBus';

// HTTP routes & middleware
import { createAuthRouter } from './routes/auth';
import { createPrintRouter } from './routes/print';
import { errorHandler } from './middleware/error-handler';

/**
 * Dependency overrides for testing.
 * When a dependency is omitted, the real implementation is used.
 */
export interface AppDependencies {
  predialRepo?: IPredialRepository;
  arbitriosRepo?: IArbitriosRepository;
  arbitriosPlantillaRepo?: IArbitriosPlantillaRepository;
  plantillaPredialRepo?: IPlantillaPredialRepository;
  printJobRepo?: IPrintJobRepository;
  pdfRenderer?: IPdfRenderer;
  pdfStorage?: IPdfStorage;
  eventBus?: ProgressEventBus;
}

/**
 * Builds and configures the Express application.
 *
 * Accepts optional dependency overrides for testing.
 * When no overrides are provided, production implementations are used.
 *
 * - Parses JSON request bodies
 * - Enables CORS for the frontend origin
 * - Registers all route handlers under /api
 * - Attaches the global error handler
 * - Registers PDF fonts on startup
 *
 * The app is exported without listening — that is the server.ts responsibility.
 */
export function buildApp(deps: AppDependencies = {}): express.Application {
  console.log('[buildApp] Starting to build app...');
  // ── Create Express app FIRST THING ───────────────────────────────────
  const app = express();
  console.log('[buildApp] Express app created');

  // ABSOLUTE FIRST THING: TEST ENDPOINT
  app.get('/test', (req, res) => {
    console.log('[TEST ENDPOINT] Received request');
    res.json({ message: 'Backend is alive!', time: new Date().toISOString() });
  });

  // Log all incoming requests
  app.use((req, res, next) => {
    console.log(`[REQUEST LOG] ${req.method} ${req.path}`);
    next();
  });
  console.log('[buildApp] Logging middleware added');

  // ── Register fonts (must happen before any PDF rendering) ────────
  console.log('[buildApp] Registering fonts...');
  registerFonts();
  console.log('[buildApp] Fonts registered');

  // ── Instantiate infrastructure (use deps when provided) ──────────
  console.log('[buildApp] Instantiating infrastructure...');
  const predialRepo = deps.predialRepo ?? new PredialRepository();
  const arbitriosRepo = deps.arbitriosRepo ?? new ArbitriosRepository();
  const arbitriosPlantillaRepo =
    deps.arbitriosPlantillaRepo ?? new ArbitriosPlantillaRepository();
  const plantillaPredialRepo =
    deps.plantillaPredialRepo ?? new PredialPlantillaRepository();
  const printJobRepo = deps.printJobRepo ?? new PrintJobRepository();
  const pdfRenderer = deps.pdfRenderer ?? new PdfRenderer();
  const pdfStorage = deps.pdfStorage ?? new InMemoryPdfStorage();
  const eventBus = deps.eventBus ?? new ProgressEventBus();
  console.log('[buildApp] Infrastructure ready');

  // ── Instantiate use cases ────────────────────────────────────────
  console.log('[buildApp] Instantiating use cases...');
  const printPredialUseCase = new PrintPredialUseCase(
    predialRepo,
    printJobRepo,
    eventBus,
    pdfRenderer,
    pdfStorage,
  );

  const printArbitriosUseCase = new PrintArbitriosUseCase(
    arbitriosRepo,
    printJobRepo,
    eventBus,
    pdfRenderer,
    pdfStorage,
  );

  const printArbitriosPlantillaUseCase = new PrintArbitriosPlantillaUseCase(
    arbitriosPlantillaRepo,
    pdfRenderer,
  );

  const printPlantillaPredialUseCase = new PrintPlantillaPredialUseCase(
    plantillaPredialRepo,
    printJobRepo,
    eventBus,
    pdfRenderer,
    pdfStorage,
  );
  console.log('[buildApp] Use cases ready');

  // Remove any overly restrictive Content-Security-Policy header
  app.use((req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; connect-src 'self' http://localhost:3000 http://localhost:3001 ws: wss:; img-src 'self' data:;"
    );
    next();
  });

  const corsOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    process.env.DEV_ALLOWED_ORIGIN,
  ].filter(Boolean) as string[];

  // Global middleware
  app.use(express.json());
  app.use(
    cors({
      origin: corsOrigins,
      credentials: true,
    }),
  );
  console.log('[buildApp] CORS and JSON middleware added');

  // Routes
  console.log('[buildApp] Adding routes...');
  app.use('/api/auth', createAuthRouter());
  app.use('/api/print', createPrintRouter(printPredialUseCase, printArbitriosUseCase, printArbitriosPlantillaUseCase, printPlantillaPredialUseCase, eventBus, pdfStorage));
  console.log('[buildApp] App built successfully!');

  // Catch-all for non-API routes
  app.use((req, res) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; connect-src 'self' http://localhost:3000 http://localhost:3001 ws: wss:; img-src 'self' data:;"
    );
    res.status(404).send(`Cannot GET ${req.path}`);
  });

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
}
