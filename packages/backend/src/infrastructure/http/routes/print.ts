import { Router } from 'express';
import type { Response } from 'express';
import type { PrintPredialUseCase, PrintArbitriosUseCase, PrintArbitriosPlantillaUseCase, PrintPlantillaPredialUseCase } from '../../../application/use-cases';
import type { ProgressEventBus, ProgressEvent } from '../../../application/sse';
import type { IPdfStorage } from '../../../application/ports';
import { authMiddleware } from '../middleware/auth';
import { AppError } from '../middleware/error-handler';

/**
 * Creates and returns an Express Router for print-related endpoints.
 *
 * POST /api/print/predial              — start a Predial print job
 * POST /api/print/arbitrios            — start an Arbitrios print job
 * POST /api/print/plantilla-predial    — start a Plantilla Predial print job
 * POST /api/print/arbitrios-plantilla  — generate Arbitrios plantilla PDF directly
 * GET  /api/print/progress/:jobId      — SSE stream of job progress
 * GET  /api/print/download/:jobId      — download the generated PDF
 */
export function createPrintRouter(
  printPredialUseCase: PrintPredialUseCase,
  printArbitriosUseCase: PrintArbitriosUseCase,
  printArbitriosPlantillaUseCase: PrintArbitriosPlantillaUseCase,
  printPlantillaPredialUseCase: PrintPlantillaPredialUseCase,
  eventBus: ProgressEventBus,
  pdfStorage: IPdfStorage,
): Router {
  const router = Router();

  // ── POST /api/print/predial ──────────────────────────────────────

  router.post('/predial', authMiddleware, async (req, res, next) => {
    try {
      const { desde, hasta } = req.body as { desde?: number; hasta?: number };
      const userId = req.userId!;

      if (desde === undefined || hasta === undefined) {
        return next(new AppError(400, 'desde and hasta are required'));
      }
      if (!Number.isInteger(desde) || !Number.isInteger(hasta)) {
        return next(new AppError(400, 'desde and hasta must be integers'));
      }
      if (desde > hasta) {
        return next(new AppError(400, 'desde must be less than or equal to hasta'));
      }

      const result = await printPredialUseCase.execute(userId, desde, hasta);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  // ── POST /api/print/arbitrios ────────────────────────────────────

  router.post('/arbitrios', authMiddleware, async (req, res, next) => {
    try {
      const { desde, hasta } = req.body as { desde?: number; hasta?: number };
      const userId = req.userId!;

      if (desde === undefined || hasta === undefined) {
        return next(new AppError(400, 'desde and hasta are required'));
      }
      if (!Number.isInteger(desde) || !Number.isInteger(hasta)) {
        return next(new AppError(400, 'desde and hasta must be integers'));
      }
      if (desde > hasta) {
        return next(new AppError(400, 'desde must be less than or equal to hasta'));
      }

      const result = await printArbitriosUseCase.execute(userId, desde, hasta);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  // ── POST /api/print/arbitrios-plantilla ──────────────────────────

  router.post(
    '/arbitrios-plantilla',
    authMiddleware,
    async (req, res, next) => {
      console.log('[ArbitriosRoute] Received POST /arbitrios-plantilla');
      console.log('[ArbitriosRoute] req.body:', req.body);

      try {
        const { desde, hasta, anio } = req.body as {
          desde?: number;
          hasta?: number;
          anio?: string;
        };

        if (desde === undefined || hasta === undefined || anio === undefined) {
          console.log('[ArbitriosRoute] Missing required fields');
          return next(new AppError(400, 'desde, hasta, and anio are required'));
        }
        if (!Number.isInteger(desde) || !Number.isInteger(hasta)) {
          console.log('[ArbitriosRoute] Invalid number fields');
          return next(new AppError(400, 'desde and hasta must be integers'));
        }
        if (typeof anio !== 'string' || anio.trim().length === 0) {
          console.log('[ArbitriosRoute] Invalid anio field');
          return next(new AppError(400, 'anio must be a non-empty string'));
        }
        if (desde > hasta) {
          console.log('[ArbitriosRoute] desde > hasta');
          return next(new AppError(400, 'desde must be less than or equal to hasta'));
        }

        // Map anio: the body sends the fiscal year (e.g. "2026") but the SP
        // stores data for the PREVIOUS year (e.g. "2025")
        const anioSp = String(parseInt(anio, 10) - 1);
        console.log('[ArbitriosRoute] Mapped anio:', anio, '-> SP anio:', anioSp);

        // 1. Fetch data from SP (same pattern as predial-plantilla)
        console.log('[ArbitriosRoute] Fetching data from SP...');
        const rows = await printArbitriosPlantillaUseCase['arbitriosRepo'].findRange(anioSp, desde, hasta);
        console.log('[ArbitriosRoute] SP returned', rows.length, 'rows');
        if (rows.length === 0) {
          console.log('[ArbitriosRoute] No data found');
          return next(new AppError(404, 'No se encontraron registros para el rango indicado'));
        }

        // Use the original anio for display (title, table cell) even though SP uses previous year
        for (const row of rows) {
          row.anio = anio;
        }

        // 2. Generate PDF directly
        console.log('[ArbitriosRoute] Generating PDF...');
        const pdfBuffer = await printArbitriosPlantillaUseCase['pdfRenderer'].renderArbitriosPlantillaRange(rows);
        console.log('[ArbitriosRoute] PDF generated, size:', pdfBuffer.length, 'bytes');

        // 3. Send PDF as response
        console.log('[ArbitriosRoute] Sending PDF response...');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          `inline; filename="arbitrios-${anio}-${desde}-${hasta}.pdf"`,
        );
        res.send(pdfBuffer);
      } catch (err) {
        console.error('[ArbitriosRoute] Error:', err);
        if (err instanceof Error) console.error('[ArbitriosRoute] Stack:', err.stack);
        next(err);
      }
    },
  );

  // ── POST /api/print/plantilla-predial ────────────────────────────

  router.post(
    '/plantilla-predial',
    authMiddleware,
    async (req, res, next) => {
      console.log('[PrintRoute] Received POST /plantilla-predial request');
      console.log('[PrintRoute] req.body:', req.body);

      try {
        const { desde, hasta, anio } = req.body as {
          desde?: number;
          hasta?: number;
          anio?: string;
        };

        if (desde === undefined || hasta === undefined || anio === undefined) {
          console.log('[PrintRoute] Missing required fields');
          return next(
            new AppError(400, 'desde, hasta, and anio are required'),
          );
        }
        if (!Number.isInteger(desde) || !Number.isInteger(hasta)) {
          console.log('[PrintRoute] Invalid number fields');
          return next(new AppError(400, 'desde and hasta must be integers'));
        }
        if (typeof anio !== 'string' || anio.trim().length === 0) {
          console.log('[PrintRoute] Invalid anio field');
          return next(new AppError(400, 'anio must be a non-empty string'));
        }
        if (desde > hasta) {
          console.log('[PrintRoute] desde > hasta');
          return next(
            new AppError(400, 'desde must be less than or equal to hasta'),
          );
        }

        // 1. Fetch data from SP
        console.log('[PrintRoute] Fetching data from SP...');
        const rows = await printPlantillaPredialUseCase['plantillaRepo'].findRange(anio, desde, hasta);
        console.log('[PrintRoute] SP returned', rows.length, 'rows');

        // 2. Generate PDF directly
        console.log('[PrintRoute] Generating PDF...');
        const pdfBuffer = await printPlantillaPredialUseCase['pdfRenderer'].renderPlantillaPredialRange(rows);
        console.log('[PrintRoute] PDF generated, size:', pdfBuffer.length, 'bytes');

        // 3. Send PDF as response (inline for printing)
        console.log('[PrintRoute] Sending PDF response...');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          `inline; filename="plantilla-predial-${anio}-${desde}-${hasta}.pdf"`,
        );
        res.send(pdfBuffer);
      } catch (err) {
        console.error('[PrintRoute] Error in route:', err);
        if (err instanceof Error) console.error('[PrintRoute] Stack:', err.stack);
        next(err);
      }
    },
  );

  // ── GET /api/print/progress/:jobId (SSE) ─────────────────────────

  router.get('/progress/:jobId', authMiddleware, (req, res) => {
    const jobId = req.params.jobId as string;

    // SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });

    // Send an initial connection event
    res.write(`data: ${JSON.stringify({ estado: 'CONNECTED' })}\n\n`);

    // Subscribe to progress events for this job
    const unsubscribe = eventBus.subscribe(jobId, (event: ProgressEvent) => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);

      // Close the stream on terminal states
      if (event.estado === 'COMPLETED' || event.estado === 'FAILED') {
        res.end();
        unsubscribe();
      }
    });

    // Clean up on client disconnect
    req.on('close', () => {
      unsubscribe();
    });
  });

  // ── GET /api/print/download/:jobId ────────────────────────────────

  router.get('/download/:jobId', authMiddleware, async (req, res, next) => {
    try {
      const jobId = parseInt(req.params.jobId as string, 10);

      if (Number.isNaN(jobId)) {
        return next(new AppError(400, 'Invalid job ID'));
      }

      const buffer = await pdfStorage.get(jobId);

      if (!buffer) {
        return next(new AppError(404, 'PDF not found for this job'));
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="print-job-${jobId}.pdf"`,
      );
      res.send(buffer);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
