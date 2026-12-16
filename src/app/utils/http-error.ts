import { HttpErrorResponse } from '@angular/common/http';

interface ValidationFieldError {
  field?: string;
  message?: string;
}

interface ProblemDetailError {
  detail?: string;
  message?: string;
}

export function extractApiError(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    const body: unknown = err.error;

    if (Array.isArray(body) && body.length > 0) {
      const messages = body
        .map((item) => (item as ValidationFieldError)?.message)
        .filter((msg): msg is string => Boolean(msg));
      if (messages.length > 0) {
        return messages.join(' · ');
      }
    }

    if (body && typeof body === 'object') {
      const problem = body as ProblemDetailError;
      if (problem.detail) return problem.detail;
      if (problem.message) return problem.message;
    }
  }

  return fallback;
}
