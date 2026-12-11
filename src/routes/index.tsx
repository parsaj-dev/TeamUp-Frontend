import React, { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PageSkeleton } from '@components/shared/PageSkeleton/PageSkeleton';
import { ErrorBoundary } from '@components/shared/ErrorBoundary/ErrorBoundary';

const LogInPage = lazy(() => import('@components/pages/auth/LogInPage/LogInPage'));
const LandingPage = lazy(() => import('@components/pages/LandingPage/LandingPage'));
const ProjectPage = lazy(() => import('@components/pages/ProjectPage/ProjectPage'));
const SuccessPage = lazy(() => import('@components/pages/SuccessPage/SuccessPage'));
const CreateProjectPage = lazy(() => import('@components/pages/CreateProjectPage/CreateProjectPage'));
const ProfilePage = lazy(() => import('@components/pages/ProfilePage/ProfilePage'));
const AboutUsPage = lazy(() => import('@components/static/AboutUs/AboutUs'));
const PrivacyAndTermsPage = lazy(() => import('@components/static/PrivacyAndTerms/PrivacyAndTerms'));
const CapConPage = lazy(() => import('@components/static/CapConPage/CapConPage'));
const SignUpPage = lazy(() => import('@components/pages/auth/SignUpPage/SignUpPage'));
const ConfirmSignUpPage = lazy(() => import('@components/pages/auth/ConfirmSignUpPage/ConfirmSignUpPage'));
const DiscoverPage = lazy(() => import('@components/pages/DiscoverPage/DiscoverPage'));
const MyProjectsPage = lazy(() => import('@components/pages/MyProjectsPage/MyProjectsPage'));
const MyApplicationsPage = lazy(() => import('@components/pages/MyApplicationsPage/MyApplicationsPage'));
const NotFoundPage = lazy(() => import('@components/pages/NotFoundPage/NotFoundPage'));
const MyProjectDetailsPage = lazy(() => import('@components/pages/MyProjectDetailsPage/MyProjectDetailsPage'));

function Titled({ title, children }: { title: string; children: React.ReactNode }) {
    useDocumentTitle(title);
    return <>{children}</>;
}

export const AppRouter: React.FC = () => {
    // The CapCon page is a standalone showcase without the app shell.
    const standaloneRoutes = ['/CapCon'];
    const location = useLocation();
    const isStandalone = standaloneRoutes.some(route =>
        location.pathname === route || location.pathname.startsWith(`${route}/`)
    );

    if (isStandalone) {
        return <Suspense fallback={<PageSkeleton />}><Routes><Route path="/CapCon" element={<Titled title="Capstone showcase"><CapConPage /></Titled>} /></Routes></Suspense>
    }

    return (
        <ErrorBoundary resetKey={location.pathname}>
        <Suspense fallback={<PageSkeleton />}>
        <Routes>
            {/* Public routes */}
            <Route path="/" element={<Titled title="Find a project and the people to build it with"><LandingPage /></Titled>} />
            <Route path="/AboutUs" element={<Titled title="About"><AboutUsPage /></Titled>} />
            <Route path="/Privacy" element={<Titled title="Privacy and terms"><PrivacyAndTermsPage /></Titled>} />
            <Route path="/SignUp" element={<Titled title="Sign up"><SignUpPage /></Titled>} />
            <Route path="/confirm-signup" element={<Titled title="Confirm your email"><ConfirmSignUpPage /></Titled>} />
            <Route path="/LogIn" element={<Titled title="Sign in"><LogInPage /></Titled>} />
            <Route path="/discover" element={<Titled title="Discover projects"><DiscoverPage /></Titled>} />
            <Route path="/project/:projectId" element={<ProjectPage />} />
            <Route path="/profile/:userId" element={<Titled title="Profile"><ProfilePage /></Titled>} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
                <Route path="/submitted" element={<Titled title="Project submitted"><SuccessPage /></Titled>} />
                <Route path="/create-project" element={<Titled title="Create a project"><CreateProjectPage /></Titled>} />
                <Route path="/profile" element={<Titled title="Profile"><ProfilePage /></Titled>} />
                <Route path="/my-projects" element={<Titled title="My projects"><MyProjectsPage /></Titled>} />
                <Route path="/my-applications" element={<Titled title="My applications"><MyApplicationsPage /></Titled>} />
                <Route path="/my-project-details/:projectId" element={<Titled title="Manage project"><MyProjectDetailsPage /></Titled>} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </Suspense>
        </ErrorBoundary>
    );
};