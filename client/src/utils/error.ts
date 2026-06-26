import { AxiosError } from 'axios';

// Lay thong bao loi tu phan hoi backend (neu co)
export const getErrorMessage = (err: unknown, fallback = 'Da co loi xay ra'): string => {
  const axiosErr = err as AxiosError<{ message?: string }>;
  return axiosErr?.response?.data?.message || fallback;
};
