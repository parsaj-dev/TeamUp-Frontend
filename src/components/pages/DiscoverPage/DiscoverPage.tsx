import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Container, Group, Select, SimpleGrid, Stack, Text, TextInput, Title } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { ApiError, apiClient, getErrorMessage } from '@utils/apiClient';
import { useAuth } from '@contexts/AuthContext';
import { ApiErrorState } from '@components/shared/ApiErrorState/ApiErrorState';
import { ProjectGrid, ProjectGridSkeleton, toCardProps } from '@components/shared/ProjectGrid/ProjectGrid';
import type { ProjectDto, RecommendedProjectDto, SkillDto } from '../../../types/api';

const PAGE_SIZE = 12;
const TAGS = ['Design', 'Development', 'Business', 'Community', 'Content & Media', 'Science'];
const MENTOR_OPTIONS = [
    { value: 'looking', label: 'Looking for a mentor' },
    { value: 'open', label: 'Open to feedback' },
    { value: 'one-time', label: 'One-time chat' },
];

interface ProjectsResponse {
    projects: ProjectDto[];
    total: number;
}

async function fetchProjects(params: URLSearchParams): Promise<ProjectsResponse> {
    try {
        return await apiClient<ProjectsResponse>(`/projects?${params.toString()}`);
    } catch (error) {
        // The API currently answers 500 when the skill filter is used (see README, known limitations).
        // Fall back to filtering the unfiltered list in the browser so the filter still works.
        const skill = params.get('skill');
        if (skill && error instanceof ApiError && error.status === 500) {
            const rest = new URLSearchParams(params);
            rest.delete('skill');
            rest.delete('skip');
            rest.set('take', '100');
            const all = await apiClient<ProjectsResponse>(`/projects?${rest.toString()}`);
            const projects = all.projects.filter((p) => p.requiredSkills?.includes(skill));
            return { projects, total: projects.length };
        }
        throw error;
    }
}

export default function DiscoverPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { isAuthenticated, initialCheckComplete } = useAuth();

    const search = searchParams.get('search') ?? '';
    const skill = searchParams.get('skill') ?? '';
    const tag = searchParams.get('tag') ?? '';
    const mentor = searchParams.get('mentorRequest') ?? '';
    const hasFilters = !!(search || skill || tag || mentor);

    const [searchDraft, setSearchDraft] = useState(search);
    useEffect(() => setSearchDraft(search), [search]);

    const [skills, setSkills] = useState<string[]>([]);
    const [projects, setProjects] = useState<ProjectDto[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [recommended, setRecommended] = useState<RecommendedProjectDto[]>([]);
    const [attempt, setAttempt] = useState(0);

    const setParam = useCallback((key: string, value: string | null) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            if (value) next.set(key, value); else next.delete(key);
            return next;
        }, { replace: true });
    }, [setSearchParams]);

    const query = useMemo(() => {
        const p = new URLSearchParams({ take: String(PAGE_SIZE), skip: '0' });
        if (search) p.set('search', search);
        if (skill) p.set('skill', skill);
        if (tag) p.set('tag', tag);
        if (mentor) p.set('mentorRequest', mentor);
        return p;
    }, [search, skill, tag, mentor]);

    // Skill names for the filter. A failure here is not worth interrupting the page for.
    useEffect(() => {
        apiClient<SkillDto[]>('/skills').then((data) => setSkills(data.map((s) => s.name).sort())).catch(() => setSkills([]));
    }, []);

    useEffect(() => {
        let cancelled = false;
        setIsLoading(true);
        setError(null);
        fetchProjects(query)
            .then((res) => { if (!cancelled) { setProjects(res.projects); setTotal(res.total); } })
            .catch((e) => { if (!cancelled) { setError(getErrorMessage(e, 'Projects could not be loaded.')); setProjects([]); setTotal(0); } })
            .finally(() => { if (!cancelled) setIsLoading(false); });
        return () => { cancelled = true; };
    }, [query, attempt]);

    useEffect(() => {
        if (!initialCheckComplete || !isAuthenticated) { setRecommended([]); return; }
        let cancelled = false;
        apiClient<RecommendedProjectDto[]>('/recommendations/projects')
            .then((res) => { if (!cancelled) setRecommended(res); })
            .catch(() => { if (!cancelled) setRecommended([]); });
        return () => { cancelled = true; };
    }, [isAuthenticated, initialCheckComplete, attempt]);

    const loadMore = async () => {
        setIsLoadingMore(true);
        try {
            const next = new URLSearchParams(query);
            next.set('skip', String(projects.length));
            const res = await fetchProjects(next);
            setProjects((prev) => [...prev, ...res.projects]);
            setTotal(res.total);
        } catch (e) {
            setError(getErrorMessage(e, 'More projects could not be loaded.'));
        } finally {
            setIsLoadingMore(false);
        }
    };

    const clearAll = () => setSearchParams({}, { replace: true });
    const retry = () => setAttempt((n) => n + 1);

    return (
        <Container size="lg" py="xl">
            <Stack gap="lg">
                <div>
                    <Title order={1} fz="h2">Discover projects</Title>
                    <Text c="gray.7" mt={4}>Browse open projects, filter by the skills you have, and open one to apply.</Text>
                </div>

                <form
                    role="search"
                    onSubmit={(e) => { e.preventDefault(); setParam('search', searchDraft.trim() || null); }}
                >
                    <Stack gap="sm">
                        <TextInput
                            aria-label="Search projects"
                            placeholder="Search by title or description"
                            value={searchDraft}
                            onChange={(e) => setSearchDraft(e.currentTarget.value)}
                            leftSection={<IconSearch size={16} aria-hidden />}
                            rightSectionWidth={92}
                            rightSection={<Button type="submit" size="compact-sm" mr={4}>Search</Button>}
                        />
                        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
                            <Select
                                label="Skill"
                                placeholder="Any skill"
                                data={skills}
                                value={skill || null}
                                onChange={(v) => setParam('skill', v)}
                                searchable
                                clearable
                                nothingFoundMessage="No matching skill"
                            />
                            <Select
                                label="Category"
                                placeholder="Any category"
                                data={TAGS}
                                value={tag || null}
                                onChange={(v) => setParam('tag', v)}
                                clearable
                            />
                            <Select
                                label="Mentoring"
                                placeholder="Any"
                                data={MENTOR_OPTIONS}
                                value={mentor || null}
                                onChange={(v) => setParam('mentorRequest', v)}
                                clearable
                            />
                        </SimpleGrid>
                    </Stack>
                </form>

                {error && <ApiErrorState message={error} onRetry={retry} />}

                {!error && !hasFilters && recommended.length > 0 && (
                    <Stack gap="sm" component="section" aria-labelledby="recommended-heading">
                        <Title order={2} fz="h3" id="recommended-heading">Recommended for you</Title>
                        <Text c="gray.7" fz="sm" mt={-8}>Based on the skills and interests in your profile.</Text>
                        <ProjectGrid projects={recommended.slice(0, 3).map((r) => toCardProps(r.project, r.reasons))} />
                    </Stack>
                )}

                {!error && (
                    <Stack gap="sm" component="section" aria-labelledby="results-heading">
                        <Group justify="space-between" align="baseline">
                            <Title order={2} fz="h3" id="results-heading">{hasFilters ? 'Matching projects' : 'All projects'}</Title>
                            {!isLoading && <Text c="gray.7" fz="sm" aria-live="polite">{total} {total === 1 ? 'project' : 'projects'}</Text>}
                        </Group>

                        {isLoading && <ProjectGridSkeleton />}

                        {!isLoading && projects.length === 0 && (
                            <Stack align="flex-start" gap="xs" py="lg">
                                <Text fw={500}>No projects match these filters.</Text>
                                <Text c="gray.7" fz="sm">Try a different skill or category, or clear the filters to see everything.</Text>
                                {hasFilters && <Button variant="default" onClick={clearAll}>Clear filters</Button>}
                            </Stack>
                        )}

                        {!isLoading && projects.length > 0 && <ProjectGrid projects={projects.map((p) => toCardProps(p))} />}

                        {!isLoading && projects.length > 0 && projects.length < total && (
                            <Group justify="center" mt="sm">
                                <Button variant="default" onClick={loadMore} loading={isLoadingMore}>Show more</Button>
                            </Group>
                        )}
                    </Stack>
                )}
            </Stack>
        </Container>
    );
}
