import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
})
export async function request<T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> {
  return (await api.request<T>({ ...config, ...options })).data
}
