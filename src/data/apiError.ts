// Failed API call. status is null when no answer was received (network).
export class ApiError extends Error {
  readonly status: number | null;
  readonly retryAfter: string | null;

  constructor(message: string, response?: Response) {
    super(message);
    this.status = response?.status ?? null;
    this.retryAfter = response?.headers.get('Retry-After') ?? null;
  }
}

export const errorStatus = (error: unknown): number | null =>
  (error instanceof ApiError ? error.status : null);

export function rateLimitMessage(retryAfter: string | null): string {
  const seconds = Number(retryAfter);
  const delay = seconds > 0 ? `${Math.ceil(seconds)} s` : 'une minute';
  return `Trop de tentatives. Réessayez dans ${delay}.`;
}

type SdkResult = { error?: unknown; response?: Response };

export const assertOk = ({ error, response }: SdkResult, message: string): void => {
  if (error !== undefined || !response?.ok) throw new ApiError(message, response);
};
