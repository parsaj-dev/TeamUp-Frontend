import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { renderWithProviders } from '../test/render';
import { ProtectedRoute } from './ProtectedRoute';

const auth = vi.hoisted(() => ({ value: { isAuthenticated: false, isLoading: false, initialCheckComplete: true } }));
vi.mock('../contexts/AuthContext', () => ({ useAuth: () => auth.value }));

const tree = (
    <Routes>
        <Route path="/login" element={<p>login screen</p>} />
        <Route element={<ProtectedRoute />}>
            <Route path="/secret" element={<p>secret content</p>} />
        </Route>
    </Routes>
);

describe('ProtectedRoute', () => {
    it('redirects signed-out visitors to the login page', () => {
        auth.value = { isAuthenticated: false, isLoading: false, initialCheckComplete: true };
        renderWithProviders(tree, { route: '/secret' });
        expect(screen.getByText('login screen')).toBeInTheDocument();
        expect(screen.queryByText('secret content')).not.toBeInTheDocument();
    });

    it('renders the page for signed-in users', () => {
        auth.value = { isAuthenticated: true, isLoading: false, initialCheckComplete: true };
        renderWithProviders(tree, { route: '/secret' });
        expect(screen.getByText('secret content')).toBeInTheDocument();
    });

    it('shows neither page nor redirect while the first auth check is running', () => {
        auth.value = { isAuthenticated: false, isLoading: true, initialCheckComplete: false };
        renderWithProviders(tree, { route: '/secret' });
        expect(screen.queryByText('login screen')).not.toBeInTheDocument();
        expect(screen.queryByText('secret content')).not.toBeInTheDocument();
    });
});
