import axios from 'axios';

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    // no response at all means the server is off or the url is wrong
    if (!error.response) {
      return 'Could not reach the server. Is it running?';
    }
    return error.response.data?.message ?? `Request failed (${error.response.status})`;
  }
  return 'Something went wrong';
};
