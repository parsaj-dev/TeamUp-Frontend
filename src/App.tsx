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

const AppContent = () => {
    const pinned = useHeadroom({ fixedAt: 120 });
    const location = useLocation();

    // The CapCon page is a standalone showcase without the app shell.
    const standaloneRoutes = ['/CapCon'];
    const isStandalone = standaloneRoutes.some(route =>
        location.pathname === route || location.pathname.startsWith(`${route}/`)
    );

    if (isStandalone) {
        return <AppRouter />;
    }

    return (
        <AppShell
            header={{
                height: 72,
                collapsed: !pinned,
                offset: false
            }}
            padding="md"
            footer={{ height: 60 }}
        >
            <NavBar />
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
        <MantineProvider theme={theme}>
            <AuthProvider>
                <BrowserRouter>
                    <AppContent />
                </BrowserRouter>
            </AuthProvider>
        </MantineProvider>
    );
}