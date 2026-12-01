export class MockApiError extends Error {
  readonly status: number;
  readonly details: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'MockApiError';
    this.status = status;
    this.details = details;
  }
}

export function mockError(status: number, message: string, details?: unknown): never {
  throw new MockApiError(status, message, details);
}