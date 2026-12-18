import axios, { type AxiosRequestConfig } from 'axios';

import { refreshSession } from './auth';

/**
 * Talks to looma-service's Management API directly, on a sibling host. The session is two
 * HttpOnly cookies, so every call sends credentials and looma-service allows this origin with
 * credentials (CORS_ALLOWED_ORIGINS there). When the short-lived access cookie runs out, the
 * long-lived refresh cookie is traded for a new pair and the call is repeated once; only when
 * that fails is the person sent to sign in again.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_GATEWAY_HOST,
  withCredentials: true,
  headers: { 'content-type': 'application/json' },
});

apiClient.interceptors.response.use(undefined, async (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401 && error.config) {
    const retried = (error.config as { _retried?: boolean })._retried;
    if (!retried && (await refreshSession())) {
      (error.config as { _retried?: boolean })._retried = true;
      return apiClient.request(error.config);
    }
    if (window.location.pathname !== '/login') {
      const next = window.location.pathname + window.location.search;
      window.location.replace(`/login?next=${encodeURIComponent(next)}&expired=1`);
    }
  }
  throw error;
});

export function get<T>(url: string, config: AxiosRequestConfig = {}) {
  return apiClient.request<T>({ url, method: 'get', ...config });
}

export function post<T>(url: string, data: unknown = {}, config: AxiosRequestConfig = {}) {
  return apiClient.request<T>({ url, method: 'post', data, ...config });
}

export function patch<T>(url: string, data: unknown = {}, config: AxiosRequestConfig = {}) {
  return apiClient.request<T>({ url, method: 'patch', data, ...config });
}

export function del<T>(url: string, config: AxiosRequestConfig = {}) {
  return apiClient.request<T>({ url, method: 'delete', ...config });
}

export function put<T>(url: string, data: unknown = {}, config: AxiosRequestConfig = {}) {
  return apiClient.request<T>({ url, method: 'put', data, ...config });
}
