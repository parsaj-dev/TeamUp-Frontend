import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter } from 'react-router-dom';
import { theme } from '../theme';

export function renderWithProviders(ui: ReactElement, { route = '/' }: { route?: string } = {}) {
    return render(
        <MantineProvider theme={theme}>
            <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </MantineProvider>,
    );
}

export const sampleProject = {
    id: 'p1',
    title: 'SnackMap',
    description: 'Find what is open on campus.',
    numOfMembers: '2-4',
    mentorRequest: 'looking',
    requiredSkills: ['React', 'TypeScript'],
    tags: ['Web App'],
    owner: { id: 'u-owner', firstName: 'Olivia', lastName: 'Owner' },
    members: [],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
};
