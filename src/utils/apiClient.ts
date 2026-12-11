import { fetchAuthSession } from 'aws-amplify/auth';

const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export const REQUEST_TIMEOUT_MS = 15_000;
const RETRY_DELAY_MS = 400;
const RETRYABLE_STATUS = new Set([502, 503, 504]);

export type ApiErrorKind = 'network' | 'timeout' | 'http';

/** Error thrown for every failed API call. `message` is always safe to show to a user. */
export class ApiError extends Error {
    readonly kind: ApiErrorKind;
    readonly status?: number;
    readonly data?: unknown;

    constructor(message: string, kind: ApiErrorKind, status?: number, data?: unknown) {
        super(message);
        this.name = 'ApiError';
        this.kind = kind;
        this.status = status;
        this.data = data;
    }

    /** True when the server could not be reached or did not answer in time. */
    get isUnreachable(): boolean {
        return this.kind !== 'http' || (this.status !== undefined && RETRYABLE_STATUS.has(this.status));
    }
}

export const UNREACHABLE_MESSAGE = "Can't reach the TeamUp server right now.";

export function isApiUnreachable(error: unknown): boolean {
    return error instanceof ApiError && error.isUnreachable;
}

/** Turns any thrown value into text that is fine to show on screen. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
    if (error instanceof ApiError) return error.message;
    if (error instanceof Error && error.message && !/failed to fetch|networkerror|load failed/i.test(error.message)) {
        return error.message;
    }
    return fallback;
}

function messageForStatus(status: number, serverMessage?: string): string {
    switch (status) {
        case 400:
        case 422:
            return serverMessage || 'Some of the information is not valid.';
        case 401:
            return 'Please sign in to continue.';
        case 403:
            return "You don't have permission to do that.";
        case 404:
            return serverMessage && !/^cannot (get|post|patch|delete)/i.test(serverMessage)
                ? serverMessage
                : "We couldn't find what you were looking for.";
        case 409:
            return serverMessage || 'That conflicts with something that already exists.';
        case 429:
            return 'Too many requests. Please wait a moment and try again.';
        default:
            return status >= 500
                ? 'The TeamUp server ran into a problem. Please try again in a moment.'
                : serverMessage || 'The request could not be completed.';
    }
}

function extractServerMessage(data: unknown): string | undefined {
    if (!data || typeof data !== 'object') return undefined;
    const m = (data as { message?: unknown }).message;
    if (typeof m === 'string') return m;
    if (Array.isArray(m)) return m.filter((x) => typeof x === 'string').join('. ');
    return undefined;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getIdToken(): Promise<string | undefined> {
    try {
        const session = await fetchAuthSession({ forceRefresh: false });
        return session.tokens?.idToken?.toString();
    } catch {
        return undefined;
    }
}

interface ApiClientOptions extends Omit<RequestInit, 'body'> {
    body?: unknown;
    /** Override the default timeout in milliseconds. */
    timeoutMs?: number;
}

async function attempt(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, timeoutMs);
    try {
        return await fetch(url, { ...init, signal: controller.signal });
    } catch (error) {
        if (timedOut) {
            throw new ApiError('The TeamUp server took too long to respond.', 'timeout');
        }
        if (error instanceof DOMException && error.name === 'AbortError') throw error;
        throw new ApiError(UNREACHABLE_MESSAGE, 'network');
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Authenticated request to the TeamUp API. Adds the Cognito ID token when a user is signed in,
 * times out after REQUEST_TIMEOUT_MS, retries an idempotent GET once on network errors and
 * 502/503/504, and always throws an ApiError with a readable message.
 */
export async function apiClient<T>(endpoint: string, options: ApiClientOptions = {}): Promise<T> {
    const { body, timeoutMs = REQUEST_TIMEOUT_MS, ...rest } = options;
    const method = (rest.method ?? 'GET').toUpperCase();

    const headers = new Headers(rest.headers);
    const idToken = await getIdToken();
    if (idToken) headers.set('Authorization', `Bearer ${idToken}`);

    const init: RequestInit = { ...rest, method, headers };
    if (body !== undefined && body !== null) {
        if (typeof body === 'object' && !(body instanceof FormData) && !(body instanceof Blob)) {
            if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
            init.body = JSON.stringify(body);
        } else {
            init.body = body as BodyInit;
        }
    }

    const url = `${API_BASE_URL}${endpoint}`;
    const canRetry = method === 'GET';

    let response: Response;
    try {
        response = await attempt(url, init, timeoutMs);
        if (canRetry && RETRYABLE_STATUS.has(response.status)) {
            await sleep(RETRY_DELAY_MS);
            response = await attempt(url, init, timeoutMs);
        }
    } catch (error) {
        if (canRetry && error instanceof ApiError) {
            await sleep(RETRY_DELAY_MS);
            response = await attempt(url, init, timeoutMs);
        } else {
            throw error;
        }
    }

    if (!response.ok) {
        let data: unknown;
        try {
            const text = await response.text();
            data = text ? JSON.parse(text) : undefined;
        } catch {
            data = undefined;
        }
        const kind: ApiErrorKind = 'http';
        throw new ApiError(messageForStatus(response.status, extractServerMessage(data)), kind, response.status, data);
    }

    if (response.status === 204) return undefined as T;
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) return (await response.json()) as T;
    const text = await response.text();
    return (text || undefined) as T;
}

/** Loose view of a thrown value (ApiError, Amplify error, Error) for reading name, message, status and data. */
export interface ErrorLike { name?: string; message?: string; status?: number; data?: { message?: string } }
export function asErrorLike(error: unknown): ErrorLike {
    return (typeof error === 'object' && error !== null ? error : {}) as ErrorLike;
}
