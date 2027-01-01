
const API_BASE_URL = 'https://nexusai-4qn8.onrender.com'

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface RegisterResponse {
  message: string;
  user: {
    id: string;
    name: string;
    email: string;
    created_at: string;
  };
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  if (!response.ok) {
    throw new Error("Login failed. Please check your credentials.");
  }

  const data: LoginResponse = await response.json();

  localStorage.setItem("access_token", data.access_token);

  return data;
}

export function getAccessToken(): string | null {
  return localStorage.getItem("access_token");
}

export function logout(): void {
  localStorage.removeItem("access_token");
}

// Called when an authenticated API returns 401 Unauthorized
export function handleUnauthorized(): void {
  localStorage.removeItem("access_token");

  window.dispatchEvent(new Event("auth:unauthorized"));
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<RegisterResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
      email,
      password,
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.detail || "Registration failed. Please try again.");
  }

  return data as RegisterResponse;
}

export async function getCurrentUser(): Promise<UserProfile> {
  const token = getAccessToken();

  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      handleUnauthorized();
    }

    throw new Error("Unable to fetch user profile");
  }

  const data = await response.json();

  return data.user;
}

export function getTokenExpiry(): number | null {
  const token = getAccessToken();

  if (!token) {
    return null;
  }

  try {
    const payload = token.split(".")[1];

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decodedPayload = JSON.parse(atob(base64));

    if (typeof decodedPayload.exp !== "number") {
      return null;
    }

    // JWT exp is in seconds; JavaScript timestamps use milliseconds.
    return decodedPayload.exp * 1000;
  } catch {
    return null;
  }
}
