import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { server, API } from '../../../test/server';
import { renderWithProviders, sampleProject } from '../../../test/render';
import ProjectPage from './ProjectPage';

const auth = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
vi.mock('@contexts/AuthContext', () => ({ useAuth: () => auth.value }));

function Where() {
    const { pathname } = useLocation();
    return <p>at {pathname}</p>;
}

const tree = (
    <Routes>
        <Route path="/project/:projectId" element={<ProjectPage />} />
        <Route path="/submitted" element={<Where />} />
        <Route path="/login" element={<Where />} />
    </Routes>
);

function signedInAs(id: string) {
    auth.value = { isAuthenticated: true, initialCheckComplete: true, userDetails: { id } };
}

function api(extra: Parameters<typeof server.use> = []) {
    server.use(
        http.get(`${API}/projects/p1`, () => HttpResponse.json(sampleProject)),
        http.get(`${API}/users/me/bookmarks`, () => HttpResponse.json([])),
        http.get(`${API}/applications`, () => HttpResponse.json({ applications: [], total: 0 })),
        ...extra,
    );
}

describe('ProjectPage', () => {
    it('submits an application and goes to the confirmation page', async () => {
        signedInAs('someone-else');
        let applied = false;
        api([http.post(`${API}/applications/apply/p1`, () => { applied = true; return HttpResponse.json({ id: 'a1' }, { status: 201 }); })]);
        renderWithProviders(tree, { route: '/project/p1' });
        await userEvent.click(await screen.findByRole('button', { name: 'Apply to join' }));
        expect(await screen.findByText('at /submitted')).toBeInTheDocument();
        expect(applied).toBe(true);
    });

    it('sends signed-out visitors to the login page instead of applying', async () => {
        auth.value = { isAuthenticated: false, initialCheckComplete: true, userDetails: null };
        api();
        renderWithProviders(tree, { route: '/project/p1' });
        await userEvent.click(await screen.findByRole('button', { name: 'Apply to join' }));
        expect(await screen.findByText('at /login')).toBeInTheDocument();
    });

    it('does not let the owner apply to their own project', async () => {
        signedInAs('u-owner');
        api();
        renderWithProviders(tree, { route: '/project/p1' });
        expect(await screen.findByRole('button', { name: 'Your project' })).toBeDisabled();
    });

    it('shows "Application sent" when the user already applied (409)', async () => {
        signedInAs('someone-else');
        api([http.post(`${API}/applications/apply/p1`, () => HttpResponse.json({ message: 'exists' }, { status: 409 }))]);
        renderWithProviders(tree, { route: '/project/p1' });
        await userEvent.click(await screen.findByRole('button', { name: 'Apply to join' }));
        expect(await screen.findByRole('button', { name: 'Application sent' })).toBeDisabled();
    });

    it('toggles the bookmark', async () => {
        signedInAs('someone-else');
        api([http.post(`${API}/users/me/bookmarks/project/p1`, () => HttpResponse.json({ id: 'b1' }, { status: 201 }))]);
        renderWithProviders(tree, { route: '/project/p1' });
        await userEvent.click(await screen.findByRole('button', { name: 'Bookmark' }));
        expect(await screen.findByRole('button', { name: 'Bookmarked' })).toBeInTheDocument();
    });

    it('shows a not-found page for an unknown project', async () => {
        signedInAs('x');
        server.use(http.get(`${API}/projects/p1`, () => HttpResponse.json({ message: 'Project not found' }, { status: 404 })));
        renderWithProviders(tree, { route: '/project/p1' });
        expect(await screen.findByRole('heading', { name: 'Project not found' })).toBeInTheDocument();
    });

    it('shows the unreachable state with retry when the API is down', async () => {
        signedInAs('x');
        server.use(http.get(`${API}/projects/p1`, () => HttpResponse.error()));
        renderWithProviders(tree, { route: '/project/p1' });
        expect(await screen.findByTestId('api-unreachable', {}, { timeout: 4000 })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    });
});
