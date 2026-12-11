import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server, API } from '../../../test/server';
import { renderWithProviders, sampleProject } from '../../../test/render';
import DiscoverPage from './DiscoverPage';

vi.mock('@contexts/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: false, initialCheckComplete: true }) }));

const other = { ...sampleProject, id: 'p2', title: 'Folio', requiredSkills: ['Figma'], tags: ['Design'], mentorRequest: 'open' };

function useProjectsApi(seen: URLSearchParams[] = []) {
    server.use(
        http.get(`${API}/skills`, () => HttpResponse.json([{ id: 's1', name: 'React' }, { id: 's2', name: 'Figma' }])),
        http.get(`${API}/projects`, ({ request }) => {
            const q = new URL(request.url).searchParams;
            seen.push(q);
            const all = [sampleProject, other];
            const projects = all.filter((p) => (!q.get('tag') || p.tags.includes(q.get('tag')!)) && (!q.get('search') || p.title.toLowerCase().includes(q.get('search')!.toLowerCase())));
            return HttpResponse.json({ projects, total: projects.length });
        }),
    );
}

describe('DiscoverPage', () => {
    it('lists the projects returned by the API', async () => {
        useProjectsApi();
        renderWithProviders(<DiscoverPage />, { route: '/discover' });
        expect((await screen.findAllByText('SnackMap')).length).toBeGreaterThan(0);
        expect(screen.getAllByText('Folio').length).toBeGreaterThan(0);
    });

    it('sends the filters from the URL with the request', async () => {
        const seen: URLSearchParams[] = [];
        useProjectsApi(seen);
        renderWithProviders(<DiscoverPage />, { route: '/discover?tag=Design' });
        expect((await screen.findAllByText('Folio')).length).toBeGreaterThan(0);
        expect(screen.queryAllByText('SnackMap')).toHaveLength(0);
        expect(seen.at(-1)?.get('tag')).toBe('Design');
    });

    it('sends the search term from the URL', async () => {
        const seen: URLSearchParams[] = [];
        useProjectsApi(seen);
        renderWithProviders(<DiscoverPage />, { route: '/discover?search=folio' });
        expect((await screen.findAllByText('Folio')).length).toBeGreaterThan(0);
        expect(screen.queryAllByText('SnackMap')).toHaveLength(0);
        expect(seen.at(-1)?.get('search')).toBe('folio');
    });

    it('shows an empty state when nothing matches', async () => {
        server.use(
            http.get(`${API}/skills`, () => HttpResponse.json([])),
            http.get(`${API}/projects`, () => HttpResponse.json({ projects: [], total: 0 })),
        );
        renderWithProviders(<DiscoverPage />, { route: '/discover?search=zzz' });
        expect(await screen.findByText('No projects found matching your criteria.')).toBeInTheDocument();
    });

    it('shows one calm unreachable state with a working retry, never "Failed to fetch"', async () => {
        let up = false;
        server.use(
            http.get(`${API}/skills`, () => HttpResponse.error()),
            http.get(`${API}/projects`, () => (up ? HttpResponse.json({ projects: [sampleProject], total: 1 }) : HttpResponse.error())),
        );
        renderWithProviders(<DiscoverPage />, { route: '/discover' });
        expect(await screen.findByText("Can't reach the TeamUp server right now", { exact: false }, { timeout: 4000 })).toBeInTheDocument();
        expect(screen.getAllByTestId('api-unreachable')).toHaveLength(1);
        expect(screen.queryByText(/failed to fetch/i)).not.toBeInTheDocument();
        up = true;
        await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect((await screen.findAllByText('SnackMap')).length).toBeGreaterThan(0);
    });
});
