import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Anchor, Avatar, Badge, Button, Container, Group, Paper, Select, Skeleton, Stack, Tabs, Text, Title } from '@mantine/core';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { apiClient, getErrorMessage } from '@utils/apiClient';
import { getUserDisplayName } from '@utils/userDisplay';
import { useAuth } from '@contexts/AuthContext';
import { ApiErrorState } from '@components/shared/ApiErrorState/ApiErrorState';
import { ApplicationStatus, type ApplicationDto, type ProjectDto } from '../../../types/api';

dayjs.extend(relativeTime);

type Tab = 'sent' | 'received';

const STATUS_COLOR: Record<string, string> = {
    [ApplicationStatus.PENDING]: 'yellow',
    [ApplicationStatus.ACCEPTED]: 'green',
    [ApplicationStatus.DECLINED]: 'red',
    [ApplicationStatus.INVITED]: 'blue',
};

export default function MyApplicationsPage() {
    const { initialCheckComplete } = useAuth();
    const [tab, setTab] = useState<Tab>('received');
    const [projectId, setProjectId] = useState<string | null>(null);
    const [projectOptions, setProjectOptions] = useState<{ value: string; label: string }[]>([]);
    const [applications, setApplications] = useState<ApplicationDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    const load = useCallback(async () => {
        const params = new URLSearchParams({ filter: tab, take: '50' });
        if (projectId) params.set('projectId', projectId);
        setIsLoading(true);
        setError(null);
        try {
            const data = await apiClient<{ applications: ApplicationDto[] }>(`/applications?${params.toString()}`);
            setApplications(data.applications);
        } catch (e) {
            setError(getErrorMessage(e, 'Applications could not be loaded.'));
            setApplications([]);
        } finally {
            setIsLoading(false);
        }
    }, [tab, projectId]);

    useEffect(() => {
        if (initialCheckComplete) load();
    }, [initialCheckComplete, load, attempt]);

    useEffect(() => {
        if (!initialCheckComplete) return;
        apiClient<ProjectDto[]>('/projects/me')
            .then((projects) => setProjectOptions(projects.map((p) => ({ value: p.id, label: p.title }))))
            .catch(() => setProjectOptions([]));
    }, [initialCheckComplete]);

    const decide = async (id: string, status: 'Accepted' | 'Declined') => {
        setBusyId(id);
        setActionError(null);
        try {
            await apiClient(`/applications/${id}/status`, { method: 'PATCH', body: { status } });
            await load();
        } catch (e) {
            setActionError(getErrorMessage(e, `The application could not be ${status.toLowerCase()}.`));
        } finally {
            setBusyId(null);
        }
    };

    const renderItem = (app: ApplicationDto) => {
        const canDecide = tab === 'received' && app.status === ApplicationStatus.PENDING;
        const person = tab === 'received' ? app.applicant : null;
        return (
            <Paper key={app.id} withBorder p="md" radius="md" component="li" style={{ listStyle: 'none' }}>
                <Group justify="space-between" align="center" gap="md">
                    <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
                        {person && <Avatar src={person.avatarUrl || undefined} alt="" radius="xl" />}
                        <Stack gap={2} style={{ minWidth: 0 }}>
                            <Text fw={600} lineClamp={1}>
                                {person ? getUserDisplayName(person) : (
                                    <Anchor component={Link} to={`/project/${app.projectId}`} c="dark" fw={600}>{app.project.title}</Anchor>
                                )}
                            </Text>
                            <Text fz="sm" c="gray.7" lineClamp={1}>
                                {person ? (
                                    <>Applied to <Anchor component={Link} to={`/project/${app.projectId}`} fz="sm">{app.project.title}</Anchor></>
                                ) : 'Application sent'}
                                {app.roleAppliedFor ? ` as ${app.roleAppliedFor}` : ''}
                                {' - '}
                                <time dateTime={app.createdAt} title={dayjs(app.createdAt).format('D MMM YYYY, HH:mm')}>{dayjs(app.createdAt).fromNow()}</time>
                            </Text>
                            {person && <Anchor component={Link} to={`/profile/${app.applicantId}`} fz="sm">View profile</Anchor>}
                        </Stack>
                    </Group>
                    <Group gap="xs" wrap="nowrap">
                        <Badge color={STATUS_COLOR[app.status] ?? 'gray'} variant="light" c="dark" tt="none">{app.status}</Badge>
                        {canDecide && (
                            <>
                                <Button size="xs" onClick={() => decide(app.id, 'Accepted')} loading={busyId === app.id} disabled={!!busyId}>Accept</Button>
                                <Button size="xs" variant="default" onClick={() => decide(app.id, 'Declined')} disabled={!!busyId}>Decline</Button>
                            </>
                        )}
                    </Group>
                </Group>
            </Paper>
        );
    };

    return (
        <Container size="md" py="xl">
            <Stack gap="lg">
                <div>
                    <Title order={1} fz="h2">My applications</Title>
                    <Text c="gray.7" mt={4}>
                        Review people who applied to your projects, and track the applications you have sent.
                    </Text>
                </div>

                <Tabs value={tab} onChange={(v) => v && setTab(v as Tab)}>
                    <Tabs.List>
                        <Tabs.Tab value="received">Received</Tabs.Tab>
                        <Tabs.Tab value="sent">Sent</Tabs.Tab>
                    </Tabs.List>
                </Tabs>

                {tab === 'received' && projectOptions.length > 0 && (
                    <Select
                        aria-label="Filter by project"
                        placeholder="All of my projects"
                        data={projectOptions}
                        value={projectId}
                        onChange={setProjectId}
                        clearable
                        maw={420}
                    />
                )}

                {actionError && <Text c="red.8" fz="sm" role="alert">{actionError}</Text>}

                {isLoading && (
                    <Stack gap="sm" aria-busy="true" aria-label="Loading applications">
                        {[0, 1, 2].map((i) => <Skeleton key={i} height={76} radius="md" />)}
                    </Stack>
                )}
                {!isLoading && error && <ApiErrorState message={error} onRetry={() => setAttempt((n) => n + 1)} />}
                {!isLoading && !error && applications.length === 0 && (
                    <Stack align="flex-start" gap="xs" py="lg">
                        <Text fw={500}>{tab === 'received' ? 'Nobody has applied to your projects yet.' : "You haven't applied to any projects yet."}</Text>
                        {tab === 'sent' && <Button component={Link} to="/discover" variant="default">Browse projects</Button>}
                    </Stack>
                )}
                {!isLoading && !error && applications.length > 0 && (
                    <Stack gap="sm" component="ul" p={0} m={0}>{applications.map(renderItem)}</Stack>
                )}
            </Stack>
        </Container>
    );
}
