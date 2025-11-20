import test from 'node:test';
import assert from 'node:assert/strict';
import { NoteService } from '../build-tests/services/noteService.js';

const originalFetch = global.fetch;
const originalWindow = global.window;

test('NoteService.list attaches bearer token to headers', async (t) => {
  global.window = { location: { origin: 'http://localhost:5173' } };
  const captured = {};
  global.fetch = async (_url, options) => {
    captured.headers = options.headers;
    return {
      ok: true,
      status: 200,
      json: async () => []
    };
  };

  const service = new NoteService('token-123');
  await service.list(false);

  assert.equal(captured.headers.Authorization, 'Bearer token-123');
}).finally(() => {
  global.fetch = originalFetch;
  global.window = originalWindow;
});

