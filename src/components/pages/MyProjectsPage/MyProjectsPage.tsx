import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Container, Group, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core';
import dayjs from 'dayjs';
import { apiClient, getErrorMessage } from '@utils/apiClient';
import { useAuth } from '@contexts/AuthContext';
import { ApiErrorState } from '@components/shared/ApiErrorState/ApiErrorState';
import { MyProjectItemCard } from '@components/shared/MyProjectItemCard/MyProjectItemCard';
import type { ProjectDto } from '../../../types/api';

export default function MyProjectsPage() {
    const { userDetails, initialCheckComplete } = useAuth();
    const [projects, setProjects] = useState<ProjectDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            setProjects(await apiClient<ProjectDto[]>('/projects/me'));
        } catch (e) {
            setError(getErrorMessage(e, 'Your projects could not be loaded.'));
            setProjects([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (initialCheckComplete) load();
    }, [initialCheckComplete, load]);

    return (
        <Container size="lg" py="xl">
            <Stack gap="lg">
                <Group justify="space-between" align="flex-end">
                    <div>
                        <Title order={1} fz="h2">My projects</Title>
                        <Text c="gray.7" mt={4}>Projects you own or have joined.</Text>
                    </div>
                    <Button component={Link} to="/create-project">Create a project</Button>
                </Group>

                {isLoading && (
                    <SimpleGrid cols={{ base: 1, md: 2 }} aria-busy="true" aria-label="Loading projects">
                        {[0, 1].map((i) => <Skeleton key={i} height={130} radius="md" />)}
                    </SimpleGrid>
                )}
                {!isLoading && error && <ApiErrorState message={error} onRetry={load} />}
                {!isLoading && !error && projects.length === 0 && (
                    <Stack align="flex-start" gap="xs" py="lg">
                        <Text fw={500}>You are not part of any projects yet.</Text>
                        <Text c="gray.7" fz="sm">Post your own, or find one that needs your skills.</Text>
                        <Group gap="sm">
                            <Button component={Link} to="/create-project">Create a project</Button>
                            <Button component={Link} to="/discover" variant="default">Browse projects</Button>
                        </Group>
                    </Stack>
                )}
                {!isLoading && !error && projects.length > 0 && (
                    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
                        {projects.map((p) => (
                            <MyProjectItemCard
                                key={p.id}
                                id={p.id}
                                title={p.title}
                                date={dayjs(p.createdAt).format('D MMM YYYY')}
                                category={p.tags?.[0] || p.projectType || 'General'}
                                isOngoing={!p.endDate}
                                members={p.members || []}
                                role={userDetails && p.owner?.id === userDetails.id ? 'Owner' : 'Member'}
                            />
                        ))}
                    </SimpleGrid>
                )}
            </Stack>
        </Container>
    );
}
