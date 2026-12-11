import { describe, expect, it } from 'vitest';
import { http, HttpResponse, delay } from 'msw';
import { server, API } from '../test/server';
import { ApiError, apiClient, getErrorMessage, isApiUnreachable } from './apiClient';

const fail = (p: Promise<unknown>) => p.then(() => { throw new Error('expected the request to fail'); }, (e) => e as ApiError);

describe('apiClient', () => {
    it('returns parsed JSON and sends the bearer token', async () => {
        let auth: string | null = null;
        server.use(http.get(`${API}/ping`, ({ request }) => {
            auth = request.headers.get('authorization');
            return HttpResponse.json({ ok: true });
        }));
        await expect(apiClient('/ping')).resolves.toEqual({ ok: true });
        expect(auth).toBe('Bearer test-token');
    });

    it('serialises object bodies as JSON', async () => {
        let received: unknown;
        server.use(http.post(`${API}/things`, async ({ request }) => {
            received = await request.json();
            return HttpResponse.json({ id: 1 }, { status: 201 });
        }));
        await apiClient('/things', { method: 'POST', body: { name: 'x' } });
        expect(received).toEqual({ name: 'x' });
    });

    it('returns undefined for 204 responses', async () => {
        server.use(http.delete(`${API}/things/1`, () => new HttpResponse(null, { status: 204 })));
        await expect(apiClient('/things/1', { method: 'DELETE' })).resolves.toBeUndefined();
    });

    it('retries an idempotent GET once on 503 and then succeeds', async () => {
        let calls = 0;
        server.use(http.get(`${API}/flaky`, () => {
            calls += 1;
            return calls === 1 ? new HttpResponse(null, { status: 503 }) : HttpResponse.json({ ok: true });
        }));
        await expect(apiClient('/flaky')).resolves.toEqual({ ok: true });
        expect(calls).toBe(2);
    });

    it('retries a GET once on a network error, then reports the server as unreachable', async () => {
        let calls = 0;
        server.use(http.get(`${API}/down`, () => { calls += 1; return HttpResponse.error(); }));
        const error = await fail(apiClient('/down'));
        expect(calls).toBe(2);
        expect(error).toBeInstanceOf(ApiError);
        expect(error.kind).toBe('network');
        expect(error.message).toBe("Can't reach the TeamUp server right now.");
        expect(isApiUnreachable(error)).toBe(true);
    });

    it('never retries non-idempotent requests', async () => {
        let calls = 0;
        server.use(http.post(`${API}/apply`, () => { calls += 1; return new HttpResponse(null, { status: 503 }); }));
        await expect(apiClient('/apply', { method: 'POST', body: {} })).rejects.toBeInstanceOf(ApiError);
        expect(calls).toBe(1);
    });

    it('times out slow requests with a readable message', async () => {
        server.use(http.post(`${API}/slow`, async () => { await delay(500); return HttpResponse.json({}); }));
        const error = await fail(apiClient('/slow', { method: 'POST', body: {}, timeoutMs: 50 }));
        expect(error).toBeInstanceOf(ApiError);
        expect(error.kind).toBe('timeout');
        expect(error.message).toMatch(/took too long/);
    });

    it('maps HTTP errors to typed ApiErrors and keeps the server message for validation errors', async () => {
        server.use(
            http.post(`${API}/a`, () => HttpResponse.json({ message: ['title must not be empty', 'x'] }, { status: 400 })),
            http.get(`${API}/b`, () => HttpResponse.json({ message: 'Cannot GET /b' }, { status: 404 })),
            http.get(`${API}/c`, () => HttpResponse.json({}, { status: 500 })),
        );
        const a = await fail(apiClient('/a', { method: 'POST', body: {} }));
        expect(a.status).toBe(400);
        expect(a.message).toBe('title must not be empty. x');
        const b = await fail(apiClient('/b'));
        expect(b.message).toBe("We couldn't find what you were looking for.");
        const c = await fail(apiClient('/c'));
        expect(c.message).toMatch(/ran into a problem/);
        expect(isApiUnreachable(c)).toBe(false);
    });

    it('getErrorMessage never leaks a raw fetch failure', () => {
        expect(getErrorMessage(new TypeError('Failed to fetch'), 'Fallback text')).toBe('Fallback text');
        expect(getErrorMessage(new ApiError('Readable', 'http', 400))).toBe('Readable');
    });
});
