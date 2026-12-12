import axios from 'axios';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string; detail?: string; title?: string }>(error)) {
    return (
      error.response?.data?.message ||
      error.response?.data?.detail ||
      error.response?.data?.title ||
      error.message ||
      fallback
    );
  }

  return error instanceof Error ? error.message : fallback;
}

/**
 * Message from an error response that was requested as a Blob (file downloads): the JSON
 * body arrives as a Blob too, so it has to be read before the usual message lookup.
 */
export async function readBlobErrorMessage(error: unknown, fallback: string): Promise<string> {
  if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const body = JSON.parse(await error.response.data.text()) as {
        message?: string;
        detail?: string;
        title?: string;
      };
      return body.message || body.detail || body.title || fallback;
    } catch {
      return fallback;
    }
  }
  return getApiErrorMessage(error, fallback);
}
