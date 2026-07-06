import type { IPdfStorage } from '../../application/ports/IPdfStorage';

/**
 * In-memory PDF storage.
 *
 * Stores PDF buffers in a Map keyed by job ID.
 * Useful for development and testing; should be replaced with
 * a disk-based or cloud-based implementation in Phase 4.
 *
 * WARNING: Buffers are lost on process restart and consume RAM.
 * Not suitable for large-scale production without a TTL eviction layer.
 */
export class InMemoryPdfStorage implements IPdfStorage {
  private readonly store = new Map<number, Buffer>();

  async save(jobId: number, buffer: Buffer): Promise<void> {
    this.store.set(jobId, buffer);
  }

  async get(jobId: number): Promise<Buffer | null> {
    return this.store.get(jobId) ?? null;
  }

  async delete(jobId: number): Promise<void> {
    this.store.delete(jobId);
  }
}
