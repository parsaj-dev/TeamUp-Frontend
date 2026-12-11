import "@mantine/core/styles.css";
import '@mantine/dates/styles.css';
import { AppShell, MantineProvider } from "@mantine/core";
import { theme } from "./theme";
import { useHeadroom } from "@mantine/hooks";
import { NavBar } from "@components/layout/NavBar/NavBar.tsx";
import { AppRouter } from "./routes";
import { BrowserRouter, useLocation } from "react-router-dom";
import { AuthProvider } from '@contexts/AuthContext';
import {ShellFooter} from "@components/layout/ShellFooter/ShellFooter.tsx";
import { DemoBanner } from '@components/shared/DemoBanner/DemoBanner';
import './global.css';

/*
 * Theme: a saved toggle choice (handled by Mantine) wins; everyone else opens dark,
 * whatever their system says (owner's call). index.html mirrors this before first paint.
 */
const defaultColorScheme = 'dark';

const AppContent = () => {
    const pinned = useHeadroom({ fixedAt: 120 });
    const location = useLocation();

    const routesWithoutNavbar = ['/login',];
    const shouldShowNavbar = !routesWithoutNavbar.includes(location.pathname);
    const routesWithoutFooter = ['/login',];
    const shouldShowFooter = !routesWithoutFooter.includes(location.pathname);

    // Temporary for CapCon
    const standaloneRoutes = ['/CapCon'];
    const isStandalone = standaloneRoutes.some(route =>
        location.pathname === route || location.pathname.startsWith(`${route}/`)
    );

    if (isStandalone) {
        return <AppRouter />;
    }
    // End of temporary for CapCon

    return (
        <AppShell
            header={{
                height: 72,
                collapsed: !pinned,
                offset: false
            }}
            padding="md"
            footer={shouldShowFooter ? {height: 60 } : {height: 0}}
        >
            {shouldShowNavbar && <NavBar />}
            <AppShell.Main px="var(--page-gutter)" pt={`calc(60px + var(--mantine-spacing-xs))`} pb="0">
                <DemoBanner />
                <AppRouter />
            </AppShell.Main>
            <ShellFooter/>
        </AppShell>
    );
};

export default function App() {
    return (
        <MantineProvider theme={theme} defaultColorScheme={defaultColorScheme}>
            <AuthProvider>
                <BrowserRouter>
                    <AppContent />
                </BrowserRouter>
            </AuthProvider>
        </MantineProvider>
    );
}