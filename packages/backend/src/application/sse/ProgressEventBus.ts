import { EventEmitter } from 'events';

/** Payload for a single progress event emitted during a print job. */
export interface ProgressEvent {
  codigo?: number;
  estado: string;
  cantidad?: number;
  errores?: number;
}

/**
 * EventEmitter-based SSE event bus with per-job channels.
 *
 * - `subscribe(jobId)`: registers a listener that receives `ProgressEvent` payloads.
 * - `emit(jobId, event)`: pushes an event to all listeners on that channel.
 * - `unsubscribe(jobId)`: removes all listeners for a channel (cleanup after job ends).
 *
 * The EventEmitter is used server-side only; the Express route layer
 * bridges these events to HTTP SSE responses via `Response.write()`.
 */
export class ProgressEventBus {
  private readonly emitter = new EventEmitter();
  /** Increase default listener limit to avoid warnings with many concurrent jobs. */
  private readonly maxListeners = 50;

  constructor() {
    this.emitter.setMaxListeners(this.maxListeners);
  }

  /**
   * Subscribe to progress events for a given job.
   * Returns an unsubscribe function for convenient cleanup.
   */
  subscribe(
    jobId: string,
    listener: (event: ProgressEvent) => void,
  ): () => void {
    this.emitter.on(jobId, listener);
    return () => {
      this.emitter.off(jobId, listener);
    };
  }

  /**
   * Emit a progress event to all subscribers of the given job channel.
   */
  emit(jobId: string, event: ProgressEvent): void {
    this.emitter.emit(jobId, event);
  }

  /**
   * Remove all listeners for a job channel.
   * Should be called after the job completes, fails, or the client disconnects.
   */
  unsubscribe(jobId: string): void {
    this.emitter.removeAllListeners(jobId);
  }
}
