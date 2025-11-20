const API_URL = '/api/notes';
async function handleResponse(response) {
    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Request failed');
    }
    if (response.status === 204) {
        return null;
    }
    return response.json();
}
export class NoteService {
    constructor(token) {
        Object.defineProperty(this, "token", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: token
        });
    }
    headers(includeJson = false) {
        const headers = {};
        if (this.token) {
            headers.Authorization = `Bearer ${this.token}`;
        }
        if (includeJson) {
            headers['Content-Type'] = 'application/json';
        }
        return headers;
    }
    async list(archived, category) {
        const url = new URL(API_URL, window.location.origin);
        if (typeof archived === 'boolean') {
            url.searchParams.set('archived', String(archived));
        }
        if (category) {
            url.searchParams.set('category', category);
        }
        const response = await fetch(url.toString(), {
            headers: this.headers()
        });
        return handleResponse(response);
    }
    async create(payload) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: this.headers(true),
            body: JSON.stringify(payload)
        });
        return handleResponse(response);
    }
    async update(id, payload) {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: this.headers(true),
            body: JSON.stringify(payload)
        });
        return handleResponse(response);
    }
    async remove(id) {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: this.headers()
        });
        await handleResponse(response);
    }
    async archive(id) {
        const response = await fetch(`${API_URL}/${id}/archive`, {
            method: 'PATCH',
            headers: this.headers(true),
            body: JSON.stringify({ archived: true })
        });
        await handleResponse(response);
    }
    async unarchive(id) {
        const response = await fetch(`${API_URL}/${id}/archive`, {
            method: 'PATCH',
            headers: this.headers(true),
            body: JSON.stringify({ archived: false })
        });
        await handleResponse(response);
    }
    async addCategory(id, category) {
        const response = await fetch(`${API_URL}/${id}/categories`, {
            method: 'POST',
            headers: this.headers(true),
            body: JSON.stringify({ category })
        });
        return handleResponse(response);
    }
    async removeCategory(id, category) {
        const url = new URL(`${API_URL}/${id}/categories`, window.location.origin);
        url.searchParams.set('category', category);
        const response = await fetch(url.toString(), {
            method: 'DELETE',
            headers: this.headers()
        });
        return handleResponse(response);
    }
}
