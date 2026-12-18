import axios from 'axios';

/** Human-readable message for any API failure, for a toast. */
export function errorMessage(error: unknown): string {
  // looma-service refuses a write outside the person's own folder.
  if (axios.isAxiosError(error) && error.response?.status === 403) {
    return "You can't change that. You can edit your own pages.";
  }
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as { message?: string; error?: string } | undefined;
    return body?.message ?? body?.error ?? error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong';
}
