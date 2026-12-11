import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { getCurrentUser } from 'aws-amplify/auth';
import { server, API } from '../test/server';
import { AuthProvider, useAuth } from './AuthContext';

function Probe() {
    const { isAuthenticated, initialCheckComplete, userDetails } = useAuth();
    if (!initialCheckComplete) return <p>checking</p>;
    return <p>{isAuthenticated ? `signed in as ${userDetails?.firstName ?? 'unknown'}` : 'signed out'}</p>;
}

describe('AuthProvider', () => {
    it('loads the backend user once Cognito reports a session', async () => {
        server.use(http.get(`${API}/users/me`, () => HttpResponse.json({ id: 'u1', firstName: 'Ada', email: 'a@b.c' })));
        render(<AuthProvider><Probe /></AuthProvider>);
        expect(await screen.findByText('signed in as Ada')).toBeInTheDocument();
    });

    it('reports signed out when there is no Cognito session', async () => {
        vi.mocked(getCurrentUser).mockRejectedValueOnce(new Error('not authenticated'));
        render(<AuthProvider><Probe /></AuthProvider>);
        expect(await screen.findByText('signed out')).toBeInTheDocument();
    });

    it('stays signed in when the backend is down, without throwing', async () => {
        server.use(http.get(`${API}/users/me`, () => HttpResponse.error()));
        render(<AuthProvider><Probe /></AuthProvider>);
        await waitFor(() => expect(screen.getByText('signed in as unknown')).toBeInTheDocument(), { timeout: 3000 });
    });

    it('throws a helpful error when used outside the provider', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        expect(() => render(<Probe />)).toThrow(/within an AuthProvider/);
        spy.mockRestore();
    });
});
