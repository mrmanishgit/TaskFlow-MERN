import axios from 'axios'
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 15000 })
api.interceptors.request.use(config => {
  try {
    const session = JSON.parse(sessionStorage.getItem('taskflow') || 'null')
    if (session?.token) config.headers.Authorization = `Bearer ${session.token}`
  } catch { /* ignore invalid stored session */ }
  return config
})
api.interceptors.response.use(
  response => response,
  error => {
    const headers = error.config?.headers
    const authorization = headers?.get?.('Authorization') || headers?.Authorization
    if (error.response?.status === 401 && authorization && typeof window !== 'undefined') {
      sessionStorage.removeItem('taskflow')
      window.dispatchEvent(new Event('taskflow:session-expired'))
    }
    return Promise.reject(error)
  }
)
export default api
