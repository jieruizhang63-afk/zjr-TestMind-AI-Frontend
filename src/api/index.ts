import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosError } from 'axios'
import { ElMessage } from 'element-plus'

const instance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - add auth token
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Lazy import to avoid circular dependency
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - handle errors
instance.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<{ detail?: string; message?: string; errors?: Array<{ message: string }> }>) => {
    const status = error.response?.status
    const data = error.response?.data

    if (status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      ElMessage.error('登录已过期，请重新登录')
      window.location.hash = '#/login'
      return Promise.reject(error)
    }

    if (status === 422 && data?.errors) {
      const errorMsg = data.errors.map((e) => e.message).join('；')
      ElMessage.error(`参数校验失败：${errorMsg}`)
      return Promise.reject(error)
    }

    if (status === 400) {
      ElMessage.error(data?.detail || data?.message || '请求参数错误')
      return Promise.reject(error)
    }

    if (status === 404) {
      ElMessage.error(data?.detail || '资源不存在')
      return Promise.reject(error)
    }

    if (status && status >= 500) {
      ElMessage.error('服务器内部错误，请稍后重试')
      return Promise.reject(error)
    }

    ElMessage.error(data?.detail || data?.message || '请求失败')
    return Promise.reject(error)
  }
)

export default instance
