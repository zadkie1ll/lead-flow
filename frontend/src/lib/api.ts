const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

// FastAPI отдаёт detail либо строкой (HTTPException), либо массивом объектов
// ошибок валидации Pydantic ([{loc, msg, ...}]) при 422 — приводим к строке.
function formatDetail(detail: unknown): string {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    const messages = detail.map(item => {
      const loc = Array.isArray(item?.loc) ? item.loc.filter((p: unknown) => p !== 'body') : []
      const field = loc.join('.')
      const msg = typeof item?.msg === 'string' ? item.msg : 'Некорректное значение'
      return field ? `${field}: ${msg}` : msg
    })
    return messages.join('; ') || 'Ошибка запроса'
  }
  return 'Ошибка запроса'
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('access_token')
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (response.status === 401 && path !== '/auth/login') {
    localStorage.removeItem('access_token')
    window.location.href = '/login'
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    throw new ApiError(response.status, formatDetail(payload?.detail))
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

