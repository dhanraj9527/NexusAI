
const API_BASE_URL = 'https://nexusai-4qn8.onrender.com'

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface RegisterResponse {
  message: string
  user: {
    id: string
    name: string
    email: string
    created_at: string
  }
}

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
    }),
  })

  if (!response.ok) {
    throw new Error('Login failed. Please check your credentials.')
  }

  const data: LoginResponse = await response.json()

  localStorage.setItem('access_token', data.access_token)

  return data
}

export function getAccessToken(): string | null {
  return localStorage.getItem('access_token')
}

export function logout(): void {
  localStorage.removeItem('access_token')
}

// Called when an authenticated API returns 401 Unauthorized
export function handleUnauthorized(): void {
  localStorage.removeItem('access_token')

  window.dispatchEvent(new Event('auth:unauthorized'))
}


export async function register(
  name: string,
  email: string,
  password: string
): Promise<RegisterResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      email,
      password,
    }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.detail || 'Registration failed. Please try again.'
    )
  }

  return data as RegisterResponse
}