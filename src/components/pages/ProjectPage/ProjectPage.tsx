import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
    Alert, Anchor, Avatar, Badge, Button, Container, Divider, Group, Paper, SimpleGrid, Skeleton, Stack, Text, Title,
} from '@mantine/core';
import { IconBookmark, IconBookmarkFilled } from '@tabler/icons-react';
import { ApiError, apiClient, getErrorMessage } from '@utils/apiClient';
import { getUserDisplayName } from '@utils/userDisplay';
import { useAuth } from '@contexts/AuthContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { ApiErrorState } from '@components/shared/ApiErrorState/ApiErrorState';
import type { ApplicationDto, BookmarkDto, ProjectDto } from '../../../types/api';

const MENTOR_TEXT: Record<string, string> = {
    looking: 'The team is looking for a mentor.',
    open: 'The team is open to feedback from mentors.',
    'one-time': 'The team would like a one-time chat with a mentor.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Stack gap="xs" component="section">
            <Title order={2} fz="h4">{title}</Title>
            {children}
        </Stack>
    );
}

export default function ProjectPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { projectId } = useParams<{ projectId: string }>();
    const { isAuthenticated, userDetails, initialCheckComplete } = useAuth();

    const [project, setProject] = useState<ProjectDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<ApiError | string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [isApplying, setIsApplying] = useState(false);
    const [isBookmarking, setIsBookmarking] = useState(false);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [hasApplied, setHasApplied] = useState(false);

    useDocumentTitle(project?.title ?? (loadError ? 'Project not found' : undefined));

    const loadProject = useCallback(async () => {
        setIsLoading(true);
        setLoadError(null);
        try {
            setProject(await apiClient<ProjectDto>(`/projects/${projectId}`));
        } catch (e) {
            setLoadError(e instanceof ApiError ? e : getErrorMessage(e));
        } finally {
            setIsLoading(false);
        }
    }, [projectId]);

    useEffect(() => { loadProject(); }, [loadProject]);

    // Bookmark and application state only matter for signed-in users; failures are not worth a banner.
    useEffect(() => {
        if (!initialCheckComplete || !isAuthenticated || !projectId) { setIsBookmarked(false); setHasApplied(false); return; }
        let cancelled = false;
        apiClient<BookmarkDto[]>('/users/me/bookmarks')
            .then((b) => { if (!cancelled) setIsBookmarked(b.some((x) => x.projectId === projectId)); })
            .catch(() => undefined);
        apiClient<{ applications: ApplicationDto[] }>('/applications?filter=sent&take=100')
            .then((a) => { if (!cancelled) setHasApplied(a.applications.some((x) => x.projectId === projectId)); })
            .catch(() => undefined);
        return () => { cancelled = true; };
    }, [isAuthenticated, initialCheckComplete, projectId]);

    const requireLogin = () => navigate('/login', { state: { from: location } });

    const apply = async () => {
        if (!isAuthenticated) return requireLogin();
        setIsApplying(true);
        setActionError(null);
        try {
            await apiClient<ApplicationDto>(`/applications/apply/${projectId}`, { method: 'POST', body: {} });
            navigate('/submitted', { state: { action: 'Applied' } });
        } catch (e) {
            if (e instanceof ApiError && e.status === 409) setHasApplied(true);
            else setActionError(getErrorMessage(e, 'Your application could not be sent.'));
            setIsApplying(false);
        }
    };

    const toggleBookmark = async () => {
        if (!isAuthenticated) return requireLogin();
        setIsBookmarking(true);
        setActionError(null);
        try {
            await apiClient<void>(`/users/me/bookmarks/project/${projectId}`, { method: isBookmarked ? 'DELETE' : 'POST' });
            setIsBookmarked(!isBookmarked);
        } catch (e) {
            setActionError(getErrorMessage(e, 'The bookmark could not be updated.'));
        } finally {
            setIsBookmarking(false);
        }
    };

    if (isLoading) {
        return (
            <Container size="md" py="xl">
                <Stack gap="md" aria-busy="true" aria-label="Loading project">
                    <Skeleton height={40} width="60%" />
                    <Skeleton height={20} width="30%" />
                    <Skeleton height={160} />
                    <Skeleton height={100} />
                </Stack>
            </Container>
        );
    }

    if (loadError || !project) {
        const notFound = loadError instanceof ApiError && loadError.status === 404;
        const message = typeof loadError === 'string' ? loadError : loadError?.message ?? 'Project not found.';
        return (
            <Container size="md" py="xl">
                {notFound ? (
                    <Stack align="flex-start" gap="sm">
                        <Title order={1} fz="h2">Project not found</Title>
                        <Text c="gray.7">It may have been removed, or the link may be wrong.</Text>
                        <Button component={Link} to="/discover" variant="default">Browse projects</Button>
                    </Stack>
                ) : (
                    <ApiErrorState message={message} onRetry={loadProject} />
                )}
            </Container>
        );
    }

    const { title, tags = [], owner, members = [], description, requiredRoles, requiredSkills = [], mentorRequest, numOfMembers } = project;
    const isOwner = !!userDetails && userDetails.id === owner.id;
    const isMember = !!userDetails && members.some((m) => m.userId === userDetails.id);
    const canApply = !isOwner && !isMember && !hasApplied;
    const applyLabel = hasApplied ? 'Application sent' : isOwner ? 'Your project' : isMember ? 'You are a member' : 'Apply to join';

    return (
        <Container size="md" py="xl">
            <Stack gap="xl">
                <Stack gap="xs">
                    <Anchor component={Link} to="/discover" fz="sm">Back to projects</Anchor>
                    <Title order={1} fz="h2">{title}</Title>
                    <Group gap="xs">
                        {numOfMembers && <Text c="gray.7" fz="sm">Team size {numOfMembers}</Text>}
                        {tags.map((tag) => <Badge key={tag} variant="light" color="gray" c="gray.8" tt="none" fw={500}>{tag}</Badge>)}
                    </Group>
                </Stack>

                <Paper withBorder p="md" radius="md">
                    <Group justify="space-between" gap="sm">
                        <Group gap="sm">
                            <Avatar src={owner.avatarUrl || undefined} alt="" radius="xl" />
                            <div>
                                <Text c="gray.7" fz="xs">Project owner</Text>
                                <Anchor component={Link} to={`/profile/${owner.id}`} fw={500} c="dark">{getUserDisplayName(owner)}</Anchor>
                            </div>
                        </Group>
                        <Group gap="sm">
                            <Button
                                variant="default"
                                onClick={toggleBookmark}
                                loading={isBookmarking}
                                aria-pressed={isBookmarked}
                                leftSection={isBookmarked ? <IconBookmarkFilled size={16} /> : <IconBookmark size={16} />}
                            >
                                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                            </Button>
                            <Button onClick={apply} loading={isApplying} disabled={!canApply}>{applyLabel}</Button>
                        </Group>
                    </Group>
                    {!isAuthenticated && initialCheckComplete && (
                        <Text c="gray.7" fz="sm" mt="sm">
                            <Anchor component={Link} to="/LogIn" state={{ from: location }} fz="sm">Sign in</Anchor> to apply or bookmark this project.
                        </Text>
                    )}
                    {actionError && <Alert color="red" variant="light" mt="sm" role="alert" withCloseButton onClose={() => setActionError(null)}>{actionError}</Alert>}
                </Paper>

                <Section title="About this project">
                    <Text lh={1.6} style={{ whiteSpace: 'pre-line' }}>{description}</Text>
                </Section>

                <Divider />

                <Section title="Who they are looking for">
                    <Text lh={1.6} style={{ whiteSpace: 'pre-line' }}>{requiredRoles || 'The team has not listed specific roles.'}</Text>
                    {requiredSkills.length > 0 && (
                        <Group gap={6} aria-label="Required skills">
                            {requiredSkills.map((s) => <Badge key={s} variant="default" tt="none" fw={500}>{s}</Badge>)}
                        </Group>
                    )}
                    {mentorRequest && MENTOR_TEXT[mentorRequest] && <Text c="gray.7" fz="sm">{MENTOR_TEXT[mentorRequest]}</Text>}
                </Section>

                <Divider />

                <Section title={`Team (${members.length})`}>
                    {members.length === 0 ? (
                        <Text c="gray.7">No members yet.</Text>
                    ) : (
                        <SimpleGrid cols={{ base: 1, xs: 2, md: 3 }} spacing="sm" component="ul" p={0} m={0} style={{ listStyle: 'none' }}>
                            {members.map((m) => (
                                <li key={m.id}>
                                    <Group gap="sm" wrap="nowrap">
                                        <Avatar src={m.user.avatarUrl || undefined} alt="" radius="xl" />
                                        <div>
                                            <Anchor component={Link} to={`/profile/${m.userId}`} fw={500} c="dark">{getUserDisplayName(m.user)}</Anchor>
                                            <Text c="gray.7" fz="sm">{m.role}</Text>
                                        </div>
                                    </Group>
                                </li>
                            ))}
                        </SimpleGrid>
                    )}
                </Section>
            </Stack>
        </Container>
    );
}
