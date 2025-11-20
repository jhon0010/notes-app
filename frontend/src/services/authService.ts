export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

const API_URL = '/api/auth/login';

async function handleResponse(response: Response) {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Invalid credentials');
  }
  return response.json() as Promise<LoginResponse>;
}

export class AuthService {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return handleResponse(response);
  }
}
