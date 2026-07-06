/**
 * Port interface for PDF blob persistence.
 * Implementations can store to disk, memory, or cloud storage.
 */
export interface IPdfStorage {
  /** Persist a PDF buffer associated with a job ID. */
  save(jobId: number, buffer: Buffer): Promise<void>;

  /** Retrieve a previously stored PDF buffer by job ID, or null if missing. */
  get(jobId: number): Promise<Buffer | null>;

  /** Remove a stored PDF (e.g. after successful download or TTL expiry). */
  delete(jobId: number): Promise<void>;
}
