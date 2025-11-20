const API_URL = '/api/auth/login';
async function handleResponse(response) {
    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Invalid credentials');
    }
    return response.json();
}
export class AuthService {
    async login(payload) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        return handleResponse(response);
    }
}
