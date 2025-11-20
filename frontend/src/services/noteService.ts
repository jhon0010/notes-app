import { Note, NotePayload } from '../types/note';

const API_URL = '/api/notes';

async function handleResponse(response: Response) {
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
  constructor(private token?: string) {}

  private headers(includeJson = false) {
    const headers: Record<string, string> = {};
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    if (includeJson) {
      headers['Content-Type'] = 'application/json';
    }
    return headers;
  }

  async list(archived?: boolean, category?: string): Promise<Note[]> {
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

  async create(payload: NotePayload & { archived: boolean }): Promise<Note> {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify(payload)
    });
    return handleResponse(response);
  }

  async update(id: number, payload: NotePayload): Promise<Note> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: this.headers(true),
      body: JSON.stringify(payload)
    });
    return handleResponse(response);
  }

  async remove(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: this.headers()
    });
    await handleResponse(response);
  }

  async archive(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/${id}/archive`, {
      method: 'PATCH',
      headers: this.headers(true),
      body: JSON.stringify({ archived: true })
    });
    await handleResponse(response);
  }

  async unarchive(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/${id}/archive`, {
      method: 'PATCH',
      headers: this.headers(true),
      body: JSON.stringify({ archived: false })
    });
    await handleResponse(response);
  }

  async addCategory(id: number, category: string): Promise<Note> {
    const response = await fetch(`${API_URL}/${id}/categories`, {
      method: 'POST',
      headers: this.headers(true),
      body: JSON.stringify({ category })
    });
    return handleResponse(response);
  }

  async removeCategory(id: number, category: string): Promise<Note> {
    const url = new URL(`${API_URL}/${id}/categories`, window.location.origin);
    url.searchParams.set('category', category);
    const response = await fetch(url.toString(), {
      method: 'DELETE',
      headers: this.headers()
    });
    return handleResponse(response);
  }
}
